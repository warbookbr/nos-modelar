/* jp-trocador — trocador de fraldas com três gavetas, porta, almofada côncava, cesto de fraldas e potinhos.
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

export const TABELA = { altura: 1000, corpo: { x: 530, alto: 770 }, almofada: { x: -150, a: 345, b: 232 } };

function montar(T) {
  const { corpo: K, almofada: A } = T;
  [[-470, 60], [470, 60], [-470, 460], [470, 460]].forEach(([x, z], i) => torno(`pe${i}`, 'mod-madeira', [[18, 0], [30, 96]], x, z, 6));
  caixa('corpo', 'mod-branco', -K.x, K.x, 92, K.alto, 5, 510, 16);
  ['rotulo-rosa', 'rotulo-creme', 'mod-verde'].forEach((cor, i) => {
    const y = 122 + i * 213;
    frente(`gaveta${i}`, cor, -500, 130, y, y + 200, 508, 528, 8);
    for (const [k, x] of [['a', -330], ['b', -40]]) tubo(`bola${i}${k}`, 'mod-madeira', [[x, y + 108, 526], [x, y + 108, 546]], 19, { lados: 5 });
  });
  frente('porta', 'mod-madeira', 145, 500, 122, 748, 508, 528, 8);
  caixa('puxador', 'mod-aco', 178, 192, 370, 510, 527, 542);
  caixa('tampo', 'mod-madeira', -550, 550, K.alto, 800, 0, 545, 8);
  /* painel de trás com ondas de nuvem */
  prisma('encosto', 'mod-branco', [[-545, 798], [545, 798], [545, 872], [450, 906], [360, 945], [220, 985], [90, 1000], [-90, 1000], [-220, 985], [-360, 945], [-450, 906], [-545, 872]], 0, 22, (u, v, h) => [u, v, h]);
  /* almofada côncava: as bordas compridas sobem */
  const sobe = (v) => 0.34 + 0.66 * Math.min(1, Math.abs(v) / (A.b - 46)) ** 2;
  coxim('almofada', 'rotulo-azul', A.a, A.b, [[12, 0], [0, 16], [0, 74], [20, 100], [80, 96], [165, 87]], (u, v, h) => [A.x + u, 800 + (h > 20 ? h * sobe(v) : h), 285 + v], { n: 14 });
  coxim('toalhinha', 'rotulo-creme', 105, 100, [[0, 0], [4, 16]], (u, v, h) => [-330 + u, 826 + h + 22 * (v / 100) ** 2, 285 + v], { n: 8, e: 7 });
  coxim('cesto', 'rotulo-amarelo', 138, 118, [[22, 0], [0, 112], [12, 112], [18, 84]], (u, v, h) => [378 + u, 800 + h, 395 + v], { n: 9 });
  for (let i = 0; i < 3; i++) pano(`fralda${i}`, 'mod-branco', 284 + i * 64, 340 + i * 64, 878, 966 - (i % 2) * 14, 315, 475, 15);
  /* potinhos de creme e frasco de bico */
  torno('poteA', 'rotulo-rosa', [[38, 800], [40, 858]], 280, 130, 8); torno('tampaA', 'mod-branco', [[42, 856], [36, 878]], 280, 130, 8);
  torno('poteB', 'mod-verde', [[36, 800], [38, 838]], 385, 120, 8); torno('tampaB', 'mod-branco', [[40, 836], [34, 856]], 385, 120, 8);
  torno('poteC', 'rotulo-creme', [[34, 800], [36, 900], [10, 930]], 485, 130, 8); caixa('bico', 'mod-azul', 472, 498, 924, 944, 115, 185);
}

/** Chapinha de contorno convexo [[u, v], ...], de h0 a h1; `lugar(u, v, h)` põe cada ponto na peça. */
function prisma(nome, material, contorno, h0, h1, lugar) {
  const pontos = {}, n = contorno.length, q = (j, i) => `${nome}_${j}_${i % n}`;
  contorno.forEach(([u, v], i) => [h0, h1].forEach((h, j) => { pontos[q(j, i)] = lugar(u, v, h).map(m); }));
  const faces = contorno.map((_, i) => [q(0, i), q(0, i + 1), q(1, i + 1), q(1, i)]);
  faces.push(contorno.map((_, i) => q(0, n - 1 - i)), contorno.map((_, i) => q(1, i)));
  lista.push({ nome, material, liso: 40, pontos, faces, vincos: [] });
}

