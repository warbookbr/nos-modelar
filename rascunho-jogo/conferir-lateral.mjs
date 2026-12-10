#!/usr/bin/env node
/* conferir-lateral — confere a lateral de uma receita contra as camadas da prancha lateral dela.
 * Uso: node rascunho-jogo/conferir-lateral.mjs <receita.js> <prancha.mjs> [--escala[=fator]] [--deslocamento=z,y] [--partes=a,b] [--imagem=<png>]
 *                                               [--tolerancia-silhueta=25] [--tolerancia-bordas=15] [--tolerancia-vidro=25]
 * Executa a receita, mede a silhueta lateral (o y mínimo e o máximo por fatia em z, pela superfície das partes da lataria) e a compara com a silhueta da prancha sem o recorte dos arcos
 * (o piso e o topo da chapa); mede a borda de cada camada `arco*` e de cada camada de classe `vidro` da prancha na malha (a distância de cada ponto da camada à borda achada numa imagem
 * de profundidade e de parte vista de +x). Imprime o desvio máximo e médio por região, grava a imagem lateral com a prancha sobreposta e sai com código 1 se algum desvio passar da
 * tolerância (padrão 25 mm para a silhueta, 15 mm para arcos e vidros). Código 2: uso errado ou camada sem par na receita.
 * As partes da lataria: `--partes`, ou `CONFERENCIA.lataria` da receita, ou todas menos rodas, luzes, para-choques e rack.
 * O desenho e a medida são do mesmo dado (as camadas resolvidas por `contornos-da-prancha.mjs`). A ferramenta mede forma; quem aprova é a pessoa. */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { anelDaSilhueta, carregarPrancha, contornosDaPrancha, cortesDoAnel } from './contornos-da-prancha.mjs';
import { recortarAoSlab } from '../tools/modelar/silhueta-da-superficie.mjs';

const nao = /pneu|roda|cubo|farol|lanterna|choque|rack|trilho|travessa/i;

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const media = (v) => (v.length ? v.reduce((s, x) => s + x, 0) / v.length : 0);

/** A polilinha reamostrada a `passo` mm (aberta ou fechada). */
function amostrar(pts, passo, fechada) {
  const out = [];
  const n = fechada ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i += 1) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const k = Math.max(1, Math.ceil(dist(a, b) / passo));
    for (let j = 0; j < k; j += 1) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  if (!fechada) out.push(pts.at(-1));
  return out;
}

/** A imagem de profundidade e de parte da malha vista de +x: por célula de `cel` mm no plano (z, y), o maior x e a parte do triângulo de lá. Só entram os triângulos de frente para +x. */
function imagemDeProfundidade(tris, cel) {
  let zMin = Infinity, zMax = -Infinity, yMin = Infinity, yMax = -Infinity;
  for (const { p } of tris) for (const q of p) { zMin = Math.min(zMin, q[2]); zMax = Math.max(zMax, q[2]); yMin = Math.min(yMin, q[1]); yMax = Math.max(yMax, q[1]); }
  const W = Math.ceil((zMax - zMin) / cel) + 3, H = Math.ceil((yMax - yMin) / cel) + 3;
  const prof = new Float32Array(W * H).fill(-Infinity), parte = new Int32Array(W * H).fill(-1);
  const nomes = [];
  for (const { p, parte: nome } of tris) {
    const [a, b, c] = p;
    const n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];
    if (Math.abs(n[0]) < 1e-9) continue;
    const sinal = n[0] > 0 ? 1 : -1; // o triângulo é de qualquer lado; a profundidade decide quem fica na frente
    void sinal;
    let id = nomes.indexOf(nome); if (id < 0) { id = nomes.length; nomes.push(nome); }
    const zs = p.map((q) => (q[2] - zMin) / cel + 1), ys = p.map((q) => (q[1] - yMin) / cel + 1);
    const i0 = Math.max(0, Math.floor(Math.min(...zs))), i1 = Math.min(W - 1, Math.ceil(Math.max(...zs)));
    const j0 = Math.max(0, Math.floor(Math.min(...ys))), j1 = Math.min(H - 1, Math.ceil(Math.max(...ys)));
    const d = (zs[1] - zs[0]) * (ys[2] - ys[0]) - (zs[2] - zs[0]) * (ys[1] - ys[0]);
    if (Math.abs(d) < 1e-12) continue;
    for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) {
      const u = ((i + 0.5 - zs[0]) * (ys[2] - ys[0]) - (zs[2] - zs[0]) * (j + 0.5 - ys[0])) / d;
      const v = ((zs[1] - zs[0]) * (j + 0.5 - ys[0]) - (i + 0.5 - zs[0]) * (ys[1] - ys[0])) / d;
      if (u < 0 || v < 0 || u + v > 1) continue;
      const x = a[0] + u * (b[0] - a[0]) + v * (c[0] - a[0]);
      const k = j * W + i;
      if (x > prof[k]) { prof[k] = x; parte[k] = id; }
    }
  }
  return { W, H, prof, parte, nomes, cel, zMin, yMin };
}

