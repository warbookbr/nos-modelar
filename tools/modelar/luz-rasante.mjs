#!/usr/bin/env node
/* luz-rasante.mjs — compara duas malhas (a original e a nova) em luz rasante: as imagens de cada lado a dois ângulos de luz, a diferença
 * ampliada e a folha com tudo lado a lado, para a peça inteira ou para uma ou mais partes.
 *
 * POR QUE EXISTE. A luz rasante mostra o amassado largo e raso que a distância e a normal medidas não mostram, e toda redução ou troca de
 * malha precisa dela como conferência. O comparador nasceu como script do banco de provas (`reduzir-poligonos-2026-11-27/luz-rasante.mjs`) e
 * foi copiado e adaptado a cada fatia do plano da gaiola rala (`gaiola-rala-2026-11-30/*\/folhas.mjs`); aqui é um comando só, sem nome de
 * objeto: o que era grupo de partes de um objeto é `--parte`.
 *
 * COMO. Desenho em software, sem Blender: câmera ortográfica, luz a `--elevacao` graus do plano da imagem (10 por padrão), normais lisas por
 * vértice com quebra a 30 graus, recalculadas sobre cada malha. O enquadramento sai da malha original e vale para as duas. Cada azimute
 * dá três quadros (original, nova, diferença ampliada); a folha põe uma linha por azimute. Na diferença, preto é igual, cinza é luz que
 * difere (multiplicada por `--ampliacao`) e magenta é o pixel que só uma das duas malhas cobre. O desenho serve para comparar as duas
 * malhas entre si; não é o da bancada.
 *
 * AS MALHAS. Arquivo `.json` ou `.json.gz` (ou `.gz`) com `{ "V": [[id, [x, y, z]]...], "F": [[id, { "vs": [ids], "parte": nome }]...] }`, em metros,
 * o neutro da peça. As faces com mais de três vértices são trianguladas; `parte` é o campo que `--parte` filtra. `--por-tras` gira as duas
 * malhas 180 graus em y, para ver pela frente o que está atrás.
 *
 * O BLENDER. Opcional, só com `--com-blender`: exporta as duas malhas em OBJ e roda `tools/blender/luz-rasante.py` (a original como
 * referência), que grava as imagens do Blender e o lado a lado dele em `<saida>/blender/`. O executável vem de `MODELAR_BLENDER`; vazia ou
 * com binário ausente, o comando avisa e entrega a folha em software, que não depende dele.
 *
 *   npm run luz:rasante -- --original=<malha> --nova=<malha> --saida=<pasta> [--parte=a,b] [--vista=tresquartos] [--azimutes=20,160]
 *   npm run luz:rasante -- --ajuda */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { PNG } from 'pngjs';
import sharp from 'sharp';
import { doAmbiente } from '../ambiente.mjs';
import { triangularFace } from '../../procedural/nucleo/triangulacao-face.js';
import { lerArgumentos } from './argumentos.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const COMANDO = 'npm run luz:rasante --';

export class ErroDeLuzRasante extends Error {}
const recusar = (mensagem) => { throw new ErroDeLuzRasante(mensagem); };

export const VISTAS = Object.freeze({
  lado: { olho: [1, 0, 0], cima: [0, 1, 0] },
  tresquartos: { olho: [0.62, 0.42, 0.66], cima: [0, 1, 0] },
  topo: { olho: [0, 1, 0], cima: [0, 0, 1] },
  frente: { olho: [0, 0, 1], cima: [0, 1, 0] },
});
export const PADRAO = Object.freeze({ vista: 'lado', azimutes: [20, 160], elevacao: 10, ampliacao: 8, largura: 1400, larguraQuadro: 640, nome: 'luz-rasante' });

