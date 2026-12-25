/* jp-berco — berço de hospital com cuba transparente, armação de tubo curvo, colchão, manta dobrada, gaveta e rodinhas.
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

export const TABELA = { altura: 1050, meio: 305, cuba: { a: 418, b: 268, y: 672, alto: 238 }, arcos: 372 };

function montar(T) {
  const { meio: Z, cuba: C, arcos: X } = T;
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
    tubo(`pes${k}`, 'mod-aco', [[s * X, 50, 60], [s * X, 652, 60], [s * X, 652, 550], [s * X, 50, 550]], 13, { lados: 5, dobra: 120 });
    rodizio(`${k}a`, s * X, 60); rodizio(`${k}b`, s * X, 550);
  }
  /* cabeceira alta e barra de empurrar */
  tubo('cabeceira', 'mod-aco', [[-433, 650, 150], [-433, 1040, 150], [-433, 1040, 460], [-433, 650, 460]], 12, { lados: 5, dobra: 110 });
  tubo('barra', 'mod-aco', [[433, 650, 150], [433, 985, 150], [433, 985, 460], [433, 650, 460]], 12, { lados: 5, dobra: 80 });
  prisma('painel', 'rotulo-amarelo', [[-150, 915], [150, 915], [142, 968], [102, 1014], [54, 1034], [-54, 1034], [-102, 1014], [-142, 968]], -441, -425, (u, v, h) => [h, v, Z + u]);
  coxim('bandeja', 'mod-branco', 430, 278, [[8, 0], [0, 30]], (u, v, h) => [u, 642 + h, Z + v], { n: 14 });
  coxim('cuba', 'vidro', C.a, C.b, [[40, 0], [0, C.alto], [12, C.alto], [46, 16]], (u, v, h) => [u, C.y + h, Z + v], { n: 14 });
  const pot = (c) => Math.sign(c) * Math.abs(c) ** 0.4;
  laco('borda', 'mod-branco', 14, 3, 13, (w) => { const c = Math.cos(w), s = Math.sin(w), l = Math.hypot(c, s); return [[(C.a - 6) * pot(c), C.y + C.alto, Z + (C.b - 6) * pot(s)], [c / l, 0, s / l], [0, 1, 0]]; });
  coxim('colchao', 'lencol', 366, 218, [[6, 0], [0, 36], [22, 54]], (u, v, h) => [u, 688 + h, Z + v], { n: 12 });
  coxim('manta', 'rotulo-rosa', 178, 217, [[0, 0], [0, 26], [26, 44]], (u, v, h) => [178 + u, 724 + h + (h > 30 ? 5 * Math.sin(u / 40 + v / 70) : 0), Z + v], { n: 10 });
  prisma('vira', 'rotulo-creme', [[-20, 736], [62, 736], [70, 756], [54, 774], [-10, 774], [-28, 756]], Z - 214, Z + 214, (u, v, h) => [u, v, h]);
  fofo('travesseiro', 'rotulo-azul', 80, 140, 50, (u, v, h) => [-250 + u, 734 + h, Z + v], { n: 4 });
  /* etiqueta colorida na frente da cuba, sem texto */
  const f = Z + C.b;
  caixa('suporte', 'mod-branco', -270, -110, 768, 872, f - 16, f + 3);
  caixa('cartao', 'rotulo-rosa', -260, -120, 778, 862, f + 2, f + 6);
  /* móvel de baixo com gaveta, toalhas e cesto de fraldas */
  caixa('movel', 'mod-madeira', -362, 362, 160, 350, 45, 560);
  frente('gaveta', 'mod-branco', -335, 335, 184, 326, 558, 574, 6);
  caixa('puxador', 'mod-aco', -80, 80, 254, 268, 573, 586);
  [['rotulo-azul', 0], ['mod-verde', 1]].forEach(([cor, i]) => pano(`toalha${i}`, cor, -300 + 6 * i, -50 - 4 * i, 350 + 58 * i, 408 + 58 * i, 180, 520 - 8 * i));
  coxim('cesto', 'rotulo-amarelo', 135, 165, [[22, 0], [0, 120], [14, 120]], (u, v, h) => [165 + u, 350 + h, 350 + v], { n: 8 });
  for (let i = 0; i < 2; i++) pano(`fralda${i}`, 'mod-branco', 66 + i * 100, 164 + i * 100, 460, 525 - i * 8, 235, 465, 20);
}