/** Os pontos (z, y) das bordas na imagem: `saltoMm` de profundidade entre vizinhas (a borda de um arco: a pele, depois o fundo) e a troca de parte. */
function bordas(img, { parte = null, salto = 60 } = {}) {
  const { W, H, prof, parte: pt, cel, zMin, yMin } = img;
  const pontos = [];
  const viz = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let j = 1; j < H - 1; j += 1) for (let i = 1; i < W - 1; i += 1) {
    const k = j * W + i;
    if (prof[k] === -Infinity) continue;
    if (parte !== null) {
      if (pt[k] !== parte) continue;
      if (viz.some(([di, dj]) => pt[k + dj * W + di] !== parte)) pontos.push([zMin + (i - 1 + 0.5) * cel, yMin + (j - 1 + 0.5) * cel]);
    } else if (viz.some(([di, dj]) => { const o = prof[k + dj * W + di]; return o !== -Infinity && prof[k] - o > salto; })) pontos.push([zMin + (i - 1 + 0.5) * cel, yMin + (j - 1 + 0.5) * cel]);
  }
  return pontos;
}

/** A distância de um ponto à polilinha fechada. */
function distanciaAoAnel(p, anel) {
  let m = Infinity;
  for (let i = 0; i < anel.length; i += 1) {
    const a = anel[i], b = anel[(i + 1) % anel.length];
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2));
    m = Math.min(m, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy));
  }
  return m;
}

/** Por fatia em z, o ponto [z, y] mais alto e o mais baixo da superfície (cada triângulo é recortado pela fatia). */
function extremosPorFatia(tris, fatias) {
  const r = fatias.map(() => null);
  for (const { p } of tris) {
    const lo = Math.min(p[0][2], p[1][2], p[2][2]), hi = Math.max(p[0][2], p[1][2], p[2][2]);
    fatias.forEach((f, i) => {
      if (hi < f.de || lo > f.ate) return;
      for (const q of recortarAoSlab(p, 2, f.de, f.ate)) {
        const e = r[i] ?? (r[i] = { alto: [0, -Infinity], baixo: [0, Infinity] });
        if (q[1] > e.alto[1]) e.alto = [q[2], q[1]];
        if (q[1] < e.baixo[1]) e.baixo = [q[2], q[1]];
      }
    });
  }
  return r;
}

const regiaoDe = (z, zMin, zMax) => { const t = (z - zMin) / (zMax - zMin); return t < 1 / 3 ? 'traseira' : t < 2 / 3 ? 'meio' : 'frente'; };