export const AJUDA = `luz-rasante: compara duas malhas em luz rasante e monta a folha com a original, a nova e a diferença ampliada.

  ${COMANDO} --original=<malha> --nova=<malha> --saida=<pasta> [opções]

  --original=<arquivo>    a malha de antes (json ou json.gz do neutro: V e F)
  --nova=<arquivo>        a malha de depois
  --saida=<pasta>         onde gravar a folha (<nome>.png) e as medidas (<nome>.json); criada se não existe
  --parte=<a,b>           só as faces dessas partes (campo \`parte\` da face); sem ela, a peça inteira
  --vista=<nome>          ${Object.keys(VISTAS).join(', ')} (padrão ${PADRAO.vista})
  --por-tras              gira as duas malhas 180 graus em y antes de desenhar
  --azimutes=<a,b>        ângulos da luz no plano da imagem, em graus, de um a quatro (padrão ${PADRAO.azimutes.join(',')})
  --elevacao=<graus>      inclinação da luz sobre o plano da imagem, de 1 a 45 (padrão ${PADRAO.elevacao})
  --ampliacao=<n>         quantas vezes a diferença é multiplicada, de 1 a 64 (padrão ${PADRAO.ampliacao})
  --largura=<px>          largura do desenho de cada quadro antes de reduzir, de 200 a 4000 (padrão ${PADRAO.largura})
  --largura-quadro=<px>   largura de cada quadro na folha, de 100 a 2000 (padrão ${PADRAO.larguraQuadro})
  --titulo=<texto>        título da folha (padrão: a parte e a vista)
  --legenda=<texto>       segunda linha da folha, livre
  --nome=<base>           nome base dos arquivos de saída (padrão ${PADRAO.nome})
  --soltas                grava também cada quadro, sem rótulo, em <saida>/soltas/
  --com-blender           roda também o Blender (MODELAR_BLENDER) e grava as imagens dele em <saida>/blender/
  --ajuda                 esta mensagem

Preto na diferença é igual, cinza é luz que difere e magenta é pixel que só uma das malhas cobre. Sem MODELAR_BLENDER a folha sai igual,
em software, e o comando avisa quando --com-blender foi pedido.`;

/* ---------- opções ---------- */

const lerLista = (nome, bruto, { minimo = 1, maximo = 4 } = {}) => {
  const itens = bruto.split(',').map((s) => s.trim());
  const numeros = itens.map(Number);
  if (itens.length < minimo || itens.length > maximo || numeros.some((n, i) => itens[i] === '' || !Number.isFinite(n))) {
    recusar(`--${nome}: recebi '${bruto}'; esperava de ${minimo} a ${maximo} números separados por vírgula (por exemplo --${nome}=20,160). Conserte: ${COMANDO} --${nome}=20,160 ...`);
  }
  return numeros;
};
const lerNumero = (nome, bruto, padrao, [minimo, maximo]) => {
  if (bruto === null) return padrao;
  const n = Number(bruto);
  if (bruto.trim() === '' || !Number.isFinite(n) || n < minimo || n > maximo) {
    recusar(`--${nome}: recebi '${bruto}'; esperava um número de ${minimo} a ${maximo}. Conserte: ${COMANDO} --${nome}=${padrao} ...`);
  }
  return n;
};

