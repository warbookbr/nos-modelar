/* jp-raio-x-de-parede — suporte vertical de raio X do tórax com painel regulável, apoio de queixo e pegadores curvos.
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

export const TABELA = { altura: 2000, painel: { meia: 250, y0: 1120, y1: 1640 } };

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

function montar(T) {
  const { meia: P, y0, y1 } = T.painel, meio = (y0 + y1) / 2;
  coxim('base', 'mod-grafite', 345, 222, [[0, 0], [12, 34]], (u, v, h) => [u, h, 224 + v], { n: 12, e: 5 });
  for (const s of [-1, 1]) coxim(`pegada${s > 0 ? 'D' : 'E'}`, 'mod-azul', 46, 112, [[0, 0], [2, 5]], (u, v, h) => [s * 105 + u * (1 + 0.16 * v / 112) + s * v * 0.12, 33 + h, 300 + v], { n: 8, e: 2.4 });
  caixa('coluna', 'mod-branco', -85, 85, 30, 2000, 0, 100, 16);
  caixa('guiaA', 'mod-aco', -30, 30, 130, meio - 125, 99, 106);
  caixa('guiaB', 'mod-aco', -30, 30, meio + 125, 1950, 99, 106);
  caixa('carro', 'mod-grafite', -125, 125, meio - 130, meio + 130, 60, 165);
  caixa('painel', 'mod-branco', -P, P, y0, y1, 160, 245, 26);
  caixa('chapa', 'mod-grafite', -205, 205, y0 + 80, y1 - 35, 244, 248);
  const a = 170, c = meio + 22, b = 170, q = 60;
  fita('marca', 'tela-ceu', [[[-a, c + b - q], [-a, c + b], [-a + q, c + b]], [[a, c + b - q], [a, c + b], [a - q, c + b]], [[-a, c - b + q], [-a, c - b], [-a + q, c - b]], [[a, c - b + q], [a, c - b], [a - q, c - b]], [[-70, c], [70, c]], [[0, c - 70], [0, c + 70]]], 9, 247.5, 252);
  caixa('luz', 'tela-verde', -200, -165, y0 + 32, y0 + 56, 244, 249);
  ['mod-azul', 'mod-cinza'].forEach((cor, i) => caixa(`botao${i}`, cor, -145 + i * 50, -110 + i * 50, y0 + 32, y0 + 56, 244, 249));
  /* apoio de queixo: almofada com a cava do meio */
  caixa('haste', 'mod-aco', -40, 40, y1 - 10, y1 + 26, 180, 225);
  coxim('queixo', 'mod-azul', 135, 52, [[10, 0], [0, 10], [0, 34], [12, 46]], (u, v, h) => [u, y1 + 20 + h + 34 * (u / 135) ** 2, 215 + v], { n: 12, e: 4 });
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
    tubo(`pegador${k}`, 'mod-aco', [[P - 20, 0, 200], [300, 0, 205], [330, 0, 245], [330, 0, 370], [330, 50, 425], [330, 300, 425], [330, 300, 370], [330, 300, 245], [300, 300, 205], [P - 20, 300, 200]].map(([x, y, z], i) => [s * x, y0 + 110 + (i === 5 ? 250 : y), z]), 13, { lados: 4, u: [0, 1, 0] });
    tubo(`punho${k}`, 'mod-grafite', [[s * 330, meio - 72, 425], [s * 330, meio + 72, 425]], 20, { lados: 6 });
  }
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
  ['base', 'coluna', 9, 'a base recebe a coluna e as marcas dos pés'],
  ['base', 'pegadaD', 6, 'a base recebe a coluna e as marcas dos pés'],
  ['base', 'pegadaE', 6, 'a base recebe a coluna e as marcas dos pés'],
  ['botao0', 'painel', 6, 'o desenho fica na frente do painel'],
  ['botao1', 'painel', 6, 'o desenho fica na frente do painel'],
  ['carro', 'coluna', 45, 'o painel corre preso na coluna'],
  ['carro', 'guiaA', 10, 'o painel corre preso na coluna'],
  ['carro', 'guiaB', 10, 'o painel corre preso na coluna'],
  ['carro', 'painel', 10, 'o painel corre preso na coluna'],
  ['chapa', 'marca', 6, 'o desenho fica na frente do painel'],
  ['chapa', 'painel', 6, 'o desenho fica na frente do painel'],
  ['coluna', 'guiaA', 6, 'o painel corre preso na coluna'],
  ['coluna', 'guiaB', 6, 'o painel corre preso na coluna'],
  ['haste', 'painel', 15, 'o apoio de queixo prende no alto do painel'],
  ['haste', 'queixo', 11, 'o apoio de queixo prende no alto do painel'],
  ['luz', 'painel', 6, 'o desenho fica na frente do painel'],
  ['painel', 'pegadorD', 26, 'o pegador curvo prende na lateral do painel'],
  ['painel', 'pegadorE', 26, 'o pegador curvo prende na lateral do painel'],
  ['pegadorD', 'punhoD', 32, 'o pegador curvo prende na lateral do painel'],
  ['pegadorE', 'punhoE', 32, 'o pegador curvo prende na lateral do painel'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-raio-x-de-parede', desc: 'suporte vertical de raio X do tórax com painel regulável, apoio de queixo e pegadores curvos' },
  PARAMS: TABELA,
  MATERIAIS: {
    'luz': { tipo: 'liso', cor: '#FFE9B0' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'suporte vertical de raio X do tórax com painel regulável, apoio de queixo e pegadores curvos',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