/** conferirLateral({ tris, espec, partes, escala, deslocamento, tolSilhueta, tolBordas }) -> relatório. `tris`: [{ p: [[x,y,z]*3] em mm, parte }]. */
export function conferirLateral({ tris, espec, partes = null, escala = 1, deslocamento = [0, 0], tolSilhueta = 25, tolBordas = 15, tolVidro = 25, passoDaFatia = 20, pontaDoArco = 30, celula = 3 }) {
  const lataria = tris.filter((t) => (partes ? partes.includes(t.parte) : !nao.test(t.parte)));
  const mapa = contornosDaPrancha(espec, { escala, deslocamento });
  const anel = anelDaSilhueta(mapa, { semArcos: true });
  const zs = anel.map((p) => p[0]);
  const zMin = Math.min(...zs), zMax = Math.max(...zs);
  const relatorio = { silhueta: {}, bordas: [], tolSilhueta, tolBordas, tolVidro, falhas: [], partes: [...new Set(lataria.map((t) => t.parte))] };

  /* silhueta: y mínimo e máximo por fatia em z, contra o piso e o topo da prancha no meio da fatia */
  const fatias = [];
  for (let z = zMin; z < zMax - passoDaFatia / 2; z += passoDaFatia) fatias.push({ de: z, ate: z + passoDaFatia });
  const ext = extremosPorFatia(lataria, fatias);
  const porRegiao = {};
  fatias.forEach((f, i) => {
    const zc = (f.de + f.ate) / 2;
    if (!cortesDoAnel(anel, zc).length) return;
    const regiao = regiaoDe(zc, zMin, zMax);
    if (!ext[i]) { (porRegiao[`topo ${regiao}`] ??= []).push({ z: zc, d: Infinity }); (porRegiao[`piso ${regiao}`] ??= []).push({ z: zc, d: Infinity }); return; }
    (porRegiao[`topo ${regiao}`] ??= []).push({ z: ext[i].alto[0], d: distanciaAoAnel(ext[i].alto.map((v, k) => (k === 0 ? v : v)), anel) });
    (porRegiao[`piso ${regiao}`] ??= []).push({ z: ext[i].baixo[0], d: distanciaAoAnel(ext[i].baixo, anel) });
  });
  for (const [r, v] of Object.entries(porRegiao)) {
    const pior = v.reduce((a, b) => (b.d > a.d ? b : a), v[0]);
    relatorio.silhueta[r] = { max: pior.d, media: media(v.map((x) => x.d)), emZ: pior.z, fatias: v.length };
    if (pior.d > tolSilhueta) relatorio.falhas.push(`silhueta ${r}: máx ${pior.d.toFixed(1)} mm em z = ${pior.z.toFixed(0)} (tolerância ${tolSilhueta})`);
  }

  /* arcos e vidros: a borda na malha contra a camada */
  const img = imagemDeProfundidade(lataria, celula);
  const bordaDeArcos = bordas(img, { salto: 60 });
  for (const c of mapa.values()) {
    const arco = /^arco/.test(c.nome), vidro = c.classe === 'vidro' && c.vista === 'lateral';
    if (!arco && !vidro) continue;
    let E;
    if (arco) E = bordaDeArcos;
    else {
      const id = img.nomes.indexOf(c.nome);
      if (id < 0) { relatorio.bordas.push({ nome: c.nome, tipo: 'vidro', ausente: true }); relatorio.falhas.push(`${c.nome}: a receita não tem a parte de mesmo nome`); continue; }
      E = bordas(img, { parte: id });
    }
    let pts = amostrar(c.pts, 10, c.fechado);
    /* o arco abre pela borda de baixo: os pontos a menos de `pontaDoArco` mm do piso da prancha caem na quina do piso, que a silhueta (piso) já mede */
    if (arco) pts = pts.filter((p) => distanciaAoAnel(p, anel) > pontaDoArco);
    const ds = pts.map((p) => { let m = Infinity; for (const q of E) { const d = dist(p, q); if (d < m) m = d; } return m; });
    const porReg = {};
    pts.forEach((p, i) => { (porReg[regiaoDe(p[0], zMin, zMax)] ??= []).push(ds[i]); });
    const max = Math.max(...ds);
    const emPonto = pts[ds.indexOf(max)];
    relatorio.bordas.push({ nome: c.nome, tipo: arco ? 'arco' : 'vidro', max, emPonto, media: media(ds), pontos: pts.length, regioes: Object.fromEntries(Object.entries(porReg).map(([r, v]) => [r, { max: Math.max(...v), media: media(v) }])) });
    const tol = arco ? tolBordas : tolVidro;
    if (!(max <= tol)) relatorio.falhas.push(`${c.nome}: desvio máx ${max.toFixed(1)} mm em [z, y] = [${emPonto.map((v) => v.toFixed(0))}] (tolerância ${tol})`);
  }
  relatorio.passou = relatorio.falhas.length === 0;
  return relatorio;
}

