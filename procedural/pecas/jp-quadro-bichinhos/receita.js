/* jp-quadro-bichinhos — quadro de parede com três bichinhos de formas simples em chapinhas de relevo.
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

export const TABELA = { altura: 600, x: 450 };

function montar(T) {
  const X = T.x;
  caixa('moldura', 'mod-madeira', -X, X, 0, 600, 0, 14);
  [['rotulo-azul', -418], ['rotulo-creme', -136], ['rotulo-verde', 146]].forEach(([cor, x], i) => caixa(`fundo${i}`, cor, x, x + 272, 32, 568, 13, 16));
  const oval = (nome, cor, x, y, a, b, n, z, gira = 0) => prisma(nome, cor, Array.from({ length: n }, (_, i) => { const w = 2 * Math.PI * (i + 0.5) / n, u = a * Math.cos(w), v = b * Math.sin(w); return [x + u * Math.cos(gira) - v * Math.sin(gira), y + u * Math.sin(gira) + v * Math.cos(gira)]; }), z, z + 4, (u, v, h) => [u, v, h]);
  const olhos = (k, x, y, d) => { for (const s of [-1, 1]) oval(`olho${k}${s < 0 ? 'E' : 'D'}`, 'mod-grafite', x + s * d, y, 15, 11, 5, 22, Math.PI / 2 - Math.PI); };
  /* urso */
  for (const s of [-1, 1]) oval(`ursoOrelha${s < 0 ? 'E' : 'D'}`, 'rotulo-marrom', -282 + s * 70, 388, 42, 42, 6, 15.5);
  oval('urso', 'rotulo-marrom', -282, 290, 118, 112, 12, 18.5); oval('ursoFocinho', 'rotulo-creme', -282, 254, 52, 40, 8, 22); oval('ursoNariz', 'mod-grafite', -282, 270, 17, 11, 6, 25.5); olhos('a', -282, 318, 44);
  /* coelho */
  for (const s of [-1, 1]) oval(`coelhoOrelha${s < 0 ? 'E' : 'D'}`, 'rotulo-rosa', s * 46, 428, 32, 96, 6, 15.5, -s * 0.16);
  oval('coelho', 'mod-branco', 0, 262, 114, 106, 12, 18.5); oval('coelhoNariz', 'rotulo-rosa', 0, 246, 18, 12, 6, 22); olhos('b', 0, 282, 42);
  /* pintinho */
  oval('pintoTopete', 'rotulo-laranja', 282, 408, 18, 36, 6, 15.5, -0.3);
  for (const s of [-1, 1]) oval(`pintoAsa${s < 0 ? 'E' : 'D'}`, 'rotulo-laranja', 282 + s * 104, 262, 24, 46, 6, 15.5, s * 0.5);
  oval('pinto', 'rotulo-amarelo', 282, 280, 110, 116, 12, 18.5); prisma('pintoBico', 'rotulo-laranja', [[260, 282], [282, 254], [304, 282], [282, 296]], 22, 28, (u, v, h) => [u, v, h]); olhos('c', 282, 312, 46);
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
  ['coelho', 'coelhoNariz', 6, 'a chapinha é colada na de trás'],
  ['coelho', 'coelhoOrelhaD', 6, 'a chapinha é colada na de trás'],
  ['coelho', 'coelhoOrelhaE', 6, 'a chapinha é colada na de trás'],
  ['coelho', 'olhobD', 6, 'a chapinha é colada na de trás'],
  ['coelho', 'olhobE', 6, 'a chapinha é colada na de trás'],
  ['coelhoOrelhaD', 'fundo1', 6, 'prende no fundo do quadro'],
  ['coelhoOrelhaE', 'fundo1', 6, 'prende no fundo do quadro'],
  ['fundo0', 'moldura', 6, 'prende no fundo do quadro'],
  ['fundo0', 'ursoOrelhaD', 6, 'prende no fundo do quadro'],
  ['fundo0', 'ursoOrelhaE', 6, 'prende no fundo do quadro'],
  ['fundo1', 'moldura', 6, 'prende no fundo do quadro'],
  ['fundo2', 'moldura', 6, 'prende no fundo do quadro'],
  ['fundo2', 'pintoAsaD', 6, 'prende no fundo do quadro'],
  ['fundo2', 'pintoAsaE', 6, 'prende no fundo do quadro'],
  ['fundo2', 'pintoTopete', 6, 'prende no fundo do quadro'],
  ['olhoaD', 'urso', 6, 'a chapinha é colada na de trás'],
  ['olhoaE', 'urso', 6, 'a chapinha é colada na de trás'],
  ['olhocD', 'pinto', 6, 'a chapinha é colada na de trás'],
  ['olhocE', 'pinto', 6, 'a chapinha é colada na de trás'],
  ['pinto', 'pintoAsaD', 6, 'a chapinha é colada na de trás'],
  ['pinto', 'pintoAsaE', 6, 'a chapinha é colada na de trás'],
  ['pinto', 'pintoBico', 6, 'a chapinha é colada na de trás'],
  ['pinto', 'pintoTopete', 6, 'a chapinha é colada na de trás'],
  ['urso', 'ursoFocinho', 6, 'a chapinha é colada na de trás'],
  ['urso', 'ursoOrelhaD', 6, 'a chapinha é colada na de trás'],
  ['urso', 'ursoOrelhaE', 6, 'a chapinha é colada na de trás'],
  ['ursoFocinho', 'ursoNariz', 6, 'a chapinha é colada na de trás'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-quadro-bichinhos', desc: 'quadro de parede com três bichinhos de formas simples em chapinhas de relevo' },
  PARAMS: TABELA,
  MATERIAIS: {
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
    'rotulo-marrom': { tipo: 'liso', cor: '#A67C5E' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-madeira': { tipo: 'liso', cor: '#D9B98C' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'quadro de parede com três bichinhos de formas simples em chapinhas de relevo',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
