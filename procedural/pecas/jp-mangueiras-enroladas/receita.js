/* jp-mangueiras-enroladas — estante de aço com mangueiras de incêndio enroladas em disco e, embaixo, esguichos e engates de latão.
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

export const TABELA = { altura: 1800, raio: 226, larg: 210 };

/** Placa de contorno livre em qualquer plano: `cont` é [u, v]; `L(u, v, h)` põe no lugar e `h` vai de `de` a `ate`. */
function placa(nome, material, cont, de, ate, L) {
  const pontos = {}, faces = [], n = cont.length, id = (i, k) => `${nome}_${(i + n) % n}_${k}`;
  cont.forEach(([u, v], i) => [de, ate].forEach((h, k) => { pontos[id(i, k)] = L(u, v, h).map(m); }));
  for (let i = 0; i < n; i++) faces.push([id(i, 0), id(i + 1, 0), id(i + 1, 1), id(i, 1)]);
  faces.push(cont.map((_, i) => id(n - 1 - i, 0)), cont.map((_, i) => id(i, 1)));
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}
const quadro = (u0, u1, v0, v1, r = 0) => r ? [[u0 + r, v0], [u1 - r, v0], [u1, v0 + r], [u1, v1 - r], [u1 - r, v1], [u0 + r, v1], [u0, v1 - r], [u0, v0 + r]] : [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
const roda = (u, v, r, n = 8) => Array.from({ length: n }, (_, i) => { const a = 2 * Math.PI * (i + 0.5) / n; return [u + r * Math.cos(a), v + r * Math.sin(a)]; });
/** Junta numa parte só o que `faz` monta (escada com degraus, relógio com ponteiro), cada pedaço com a sua cor. */
function junta(nome, faz) {
  const de = lista.length; faz();
  const P = lista.splice(de).map(virar), cores = [...new Set(P.map((p) => p.material))], pontos = Object.assign({}, ...P.map((p) => p.pontos)), faces = P.flatMap((p) => p.faces);
  lista.push({ nome, material: cores.length > 1 ? null : cores[0], liso: 20, pontos, faces, vincos: [], ...(cores.length > 1 ? { grupos: cores.map((c) => ({ nome: c, pontos: P.filter((p) => p.material === c).flatMap((p) => Object.keys(p.pontos)) })) } : {}) });
}

/** Mangueira enrolada: disco virado para a frente, com os anéis em V alternando dois tons. */
function disco(nome, cores, x, y, R, z0, z1, n = 9) {
  const V = [[R, z0], [R, z1 - 16], [R * 0.76, z1], [R * 0.66, z1 - 12], [R * 0.4, z1], [R * 0.28, z1 - 12]], pontos = {}, faces = [], q = (j, i) => `${nome}_${j}_${(i + n) % n}`;
  V.forEach(([r, z], j) => { for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n + Math.PI / 2; pontos[q(j, i)] = [x + r * Math.cos(a), y + r * Math.sin(a), z].map(m); } });
  for (let j = 0; j + 1 < V.length; j++) for (let i = 0; i < n; i++) faces.push([q(j, i), q(j, i + 1), q(j + 1, i + 1), q(j + 1, i)]);
  faces.push(Array.from({ length: n }, (_, i) => q(0, n - 1 - i)), Array.from({ length: n }, (_, i) => q(V.length - 1, i)));
  const anel = (...js) => js.flatMap((j) => Array.from({ length: n }, (_, i) => q(j, i)));
  lista.push({ nome, material: null, liso: 15, pontos, faces, vincos: [], grupos: [{ nome: cores[0], pontos: anel(0, 1, 2, 3, 4) }, { nome: cores[1], pontos: anel(2, 3) }, { nome: cores[2], pontos: anel(4, 5) }] });
}