export function textoDoRelatorio(r) {
  const L = ['silhueta lateral (por fatia em z, a distância do ponto mais alto e do mais baixo da lataria à silhueta da prancha):'];
  for (const [k, v] of Object.entries(r.silhueta)) L.push(`  ${k.padEnd(16)} máx ${v.max.toFixed(1).padStart(6)} mm (z ${v.emZ.toFixed(0)})  média ${v.media.toFixed(1).padStart(5)} mm  ${v.max > r.tolSilhueta ? 'ACIMA' : 'ok'}`);
  L.push('bordas (distância de cada ponto da camada à borda achada na malha):');
  for (const b of r.bordas) {
    if (b.ausente) { L.push(`  ${b.nome.padEnd(22)} SEM PARTE na receita`); continue; }
    L.push(`  ${b.nome.padEnd(22)} ${b.tipo.padEnd(5)} máx ${b.max.toFixed(1).padStart(6)} mm  média ${b.media.toFixed(1).padStart(5)} mm  ${b.max > (b.tipo === 'arco' ? r.tolBordas : r.tolVidro) ? 'ACIMA' : 'ok'}   ${Object.entries(b.regioes).map(([k, v]) => `${k} ${v.max.toFixed(0)}/${v.media.toFixed(0)}`).join('  ')}`);
  }
  L.push(r.passou ? `PASSOU (silhueta até ${r.tolSilhueta} mm, arcos até ${r.tolBordas} mm, vidros até ${r.tolVidro} mm)` : `REPROVOU:\n  - ${r.falhas.join('\n  - ')}`);
  return L.join('\n');
}

