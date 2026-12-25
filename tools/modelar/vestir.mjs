#!/usr/bin/env node
/* vestir.mjs — solta um pano sobre um móvel e mostra o resultado: as medidas na tela e a imagem de duas vistas, em segundos.
 *
 * O pedido é um `.json` com `movel`, `pano` e `nivel`, no formato de `procedural/familias/tecido/vestir.js`; os prontos estão em
 * `tools/fixtures/tecido/`. O desenho é em software, sem navegador nem Blender: serve para escolher os números do pano, e não substitui
 * a bancada nem a aprovação da pessoa. O `--json` grava a malha, em milímetro, ao lado da imagem.
 *
 *   npm run vestir -- <pedido.json | nome do pronto> [--nivel=simples|medio|detalhado] [--triangulos=<teto>] [--saida=<imagem.png>] [--json]
 *   npm run vestir -- --ajuda */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { deflateSync, crc32 } from 'node:zlib';
import { ErroDaQueda, prepararApoio } from '../../procedural/familias/tecido/queda.js';
import { NIVEIS, vestir } from '../../procedural/familias/tecido/vestir.js';

const PRONTOS = fileURLToPath(new URL('../fixtures/tecido/', import.meta.url));
const nomesProntos = () => readdirSync(PRONTOS).filter((a) => a.endsWith('.json')).map((a) => a.slice(0, -5));
const ajuda = () => `vestir: solta um pano sobre um móvel, confere e desenha.

  npm run vestir -- <pedido.json | pronto> [--nivel=${Object.keys(NIVEIS).join('|')}] [--triangulos=<teto>] [--saida=<imagem.png>] [--json]

Prontos: ${nomesProntos().join(', ')}. A imagem vai para tmp/vestir/ se --saida não vier. Sai com 1 quando o pano é recusado.`;

export function lerArgumentos(args) {
  const o = { alvo: null, json: false, ajuda: false };
  for (const a of args) {
    const m = a.match(/^--(nivel|triangulos|saida)=(.+)$/);
    if (m) o[m[1]] = m[1] === 'triangulos' ? Number(m[2]) : m[2];
    else if (a === '--json') o.json = true; else if (a === '--ajuda') o.ajuda = true;
    else if (a.startsWith('--') || o.alvo) throw new Error(`vestir: não entendi ${a}; veja npm run vestir -- --ajuda`);
    else o.alvo = a;
  }
  return o;
}

/* o móvel como sólido: o contorno do apoio extrudado na largura */
export function malhaDoMovel(movel) {
  const perfil = movel.perfil ?? [[-movel.comprimento / 2, movel.altura], [movel.comprimento / 2, movel.altura]]; const w = movel.largura / 2;
  const { contorno: P } = prepararApoio({ perfil, grosso: movel.grosso ?? 30, meiaLargura: w }); const n = P.length; const k = perfil.length;
  const vertices = [-w, w].flatMap((x) => P.map(([z, y]) => [x, y, z])); const faces = [];
  for (let i = 0; i < n; i += 1) { const s = (i + 1) % n; faces.push([i, s, n + s], [i, n + s, n + i]); }
  for (let i = 0; i + 1 < k; i += 1) for (const [a, b, c] of [[i, n - 1 - i, n - 2 - i], [i, n - 2 - i, i + 1]]) faces.push([a, b, c], [n + a, n + c, n + b]);
  return { vertices, faces };
}

/* a luz de cada canto de face, com a normal somada às das vizinhas que dobram menos de 50 graus: o sombreado macio do jogo */
function luzDosCantos({ vertices: V, faces }) {
  const n = faces.map(([a, b, c]) => { const [p, q, r] = [V[a], V[b], V[c]]; const u = q.map((v, e) => v - p[e]); const w = r.map((v, e) => v - p[e]); return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; });
  const m = n.map((v) => Math.hypot(...v) || 1); const em = V.map(() => []); faces.forEach((f, i) => f.forEach((k) => em[k].push(i)));
  return faces.map((f, i) => f.map((k) => {
    const s = [0, 0, 0]; for (const j of em[k]) if ((n[i][0] * n[j][0] + n[i][1] * n[j][1] + n[i][2] * n[j][2]) / m[i] / m[j] > 0.64) for (let e = 0; e < 3; e += 1) s[e] += n[j][e];
    return 0.6 + 0.44 * Math.max(0, (-0.39 * s[0] + 0.74 * s[1] + 0.54 * s[2]) / (Math.hypot(...s) || 1));
  }));
}