function montar(T) {
  const R = T.raio, base = R * Math.cos(Math.PI / 9);
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) caixa(`lado${k}`, 'posto-vermelho', s > 0 ? 715 : -750, s > 0 ? 750 : -715, 0, T.altura, 0, 480);
  caixa('costas', 'mod-cinza', -720, 720, 80, 1700, 0, 20);
  [90, 640, 1180].forEach((y, i) => caixa(`prateleira${i}`, 'mod-grafite', -720, 720, y, y + 35, 10, 470)); caixa('topo', 'mod-grafite', -720, 720, 1715, 1750, 0, 470);
  const creme = ['tecido-creme', 'rotulo-marrom', 'lux-couro-claro'], ouro = ['posto-faixa', 'lux-nogueira', 'lux-couro'];
  [675, 1215].forEach((y, l) => [-475, 0, 475].forEach((x, i) => { const n = `${l}${i}`; disco(`rolo${n}`, (l + i) % 3 === 2 ? ouro : creme, x, y + base - 3, R, 205, 415); caixa(`engate${n}`, 'dourado', x + 60, x + 170, y + base + 150, y + base + 215, 386, 450); }));
  /* esguichos em pé e divisor com duas bocas */
  [-560, -330].forEach((x, i) => { torno(`esguicho${i}`, i === 1 ? 'gab-vermelho' : 'dourado', [[74, 124], [70, 220], [34, 260], [50, 520]], x, 270, 5); });
  bocal('divisor', 250);
}
function bocal(nome, x) {
  torno(nome, 'mod-aco', [[125, 124], [90, 420]], x, 260, 6);
  [-1, 1].forEach((s, i) => caixa(`${nome}Boca${i}`, 'dourado', x + s * 135 - 50, x + s * 135 + 50, 190, 290, 210, 410));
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
  ['costas', 'ladoD', 28, 'a armação da estante é uma peça só'],
  ['costas', 'ladoE', 28, 'a armação da estante é uma peça só'],
  ['costas', 'prateleira0', 28, 'a armação da estante é uma peça só'],
  ['costas', 'prateleira1', 28, 'a armação da estante é uma peça só'],
  ['costas', 'prateleira2', 28, 'a armação da estante é uma peça só'],
  ['divisor', 'divisorBoca0', 28, 'o engate de latão fica na prateleira de baixo'],
  ['divisor', 'divisorBoca1', 28, 'o engate de latão fica na prateleira de baixo'],
  ['divisor', 'prateleira0', 28, 'o engate de latão fica na prateleira de baixo'],
  ['engate00', 'rolo00', 34, 'a mangueira enrolada fica em pé na prateleira'],
  ['engate01', 'rolo01', 34, 'a mangueira enrolada fica em pé na prateleira'],
  ['engate02', 'rolo02', 34, 'a mangueira enrolada fica em pé na prateleira'],
  ['engate10', 'rolo10', 34, 'a mangueira enrolada fica em pé na prateleira'],
  ['engate11', 'rolo11', 34, 'a mangueira enrolada fica em pé na prateleira'],
  ['engate12', 'rolo12', 34, 'a mangueira enrolada fica em pé na prateleira'],
  ['esguicho0', 'prateleira0', 28, 'o engate de latão fica na prateleira de baixo'],
  ['esguicho1', 'prateleira0', 28, 'o engate de latão fica na prateleira de baixo'],
  ['ladoD', 'prateleira0', 28, 'a armação da estante é uma peça só'],
  ['ladoD', 'prateleira1', 28, 'a armação da estante é uma peça só'],
  ['ladoD', 'prateleira2', 28, 'a armação da estante é uma peça só'],
  ['ladoD', 'topo', 28, 'a armação da estante é uma peça só'],
  ['ladoE', 'prateleira0', 28, 'a armação da estante é uma peça só'],
  ['ladoE', 'prateleira1', 28, 'a armação da estante é uma peça só'],
  ['ladoE', 'prateleira2', 28, 'a armação da estante é uma peça só'],
  ['ladoE', 'topo', 28, 'a armação da estante é uma peça só'],
  ['prateleira1', 'rolo00', 28, 'a mangueira enrolada fica em pé na prateleira'],
  ['prateleira1', 'rolo01', 28, 'a mangueira enrolada fica em pé na prateleira'],
  ['prateleira1', 'rolo02', 28, 'a mangueira enrolada fica em pé na prateleira'],
  ['prateleira2', 'rolo10', 28, 'a mangueira enrolada fica em pé na prateleira'],
  ['prateleira2', 'rolo11', 28, 'a mangueira enrolada fica em pé na prateleira'],
  ['prateleira2', 'rolo12', 28, 'a mangueira enrolada fica em pé na prateleira'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-mangueiras-enroladas', desc: 'estante de aço com mangueiras de incêndio enroladas em disco e, embaixo, esguichos e engates de latão' },
  PARAMS: TABELA,
  MATERIAIS: {
    'tecido-creme': { tipo: 'liso', cor: '#E8DCC0' },
    'rotulo-marrom': { tipo: 'liso', cor: '#A67C5E' },
    'gab-vermelho': { tipo: 'liso', cor: '#CF3B44' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'posto-faixa': { tipo: 'liso', cor: '#F3B73B' },
    'dourado': { tipo: 'liso', cor: '#D9B24A' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
    'lux-nogueira': { tipo: 'liso', cor: '#7A5238' },
    'lux-couro': { tipo: 'liso', cor: '#6A4431' },
    'lux-couro-claro': { tipo: 'liso', cor: '#7D5540' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'estante de aço com mangueiras de incêndio enroladas em disco e, embaixo, esguichos e engates de latão',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
