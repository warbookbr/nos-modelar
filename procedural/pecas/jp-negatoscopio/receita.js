/* jp-negatoscopio — negatoscópio de parede aceso com três chapas de raio X, do tórax, da mão e do crânio.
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

export const TABELA = { altura: 550, filme: { meia: 165, y0: 62, y1: 486 } };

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

/** Chapinha de contorno livre (convexo), de z0 a z1. */
function placa(nome, material, contorno, z0, z1) {
  const pontos = {}, n = contorno.length, q = (k, i) => `${nome}_${k}_${i % n}`;
  contorno.forEach(([x, y], i) => { pontos[q(0, i)] = [x, y, z0].map(m); pontos[q(1, i)] = [x, y, z1].map(m); });
  const faces = [contorno.map((_, i) => q(1, i)), contorno.map((_, i) => q(0, n - 1 - i)), ...contorno.map((_, i) => [q(0, i), q(0, i + 1), q(1, i + 1), q(1, i)])];
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}

function montar(T) {
  const { meia: M, y0, y1 } = T.filme, W = 'tela-branco', N = 'tela-noite', zf = 49, z = 48.5;
  caixa('caixa', 'mod-cinza', -600, 600, 0, 550, 0, 42, 12);
  caixa('luz', W, -574, 574, 40, 524, 41, 45);
  [-380, 0, 380].forEach((x, i) => {
    caixa(`filme${i}`, N, x - M, x + M, y0, y1, 44.5, zf);
    for (const s of [-1, 1]) caixa(`presilha${i}${s > 0 ? 'D' : 'E'}`, 'mod-aco', x + s * 95 - 22, x + s * 95 + 22, y1 - 14, y1 + 18, 44, 60);
  });
  caixa('botao', 'mod-verde', 520, 560, 12, 30, 41, 48);
  /* tórax: espinha, clavículas e costelas que descem para o lado e voltam */
  const cx = -380;
  const espinha = Array.from({ length: 6 }, (_, i) => [[cx, 112 + i * 58], [cx, 154 + i * 58]]);
  fita('ossoEspinha', W, espinha, 32, z, 55);
  const costela = (s, y, l) => [[cx + s * 22, y], [cx + s * l * 0.62, y + 14], [cx + s * l * 0.95, y - 6], [cx + s * l, y - 30], [cx + s * l * 0.88, y - 48]];
  fita('costelas', W, [1, -1].flatMap((s) => [[400, 96], [346, 124], [292, 138], [238, 142], [184, 132]].map(([y, l]) => costela(s, y, l))), 13, z, 54);
  fita('ossoOmbro', W, [1, -1].map((s) => [[cx + s * 24, 424], [cx + s * 85, 446], [cx + s * 142, 436]]), 16, z, 54.5);
  /* mão aberta: palma e dedos em leque */
  const dedos = [[-62, 27, 236, [66, 48, 36]], [-24, 12, 246, [78, 58, 42]], [12, -3, 248, [82, 62, 42]], [46, -17, 240, [74, 54, 38]]].map(([x, g, y, t]) => [x, y, g * Math.PI / 180, t]);
  const ossos = [];
  for (const [x, y, g, t] of dedos) { let a = [x * 0.55, y - 72], p = [x * 1.08, y]; ossos.push([a, [p[0], p[1]]]); a = [p[0] - 9 * Math.sin(g), p[1] + 9 * Math.cos(g)]; for (const c of t) { const f = [a[0] - (c - 9) * Math.sin(g), a[1] + (c - 9) * Math.cos(g)]; ossos.push([a, f]); a = [a[0] - c * Math.sin(g), a[1] + c * Math.cos(g)]; } }
  ossos.push([[44, 166], [82, 206]], [[90, 214], [118, 252]], [[124, 260], [140, 292]]);
  fita('ossoMao', W, ossos, 19, z, 55);
  fita('punhoMao', W, [[[-30, 154], [30, 154]], [[-16, 76], [-20, 134]], [[18, 76], [20, 134]]], 24, z, 55);
  /* crânio de frente */
  const X = 380, elipse = (x, y, a, b, n, e = 2, de = 0) => Array.from({ length: n }, (_, i) => { const w = 2 * Math.PI * (i + de) / n, p = (c) => Math.sign(c) * Math.abs(c) ** (2 / e); return [x + a * p(Math.cos(w)), y + b * p(Math.sin(w))]; });
  placa('cranio', W, elipse(X, 322, 116, 126, 16, 2.3, 0.5), z, 52);
  placa('queixo', W, [[X - 66, 236], [X - 62, 142], [X - 36, 112], [X + 36, 112], [X + 62, 142], [X + 66, 236]], z, 51.3);
  for (const s of [-1, 1]) placa(`olho${s > 0 ? 'D' : 'E'}`, N, elipse(X + s * 49, 294, 33, 30, 9, 2.4, 0.5), 51.5, 54);
  placa('nariz', N, [[X - 17, 224], [X + 17, 224], [X, 262]], 51.5, 54);
  fita('dentes', N, [[[X - 46, 176], [X + 46, 176]], ...[-30, -10, 10, 30].map((d) => [[X + d, 156], [X + d, 196]])], 6, 51, 54);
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
  ['botao', 'caixa', 6, 'a parte prende na frente da caixa de luz'],
  ['caixa', 'luz', 6, 'a parte prende na frente da caixa de luz'],
  ['costelas', 'filme0', 6, 'o desenho do osso fica na frente da chapa'],
  ['cranio', 'filme2', 6, 'o desenho do osso fica na frente da chapa'],
  ['cranio', 'nariz', 6, 'o desenho do osso fica na frente da chapa'],
  ['cranio', 'olhoD', 6, 'o desenho do osso fica na frente da chapa'],
  ['cranio', 'olhoE', 6, 'o desenho do osso fica na frente da chapa'],
  ['cranio', 'queixo', 8, 'o desenho do osso fica na frente da chapa'],
  ['dentes', 'queixo', 5, 'o desenho do osso fica na frente da chapa'],
  ['filme0', 'luz', 6, 'a chapa encosta na luz acesa'],
  ['filme0', 'ossoEspinha', 6, 'o desenho do osso fica na frente da chapa'],
  ['filme0', 'ossoOmbro', 6, 'o desenho do osso fica na frente da chapa'],
  ['filme0', 'presilha0D', 10, 'a presilha segura o alto da chapa'],
  ['filme0', 'presilha0E', 10, 'a presilha segura o alto da chapa'],
  ['filme1', 'luz', 6, 'a chapa encosta na luz acesa'],
  ['filme1', 'ossoMao', 6, 'o desenho do osso fica na frente da chapa'],
  ['filme1', 'presilha1D', 10, 'a presilha segura o alto da chapa'],
  ['filme1', 'presilha1E', 10, 'a presilha segura o alto da chapa'],
  ['filme1', 'punhoMao', 6, 'o desenho do osso fica na frente da chapa'],
  ['filme2', 'luz', 6, 'a chapa encosta na luz acesa'],
  ['filme2', 'presilha2D', 10, 'a presilha segura o alto da chapa'],
  ['filme2', 'presilha2E', 10, 'a presilha segura o alto da chapa'],
  ['filme2', 'queixo', 6, 'o desenho do osso fica na frente da chapa'],
  ['luz', 'presilha0D', 6, 'a presilha segura o alto da chapa'],
  ['luz', 'presilha0E', 6, 'a presilha segura o alto da chapa'],
  ['luz', 'presilha1D', 6, 'a presilha segura o alto da chapa'],
  ['luz', 'presilha1E', 6, 'a presilha segura o alto da chapa'],
  ['luz', 'presilha2D', 6, 'a presilha segura o alto da chapa'],
  ['luz', 'presilha2E', 6, 'a presilha segura o alto da chapa'],
  ['ossoMao', 'punhoMao', 5, 'o desenho do osso fica na frente da chapa'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-negatoscopio', desc: 'negatoscópio de parede aceso com três chapas de raio X, do tórax, da mão e do crânio' },
  PARAMS: TABELA,
  MATERIAIS: {
    'luz': { tipo: 'liso', cor: '#FFE9B0' },
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-branco': { tipo: 'liso', cor: '#F4FAFF' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'negatoscópio de parede aceso com três chapas de raio X, do tórax, da mão e do crânio',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
