/* jp-cadeira-de-rodas — cadeira de rodas com armação de tubo, rodas de raios, pneu fino, assento e encosto macios.
 *
 * Gerada por ferramentas/pecas_macias.py do jogo; mude lá. Medidas em mm; frente em +z. */
import { gaiolaVarrida } from '../../nucleo/gaiola-varrida.js';
const m = (mm) => mm / 1000;
const lista = [];

/** Tubo redondo pelo caminho `pts`, com raio de curva `dobra` nos cantos; `fechado` dá uma argola. */
function tubo(nome, material, pts, raio, { lados = 5, dobra = 0, fechado = false, u = [1, 0, 0] } = {}) {
  const secao = Array.from({ length: lados }, (_, i) => { const w = 2 * Math.PI * (i + 0.5) / lados; return [raio * Math.cos(w), raio * Math.sin(w)]; });
  const G = gaiolaVarrida({ nome, trilho: { pontos: pts, ...(dobra ? { raios: dobra } : {}), ...(fechado ? { fechado: true } : {}) }, quadro: { u, modo: 'acompanha' }, secao, fechada: true, ...(fechado ? {} : { tampas: true }), estacoes: { passo: 2000, graus: 45, flecha: 12 } });
  lista.push({ nome, material, liso: 80, pontos: G.pontos, faces: G.faces, vincos: G.vincos ?? [] });
}

/** Argola no plano yz (roda de frente para x). */
function argola(nome, material, x, y, z, R, raio, n, lados = 5) {
  const pontos = {}, faces = [], id = (i, k) => `${nome}_${(i + n) % n}_${(k + lados) % lados}`;
  for (let i = 0; i < n; i++) for (let k = 0; k < lados; k++) { const a = 2 * Math.PI * i / n, w = 2 * Math.PI * k / lados, r = R + raio * Math.cos(w); pontos[id(i, k)] = [x + raio * Math.sin(w), y + r * Math.sin(a), z + r * Math.cos(a)].map(m); faces.push([id(i, k), id(i + 1, k), id(i + 1, k + 1), id(i, k + 1)]); }
  lista.push({ nome, material, liso: 80, pontos, faces, vincos: [] });
}

/** Almofada de contorno arredondado: anéis [recuo da borda, altura], de baixo para cima; `mapa(u, v, h)` põe cada ponto no lugar e dá a curva.
 *  `grupos`: { material: [primeiro anel, último anel] }, quando ela tem mais de um. */
function coxim(nome, material, a, b, aneis, mapa, { n = 20, e = 5, grupos = null } = {}) {
  const pontos = {}, faces = [], pot = (c) => Math.sign(c) * Math.abs(c) ** (2 / e);
  aneis.forEach(([d, h], j) => { for (let i = 0; i < n; i++) { const w = 2 * Math.PI * (i + 0.5) / n; pontos[`${nome}_${j}_${i}`] = mapa((a - d) * pot(Math.cos(w)), (b - d) * pot(Math.sin(w)), h).map(m); } });
  pontos[`${nome}_ini`] = mapa(0, 0, aneis[0][1]).map(m); pontos[`${nome}_fim`] = mapa(0, 0, aneis.at(-1)[1]).map(m);
  for (let i = 0; i < n; i++) { const s = (i + 1) % n, q = (j, k) => `${nome}_${j}_${k}`; faces.push([q(0, i), q(0, s), `${nome}_ini`]); for (let j = 0; j + 1 < aneis.length; j++) faces.push([q(j, i), q(j + 1, i), q(j + 1, s), q(j, s)]); const z = aneis.length - 1; faces.push([q(z, s), q(z, i), `${nome}_fim`]); }
  const g = grupos && Object.entries(grupos).map(([mat, [p, q]]) => ({ nome: mat, pontos: [...Array.from({ length: q - p + 1 }, (_, k) => Array.from({ length: n }, (_, i) => `${nome}_${p + k}_${i}`)).flat(), ...(p === 0 ? [`${nome}_ini`] : []), ...(q === aneis.length - 1 ? [`${nome}_fim`] : [])] }));
  lista.push({ nome, material, liso: 80, pontos, faces, vincos: [], grupos: g });
}

