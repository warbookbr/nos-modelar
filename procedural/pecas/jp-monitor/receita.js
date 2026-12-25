/* jp-monitor — monitor cardíaco em pedestal com rodinhas, tela de batimentos, cesto de arame e cabos com sensores.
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

export const TABELA = { altura: 1500, pes: { quantos: 5, raio: 194 }, z: 215 };

/** Traço em relevo no plano xy: cada linha vira uma tira de `larg`, de z0 a z1. */
function fita(nome, material, linhas, larg, z0, z1, mapa = (x, y, z) => [x, y, z]) {
  const pontos = {}, faces = [], rumo = (a, b) => { const c = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / c, (b[1] - a[1]) / c]; };
  linhas.forEach((pts, l) => {
    const q = (i, k) => `${nome}_${l}_${i}_${k % 4}`, n = pts.length;
    pts.forEach((p, i) => {
      const B = rumo(...(i < n - 1 ? [p, pts[i + 1]] : [pts[i - 1], p])), A = i ? rumo(pts[i - 1], p) : B, s = [-(A[1] + B[1]), A[0] + B[0]], c = Math.hypot(...s) || 1, N = [s[0] / c, s[1] / c];
      const w = larg / 2 / Math.max(0.5, N[1] * A[0] - N[0] * A[1]);
      [[w, z0], [w, z1], [-w, z1], [-w, z0]].forEach(([d, z], k) => { pontos[q(i, k)] = mapa(p[0] + d * N[0], p[1] + d * N[1], z).map(m); });
    });
    for (let i = 0; i + 1 < n; i++) for (let k = 0; k < 4; k++) faces.push([q(i, k), q(i + 1, k), q(i + 1, k + 1), q(i, k + 1)]);
    faces.push([0, 1, 2, 3].map((k) => q(0, k)), [3, 2, 1, 0].map((k) => q(n - 1, k)));
  });
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}

/** Cabo solto: passa por todos os pontos com `n` pedaços macios entre cada par. */
function curva(p, n = 3) {
  const r = [];
  for (let i = 0; i + 1 < p.length; i++) { const [a, b, c, d] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]]; for (let k = 0; k < n; k++) { const t = k / n; r.push([0, 1, 2].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3))); } }
  return [...r, p.at(-1)];
}

/** Batimento do coração: `n` batidas de `passo` mm a partir de (x, y), com o pico em `alto`. */
const batida = (x, y, passo, alto, n) => [...Array.from({ length: n }, (_, i) => [[0, 0], [0.3, 0], [0.37, -0.16], [0.46, 1], [0.56, -0.4], [0.63, 0], [0.75, 0.24], [0.87, 0]].map(([a, b]) => [x + (i + a) * passo, y + b * alto])).flat(), [x + n * passo, y]];