/** Argola em qualquer plano ou contorno: `f(w)` dá [ponto, direção para fora, direção do eixo]. */
function laco(nome, material, n, lados, r, f) {
  const pontos = {}, faces = [], q = (i, k) => `${nome}_${(i + n) % n}_${(k + lados) % lados}`;
  for (let i = 0; i < n; i++) { const [p, o, e] = f(2 * Math.PI * (i + 0.5) / n); for (let k = 0; k < lados; k++) { const a = 2 * Math.PI * (k + 0.5) / lados; pontos[q(i, k)] = p.map((c, j) => m(c + r * (Math.cos(a) * o[j] + Math.sin(a) * e[j]))); faces.push([q(i, k), q(i + 1, k), q(i + 1, k + 1), q(i, k + 1)]); } }
  lista.push({ nome, material, liso: 80, pontos, faces, vincos: [] });
}

/** Rodinha presa na ponta do pé. */
function rodizio(k, x, z) {
  tubo(`roda${k}`, 'mod-grafite', [[x - 13, 33, z], [x + 13, 33, z]], 33, { lados: 8, u: [0, 1, 0] });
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
  ['bandeja', 'barra', 28, 'os tubos da armação se encontram soldados'],
  ['bandeja', 'cabeceira', 28, 'os tubos da armação se encontram soldados'],
  ['bandeja', 'cuba', 28, 'a cuba transparente recebe a parte'],
  ['bandeja', 'pesD', 28, 'os tubos da armação se encontram soldados'],
  ['bandeja', 'pesE', 28, 'os tubos da armação se encontram soldados'],
  ['borda', 'cuba', 28, 'a cuba transparente recebe a parte'],
  ['cabeceira', 'painel', 28, 'os tubos da armação se encontram soldados'],
  ['cartao', 'suporte', 28, 'a etiqueta prende na cuba'],
  ['cesto', 'fralda0', 28, 'a pilha assenta no móvel de baixo'],
  ['cesto', 'fralda1', 28, 'a pilha assenta no móvel de baixo'],
  ['cesto', 'movel', 28, 'a pilha assenta no móvel de baixo'],
  ['colchao', 'cuba', 28, 'a cuba transparente recebe a parte'],
  ['colchao', 'manta', 28, 'a roupa de cama assenta no colchão'],
  ['colchao', 'travesseiro', 28, 'a roupa de cama assenta no colchão'],
  ['colchao', 'vira', 28, 'a roupa de cama assenta no colchão'],
  ['cuba', 'manta', 54, 'a roupa de cama assenta no colchão'],
  ['cuba', 'suporte', 28, 'a etiqueta prende na cuba'],
  ['gaveta', 'movel', 28, 'o móvel prende na armação'],
  ['gaveta', 'puxador', 28, 'o móvel prende na armação'],
  ['manta', 'vira', 42, 'a roupa de cama assenta no colchão'],
  ['movel', 'pesD', 28, 'o móvel prende na armação'],
  ['movel', 'pesE', 28, 'o móvel prende na armação'],
  ['movel', 'toalha0', 28, 'a pilha assenta no móvel de baixo'],
  ['pesD', 'rodaDa', 28, 'a rodinha prende no pé da armação'],
  ['pesD', 'rodaDb', 28, 'a rodinha prende no pé da armação'],
  ['pesE', 'rodaEa', 28, 'a rodinha prende no pé da armação'],
  ['pesE', 'rodaEb', 28, 'a rodinha prende no pé da armação'],
  ['toalha0', 'toalha1', 28, 'a pilha assenta no móvel de baixo'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-berco', desc: 'berço de hospital com cuba transparente, armação de tubo curvo, colchão, manta dobrada, gaveta e rodinhas' },
  PARAMS: TABELA,
  MATERIAIS: {
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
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
    objeto: 'berço de hospital com cuba transparente, armação de tubo curvo, colchão, manta dobrada, gaveta e rodinhas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