/** As faces olham para fora: decide pelo sinal do volume. */
function virar(M) {
  let vol = 0;
  for (const f of M.faces) for (let i = 1; i + 1 < f.length; i++) { const [a, b, c] = [f[0], f[i], f[i + 1]].map((k) => M.pontos[k]); vol += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }
  return vol < 0 ? { ...M, faces: M.faces.map((f) => [...f].reverse()) } : M;
}

/** Caixa de cantos retos ou chanfrados (`chanfro` em mm): móvel, chapa, tela. Tela e adesivo: 3 mm de espessura, encostados na frente da parte. */
function caixa(nome, material, x0, x1, y0, y1, z0, z1, chanfro = 0) {
  const f = chanfro, pontos = {}, faces = [], X = [x0, x1], Y = [y0, y1], Z = [z0, z1], s = [1, -1], id = (...i) => `${nome}_${i.join('')}`;
  if (!f) {
    for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) pontos[id(i, j, k)] = [X[i], Y[j], Z[k]].map(m);
    faces.push([id(0, 0, 0), id(0, 0, 1), id(0, 1, 1), id(0, 1, 0)], [id(1, 0, 0), id(1, 1, 0), id(1, 1, 1), id(1, 0, 1)], [id(0, 0, 0), id(1, 0, 0), id(1, 0, 1), id(0, 0, 1)], [id(0, 1, 0), id(0, 1, 1), id(1, 1, 1), id(1, 1, 0)], [id(0, 0, 0), id(0, 1, 0), id(1, 1, 0), id(1, 0, 0)], [id(0, 0, 1), id(1, 0, 1), id(1, 1, 1), id(0, 1, 1)]);
  } else {
    /* cada canto vira três pontos, um por face */
    const p = (i, j, k, e) => id(i, j, k, 'xyz'[e]);
    for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) for (const e of [0, 1, 2]) pontos[p(i, j, k, e)] = [X[i] + (e === 0 ? 0 : f * s[i]), Y[j] + (e === 1 ? 0 : f * s[j]), Z[k] + (e === 2 ? 0 : f * s[k])].map(m);
    const quad = (e, a) => { const v = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([b, c]) => { const q = [0, 0, 0]; q[e] = a; q[(e + 1) % 3] = b; q[(e + 2) % 3] = c; return p(...q, e); }); return a ? v : v.reverse(); };
    for (const e of [0, 1, 2]) for (const a of [0, 1]) faces.push(quad(e, a));
    for (const e of [0, 1, 2]) { const u = (e + 1) % 3, w = (e + 2) % 3; for (const b of [0, 1]) for (const c of [0, 1]) { const q = (a) => { const r = [0, 0, 0]; r[e] = a; r[u] = b; r[w] = c; return r; }; const v = [p(...q(0), u), p(...q(1), u), p(...q(1), w), p(...q(0), w)]; faces.push((b + c) % 2 ? v : v.reverse()); } }
    for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) { const v = [0, 1, 2].map((e) => p(i, j, k, e)); faces.push((i + j + k) % 2 ? v : v.reverse()); }
  }
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}

/** Forma redonda em pé: `perfil` é [raio, altura] de baixo para cima, no eixo que passa por (x, z). */
function torno(nome, material, perfil, x, z, n = 12) {
  const pontos = {}, faces = [], q = (j, i) => `${nome}_${j}_${(i + n) % n}`, fim = perfil.length - 1;
  perfil.forEach(([r, y], j) => { for (let i = 0; i < n; i++) { const w = 2 * Math.PI * i / n, R = Math.max(r, 0.5); pontos[q(j, i)] = [x + R * Math.sin(w), y, z + R * Math.cos(w)].map(m); } });
  for (let j = 0; j < fim; j++) for (let i = 0; i < n; i++) faces.push([q(j, i), q(j, i + 1), q(j + 1, i + 1), q(j + 1, i)]);
  faces.push(Array.from({ length: n }, (_, i) => q(0, n - 1 - i)), Array.from({ length: n }, (_, i) => q(fim, i)));
  lista.push({ nome, material, liso: 50, pontos, faces, vincos: [] });
}

