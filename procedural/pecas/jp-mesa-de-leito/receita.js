/* jp-mesa-de-leito — mesa de refeição de hospital, regulável, de pé em C com rodinhas, bandeja, prato, tigela e copo.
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
  altura: 945,
  tampo: { meiaLargura: 398, meioFundo: 205, y: 830, z: 212 },
  pe: { x: 345, y: 66, z0: 50, z1: 374 },
};

function montar(T) {
  const { tampo: M, pe: P } = T;
  tubo('pe', 'mod-branco', [[P.x, P.y, P.z0], [-P.x, P.y, P.z0], [-P.x, P.y, P.z1], [P.x, P.y, P.z1]], 19, { lados: 5, dobra: 70, u: [0, 1, 0] });
  for (const [i, [x, z]] of [[-300, P.z0], [325, P.z0], [-300, P.z1], [325, P.z1]].entries()) tubo(`rodinha${i}`, 'mod-grafite', [[x, 26, z - 13], [x, 26, z + 13]], 28, { lados: 8, u: [0, 1, 0] });
  caixa('coluna', 'mod-branco', -376, -314, 60, 520, 166, 258);
  caixa('haste', 'mod-aco', -364, -326, 505, 812, 180, 244);
  caixa('suporte', 'mod-grafite', -368, 60, 804, 832, 172, 252);
  tubo('alavanca', 'mod-verde', [[-210, 800, 240], [-210, 790, 372]], 9, { lados: 4 });
  coxim('tampo', null, M.meiaLargura, M.meioFundo, [[0, 0], [0, 25], [10, 34], [25, 28]], (u, v, h) => [u, M.y + h, M.z + v], { n: 16, e: 6, grupos: { 'mod-branco': [0, 3], 'mod-madeira': [3, 3] } });
  coxim('bandeja', 'mod-verde', 235, 150, [[14, 0], [0, 17], [8, 17], [19, 5]], (u, v, h) => [70 + u, M.y + 27 + h, M.z + v], { n: 12, e: 5 });
  const y = M.y + 32;
  torno('prato', 'mod-branco', [[48, y - 1], [84, y + 15], [52, y + 6]], 10, M.z + 18, 12);
  torno('arroz', 'lencol', [[42, y + 5], [36, y + 24], [16, y + 34]], -4, M.z + 10, 6);
  caixa('legume0', 'amarelo', 28, 52, y + 6, y + 22, M.z + 26, M.z + 48); caixa('legume1', 'tecido-verde', 30, 56, y + 6, y + 20, M.z - 6, M.z + 18);
  torno('copo', 'mod-azul', [[24, y - 1], [32, y + 78], [27, y + 78], [25, y + 60]], 218, M.z - 62, 7);
  torno('tigela', 'tecido-vermelho', [[26, y - 1], [50, y + 34], [45, y + 34], [38, y + 18]], 190, M.z + 60, 7);
  caixa('colher', 'mod-aco', -112, -100, y - 1, y + 5, M.z - 55, M.z + 80);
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
  ['alavanca', 'suporte', 7, 'o tampo prende na coluna regulável'],
  ['arroz', 'legume0', 9, 'a louça assenta na bandeja da refeição'],
  ['arroz', 'legume1', 7, 'a louça assenta na bandeja da refeição'],
  ['arroz', 'prato', 15, 'a louça assenta na bandeja da refeição'],
  ['bandeja', 'colher', 11, 'a louça assenta na bandeja da refeição'],
  ['bandeja', 'copo', 18, 'a louça assenta na bandeja da refeição'],
  ['bandeja', 'prato', 18, 'a louça assenta na bandeja da refeição'],
  ['bandeja', 'tampo', 12, 'a bandeja descansa no tampo'],
  ['bandeja', 'tigela', 18, 'a louça assenta na bandeja da refeição'],
  ['coluna', 'haste', 20, 'a coluna sobe do pé em C'],
  ['coluna', 'pe', 26, 'a coluna sobe do pé em C'],
  ['haste', 'suporte', 13, 'o tampo prende na coluna regulável'],
  ['legume0', 'prato', 14, 'a louça assenta na bandeja da refeição'],
  ['legume1', 'prato', 14, 'a louça assenta na bandeja da refeição'],
  ['pe', 'rodinha0', 10, 'a rodinha prende embaixo do pé'],
  ['pe', 'rodinha1', 10, 'a rodinha prende embaixo do pé'],
  ['pe', 'rodinha2', 10, 'a rodinha prende embaixo do pé'],
  ['pe', 'rodinha3', 10, 'a rodinha prende embaixo do pé'],
  ['suporte', 'tampo', 7, 'o tampo prende na coluna regulável'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-mesa-de-leito', desc: 'mesa de refeição de hospital, regulável, de pé em C com rodinhas, bandeja, prato, tigela e copo' },
  PARAMS: TABELA,
  MATERIAIS: {
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
    'amarelo': { tipo: 'liso', cor: '#E0B04A' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-madeira': { tipo: 'liso', cor: '#D9B98C' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
    'lencol': { tipo: 'liso', cor: '#DCEBEA' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'mesa de refeição de hospital, regulável, de pé em C com rodinhas, bandeja, prato, tigela e copo',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