/** Lê a linha de comando e devolve as opções normalizadas, ou `{ ajuda: true }`. Recusa dizendo o recebido, o esperado e o conserto. */
export function lerOpcoes(argv) {
  let lido;
  try {
    lido = lerArgumentos(argv, {
      opcoes: ['original', 'nova', 'saida', 'parte', 'vista', 'azimutes', 'elevacao', 'ampliacao', 'largura', 'largura-quadro', 'titulo', 'legenda', 'nome'],
      bandeiras: ['por-tras', 'soltas', 'com-blender', 'ajuda'],
    });
  } catch (erro) {
    throw new ErroDeLuzRasante(`${erro.message}\n  Conserte: ${COMANDO} --ajuda`);
  }
  if (lido.bandeira('ajuda')) return { ajuda: true };
  for (const k of ['original', 'nova', 'saida']) {
    if (!lido.opcao(k)) recusar(`falta --${k}; recebi a linha '${argv.join(' ')}'. Esperava --original=<malha> --nova=<malha> --saida=<pasta>. Conserte: ${COMANDO} --original=a.json.gz --nova=b.json.gz --saida=tmp/rasante`);
  }
  const vista = lido.opcao('vista', PADRAO.vista);
  if (!VISTAS[vista]) recusar(`--vista: recebi '${vista}'; esperava uma de ${Object.keys(VISTAS).join(', ')}. Conserte: ${COMANDO} --vista=${PADRAO.vista} ...`);
  const brutoParte = lido.opcao('parte');
  const partes = brutoParte === null ? null : brutoParte.split(',').map((s) => s.trim());
  if (partes && (partes.some((p) => p === '') || new Set(partes).size !== partes.length)) {
    recusar(`--parte: recebi '${brutoParte}'; esperava nomes de parte separados por vírgula, sem vazio nem repetido. Conserte: ${COMANDO} --parte=<parte>[,<outra>] ...`);
  }
  const brutoAz = lido.opcao('azimutes');
  const nome = lido.opcao('nome', PADRAO.nome);
  if (!/^[A-Za-z0-9._-]+$/.test(nome)) recusar(`--nome: recebi '${nome}'; esperava letras, números, ponto, hífen ou sublinhado, sem barra. Conserte: ${COMANDO} --nome=${PADRAO.nome} ...`);
  return {
    original: lido.opcao('original'),
    nova: lido.opcao('nova'),
    saida: lido.opcao('saida'),
    partes,
    vista,
    porTras: lido.bandeira('por-tras'),
    azimutes: brutoAz === null ? [...PADRAO.azimutes] : lerLista('azimutes', brutoAz),
    elevacao: lerNumero('elevacao', lido.opcao('elevacao'), PADRAO.elevacao, [1, 45]),
    ampliacao: lerNumero('ampliacao', lido.opcao('ampliacao'), PADRAO.ampliacao, [1, 64]),
    largura: lerNumero('largura', lido.opcao('largura'), PADRAO.largura, [200, 4000]),
    larguraQuadro: lerNumero('largura-quadro', lido.opcao('largura-quadro'), PADRAO.larguraQuadro, [100, 2000]),
    titulo: lido.opcao('titulo'),
    legenda: lido.opcao('legenda'),
    nome,
    soltas: lido.bandeira('soltas'),
    comBlender: lido.bandeira('com-blender'),
  };
}

/* ---------- a malha ---------- */

/** Lê o neutro (`{ V, F }` em Maps) de um arquivo json ou gz. */
export function lerMalha(caminho, rotulo = 'malha') {
  if (!existsSync(caminho)) recusar(`${rotulo}: o arquivo '${caminho}' não existe; esperava uma malha json ou json.gz. Confira o caminho de --${rotulo}.`);
  let bruto = readFileSync(caminho);
  try {
    if (bruto[0] === 0x1f && bruto[1] === 0x8b) bruto = gunzipSync(bruto);
    const o = JSON.parse(bruto.toString('utf8'));
    if (!Array.isArray(o.V) || !Array.isArray(o.F)) throw new Error('faltam V e F');
    return { V: new Map(o.V), F: new Map(o.F) };
  } catch (erro) {
    return recusar(`${rotulo}: não consegui ler '${caminho}' (${erro.message}); esperava { "V": [[id, [x, y, z]]], "F": [[id, { "vs": [ids], "parte": nome }]] }, em json ou json.gz. Gere o neutro da peça e passe o arquivo.`);
  }
}

export const partesDaMalha = (neutro) => [...new Set([...neutro.F.values()].map((f) => f.parte).filter((p) => p !== undefined && p !== null))].sort();

/** Confere que cada parte pedida existe em cada malha; recusa dizendo as que a malha tem. */
export function conferirPartes(partes, malhas) {
  if (!partes) return;
  for (const [rotulo, m] of Object.entries(malhas)) {
    const tem = new Set(partesDaMalha(m));
    const faltam = partes.filter((p) => !tem.has(p));
    if (faltam.length) recusar(`--parte: ${faltam.map((p) => `'${p}'`).join(', ')} não existe na malha ${rotulo}; ela tem ${tem.size ? [...tem].join(', ') : '(nenhuma face com parte)'}. Conserte: ${COMANDO} --parte=<uma dessas> ...`);
  }
}

export const girar180EmY = (m) => ({ V: new Map([...m.V].map(([id, p]) => [id, [-p[0], p[1], -p[2]]])), F: m.F });

/** Triângulos por parte (todas as faces somam `vs.length - 2`), ou só dos conjuntos pedidos. */
export const contarTriangulos = (m, partes = null) => {
  let n = 0;
  for (const f of m.F.values()) if (!partes || partes.includes(f.parte)) n += Math.max(0, f.vs.length - 2);
  return n;
};

