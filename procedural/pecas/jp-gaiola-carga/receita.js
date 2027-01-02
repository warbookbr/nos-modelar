/* jp-gaiola-carga — carrinho gaiola de encomendas: base com quatro rodízios, grade em três lados e caixas de papelão.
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

/** Argola deitada, no plano xz. */
function argolaDeitada(nome, material, x, y, z, R, raio, n, lados = 5) {
  const pontos = {}, faces = [], id = (i, k) => `${nome}_${(i + n) % n}_${(k + lados) % lados}`;
  for (let i = 0; i < n; i++) for (let k = 0; k < lados; k++) { const a = 2 * Math.PI * i / n, w = 2 * Math.PI * k / lados, r = R + raio * Math.cos(w); pontos[id(i, k)] = [x + r * Math.cos(a), y + raio * Math.sin(w), z + r * Math.sin(a)].map(m); faces.push([id(i, k), id(i + 1, k), id(i + 1, k + 1), id(i, k + 1)]); }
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

/** Almofada solta ou travesseiro: duas metades de pano costuradas na borda, cheias no meio, com quinas em ponta e lados puxados para dentro.
 *  `a`, `b`: meia largura e meia profundidade; `alto`: grossura no meio; `mapa(u, v, h)` põe no lugar (veja `deitada` e `encostada`). `botao`: quanto o meio afunda; `cheia`: menor = mais gorda perto da borda. */
function fofo(nome, material, a, b, alto, mapa, { n = 6, puxa = 0.09, baixo = 0.32, botao = 0, cheia = 0.42 } = {}) {
  const pontos = {}, faces = [], borda = (i, k) => i === 0 || k === 0 || i === n || k === n;
  const id = (l, i, k) => `${nome}_${borda(i, k) ? 'c' : l}_${i}_${k}`, s = (i) => Math.sin(Math.PI / 2 * (2 * i / n - 1));
  for (let i = 0; i <= n; i++) for (let k = 0; k <= n; k++) for (const l of borda(i, k) || (2 * i === n && 2 * k === n) ? ['s', 'i'] : ['s']) {
    const p = s(i), q = s(k), f = ((1 - p * p) * (1 - q * q)) ** cheia * (1 - (2 * i === n && 2 * k === n ? botao : 0));
    pontos[id(l, i, k)] = mapa(a * p * (1 - puxa * (1 - q * q) * p * p), b * q * (1 - puxa * (1 - p * p) * q * q), alto * (l === 's' ? baixo + (1 - baixo) * f : baixo * (1 - f))).map(m);
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { faces.push([id('s', i, k), id('s', i, k + 1), id('s', i + 1, k + 1), id('s', i + 1, k)]); }
  /* o lado de baixo não aparece: um leque do meio até a costura */
  const volta = [...Array.from({ length: n }, (_, i) => [i, 0]), ...Array.from({ length: n }, (_, k) => [n, k]), ...Array.from({ length: n }, (_, i) => [n - i, n]), ...Array.from({ length: n }, (_, k) => [0, n - k])];
  volta.forEach(([i, k], j) => { const [x, z] = volta[(j + 1) % volta.length]; faces.push([id('i', n / 2, n / 2), id('c', i, k), id('c', x, z)]); });
  lista.push({ nome, material, liso: 100, pontos, faces, vincos: [] });
}
/** Lugar da almofada deitada: meio em (x, z), assentada em y; `giro` em graus. */
const deitada = (x, y, z, giro = 0) => { const c = Math.cos(giro * Math.PI / 180), s = Math.sin(giro * Math.PI / 180); return (u, v, h) => [x + c * u + s * v, y + h, z - s * u + c * v]; };
/** Lugar da almofada em pé, tombada para trás `graus`: o pé de trás em (y, z), a meia altura `b`. */
const encostada = (x, y, z, b, graus = 14, rola = 0) => { const c = Math.cos(graus * Math.PI / 180), s = Math.sin(graus * Math.PI / 180), C = Math.cos(rola * Math.PI / 180), S = Math.sin(rola * Math.PI / 180); return (u, v, h) => { const U = C * u + S * v, V = C * v - S * u + b; return [x + U, y + c * V + s * h, z - s * V + c * h]; }; };

/** Gomo estofado dentro da caixa dada: borda redonda e face abaulada, virada para `face` ('y' em cima, 'z' na frente, 'x' ou '-x' de lado). `onda`: ondulação do pano, em mm. */
function gomo(nome, material, x0, x1, y0, y1, z0, z1, { raio = 40, estufa = 14, n = 14, e = 6, face = 'y', onda = 0 } = {}) {
  const M = { y: [x0, x1, z0, z1, y0, y1], z: [x0, x1, y0, y1, z0, z1], x: [z0, z1, y0, y1, x0, x1], '-x': [z0, z1, y0, y1, x1, x0] }[face];
  const [u0, u1, v0, v1, h0, h1] = M, a = (u1 - u0) / 2, b = (v1 - v0) / 2, S = Math.sign(h1 - h0), H = Math.abs(h1 - h0) - estufa - onda, r = Math.min(raio, H * 0.55);
  coxim(nome, material, a, b, [[r * 0.25, 0], [0, H - r * 0.75], [r * 0.3, H - r * 0.22], [r * 1.15, H]], (u, v, h) => {
    const k = Math.max(0, (h - H * 0.5) / (H * 0.5)), t = h + k * (estufa * (1 - (u / a) ** 2) * (1 - (v / b) ** 2) + onda * (0.5 + 0.5 * Math.sin(u / 95 + 1) * Math.sin(v / 140)));
    const q = [(u0 + u1) / 2 + u, (v0 + v1) / 2 + v, h0 + S * t];
    return face === 'y' ? [q[0], q[2], q[1]] : face === 'z' ? q : [q[2], q[1], q[0]];
  }, { n, e });
}

/** Placa de contorno livre (um lado só, sem furo) estendida de `de` a `ate` no eixo `eixo`: 'x' usa pontos [z, y]; 'z' usa [x, y]. */
function chapa(nome, material, contorno, de, ate, eixo) {
  const pontos = {}, faces = [], n = contorno.length, id = (i, k) => `${nome}_${(i + n) % n}_${k}`;
  contorno.forEach(([p, y], i) => [de, ate].forEach((d, k) => { pontos[id(i, k)] = (eixo === 'x' ? [d, y, p] : [p, y, d]).map(m); }));
  for (let i = 0; i < n; i++) faces.push([id(i, 0), id(i + 1, 0), id(i + 1, 1), id(i, 1)]);
  faces.push(contorno.map((_, i) => id(n - 1 - i, 0)), contorno.map((_, i) => id(i, 1)));
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}

export const TABELA = { altura: 1700, x: 400, fundo: 600, base: 170 };

/** Roda com eixo em x: disco de `r`, de x0 a x1. */
function roda(nome, material, x0, x1, y, z, r, n = 8) {
  chapa(nome, material, Array.from({ length: n }, (_, i) => { const w = 2 * Math.PI * (i + 0.5) / n; return [z + r * Math.cos(w), y + r * Math.sin(w)]; }), x0, x1, 'x');
}

function montar(T) {
  const { x: X, fundo: F, base: Y, altura: A } = T, r = 13, R = 65;
  caixa('base', 'mod-azul', -X, X, Y - 42, Y, 0, F);
  [[-X + 70, 85], [X - 70, 85], [-X + 70, F - 85], [X - 70, F - 85]].forEach(([x, z], i) => {
    roda(`roda${i}`, 'mod-grafite', x - 20, x + 20, R / Math.cos(Math.PI / 8) * Math.cos(Math.PI / 8), z, R / Math.cos(Math.PI / 8));
    /* garfo: chapa dobrada em cima da roda */
    chapa(`garfo${i}`, 'mod-aco', [[z - 34, Y - 36], [z - 16, R - 18], [z + 16, R - 18], [z + 34, Y - 36]], x - 28, x + 28, 'x');
  });
  /* armação dos lados: tubo dobrado em U de cabeça para baixo */
  [-1, 1].forEach((s) => { const k = s < 0 ? 'E' : 'D', x = s * (X - r);
    tubo(`arco${k}`, 'mod-aco', [[x, Y - 10, r], [x, A - r, r], [x, A - r, F - r], [x, Y - 10, F - r]], r, { lados: 6, dobra: 70 });
    [470, 800, 1130, 1440].forEach((y, i) => tubo(`deitado${k}${i}`, 'mod-aco', [[x, y, r], [x, y, F - r]], 7, { lados: 4, u: [0, 1, 0] }));
    [155, 300, 445].forEach((z, i) => tubo(`empe${k}${i}`, 'mod-aco', [[x - s * 9, Y - 6, z], [x - s * 9, A - r, z]], 7, { lados: 4 }));
  });
  /* fundo da gaiola, do lado da parede */
  [470, 800, 1130, 1440, 1630].forEach((y, i) => tubo(`tras${i}`, 'mod-aco', [[-X + r, y + 14, r], [X - r, y + 14, r]], i === 4 ? 11 : 7, { lados: i === 4 ? 6 : 4, u: [0, 1, 0] }));
  [-225, -75, 75, 225].forEach((x, i) => tubo(`trasEmpe${i}`, 'mod-aco', [[x, Y - 6, r + 9], [x, 1644, r + 9]], 7, { lados: 4 }));
  /* encomendas: [material, x0, x1, y0, altura, z0, z1, fita] */
  const E = X - 34;
  [['papelao', -E, 90, Y, 360, 45, 545, 'rotulo-creme'], ['rotulo-marrom', 104, E, Y, 250, 60, 500, 'mod-branco'],
    ['mod-branco', 120, E - 10, Y + 250, 170, 80, 470, 'rotulo-vermelho'],
    ['papelao', -E + 6, -70, Y + 360, 300, 60, 440, 'mod-branco'], ['rotulo-creme', -50, 84, Y + 360, 190, 90, 480, 'rotulo-azul'],
    ['papelao', 96, E, Y + 420, 330, 50, 520, 'rotulo-creme'], ['rotulo-marrom', -E + 50, -90, Y + 660, 170, 70, 400, 'rotulo-creme']].forEach(([mat, x0, x1, y, h, z0, z1, fita], i) => {
    caixa(`pacote${i}`, mat, x0, x1, y, y + h, z0, z1); const c = (x0 + x1) / 2, l = Math.min(30, (x1 - x0) / 8);
    /* fita: por cima e descendo na frente, de uma peça só */
    chapa(`fita${i}`, fita, [[z0 + 20, y + h - 2], [z1 - 2, y + h - 2], [z1 - 2, y + h * 0.55], [z1 + 4, y + h * 0.55], [z1 + 4, y + h + 4], [z0 + 20, y + h + 4]], c - l, c + l, 'x');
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
  ['arcoD', 'base', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoD', 'deitadoD0', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoD', 'deitadoD1', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoD', 'deitadoD2', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoD', 'deitadoD3', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoD', 'empeD0', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoD', 'empeD1', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoD', 'empeD2', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoD', 'tras0', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoD', 'tras1', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoD', 'tras2', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoD', 'tras3', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoD', 'tras4', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoE', 'base', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoE', 'deitadoE0', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoE', 'deitadoE1', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoE', 'deitadoE2', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoE', 'deitadoE3', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoE', 'empeE0', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoE', 'empeE1', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoE', 'empeE2', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoE', 'tras0', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoE', 'tras1', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoE', 'tras2', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoE', 'tras3', 28, 'a grade é soldada na armação e a armação na base'],
  ['arcoE', 'tras4', 28, 'a grade é soldada na armação e a armação na base'],
  ['base', 'empeD0', 28, 'a grade é soldada na armação e a armação na base'],
  ['base', 'empeD1', 28, 'a grade é soldada na armação e a armação na base'],
  ['base', 'empeD2', 28, 'a grade é soldada na armação e a armação na base'],
  ['base', 'empeE0', 28, 'a grade é soldada na armação e a armação na base'],
  ['base', 'empeE1', 28, 'a grade é soldada na armação e a armação na base'],
  ['base', 'empeE2', 28, 'a grade é soldada na armação e a armação na base'],
  ['base', 'garfo0', 28, 'o rodízio prende na base e a roda no garfo'],
  ['base', 'garfo1', 28, 'o rodízio prende na base e a roda no garfo'],
  ['base', 'garfo2', 28, 'o rodízio prende na base e a roda no garfo'],
  ['base', 'garfo3', 28, 'o rodízio prende na base e a roda no garfo'],
  ['base', 'pacote0', 28, 'o pacote assenta na base, em outro pacote ou na grade'],
  ['base', 'pacote1', 28, 'o pacote assenta na base, em outro pacote ou na grade'],
  ['base', 'roda0', 28, 'o rodízio prende na base e a roda no garfo'],
  ['base', 'roda1', 28, 'o rodízio prende na base e a roda no garfo'],
  ['base', 'roda2', 28, 'o rodízio prende na base e a roda no garfo'],
  ['base', 'roda3', 28, 'o rodízio prende na base e a roda no garfo'],
  ['base', 'trasEmpe0', 28, 'a grade é soldada na armação e a armação na base'],
  ['base', 'trasEmpe1', 28, 'a grade é soldada na armação e a armação na base'],
  ['base', 'trasEmpe2', 28, 'a grade é soldada na armação e a armação na base'],
  ['base', 'trasEmpe3', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoD0', 'empeD0', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoD0', 'empeD1', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoD0', 'empeD2', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoD1', 'empeD0', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoD1', 'empeD1', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoD1', 'empeD2', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoD2', 'empeD0', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoD2', 'empeD1', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoD2', 'empeD2', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoD3', 'empeD0', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoD3', 'empeD1', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoD3', 'empeD2', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoE0', 'empeE0', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoE0', 'empeE1', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoE0', 'empeE2', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoE1', 'empeE0', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoE1', 'empeE1', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoE1', 'empeE2', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoE2', 'empeE0', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoE2', 'empeE1', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoE2', 'empeE2', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoE3', 'empeE0', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoE3', 'empeE1', 28, 'a grade é soldada na armação e a armação na base'],
  ['deitadoE3', 'empeE2', 28, 'a grade é soldada na armação e a armação na base'],
  ['fita0', 'pacote0', 65, 'a fita é colada no pacote'],
  ['fita0', 'pacote3', 28, 'a fita é colada no pacote'],
  ['fita1', 'pacote1', 65, 'a fita é colada no pacote'],
  ['fita1', 'pacote2', 28, 'a fita é colada no pacote'],
  ['fita2', 'pacote2', 64, 'a fita é colada no pacote'],
  ['fita2', 'pacote5', 28, 'a fita é colada no pacote'],
  ['fita3', 'pacote3', 65, 'a fita é colada no pacote'],
  ['fita3', 'pacote6', 28, 'a fita é colada no pacote'],
  ['fita4', 'pacote4', 38, 'a fita é colada no pacote'],
  ['fita5', 'pacote5', 65, 'a fita é colada no pacote'],
  ['fita6', 'pacote6', 62, 'a fita é colada no pacote'],
  ['garfo0', 'roda0', 45, 'o rodízio prende na base e a roda no garfo'],
  ['garfo1', 'roda1', 45, 'o rodízio prende na base e a roda no garfo'],
  ['garfo2', 'roda2', 45, 'o rodízio prende na base e a roda no garfo'],
  ['garfo3', 'roda3', 45, 'o rodízio prende na base e a roda no garfo'],
  ['pacote0', 'pacote3', 28, 'o pacote assenta na base, em outro pacote ou na grade'],
  ['pacote0', 'pacote4', 28, 'o pacote assenta na base, em outro pacote ou na grade'],
  ['pacote1', 'pacote2', 28, 'o pacote assenta na base, em outro pacote ou na grade'],
  ['pacote2', 'pacote5', 28, 'o pacote assenta na base, em outro pacote ou na grade'],
  ['pacote3', 'pacote6', 28, 'o pacote assenta na base, em outro pacote ou na grade'],
  ['tras0', 'trasEmpe0', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras0', 'trasEmpe1', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras0', 'trasEmpe2', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras0', 'trasEmpe3', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras1', 'trasEmpe0', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras1', 'trasEmpe1', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras1', 'trasEmpe2', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras1', 'trasEmpe3', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras2', 'trasEmpe0', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras2', 'trasEmpe1', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras2', 'trasEmpe2', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras2', 'trasEmpe3', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras3', 'trasEmpe0', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras3', 'trasEmpe1', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras3', 'trasEmpe2', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras3', 'trasEmpe3', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras4', 'trasEmpe0', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras4', 'trasEmpe1', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras4', 'trasEmpe2', 28, 'a grade é soldada na armação e a armação na base'],
  ['tras4', 'trasEmpe3', 28, 'a grade é soldada na armação e a armação na base'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-gaiola-carga', desc: 'carrinho gaiola de encomendas: base com quatro rodízios, grade em três lados e caixas de papelão' },
  PARAMS: TABELA,
  MATERIAIS: {
    'papelao': { tipo: 'liso', cor: '#C39A66' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
    'rotulo-marrom': { tipo: 'liso', cor: '#A67C5E' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'carrinho gaiola de encomendas: base com quatro rodízios, grade em três lados e caixas de papelão',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