/** A imagem lateral (de +x, frente à esquerda) com a malha em cinza e as camadas da prancha por cima. */
export async function imagemLateral({ tris, mapa, saida, partes = null }) {
  const { chromium } = await import('playwright');
  const lataria = tris.filter((t) => (partes ? partes.includes(t.parte) : !nao.test(t.parte)));
  const todos = tris.filter((t) => !lataria.includes(t));
  const W = 1700, H = 640, margem = 40;
  const zs = tris.flatMap((t) => t.p.map((q) => q[2])), ys = tris.flatMap((t) => t.p.map((q) => q[1]));
  const zMin = Math.min(...zs), zMax = Math.max(...zs), yMax = Math.max(...ys), yMin = Math.min(...ys);
  const s = Math.min((W - 2 * margem) / (zMax - zMin), (H - 2 * margem) / (yMax - yMin));
  const X = (z) => margem + (zMax - z) * s, Y = (y) => H - margem - (y - yMin) * s;
  const cor = (parte) => { let h = 0; for (const ch of parte) h = (h * 31 + ch.charCodeAt(0)) % 360; return `hsl(${h} 25% 72%)`; };
  const desenhar = (lista, opac) => lista.filter((t) => {
    const [a, b, c] = t.p; const nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]); return nx > 0;
  }).sort((p, q) => (p.p[0][0] + p.p[1][0] + p.p[2][0]) - (q.p[0][0] + q.p[1][0] + q.p[2][0])).map((t) => `<polygon points="${t.p.map((q) => `${X(q[2]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join(' ')}" fill="${cor(t.parte)}" fill-opacity="${opac}" stroke="${cor(t.parte)}" stroke-width="0.4"/>`).join('');
  const linhas = [...mapa.values()].map((c) => {
    const arcoOuVidro = /^arco/.test(c.nome) || (c.classe === 'vidro' && c.vista === 'lateral');
    const pts = (c.fechado ? [...c.pts, c.pts[0]] : c.pts).map(([z, y]) => `${X(z).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
    const estilo = c.contorno ? 'stroke="#d02020" stroke-width="2"' : arcoOuVidro ? 'stroke="#0a60d0" stroke-width="2"' : 'stroke="#d08a20" stroke-width="1" stroke-dasharray="6 3"';
    return `<polyline points="${pts}" fill="none" ${estilo}/><text x="${X(c.pts[Math.floor(c.pts.length / 2)][0]).toFixed(0)}" y="${(Y(c.pts[Math.floor(c.pts.length / 2)][1]) - 4).toFixed(0)}" font-size="10" fill="#333">${c.nome}</text>`;
  }).join('');
  const html = `<html><body style="margin:0;background:#f7f5f0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="DejaVu Sans, sans-serif">${desenhar(todos, 0.5)}${desenhar(lataria, 1)}${linhas}<text x="12" y="20" font-size="14" fill="#222">lateral da receita (cinza) com a prancha por cima: contorno vermelho, arcos e vidros azuis, demais camadas laranja; frente à esquerda</text></svg></body></html>`;
  const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || process.env.PLAYWRIGHT_CHROMIUM || '/opt/pw-browsers/chromium' }).catch(() => chromium.launch());
  try { const pg = await nav.newPage({ viewport: { width: W, height: H } }); await pg.setContent(html); writeFileSync(saida, await pg.screenshot()); } finally { await nav.close(); }
}

async function principal() {
  const args = process.argv.slice(2);
  const pos = args.filter((a) => !a.startsWith('--'));
  const opt = (n) => args.find((a) => a === `--${n}` || a.startsWith(`--${n}=`));
  const val = (n) => { const a = opt(n); return a && a.includes('=') ? a.slice(n.length + 3) : a ? true : null; };
  if (pos.length < 2) { console.error('uso: node rascunho-jogo/conferir-lateral.mjs <receita.js> <prancha.mjs> [--escala[=fator]] [--deslocamento=z,y] [--partes=a,b] [--imagem=<png>] [--tolerancia-silhueta=25] [--tolerancia-bordas=15]'); process.exit(2); }
  const { importarReceita, triangulosDaReceita } = await import('../tools/modelar/triangulos-da-receita.mjs');
  const receita = await importarReceita(pos[0]);
  const espec = await carregarPrancha(pos[1]);
  const { tris } = triangulosDaReceita(receita);
  let escala = 1;
  const e = val('escala');
  if (e === true) {
    const zs = tris.flatMap((t) => t.p.map((q) => q[2]));
    escala = (Math.max(...zs) - Math.min(...zs)) / (espec.envelope?.comprimento ?? 1);
  } else if (e) escala = Number(e);
  const desloc = val('deslocamento') ? val('deslocamento').split(',').map(Number) : [0, 0];
  const partes = val('partes') ? val('partes').split(',') : receita.CONFERENCIA?.lataria ?? null;
  const r = conferirLateral({
    tris, espec, partes, escala, deslocamento: desloc,
    tolSilhueta: val('tolerancia-silhueta') ? Number(val('tolerancia-silhueta')) : 25, tolBordas: val('tolerancia-bordas') ? Number(val('tolerancia-bordas')) : 15, tolVidro: val('tolerancia-vidro') ? Number(val('tolerancia-vidro')) : 25,
  });
  console.log(`${receita.meta?.nome ?? pos[0]} contra ${pos[1]} (escala ${escala.toFixed(4)}, ${r.partes.length} partes da lataria: ${r.partes.join(', ')})`);
  console.log(textoDoRelatorio(r));
  const img = val('imagem');
  if (img) { await imagemLateral({ tris, mapa: contornosDaPrancha(espec, { escala, deslocamento: desloc }), saida: resolve(img), partes }); console.log(`imagem: ${resolve(img)}`); }
  process.exit(r.passou ? 0 : 1);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) principal().catch((err) => { console.error(err.message); process.exit(2); });