/** Frente de gaveta ou porta: só a face da frente tem a quina quebrada. */
function frente(nome, material, x0, x1, y0, y1, z0, z1, c) {
  const pontos = {}, q = (j, i) => `${nome}_${j}_${i % 4}`, aneis = [[0, z0], [0, z1 - c], [c, z1]];
  aneis.forEach(([d, z], j) => [[x0 + d, y0 + d], [x1 - d, y0 + d], [x1 - d, y1 - d], [x0 + d, y1 - d]].forEach(([x, y], i) => { pontos[q(j, i)] = [x, y, z].map(m); }));
  const faces = [[3, 2, 1, 0].map((i) => q(0, i)), [0, 1, 2, 3].map((i) => q(2, i))];
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) faces.push([q(j, i), q(j, i + 1), q(j + 1, i + 1), q(j + 1, i)]);
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}

/** Pano dobrado: os lados fazem barriga. */
function pano(nome, material, x0, x1, y0, y1, z0, z1, g = 14) {
  const y = (y0 + y1) / 2;
  prisma(nome, material, [[x0 + g, y0], [x1 - g, y0], [x1, y], [x1 - g, y1], [x0 + g, y1], [x0, y]], z0, z1, (u, v, h) => [u, v, h]);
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
  ['almofada', 'tampo', 5, 'a almofada macia assenta no tampo'],
  ['almofada', 'toalhinha', 40, 'a almofada macia assenta no tampo'],
  ['bico', 'poteC', 11, 'o potinho fica em cima do tampo'],
  ['bola0a', 'gaveta0', 7, 'o puxador prende na gaveta ou porta'],
  ['bola0b', 'gaveta0', 7, 'o puxador prende na gaveta ou porta'],
  ['bola1a', 'gaveta1', 7, 'o puxador prende na gaveta ou porta'],
  ['bola1b', 'gaveta1', 7, 'o puxador prende na gaveta ou porta'],
  ['bola2a', 'gaveta2', 7, 'o puxador prende na gaveta ou porta'],
  ['bola2b', 'gaveta2', 7, 'o puxador prende na gaveta ou porta'],
  ['cesto', 'fralda0', 39, 'a fralda fica dentro do cesto'],
  ['cesto', 'fralda1', 39, 'a fralda fica dentro do cesto'],
  ['cesto', 'fralda2', 39, 'a fralda fica dentro do cesto'],
  ['cesto', 'tampo', 5, 'a fralda fica dentro do cesto'],
  ['corpo', 'gaveta0', 7, 'prende no corpo do trocador'],
  ['corpo', 'gaveta1', 7, 'prende no corpo do trocador'],
  ['corpo', 'gaveta2', 7, 'prende no corpo do trocador'],
  ['corpo', 'pe0', 9, 'o corpo do móvel assenta no pé'],
  ['corpo', 'pe1', 9, 'o corpo do móvel assenta no pé'],
  ['corpo', 'pe2', 9, 'o corpo do móvel assenta no pé'],
  ['corpo', 'pe3', 9, 'o corpo do móvel assenta no pé'],
  ['corpo', 'porta', 7, 'prende no corpo do trocador'],
  ['corpo', 'tampo', 5, 'prende no corpo do trocador'],
  ['encosto', 'tampo', 7, 'o painel de trás prende no tampo'],
  ['porta', 'puxador', 6, 'o puxador prende na gaveta ou porta'],
  ['poteA', 'tampaA', 7, 'o potinho fica em cima do tampo'],
  ['poteA', 'tampo', 5, 'o potinho fica em cima do tampo'],
  ['poteB', 'tampaB', 7, 'o potinho fica em cima do tampo'],
  ['poteB', 'tampo', 5, 'o potinho fica em cima do tampo'],
  ['poteC', 'tampo', 5, 'o potinho fica em cima do tampo'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-trocador', desc: 'trocador de fraldas com três gavetas, porta, almofada côncava, cesto de fraldas e potinhos' },
  PARAMS: TABELA,
  MATERIAIS: {
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-madeira': { tipo: 'liso', cor: '#D9B98C' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'trocador de fraldas com três gavetas, porta, almofada côncava, cesto de fraldas e potinhos',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
