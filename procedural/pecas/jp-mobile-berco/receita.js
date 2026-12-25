/* jp-mobile-berco — móbile de berço pendurado do teto, com argola e lua, estrela, nuvem e bolinhas em fios.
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

export const TABELA = { altura: 600, argola: { y: -262, raio: 224 } };

function montar(T) {
  const { y: Y, raio: R } = T.argola;
  torno('teto', 'mod-branco', [[20, -34], [52, -20], [56, 0]], 0, 0, 12);
  tubo('cordao', 'mod-branco', [[0, -28, 0], [0, -150, 0]], 4, { lados: 4, u: [1, 0, 0] });
  torno('conta', 'rotulo-amarelo', [[10, -176], [24, -160], [10, -142]], 0, 0, 8);
  laco('argola', 'mod-madeira', 20, 4, 11, (w) => [[R * Math.cos(w), Y, R * Math.sin(w)], [Math.cos(w), 0, Math.sin(w)], [0, 1, 0]]);
  /* cada enfeite olha para fora, na volta da argola */
  const pontas = [-330, -500, -345, -455, -330].map((y, i) => ({ y, a: 2 * Math.PI * i / 5 + Math.PI / 2 }));
  const em = (i, baixo) => (u, v, h) => { const { y, a } = pontas[i], C = Math.cos(a), S = Math.sin(a); return [(R + h) * C + u * S, y - baixo + v, (R + h) * S - u * C]; };
  pontas.forEach(({ y, a }, i) => {
    const C = Math.cos(a), S = Math.sin(a);
    tubo(`fioA${i}`, 'mod-branco', [[18 * C, -161, 18 * S], [R * C, Y + 4, R * S]], 3, { lados: 3, u: [0, 1, 0] });
    tubo(`fioB${i}`, 'mod-branco', [[R * C, Y - 4, R * S], [R * C, y - 8, R * S]], 3, { lados: 3, u: [1, 0, 0] });
  });
  /* estrela facetada de cinco pontas */
  const estrela = (nome, cor, lugar, r) => { const pontos = { [`${nome}_f`]: lugar(0, 0, 24).map(m), [`${nome}_t`]: lugar(0, 0, -24).map(m) }, faces = [], q = (k) => `${nome}_${k % 10}`; for (let k = 0; k < 10; k++) { const w = Math.PI * k / 5 + Math.PI / 2, d = k % 2 ? r * 0.52 : r; pontos[q(k)] = lugar(d * Math.cos(w), d * Math.sin(w), 0).map(m); faces.push([q(k), q(k + 1), `${nome}_f`], [q(k + 1), q(k), `${nome}_t`]); } lista.push({ nome, material: cor, liso: 20, pontos, faces, vincos: [] }); };
  estrela('estrela', 'rotulo-amarelo', em(0, 60), 70);
  /* lua: fatia entre dois arcos, gordinha no meio */
  { const n = 7, l = em(1, 48), pontos = {}, faces = [], q = (i, k) => `lua_${i}_${k}`; for (let i = 0; i <= n; i++) { const w = -2.2 + 4.4 * i / n + Math.PI, t = Math.sin(Math.PI * i / n), x = 52 * Math.cos(w), y = 52 * Math.sin(w), g = 5 + 40 * t, d = 4 + 13 * t; [[1, 0], [1 - g / 104, d], [1 - g / 52, 0], [1 - g / 104, -d]].forEach(([f, h], k) => { pontos[q(i, k)] = l(12 + x * f, y * f, h).map(m); }); if (i < n) for (let k = 0; k < 4; k++) faces.push([q(i, k), q(i + 1, k), q(i + 1, (k + 1) % 4), q(i, (k + 1) % 4)]); } faces.push([3, 2, 1, 0].map((k) => q(0, k)), [0, 1, 2, 3].map((k) => q(n, k))); lista.push({ nome: 'lua', material: 'rotulo-creme', liso: 60, pontos, faces, vincos: [] }); }
  /* nuvem: três gomos em cima, base reta */
  const gomo = [[-66, -22], [66, -22], [80, -2], [70, 18], [46, 20], [34, 42], [6, 50], [-20, 38], [-32, 18], [-60, 20], [-78, 0]];
  { const l = em(2, 48), pontos = { nuvem_f: l(0, 6, 26).map(m), nuvem_t: l(0, 6, -26).map(m) }, faces = [], n = gomo.length, q = (j, i) => `nuvem_${j}_${i % n}`; gomo.forEach(([u, v], i) => [-1, 1].forEach((s, j) => { pontos[q(j, i)] = l(u, v, 15 * s).map(m); })); for (let i = 0; i < n; i++) faces.push([q(0, i), q(0, i + 1), q(1, i + 1), q(1, i)], [q(1, i), q(1, i + 1), 'nuvem_f'], [q(0, i + 1), q(0, i), 'nuvem_t']); lista.push({ nome: 'nuvem', material: 'mod-branco', liso: 50, pontos, faces, vincos: [] }); }
  const bolinha = (nome, cor, i, r) => { const { y, a } = pontas[i], c = y - r; torno(nome, cor, [[r * 0.42, c - r * 0.9], [r * 0.9, c - r * 0.42], [r * 0.9, c + r * 0.42], [r * 0.42, c + r * 0.9]], R * Math.cos(a), R * Math.sin(a), 8); };
  bolinha('bolaA', 'rotulo-rosa', 3, 38); bolinha('bolaB', 'mod-verde', 4, 38);
}