/* ---------- o desenho ---------- */

const nz = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };
const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function paraTriangulos(neutro, recortar) {
  const ids = new Map(); const P = []; const T = [];
  const no = (v) => { let i = ids.get(v); if (i === undefined) { i = ids.size; ids.set(v, i); const p = neutro.V.get(v); P.push(p[0] * 1000, p[1] * 1000, p[2] * 1000); } return i; };
  for (const f of neutro.F.values()) {
    if (recortar && !recortar(f)) continue;
    if (f.vs.length === 3) { T.push(no(f.vs[0]), no(f.vs[1]), no(f.vs[2])); continue; }
    for (const [a, b, c] of triangularFace(f.vs.map((v) => neutro.V.get(v)))) T.push(no(f.vs[a]), no(f.vs[b]), no(f.vs[c]));
  }
  return { P: Float64Array.from(P), T: Int32Array.from(T) };
}

function desenhar({ P, T }, cena, luz) {
  const { u, v, w, mn, esc, W, H } = cena; const nT = T.length / 3;
  const N = new Float64Array(T.length), A = new Float64Array(nT);
  for (let t = 0; t < nT; t++) {
    const a = T[3 * t], b = T[3 * t + 1], c = T[3 * t + 2];
    const n = cr([P[3 * b] - P[3 * a], P[3 * b + 1] - P[3 * a + 1], P[3 * b + 2] - P[3 * a + 2]], [P[3 * c] - P[3 * a], P[3 * c + 1] - P[3 * a + 1], P[3 * c + 2] - P[3 * a + 2]]);
    const l = Math.hypot(...n) || 1; N[3 * t] = n[0] / l; N[3 * t + 1] = n[1] / l; N[3 * t + 2] = n[2] / l; A[t] = l;
  }
  const vt = new Map(); for (let t = 0; t < nT; t++) for (let k = 0; k < 3; k++) { const q = T[3 * t + k]; let l = vt.get(q); if (!l) vt.set(q, l = []); l.push(t); }
  const c30 = Math.cos(30 * Math.PI / 180); const CN = new Float64Array(T.length * 3);
  for (let t = 0; t < nT; t++) for (let k = 0; k < 3; k++) {
    let x = 0, y = 0, z = 0;
    for (const s of vt.get(T[3 * t + k])) if (N[3 * s] * N[3 * t] + N[3 * s + 1] * N[3 * t + 1] + N[3 * s + 2] * N[3 * t + 2] >= c30) { x += N[3 * s] * A[s]; y += N[3 * s + 1] * A[s]; z += N[3 * s + 2] * A[s]; }
    const l = Math.hypot(x, y, z) || 1; const o = 9 * t + 3 * k; CN[o] = x / l; CN[o + 1] = y / l; CN[o + 2] = z / l;
  }
  const img = new Float32Array(W * H).fill(-1); const zb = new Float32Array(W * H).fill(-1e30);
  const h = nz([luz[0] + w[0], luz[1] + w[1], luz[2] + w[2]]);
  for (let t = 0; t < nT; t++) {
    const X = [], Y = [], Z = [];
    for (let k = 0; k < 3; k++) { const q = T[3 * t + k]; const p = [P[3 * q], P[3 * q + 1], P[3 * q + 2]]; X.push((dt(p, u) - mn[0]) * esc + 10); Y.push(H - 10 - (dt(p, v) - mn[1]) * esc); Z.push(dt(p, w)); }
    const den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2]); if (Math.abs(den) < 1e-12) continue;
    const x0 = Math.max(0, Math.floor(Math.min(...X))), x1 = Math.min(W - 1, Math.ceil(Math.max(...X))), y0 = Math.max(0, Math.floor(Math.min(...Y))), y1 = Math.min(H - 1, Math.ceil(Math.max(...Y)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const l0 = ((Y[1] - Y[2]) * (px - X[2]) + (X[2] - X[1]) * (py - Y[2])) / den, l1 = ((Y[2] - Y[0]) * (px - X[2]) + (X[0] - X[2]) * (py - Y[2])) / den, l2 = 1 - l0 - l1;
      if (l0 < -1e-6 || l1 < -1e-6 || l2 < -1e-6) continue;
      const z = l0 * Z[0] + l1 * Z[1] + l2 * Z[2]; const i = y * W + x; if (z <= zb[i]) continue; zb[i] = z; const o = 9 * t;
      let n = nz([l0 * CN[o] + l1 * CN[o + 3] + l2 * CN[o + 6], l0 * CN[o + 1] + l1 * CN[o + 4] + l2 * CN[o + 7], l0 * CN[o + 2] + l1 * CN[o + 5] + l2 * CN[o + 8]]);
      if (dt(n, w) < 0) n = n.map((c) => -c);
      img[i] = Math.min(1, 0.04 + 0.75 * Math.max(0, dt(n, luz)) + 0.5 * Math.pow(Math.max(0, dt(n, h)), 40));
    }
  }
  return img;
}

