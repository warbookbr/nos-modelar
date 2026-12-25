/* jp-balanca-bebe — balança de bebê com concha curva sobre armarinho de duas portas e mostrador aceso.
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

export const TABELA = { altura: 1150, corpo: { x: 280, alto: 740 }, concha: { a: 296, b: 172, y: 868 } };

function montar(T) {
  const { corpo: K, concha: C } = T;
  [[-235, 55], [235, 55], [-235, 335], [235, 335]].forEach(([x, z], i) => torno(`pe${i}`, 'mod-grafite', [[24, 0], [16, 72]], x, z, 6));
  caixa('corpo', 'mod-branco', -K.x, K.x, 68, K.alto, 5, 365, 14);
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
    frente(`porta${k}`, s < 0 ? 'mod-verde' : 'rotulo-creme', s < 0 ? -262 : 5, s < 0 ? -5 : 262, 92, 715, 363, 379, 6);
    caixa(`puxador${k}`, 'mod-aco', s * 34 - 8, s * 34 + 8, 420, 540, 377, 394);
  }
  caixa('tampo', 'mod-madeira', -298, 298, K.alto, 766, 0, 385, 8);
  coxim('balanca', 'mod-branco', 200, 140, [[0, 0], [6, 50], [70, 78]], (u, v, h) => [u, 766 + h, 205 + v], { n: 10 });
  coxim('prato', 'mod-aco', 100, 80, [[0, 0], [0, 50]], (u, v, h) => [u, 836 + h, 205 + v], { n: 8 });
  /* concha: as pontas sobem mais que a frente */
  const curva = (dy) => (u, v, h) => [u, C.y + dy + h + 92 * (Math.abs(u) / C.a) ** 2.2 + 44 * (Math.abs(v) / C.b) ** 2.2, 205 + v];
  coxim('concha', 'rotulo-azul', C.a, C.b, [[70, 0], [0, 10], [4, 26], [70, 16]], curva(0), { n: 16, e: 4 });
  coxim('forro', 'lencol', 200, 118, [[4, 0], [6, 14]], curva(18), { n: 10, e: 4 });
  tubo('haste', 'mod-aco', [[0, 760, 28], [0, 1080, 28]], 15, { lados: 5 });
  const tomba = (x, y, z) => [x, y, z - (y - 1070) * 0.25];
  const oito = (a, b, c) => [[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]];
  prisma('mostrador', 'mod-grafite', oito(128, 74, 26), 0, 34, (u, v, h) => tomba(u, 1075 + v, 26 + h));
  prisma('tela', 'tela-noite', [[-104, -50], [104, -50], [104, 50], [-104, 50]], 0, 4, (u, v, h) => tomba(u, 1075 + v, 59 + h));
  [[-76, 34], [-46, 58], [-16, 46]].forEach(([x, h], i) => prisma(`luz${i}`, 'tela-verde', [[x, 0], [x + 20, 0], [x + 20, h], [x, h]], 0, 3, (u, v, g) => tomba(u, 1042 + v, 62 + g)));
  prisma('luzPeso', 'rotulo-amarelo', [[30, 0], [84, 0], [84, 34], [30, 34]], 0, 3, (u, v, g) => tomba(u, 1058 + v, 62 + g));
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
  ['balanca', 'prato', 13, 'as partes da balança são montadas em camadas'],
  ['balanca', 'tampo', 5, 'as partes da balança são montadas em camadas'],
  ['concha', 'forro', 58, 'a concha curva assenta no prato da balança'],
  ['concha', 'haste', 13, 'a concha curva assenta no prato da balança'],
  ['concha', 'prato', 23, 'a concha curva assenta no prato da balança'],
  ['corpo', 'pe0', 9, 'o armarinho assenta no pé'],
  ['corpo', 'pe1', 9, 'o armarinho assenta no pé'],
  ['corpo', 'pe2', 9, 'o armarinho assenta no pé'],
  ['corpo', 'pe3', 9, 'o armarinho assenta no pé'],
  ['corpo', 'portaD', 7, 'as partes da balança são montadas em camadas'],
  ['corpo', 'portaE', 7, 'as partes da balança são montadas em camadas'],
  ['corpo', 'tampo', 5, 'as partes da balança são montadas em camadas'],
  ['forro', 'prato', 5, 'a concha curva assenta no prato da balança'],
  ['haste', 'mostrador', 32, 'o mostrador prende na haste'],
  ['haste', 'tampo', 11, 'o mostrador prende na haste'],
  ['luz0', 'tela', 16, 'o mostrador prende na haste'],
  ['luz1', 'tela', 22, 'o mostrador prende na haste'],
  ['luz2', 'tela', 20, 'o mostrador prende na haste'],
  ['luzPeso', 'tela', 16, 'o mostrador prende na haste'],
  ['mostrador', 'tela', 34, 'o mostrador prende na haste'],
  ['portaD', 'puxadorD', 7, 'o puxador prende na porta'],
  ['portaE', 'puxadorE', 7, 'o puxador prende na porta'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-balanca-bebe', desc: 'balança de bebê com concha curva sobre armarinho de duas portas e mostrador aceso' },
  PARAMS: TABELA,
  MATERIAIS: {
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-madeira': { tipo: 'liso', cor: '#D9B98C' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
    'lencol': { tipo: 'liso', cor: '#DCEBEA' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'balança de bebê com concha curva sobre armarinho de duas portas e mostrador aceso',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