export const TABELA = {
  altura: 915,
  roda: { x: 298, y: 300, z: -150, raio: 287, pneu: 13, aro: 262, raios: 8 },
  lado: { x: 232, tubo: 11, banco: 470, eixo: 300 },
  rodinha: { z: 190, raio: 52, pneu: 11 },
  banco: { largura: 436, fundo: 410, z: 12 },
};

function montar(T) {
  const { roda: R, lado: L, rodinha: K, banco: B } = T;
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
    const x = s * L.x, X = s * R.x;
    argola(`pneu${k}`, 'mod-grafite', X, R.y, R.z, R.raio, R.pneu, 24, 4);
    argola(`aro${k}`, 'mod-aco', s * 322, R.y, R.z, R.aro, 6, 24, 3);
    tubo(`cubo${k}`, 'mod-aco', [[x, R.y, R.z], [s * 312, R.y, R.z]], 24, { lados: 10, u: [0, 1, 0] });
    for (let i = 0; i < R.raios; i++) { const a = 2 * Math.PI * (i + 0.5) / R.raios, C = Math.cos(a), S = Math.sin(a); tubo(`raio${k}${i}`, 'mod-aco', [[X, R.y + 16 * S, R.z + 16 * C], [X, R.y + (R.raio - 6) * S, R.z + (R.raio - 6) * C]], 3.2, { lados: 3 }); }
    for (let i = 0; i < 4; i++) { const a = Math.PI * (i + 0.5) / 2, C = Math.cos(a), S = Math.sin(a), r = R.aro - 2; tubo(`pino${k}${i}`, 'mod-aco', [[X, R.y + (r + 14) * S, R.z + (r + 14) * C], [s * 322, R.y + r * S, R.z + r * C]], 4, { lados: 3, u: [0, -S, C].map((v, j) => (j ? [0, C, -S][j] : 0)) }); }
    tubo(`costas${k}`, 'mod-aco', [[x, L.eixo, -205], [x, L.banco, -205], [x, 895, -245], [x, 895, -330]], L.tubo, { dobra: [200, 45] });
    tubo(`punho${k}`, 'mod-grafite', [[x, 895, -318], [x, 895, -425]], 17, { lados: 8 });
    tubo(`trilho${k}`, 'mod-aco', [[x, L.banco, -205], [x, L.banco, 250], [x, 135, 345]], L.tubo, { dobra: 70 });
    tubo(`baixo${k}`, 'mod-aco', [[x, L.eixo, -205], [x, L.eixo, K.z]], L.tubo);
    tubo(`garfo${k}`, 'mod-aco', [[x, L.banco, K.z], [x, 165, K.z], [x - s * 30, 125, K.z - 14], [x - s * 30, 60, K.z - 30]], 9, { dobra: 14 });
    argola(`rodinha${k}`, 'mod-grafite', x, 63, K.z - 30, K.raio, K.pneu, 12, 4);
    tubo(`miolo${k}`, 'mod-aco', [[x - s * 34, 63, K.z - 30], [x + s * 8, 63, K.z - 30]], 44, { lados: 12, u: [0, 1, 0] });
    tubo(`braco${k}`, 'mod-aco', [[x, L.banco, 165], [x, 690, 165], [x, 690, -226]], 9, { dobra: 55 });
    coxim(`apoio${k}`, 'mod-grafite', 24, 135, [[8, 0], [0, 8], [0, 20], [9, 30]], (u, v, h) => [x + u, 696 + h, -10 + v], { n: 12 });
    coxim(`pedal${k}`, 'mod-grafite', 104, 82, [[4, 0], [0, 5], [0, 13], [6, 18]], (u, v, h) => [s * 131 + u, 122 + h + v * 0.12, 385 + v], { n: 12 });
  }
  tubo('cruzA', 'mod-aco', [[-L.x, L.eixo, 20], [L.x, L.banco - 4, 20]], 8, { u: [0, 0, 1] });
  tubo('cruzB', 'mod-aco', [[L.x, L.eixo, 40], [-L.x, L.banco - 4, 40]], 8, { u: [0, 0, 1] });
  const cava = (u, v) => 12 * Math.max(0, 1 - (u / 218) ** 2) * Math.max(0, 1 - (v / 205) ** 2);
  coxim('assento', 'mod-azul', B.largura / 2, B.fundo / 2, [[90, 0], [16, 2], [0, 16], [0, 40], [14, 56], [90, 62]], (u, v, h) => [u, 462 + h - cava(u, v), B.z + v]);
  /* encosto de pano: afunda no meio e acompanha a inclinação dos tubos */
  coxim('encosto', 'mod-azul', 228, 175, [[90, 0], [12, 2], [0, 10], [0, 20], [12, 30], [90, 33]], (u, v, h) => { const y = 700 + v; return [u, y, -205 - (y - 470) * 0.094 - 14 - 26 * (1 - (u / 228) ** 2) + h]; });
}
export function derivar(T) { lista.length = 0; montar(T); return lista.map(virar); }