/* desenha as malhas em câmera ortográfica, com luz de cima e da esquerda; devolve RGB de 8 bits */
function desenhar(malhas, { giro, queda, lado }) {
  const S = 2; const L = lado * S; const [cg, sg, cq, sq] = [Math.cos(giro), Math.sin(giro), Math.cos(queda), Math.sin(queda)];
  const ver = ([x, y, z]) => { const f = x * sg + z * cg; return [x * cg - z * sg, y * cq - f * sq, f * cq + y * sq]; };
  const V = malhas.map((m) => m.vertices.map(ver)); const lim = [0, 1].map((e) => [Math.min(...V.flat().map((p) => p[e])), Math.max(...V.flat().map((p) => p[e]))]);
  const k = 0.92 * L / Math.max(...lim.map(([a, b]) => b - a)); const cor = new Float64Array(L * L * 3).fill(232); const fundo = new Float64Array(L * L).fill(-Infinity);
  const luzes = malhas.map(luzDosCantos);
  malhas.forEach((m, i) => m.faces.forEach((f, indice) => {
    const [a, b, c] = f.map((q) => { const p = V[i][q]; return [(p[0] - (lim[0][0] + lim[0][1]) / 2) * k + L / 2, L / 2 - (p[1] - (lim[1][0] + lim[1][1]) / 2) * k, p[2]]; });
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (area >= -1e-9) return;
    const [la, lb, lc] = luzes[i][indice];
    for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))); y <= Math.min(L - 1, Math.max(a[1], b[1], c[1])); y += 1) for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))); x <= Math.min(L - 1, Math.max(a[0], b[0], c[0])); x += 1) {
      const s = ((b[0] - x) * (c[1] - y) - (c[0] - x) * (b[1] - y)) / area; const t = ((c[0] - x) * (a[1] - y) - (a[0] - x) * (c[1] - y)) / area; if (s < 0 || t < 0 || s + t > 1) continue;
      const d = s * a[2] + t * b[2] + (1 - s - t) * c[2]; const o = y * L + x; if (d > fundo[o]) { fundo[o] = d; const luz = s * la + t * lb + (1 - s - t) * lc; for (let e = 0; e < 3; e += 1) cor[o * 3 + e] = Math.min(255, m.cor[e] * luz); }
    }
  }));
  const saida = Buffer.alloc(lado * lado * 3);
  for (let y = 0; y < lado; y += 1) for (let x = 0; x < lado; x += 1) for (let e = 0; e < 3; e += 1) saida[(y * lado + x) * 3 + e] = Math.round((cor[(2 * y * L + 2 * x) * 3 + e] + cor[(2 * y * L + 2 * x + 1) * 3 + e] + cor[((2 * y + 1) * L + 2 * x) * 3 + e] + cor[((2 * y + 1) * L + 2 * x + 1) * 3 + e]) / 4);
  return saida;
}

/** A imagem PNG de duas vistas lado a lado: de cima, em três quartos, e quase de lado. */
export function imagemDoPano(pano, movel, lado = 640, camaras = [{ giro: -0.6, queda: 0.5 }, { giro: -1.3, queda: 0.17 }]) {
  const malhas = [{ ...movel, cor: [170, 132, 92] }, { ...pano, cor: [112, 178, 160] }];
  const vistas = camaras.map((v) => desenhar(malhas, { ...v, lado }));
  const linhas = Buffer.alloc(lado * (1 + lado * 6)); for (let y = 0; y < lado; y += 1) vistas.forEach((v, i) => v.copy(linhas, y * (1 + lado * 6) + 1 + i * lado * 3, y * lado * 3, (y + 1) * lado * 3));
  const bloco = (tipo, dados) => { const t = Buffer.concat([Buffer.from(tipo, 'latin1'), dados]); const n = Buffer.alloc(4); n.writeUInt32BE(dados.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(t)); return Buffer.concat([n, t, c]); };
  const cab = Buffer.alloc(13); cab.writeUInt32BE(lado * 2, 0); cab.writeUInt32BE(lado, 4); cab.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', cab), bloco('IDAT', deflateSync(linhas)), bloco('IEND', Buffer.alloc(0))]);
}

export function principal(args, dizer = console.log) {
  const o = lerArgumentos(args); if (o.ajuda || !o.alvo) { dizer(ajuda()); return o.ajuda ? 0 : 1; }
  const pronto = join(PRONTOS, `${o.alvo}.json`); const arquivo = existsSync(pronto) ? pronto : o.alvo;
  if (!existsSync(arquivo)) { dizer(`vestir: não achei ${o.alvo}; passe um .json ou um dos prontos: ${nomesProntos().join(', ')}`); return 1; }
  const pedido = JSON.parse(readFileSync(arquivo, 'utf8')); if (o.nivel) { pedido.nivel = o.nivel; delete pedido.triangulos; } if (o.triangulos !== undefined) pedido.triangulos = o.triangulos;
  let r; try { r = vestir(pedido); } catch (erro) { if (!(erro instanceof ErroDaQueda)) throw erro; dizer(`RECUSADO: ${erro.message}`); return 1; }
  const m = r.medidas; const saida = resolve(o.saida ?? join('tmp', 'vestir', `${arquivo.split(/[\\/]/).pop().replace(/\.json$/, '')}-${pedido.nivel ?? 'medio'}.png`));
  mkdirSync(dirname(saida), { recursive: true }); writeFileSync(saida, imagemDoPano(r, malhaDoMovel(pedido.movel)));
  if (o.json) writeFileSync(saida.replace(/(\.png)?$/, '.json'), JSON.stringify({ vertices: r.vertices, faces: r.faces }));
  dizer(`${m.triangulos} triângulos, ${r.vertices.length} vértices; esticou ${(100 * m.esticamento).toFixed(1)}%, entra ${m.dentroMm.toFixed(1)} mm no móvel, ${m.atravessadas} cruzamentos, parado a ${m.repousoMmPorS.toFixed(1)} mm/s`);
  for (const a of r.ajustes) dizer(`ajuste: ${a}`);
  dizer(`imagem: ${saida}`); return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.exitCode = principal(process.argv.slice(2)); } catch (erro) { console.error(erro.message); process.exitCode = 1; }
}