const FUNDO_DA_IMAGEM = [24, 28, 34];
const MAGENTA = [255, 0, 255];
const emPng = (W, H, cor) => {
  const png = new PNG({ width: W, height: H });
  for (let i = 0; i < W * H; i++) { const [r, g, b] = cor(i); png.data[4 * i] = r; png.data[4 * i + 1] = g; png.data[4 * i + 2] = b; png.data[4 * i + 3] = 255; }
  return PNG.sync.write(png);
};
const cinza = (a) => (i) => (a[i] < 0 ? FUNDO_DA_IMAGEM : [Math.round(a[i] * 255), Math.round(a[i] * 255), Math.round(a[i] * 255)]);

/**
 * Desenha as duas malhas sob cada azimute. Devolve `{ largura, altura, quadros: [{ azimute, original, nova, diferenca, medidas }] }`, com os
 * três quadros em PNG (Buffer) e a diferença por pixel em `medidas`. `recortar(face)` limita as faces; a original dá o enquadramento.
 */
export function compararEmLuzRasante(original, nova, { vista = PADRAO.vista, largura = PADRAO.largura, azimutes = PADRAO.azimutes, elevacao = PADRAO.elevacao, ampliacao = PADRAO.ampliacao, recortar = null } = {}) {
  if (!VISTAS[vista]) recusar(`vista: recebi '${vista}'; esperava uma de ${Object.keys(VISTAS).join(', ')}.`);
  const A = paraTriangulos(original, recortar), B = paraTriangulos(nova, recortar);
  if (A.T.length === 0) recusar('a malha original ficou sem nenhum triângulo no recorte pedido; esperava ao menos uma face. Confira --parte e o arquivo de --original.');
  const w = nz(VISTAS[vista].olho); const u = nz(cr(VISTAS[vista].cima, w)); const v = cr(w, u);
  const mn = [Infinity, Infinity], mx = [-Infinity, -Infinity];
  for (let i = 0; i < A.P.length; i += 3) { const p = [A.P[i], A.P[i + 1], A.P[i + 2]]; const a = dt(p, u), b = dt(p, v); mn[0] = Math.min(mn[0], a); mx[0] = Math.max(mx[0], a); mn[1] = Math.min(mn[1], b); mx[1] = Math.max(mx[1], b); }
  if (!(mx[0] - mn[0] > 0)) recusar(`a malha original não tem largura na vista '${vista}'; esperava uma peça com extensão na imagem. Tente outra --vista.`);
  const esc = (largura - 20) / (mx[0] - mn[0]); const cena = { u, v, w, mn, esc, W: largura, H: Math.max(21, Math.ceil((mx[1] - mn[1]) * esc) + 20) };
  const { W, H } = cena; const quadros = [];
  for (const az of azimutes) {
    const a = az * Math.PI / 180, el = elevacao * Math.PI / 180;
    const luz = nz([0, 1, 2].map((k) => Math.cos(el) * (Math.cos(a) * u[k] + Math.sin(a) * v[k]) + Math.sin(el) * w[k]));
    const a0 = desenhar(A, cena, luz), a1 = desenhar(B, cena, luz);
    let n = 0, soma = 0, acima4 = 0, acima16 = 0, pior = 0, silhueta = 0;
    for (let i = 0; i < W * H; i++) {
      if (a0[i] < 0 && a1[i] < 0) continue;
      if (a0[i] < 0 || a1[i] < 0) { silhueta++; continue; }
      n++; const d = Math.abs(a0[i] - a1[i]) * 255; soma += d; if (d > 4) acima4++; if (d > 16) acima16++; if (d > pior) pior = d;
    }
    const medidas = { azimute: az, pixelsDaPeca: n, diferencaMedia255: n ? +(soma / n).toFixed(3) : 0, acima4Pct: n ? +(100 * acima4 / n).toFixed(3) : 0, acima16Pct: n ? +(100 * acima16 / n).toFixed(4) : 0, maior255: Math.round(pior), pixelsDeSilhuetaDiferente: silhueta };
    quadros.push({
      azimute: az,
      original: emPng(W, H, cinza(a0)),
      nova: emPng(W, H, cinza(a1)),
      diferenca: emPng(W, H, (i) => {
        if (a0[i] < 0 && a1[i] < 0) return FUNDO_DA_IMAGEM;
        if (a0[i] < 0 || a1[i] < 0) return MAGENTA;
        const c = Math.min(255, Math.round(Math.abs(a0[i] - a1[i]) * 255 * ampliacao)); return [c, c, c];
      }),
      medidas,
    });
  }
  return { largura: W, altura: H, quadros };
}