export function gerarPassos(T) {
  return derivar(T).flatMap((M, i) => {
    const id = i + 1, sel = { origem: { op: 'subdivisao', id } };
    return [
      ['subdivisao', { origemId: id, vertices: Object.keys(M.pontos), faces: M.faces, niveis: 0, liso: M.liso, ...(M.vincos.length ? { vincos: M.vincos } : {}), ...(M.grupos ? { grupos: M.grupos } : {}) }],
      ['parte', { nome: M.nome, sel }],
      ...(M.grupos ? M.grupos.map((g) => ['material', { sel: { origem: { op: 'subdivisao', id, parte: g.nome } }, usa: g.nome }]) : [['material', { sel, usa: M.material }]]),
    ];
  });
}

/* Encaixes de propósito: a ponta de uma parte entra na outra, escondida. */
const CONTATOS = [
  ['apoioD', 'bracoD', 8, 'o apoio macio assenta no tubo do braço'],
  ['apoioE', 'bracoE', 8, 'o apoio macio assenta no tubo do braço'],
  ['aroD', 'pinoD0', 12, 'o pino liga o aro de mão à roda'],
  ['aroD', 'pinoD1', 12, 'o pino liga o aro de mão à roda'],
  ['aroD', 'pinoD2', 12, 'o pino liga o aro de mão à roda'],
  ['aroD', 'pinoD3', 12, 'o pino liga o aro de mão à roda'],
  ['aroE', 'pinoE0', 12, 'o pino liga o aro de mão à roda'],
  ['aroE', 'pinoE1', 12, 'o pino liga o aro de mão à roda'],
  ['aroE', 'pinoE2', 12, 'o pino liga o aro de mão à roda'],
  ['aroE', 'pinoE3', 12, 'o pino liga o aro de mão à roda'],
  ['assento', 'cruzA', 19, 'o xis dobrável liga os dois lados da armação'],
  ['assento', 'cruzB', 19, 'o xis dobrável liga os dois lados da armação'],
  ['baixoD', 'costasD', 15, 'os tubos da armação se encontram soldados'],
  ['baixoD', 'cruzB', 19, 'o xis dobrável liga os dois lados da armação'],
  ['baixoD', 'cuboD', 14, 'o cubo da roda prende na armação'],
  ['baixoD', 'garfoD', 23, 'a rodinha gira presa no garfo dela'],
  ['baixoE', 'costasE', 15, 'os tubos da armação se encontram soldados'],
  ['baixoE', 'cruzA', 16, 'o xis dobrável liga os dois lados da armação'],
  ['baixoE', 'cuboE', 16, 'o cubo da roda prende na armação'],
  ['baixoE', 'garfoE', 23, 'a rodinha gira presa no garfo dela'],
  ['bracoD', 'costasD', 21, 'os tubos da armação se encontram soldados'],
  ['bracoD', 'encosto', 9, 'o encosto prende nos tubos de trás'],
  ['bracoD', 'trilhoD', 15, 'os tubos da armação se encontram soldados'],
  ['bracoE', 'costasE', 21, 'os tubos da armação se encontram soldados'],
  ['bracoE', 'encosto', 7, 'o encosto prende nos tubos de trás'],
  ['bracoE', 'trilhoE', 15, 'os tubos da armação se encontram soldados'],
  ['costasD', 'encosto', 11, 'o encosto prende nos tubos de trás'],
  ['costasD', 'punhoD', 17, 'o punho de borracha veste a ponta do tubo'],
  ['costasD', 'trilhoD', 15, 'os tubos da armação se encontram soldados'],
  ['costasE', 'encosto', 9, 'o encosto prende nos tubos de trás'],
  ['costasE', 'punhoE', 17, 'o punho de borracha veste a ponta do tubo'],
  ['costasE', 'trilhoE', 15, 'os tubos da armação se encontram soldados'],
  ['cruzA', 'trilhoD', 19, 'o xis dobrável liga os dois lados da armação'],
  ['cruzB', 'trilhoE', 16, 'o xis dobrável liga os dois lados da armação'],
  ['cuboD', 'raioD0', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboD', 'raioD1', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboD', 'raioD2', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboD', 'raioD3', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboD', 'raioD4', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboD', 'raioD5', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboD', 'raioD6', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboD', 'raioD7', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboE', 'raioE0', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboE', 'raioE1', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboE', 'raioE2', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboE', 'raioE3', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboE', 'raioE4', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboE', 'raioE5', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboE', 'raioE6', 10, 'o raio da roda vai do cubo ao pneu'],
  ['cuboE', 'raioE7', 10, 'o raio da roda vai do cubo ao pneu'],
  ['garfoD', 'mioloD', 46, 'a rodinha gira presa no garfo dela'],
  ['garfoD', 'trilhoD', 23, 'a rodinha gira presa no garfo dela'],
  ['garfoE', 'mioloE', 47, 'a rodinha gira presa no garfo dela'],
  ['garfoE', 'trilhoE', 23, 'a rodinha gira presa no garfo dela'],
  ['mioloD', 'rodinhaD', 24, 'a rodinha gira presa no garfo dela'],
  ['mioloE', 'rodinhaE', 24, 'a rodinha gira presa no garfo dela'],
  ['pedalD', 'trilhoD', 18, 'o tubo da perna entra no pedal'],
  ['pedalE', 'trilhoE', 15, 'o tubo da perna entra no pedal'],
  ['pinoD0', 'pneuD', 20, 'o pino liga o aro de mão à roda'],
  ['pinoD1', 'pneuD', 20, 'o pino liga o aro de mão à roda'],
  ['pinoD2', 'pneuD', 20, 'o pino liga o aro de mão à roda'],
  ['pinoD3', 'pneuD', 20, 'o pino liga o aro de mão à roda'],
  ['pinoE0', 'pneuE', 20, 'o pino liga o aro de mão à roda'],
  ['pinoE1', 'pneuE', 20, 'o pino liga o aro de mão à roda'],
  ['pinoE2', 'pneuE', 20, 'o pino liga o aro de mão à roda'],
  ['pinoE3', 'pneuE', 20, 'o pino liga o aro de mão à roda'],
  ['pneuD', 'raioD0', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuD', 'raioD1', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuD', 'raioD2', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuD', 'raioD3', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuD', 'raioD4', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuD', 'raioD5', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuD', 'raioD6', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuD', 'raioD7', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuE', 'raioE0', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuE', 'raioE1', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuE', 'raioE2', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuE', 'raioE3', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuE', 'raioE4', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuE', 'raioE5', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuE', 'raioE6', 10, 'o raio da roda vai do cubo ao pneu'],
  ['pneuE', 'raioE7', 10, 'o raio da roda vai do cubo ao pneu'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-cadeira-de-rodas', desc: 'cadeira de rodas com armação de tubo, rodas de raios, pneu fino, assento e encosto macios' },
  PARAMS: TABELA,
  MATERIAIS: {
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'cadeira de rodas com armação de tubo, rodas de raios, pneu fino, assento e encosto macios',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