/** Argola em qualquer plano ou contorno: `f(w)` dá [ponto, direção para fora, direção do eixo]. */
function laco(nome, material, n, lados, r, f) {
  const pontos = {}, faces = [], q = (i, k) => `${nome}_${(i + n) % n}_${(k + lados) % lados}`;
  for (let i = 0; i < n; i++) { const [p, o, e] = f(2 * Math.PI * (i + 0.5) / n); for (let k = 0; k < lados; k++) { const a = 2 * Math.PI * (k + 0.5) / lados; pontos[q(i, k)] = p.map((c, j) => m(c + r * (Math.cos(a) * o[j] + Math.sin(a) * e[j]))); faces.push([q(i, k), q(i + 1, k), q(i + 1, k + 1), q(i, k + 1)]); } }
  lista.push({ nome, material, liso: 80, pontos, faces, vincos: [] });
}

/** Chapinha de contorno convexo [[u, v], ...], de h0 a h1; `lugar(u, v, h)` põe cada ponto na peça. */
function prisma(nome, material, contorno, h0, h1, lugar) {
  const pontos = {}, n = contorno.length, q = (j, i) => `${nome}_${j}_${i % n}`;
  contorno.forEach(([u, v], i) => [h0, h1].forEach((h, j) => { pontos[q(j, i)] = lugar(u, v, h).map(m); }));
  const faces = contorno.map((_, i) => [q(0, i), q(0, i + 1), q(1, i + 1), q(1, i)]);
  faces.push(contorno.map((_, i) => q(0, n - 1 - i)), contorno.map((_, i) => q(1, i)));
  lista.push({ nome, material, liso: 40, pontos, faces, vincos: [] });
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
  ['argola', 'fioA0', 10, 'o fio prende o enfeite na argola'],
  ['argola', 'fioA1', 11, 'o fio prende o enfeite na argola'],
  ['argola', 'fioA2', 11, 'o fio prende o enfeite na argola'],
  ['argola', 'fioA3', 11, 'o fio prende o enfeite na argola'],
  ['argola', 'fioA4', 11, 'o fio prende o enfeite na argola'],
  ['argola', 'fioB0', 9, 'o fio prende o enfeite na argola'],
  ['argola', 'fioB1', 9, 'o fio prende o enfeite na argola'],
  ['argola', 'fioB2', 9, 'o fio prende o enfeite na argola'],
  ['argola', 'fioB3', 9, 'o fio prende o enfeite na argola'],
  ['argola', 'fioB4', 9, 'o fio prende o enfeite na argola'],
  ['bolaA', 'fioB3', 9, 'o fio prende o enfeite na argola'],
  ['bolaB', 'fioB4', 9, 'o fio prende o enfeite na argola'],
  ['conta', 'cordao', 11, 'a argola pende da peça do teto'],
  ['conta', 'fioA0', 10, 'o fio prende o enfeite na argola'],
  ['conta', 'fioA1', 13, 'o fio prende o enfeite na argola'],
  ['conta', 'fioA2', 15, 'o fio prende o enfeite na argola'],
  ['conta', 'fioA3', 15, 'o fio prende o enfeite na argola'],
  ['conta', 'fioA4', 13, 'o fio prende o enfeite na argola'],
  ['cordao', 'teto', 11, 'a argola pende da peça do teto'],
  ['estrela', 'fioB0', 10, 'o fio prende o enfeite na argola'],
  ['fioB1', 'lua', 10, 'o fio prende o enfeite na argola'],
  ['fioB2', 'nuvem', 10, 'o fio prende o enfeite na argola'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-mobile-berco', desc: 'móbile de berço pendurado do teto, com argola e lua, estrela, nuvem e bolinhas em fios' },
  PARAMS: TABELA,
  MATERIAIS: {
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-madeira': { tipo: 'liso', cor: '#D9B98C' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'móbile de berço pendurado do teto, com argola e lua, estrela, nuvem e bolinhas em fios',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