function montar(T) {
  const Z = T.z;
  torno('miolo', 'mod-grafite', [[44, 52], [44, 84], [26, 104]], 0, Z, 6);
  for (let k = 0; k < T.pes.quantos; k++) {
    const a = 2 * Math.PI * k / T.pes.quantos + Math.PI / 10, C = Math.cos(a), N = Math.sin(a), R = T.pes.raio, em = (r, l, y) => [r * C - l * N, y, Z + r * N + l * C];
    tubo(`pe${k}`, 'mod-cinza', [em(24, 0, 72), em(R + 8, 0, 51)], 17, { lados: 4, u: [-N, 0, C] });
    tubo(`rodinha${k}`, 'mod-grafite', [em(R - 6, -14, 22), em(R - 6, 14, 22)], 25, { lados: 6, u: [0, 1, 0] });
  }
  tubo('coluna', 'mod-aco', [[0, 95, Z], [0, 1180, Z]], 17, { lados: 8 });
  /* monitor */
  caixa('costas', 'mod-cinza', -120, 120, 1200, 1420, 120, 176);
  caixa('corpo', 'mod-branco', -188, 188, 1165, 1462, 170, 300, 20);
  caixa('moldura', 'mod-grafite', -170, 170, 1212, 1446, 299, 304);
  caixa('tela', 'tela-noite', -160, 160, 1222, 1436, 303, 307);
  fita('traco', 'tela-verde', [batida(-150, 1362, 105, 58, 2)], 7, 306.5, 311);
  const seno = (y, h, n, p) => Array.from({ length: n }, (_, i) => [-150 + 210 * i / (n - 1), y + h * p[i % p.length]]);
  fita('ondaA', 'tela-ceu', [seno(1294, 26, 10, [0, 1, 0.35])], 6, 306.5, 310);
  fita('ondaB', 'tela-amarelo', [seno(1242, 18, 9, [0, 0.8, 1, 0.2])], 6, 306.5, 310);
  [['tela-verde', 1366, 1424], ['tela-ceu', 1298, 1350], ['tela-amarelo', 1234, 1282]].forEach(([c, a, b], i) => caixa(`valor${i}`, c, 84, 148, a, b, 306.5, 310));
  ['posto-vermelho', 'mod-azul', 'mod-verde'].forEach((c, i) => caixa(`botao${i}`, c, 60 + i * 38, 86 + i * 38, 1180, 1200, 299, 306));
  tubo('alca', 'mod-grafite', [[-100, 1452, 225], [-98, 1474, 225], [-78, 1490, 225], [78, 1490, 225], [98, 1474, 225], [100, 1452, 225]], 12, { lados: 4, u: [0, 0, 1] });
  /* cesto de arame */
  const X = 165, y0 = 650, y1 = 780, z0 = Z + 14, z1 = 425, volta = (y, r) => [[-X + r, y, z0], [X - r, y, z0], [X - r, y, z1 - r], [-X + r, y, z1 - r]];
  tubo('aroCestoA', 'mod-aco', volta(y1, 0), 7, { lados: 4, fechado: true, u: [0, 1, 0] });
  tubo('aroCestoB', 'mod-aco', volta(y0, 22), 5, { lados: 3, fechado: true, u: [0, 1, 0] });
  [-85, 0, 85].forEach((x, i) => tubo(`arame${i}`, 'mod-aco', [[x, y1, z1], [x * 0.87, y0, z1 - 22], [x * 0.87, y0, z0]], 4, { lados: 3 }));
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) [z0 + 60, z0 + 135].forEach((z, i) => tubo(`arameL${k}${i}`, 'mod-aco', [[s * X, y1, z], [s * (X - 22), y0, z]], 4, { lados: 3, u: [0, 0, 1] }));
  /* gancho e cabos com sensor */
  tubo('gancho', 'mod-aco', [[-168, 1090, Z + 21], [168, 1090, Z + 21]], 8, { lados: 5, u: [0, 1, 0] });
  [['posto-vermelho', -120, 925, 985], ['mod-verde', -55, 865, 1010], ['mod-azul', 75, 900, 960]].forEach(([c, x, fim, fundo], i) => {
    const s = i < 2 ? -1 : 1, z = Z + 33 - (i % 2) * 4;
    tubo(`cabo${i}`, c, curva([[s * 182, 1215 + (i % 2) * 40, z], [s * (200 - 20 * i % 40), fundo + 20, z], [(x + s * 170) / 2, fundo, z], [x + s * 4, 1088, z], [x - s * 12, 1088, z], [x - s * 14, fim, z]], 2), 5, { lados: 3, u: [0, 0, 1] });
    coxim(`sensor${i}`, 'mod-branco', 27, 27, [[0, 0], [5, 15]], (u, v, h) => [x - s * 14 + u, fim - 18 + v, z - 8 + h], { n: 6, e: 2 });
    caixa(`bolinha${i}`, c, x - s * 14 - 10, x - s * 14 + 10, fim - 28, fim - 8, z + 6, z + 12);
  });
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
  ['alca', 'corpo', 16, 'a parte prende na coluna ou no monitor'],
  ['arame0', 'aroCestoA', 11, 'os arames do cesto são soldados'],
  ['arame0', 'aroCestoB', 11, 'os arames do cesto são soldados'],
  ['arame1', 'aroCestoA', 11, 'os arames do cesto são soldados'],
  ['arame1', 'aroCestoB', 11, 'os arames do cesto são soldados'],
  ['arame1', 'coluna', 7, 'os arames do cesto são soldados'],
  ['arame2', 'aroCestoA', 10, 'os arames do cesto são soldados'],
  ['arame2', 'aroCestoB', 11, 'os arames do cesto são soldados'],
  ['arameLD0', 'aroCestoA', 11, 'os arames do cesto são soldados'],
  ['arameLD0', 'aroCestoB', 8, 'os arames do cesto são soldados'],
  ['arameLD1', 'aroCestoA', 11, 'os arames do cesto são soldados'],
  ['arameLD1', 'aroCestoB', 8, 'os arames do cesto são soldados'],
  ['arameLE0', 'aroCestoA', 11, 'os arames do cesto são soldados'],
  ['arameLE0', 'aroCestoB', 8, 'os arames do cesto são soldados'],
  ['arameLE1', 'aroCestoA', 11, 'os arames do cesto são soldados'],
  ['arameLE1', 'aroCestoB', 8, 'os arames do cesto são soldados'],
  ['aroCestoA', 'coluna', 12, 'os arames do cesto são soldados'],
  ['aroCestoB', 'coluna', 11, 'os arames do cesto são soldados'],
  ['bolinha0', 'sensor0', 6, 'o cabo pende do gancho com o sensor na ponta'],
  ['bolinha1', 'sensor1', 6, 'o cabo pende do gancho com o sensor na ponta'],
  ['bolinha2', 'sensor2', 6, 'o cabo pende do gancho com o sensor na ponta'],
  ['botao0', 'corpo', 6, 'fica na frente da tela do monitor'],
  ['botao1', 'corpo', 6, 'fica na frente da tela do monitor'],
  ['botao2', 'corpo', 6, 'fica na frente da tela do monitor'],
  ['cabo0', 'cabo1', 8, 'o cabo pende do gancho com o sensor na ponta'],
  ['cabo0', 'corpo', 12, 'o cabo pende do gancho com o sensor na ponta'],
  ['cabo0', 'gancho', 6, 'o cabo pende do gancho com o sensor na ponta'],
  ['cabo0', 'sensor0', 12, 'o cabo pende do gancho com o sensor na ponta'],
  ['cabo1', 'corpo', 12, 'o cabo pende do gancho com o sensor na ponta'],
  ['cabo1', 'gancho', 10, 'o cabo pende do gancho com o sensor na ponta'],
  ['cabo1', 'sensor1', 12, 'o cabo pende do gancho com o sensor na ponta'],
  ['cabo2', 'corpo', 12, 'o cabo pende do gancho com o sensor na ponta'],
  ['cabo2', 'gancho', 6, 'o cabo pende do gancho com o sensor na ponta'],
  ['cabo2', 'sensor2', 12, 'o cabo pende do gancho com o sensor na ponta'],
  ['coluna', 'corpo', 20, 'a parte prende na coluna ou no monitor'],
  ['coluna', 'gancho', 7, 'a parte prende na coluna ou no monitor'],
  ['coluna', 'miolo', 14, 'o pé sai do miolo da base'],
  ['corpo', 'costas', 11, 'a parte prende na coluna ou no monitor'],
  ['corpo', 'moldura', 6, 'fica na frente da tela do monitor'],
  ['miolo', 'pe0', 25, 'o pé sai do miolo da base'],
  ['miolo', 'pe1', 26, 'o pé sai do miolo da base'],
  ['miolo', 'pe2', 25, 'o pé sai do miolo da base'],
  ['miolo', 'pe3', 37, 'o pé sai do miolo da base'],
  ['miolo', 'pe4', 37, 'o pé sai do miolo da base'],
  ['moldura', 'tela', 6, 'fica na frente da tela do monitor'],
  ['ondaA', 'tela', 6, 'fica na frente da tela do monitor'],
  ['ondaB', 'tela', 6, 'fica na frente da tela do monitor'],
  ['pe0', 'rodinha0', 10, 'o pé sai do miolo da base'],
  ['pe1', 'rodinha1', 10, 'o pé sai do miolo da base'],
  ['pe2', 'rodinha2', 10, 'o pé sai do miolo da base'],
  ['pe3', 'rodinha3', 10, 'o pé sai do miolo da base'],
  ['pe4', 'rodinha4', 10, 'o pé sai do miolo da base'],
  ['tela', 'traco', 6, 'fica na frente da tela do monitor'],
  ['tela', 'valor0', 6, 'fica na frente da tela do monitor'],
  ['tela', 'valor1', 6, 'fica na frente da tela do monitor'],
  ['tela', 'valor2', 6, 'fica na frente da tela do monitor'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-monitor', desc: 'monitor cardíaco em pedestal com rodinhas, tela de batimentos, cesto de arame e cabos com sensores' },
  PARAMS: TABELA,
  MATERIAIS: {
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'monitor cardíaco em pedestal com rodinhas, tela de batimentos, cesto de arame e cabos com sensores',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