/* ---------- a folha ---------- */

const ALTURA_ROTULO = 34; const ALTURA_LEGENDA = 56; const GAP = 8; const FUNDO = { r: 40, g: 44, b: 52, alpha: 1 };
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const texto = (t, w, h, { tamanho = 19 } = {}) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><text x="8" y="${h - 10}" font-family="DejaVu Sans, sans-serif" font-size="${tamanho}" fill="#e8ecf2">${esc(t)}</text></svg>`);

/**
 * Monta a folha: uma linha por azimute, com a original, a nova e a diferença, cada quadro reduzido a `larguraQuadro` e rotulado.
 * `quadros` é `[{ azimute, original, nova, diferenca }]` com PNG em Buffer ou caminho; não precisa do desenho. Devolve `{ png, largura, altura }`.
 */
export async function montarFolha({ titulo, legenda = '', quadros, larguraQuadro = PADRAO.larguraQuadro }) {
  if (!Array.isArray(quadros) || quadros.length === 0) recusar('a folha pede ao menos um quadro; recebi nenhum. Passe os quadros de compararEmLuzRasante.');
  const reduzir = (f) => sharp(f).resize({ width: larguraQuadro, kernel: 'lanczos3' }).png().toBuffer({ resolveWithObject: true });
  const colunas = ['original', 'nova', 'diferenca'];
  const imgs = [];
  for (const q of quadros) {
    const linha = {};
    for (const c of colunas) {
      if (!q[c]) recusar(`o quadro do azimute ${q.azimute} não traz '${c}'; esperava original, nova e diferenca.`);
      linha[c] = await reduzir(q[c]);
    }
    imgs.push(linha);
  }
  const h = Math.max(...imgs.flatMap((l) => colunas.map((c) => l[c].info.height)));
  const W = 3 * larguraQuadro + 4 * GAP; const H = ALTURA_LEGENDA + imgs.length * (ALTURA_ROTULO + h) + (imgs.length + 1) * GAP;
  const x = (c) => GAP + c * (larguraQuadro + GAP); const yRot = (l) => ALTURA_LEGENDA + GAP + l * (ALTURA_ROTULO + h + GAP); const yImg = (l) => yRot(l) + ALTURA_ROTULO;
  const camadas = [
    { input: texto(titulo, W, 30, { tamanho: 20 }), left: 0, top: 0 },
    { input: texto(legenda.length > 230 ? `${legenda.slice(0, 227)}...` : legenda, W, ALTURA_LEGENDA - 24, { tamanho: 14 }), left: 0, top: 28 },
  ];
  quadros.forEach((q, l) => colunas.forEach((c, k) => {
    const rot = c === 'original' ? `original, luz a ${q.azimute}°` : c === 'nova' ? `nova, luz a ${q.azimute}°` : `diferença, luz a ${q.azimute}°`;
    camadas.push({ input: texto(rot, larguraQuadro, ALTURA_ROTULO), left: x(k), top: yRot(l) }, { input: imgs[l][c].data, left: x(k), top: yImg(l) });
  }));
  const png = await sharp({ create: { width: W, height: H, channels: 4, background: FUNDO } }).composite(camadas).png().toBuffer();
  return { png, largura: W, altura: H };
}

/* ---------- o Blender ---------- */

/** OBJ (em metros, como o neutro) das faces recortadas, trianguladas; é o que o `luz-rasante.py` lê. */
export function malhaEmObj(neutro, recortar = null) {
  const { P, T } = paraTriangulos(neutro, recortar);
  const linhas = [];
  for (let i = 0; i < P.length; i += 3) linhas.push(`v ${P[i] / 1000} ${P[i + 1] / 1000} ${P[i + 2] / 1000}`);
  for (let i = 0; i < T.length; i += 3) linhas.push(`f ${T[i] + 1} ${T[i + 1] + 1} ${T[i + 2] + 1}`);
  return `${linhas.join('\n')}\n`;
}

export const comandoDoBlender = (saida) => `MODELAR_BLENDER=<caminho do Blender> ${COMANDO} --original=<malha> --nova=<malha> --saida=${saida} --com-blender`;

/** O aviso de quando o Blender não serve, ou `null` se `blender` aponta um executável que existe. `existe` troca o teste de arquivo no teste. */
export function avisoDoBlender(blender, saida, existe = existsSync) {
  if (!blender) return `aviso: --com-blender pedido, mas MODELAR_BLENDER está vazia ou não existe; as imagens do Blender não saem. A folha em software saiu igual. Para o Blender: ${comandoDoBlender(saida)}`;
  if (!existe(blender)) return `aviso: --com-blender pedido, mas o binário '${blender}' (MODELAR_BLENDER) não existe; as imagens do Blender não saem. A folha em software saiu igual. Aponte o executável: ${comandoDoBlender(saida)}`;
  return null;
}

function rodarBlender(blender, args, executar) {
  const r = executar(blender, ['-b', '--factory-startup', '--python-exit-code', '1', '--python', join(REPO, 'tools/blender/luz-rasante.py'), '--', ...args], { encoding: 'utf8', maxBuffer: 256 << 20 });
  if (r.error) recusar(`o Blender (${blender}) não rodou luz-rasante.py: ${r.error.message}; esperava o executável do Blender em MODELAR_BLENDER. Aponte-o e rode de novo.`);
  if (r.status !== 0) recusar(`luz-rasante.py saiu com ${r.status}: ${`${r.stdout ?? ''}\n${r.stderr ?? ''}`.trim().split('\n').slice(-8).join('\n')}`);
}

/* ---------- o comando ---------- */

/**
 * Faz a comparação inteira: lê as malhas, desenha, monta a folha e grava `<saida>/<nome>.png` e `<nome>.json`. Devolve `{ folha, medidas, avisos }`.
 * `blender` e `executar` entram para o teste; por padrão vêm de `MODELAR_BLENDER` e do `spawnSync`.
 */
export async function luzRasante(opcoes, { blender = doAmbiente('BLENDER'), executar = spawnSync, existe = existsSync } = {}) {
  const o = { ...PADRAO, partes: null, porTras: false, soltas: false, comBlender: false, titulo: null, legenda: null, ...opcoes };
  const original = lerMalha(resolve(o.original), 'original'); const nova = lerMalha(resolve(o.nova), 'nova');
  conferirPartes(o.partes, { original, nova });
  const conj = o.partes ? new Set(o.partes) : null;
  const recortar = conj ? (f) => conj.has(f.parte) : null;
  const O = o.porTras ? girar180EmY(original) : original; const N = o.porTras ? girar180EmY(nova) : nova;
  const desenho = compararEmLuzRasante(O, N, { vista: o.vista, largura: o.largura, azimutes: o.azimutes, elevacao: o.elevacao, ampliacao: o.ampliacao, recortar });
  const ta = contarTriangulos(original, o.partes); const tn = contarTriangulos(nova, o.partes);
  const quem = o.partes ? o.partes.join(' + ') : 'peça inteira';
  const titulo = o.titulo ?? `${quem}, vista ${o.vista}${o.porTras ? ' por trás' : ''}: luz rasante a ${o.azimutes.map((a) => `${a}°`).join(' e ')}; original ${ta} triângulos, nova ${tn}`;
  const legenda = o.legenda ?? `diferença x${o.ampliacao}: preto igual, cinza luz que difere, magenta pixel que só uma das malhas cobre`;
  const folha = await montarFolha({ titulo, legenda, quadros: desenho.quadros, larguraQuadro: o.larguraQuadro });
  const pasta = resolve(o.saida); mkdirSync(pasta, { recursive: true });
  const arquivo = join(pasta, `${o.nome}.png`); writeFileSync(arquivo, folha.png);
  const soltas = [];
  if (o.soltas) {
    mkdirSync(join(pasta, 'soltas'), { recursive: true });
    for (const q of desenho.quadros) for (const k of ['original', 'nova', 'diferenca']) { const f = join(pasta, 'soltas', `${o.nome}-${o.vista}-${q.azimute}-${k}.png`); writeFileSync(f, q[k]); soltas.push(f); }
  }
  const medidas = { vista: o.vista, partes: o.partes, porTras: o.porTras, elevacao: o.elevacao, ampliacao: o.ampliacao, triangulos: { original: ta, nova: tn }, largura: desenho.largura, altura: desenho.altura, quadros: desenho.quadros.map((q) => q.medidas) };
  const avisos = [];
  const imagensDoBlender = [];
  if (o.comBlender) {
    const aviso = avisoDoBlender(blender, o.saida, existe);
    if (aviso) avisos.push(aviso);
    else {
      const pastaB = join(pasta, 'blender'); mkdirSync(pastaB, { recursive: true });
      writeFileSync(join(pastaB, 'original.obj'), malhaEmObj(O, recortar)); writeFileSync(join(pastaB, 'nova.obj'), malhaEmObj(N, recortar));
      rodarBlender(blender, ['--malha', join(pastaB, 'nova.obj'), '--referencia', join(pastaB, 'original.obj'), '--saida', join(pastaB, `${o.nome}-`), '--vista', o.vista, '--azimutes', o.azimutes.join(','), '--rasante-graus', String(o.elevacao)], executar);
      imagensDoBlender.push(pastaB);
    }
  }
  writeFileSync(join(pasta, `${o.nome}.json`), `${JSON.stringify({ ...medidas, folha: basename(arquivo), blender: imagensDoBlender[0] ? 'blender/' : null }, null, 2)}\n`);
  return { folha: arquivo, medidas, soltas, blender: imagensDoBlender[0] ?? null, avisos };
}

/** O que o comando imprime: a folha, o desenho em números por azimute e os avisos. */
export function relato(r) {
  const m = r.medidas;
  return [
    `folha: ${r.folha}`,
    `vista ${m.vista}${m.porTras ? ' por trás' : ''}, luz a ${m.elevacao}° do plano; triângulos: original ${m.triangulos.original}, nova ${m.triangulos.nova}; quadro ${m.largura} x ${m.altura} px; diferença x${m.ampliacao}`,
    ...m.quadros.map((q) => `  luz a ${q.azimute}°: diferença média ${q.diferencaMedia255}/255, acima de 4: ${q.acima4Pct}%, acima de 16: ${q.acima16Pct}%, maior ${q.maior255}, pixels de silhueta diferente ${q.pixelsDeSilhuetaDiferente}`),
    ...(r.blender ? [`blender: ${r.blender}`] : []),
    ...r.avisos,
  ].join('\n');
}

export async function comoCLI(argv, injetar = {}) {
  try {
    const o = lerOpcoes(argv);
    if (o.ajuda) return { codigo: 0, stdout: `${AJUDA}\n`, stderr: '' };
    const r = await luzRasante(o, injetar);
    return { codigo: 0, stdout: `${relato({ ...r, avisos: [] })}\n`, stderr: r.avisos.length ? `${r.avisos.join('\n')}\n` : '' };
  } catch (erro) {
    if (!(erro instanceof ErroDeLuzRasante)) throw erro;
    return { codigo: 2, stdout: '', stderr: `luz-rasante: ${erro.message}\n` };
  }
}

const executadoComoCLI = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (executadoComoCLI) {
  const r = await comoCLI(process.argv.slice(2));
  process.stdout.write(r.stdout);
  process.stderr.write(r.stderr);
  process.exit(r.codigo);
}
