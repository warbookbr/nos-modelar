/* jp-mesa-de-raio-x — mesa de raio X com colchonete, coluna no trilho, braço, tubo grande arredondado e luz de mira.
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

export const TABELA = { altura: 2100, mesa: { z: 612, meia: 288 }, tubo: { y: 1690, raio: 128 } };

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

/** Cabo solto: passa por todos os pontos com `n` pedaços macios entre cada par. */
function curva(p, n = 3) {
  const r = [];
  for (let i = 0; i + 1 < p.length; i++) { const [a, b, c, d] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]]; for (let k = 0; k < n; k++) { const t = k / n; r.push([0, 1, 2].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3))); } }
  return [...r, p.at(-1)];
}

function montar(T) {
  const Z = T.mesa.z, Y = T.tubo.y, R = T.tubo.raio;
  /* trilho e coluna */
  caixa('trilho', 'mod-aco', -1095, 1095, 0, 34, 20, 210);
  caixa('ranhura', 'mod-grafite', -1070, 1070, 33, 37, 95, 135);
  caixa('carro', 'mod-grafite', -190, 190, 34, 210, 10, 225, 24);
  caixa('coluna', 'mod-branco', -80, 80, 205, 2100, 40, 190, 20);
  [[270, Y - 136], [Y + 136, 2050]].forEach(([a, b], i) => caixa(`guia${i}`, 'mod-grafite', -26, 26, a, b, 189, 193));
  caixa('luva', 'mod-azul', -128, 128, Y - 140, Y + 140, 140, 250, 24);
  for (const s of [-1, 1]) caixa(`abraco${s > 0 ? 'D' : 'E'}`, 'mod-azul', s > 0 ? 78 : -112, s > 0 ? 112 : -78, Y - 110, Y + 110, 60, 150, 0);
  tubo('braco', 'mod-aco', [[0, Y, 240], [0, Y, Z - R + 25]], 52, { lados: 6 });
  tubo('gola', 'mod-grafite', [[0, Y, Z - R - 32], [0, Y, Z - R + 30]], 72, { lados: 8 });
  /* cabeçote: cilindro deitado de pontas redondas */
  coxim('cabecote', 'mod-branco', R, R, [[10, -165], [0, -155], [0, 155], [10, 165]], (u, v, h) => [h, Y + u, Z + v], { n: 12, e: 2 });
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) coxim(`ponta${k}`, 'mod-grafite', R - 14, R - 14, [[0, 160], [0, 225], [22, 268], [62, 288]], (u, v, h) => [s * h, Y + u, Z + v], { n: 12, e: 2 });
  caixa('caixaLuz', 'mod-grafite', -108, 108, 1430, 1580, Z - 100, Z + 100, 20);
  caixa('lente', 'tela-amarelo', -62, 62, 1420, 1431, Z - 62, Z + 62);
  tubo('guidao', 'mod-aco', [[-95, 1505, Z + 60], [-160, 1505, Z + 60], [-190, 1505, Z + 90], [-190, 1505, Z + 175], [-160, 1505, Z + 205], [160, 1505, Z + 205], [190, 1505, Z + 175], [190, 1505, Z + 90], [160, 1505, Z + 60], [95, 1505, Z + 60]], 14, { lados: 4, u: [0, 1, 0] });
  caixa('painel', 'mod-cinza', -92, 92, Y - 62, Y + 62, Z + 118, Z + 156);
  caixa('visor', 'tela-noite', -72, 72, Y - 42, Y + 42, Z + 155, Z + 159);
  fita('visorAlvo', 'tela-ceu', [[[-50, Y], [50, Y]], [[0, Y - 32], [0, Y + 32]]], 7, Z + 158.5, Z + 162);
  tubo('cabo', 'mod-grafite', curva([[205, Y + 104, Z], [225, Y + 190, Z - 15], [250, Y + 290, Z - 120], [225, Y + 338, Z - 270], [150, Y + 318, 190], [70, Y + 255, 115]], 2), 20, { lados: 4 });
  /* mesa */
  for (const [x, k] of [[-560, 'E'], [560, 'D']]) {
    caixa(`travessa${k}`, 'mod-grafite', x - 70, x + 70, 0, 24, 200, 420);
    coxim(`sapata${k}`, 'mod-grafite', 230, 235, [[0, 0], [0, 30], [22, 48]], (u, v, h) => [x + u, h, Z + v], { n: 12 });
    coxim(`pedestal${k}`, 'mod-branco', 165, 175, [[0, 0], [30, 90], [30, 560]], (u, v, h) => [x + u, 44 + h, Z + v], { n: 12 });
  }
  caixa('chassi', 'mod-cinza', -930, 930, 600, 694, Z - 225, Z + 225);
  caixa('gaveta', 'mod-grafite', -230, 230, 612, 682, Z + 224, Z + 250);
  caixa('puxador', 'mod-aco', -90, 90, 652, 666, Z + 249, Z + 272);
  caixa('tampo', 'mod-branco', -1100, 1100, 690, 748, Z - T.mesa.meia, Z + T.mesa.meia, 18);
  coxim('colchonete', 'mod-azul', 1062, 256, [[14, 0], [0, 14], [0, 46], [22, 66]], (u, v, h) => [u, 747 + h, Z + v], { n: 16, e: 7 });
  fofo('travesseiro', 'lencol', 140, 200, 92, deitada(-870, 806, Z), { n: 6 });
  fita('mira', 'tela-amarelo', [[[-150, 0], [150, 0]], [[0, -150], [0, 150]], ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => [[a * 190, b * 110], [a * 190, b * 175], [a * 125, b * 175]])], 30, 812, 820, (x, y, z) => [x, z, Z - y]);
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
  ['abracoD', 'coluna', 28, 'a parte prende no braço do raio X'],
  ['abracoD', 'luva', 28, 'a parte prende no braço do raio X'],
  ['abracoE', 'coluna', 28, 'a parte prende no braço do raio X'],
  ['abracoE', 'luva', 28, 'a parte prende no braço do raio X'],
  ['braco', 'cabecote', 28, 'a parte prende no braço do raio X'],
  ['braco', 'gola', 62, 'a parte prende no braço do raio X'],
  ['braco', 'luva', 28, 'a parte prende no braço do raio X'],
  ['cabecote', 'caixaLuz', 28, 'a parte prende no braço do raio X'],
  ['cabecote', 'gola', 31, 'a parte prende no braço do raio X'],
  ['cabecote', 'painel', 28, 'a parte prende no braço do raio X'],
  ['cabecote', 'pontaD', 28, 'a parte prende no braço do raio X'],
  ['cabecote', 'pontaE', 28, 'a parte prende no braço do raio X'],
  ['cabo', 'coluna', 29, 'o cabo vai do tubo de raio X à coluna'],
  ['cabo', 'pontaD', 28, 'o cabo vai do tubo de raio X à coluna'],
  ['caixaLuz', 'guidao', 28, 'a parte prende no braço do raio X'],
  ['caixaLuz', 'lente', 28, 'a luz de mira sai da caixa e marca o colchonete'],
  ['carro', 'coluna', 28, 'a coluna corre no trilho do chão'],
  ['carro', 'ranhura', 28, 'a coluna corre no trilho do chão'],
  ['carro', 'trilho', 28, 'a coluna corre no trilho do chão'],
  ['chassi', 'gaveta', 28, 'a parte da mesa assenta na de baixo'],
  ['chassi', 'pedestalD', 28, 'a parte da mesa assenta na de baixo'],
  ['chassi', 'pedestalE', 28, 'a parte da mesa assenta na de baixo'],
  ['chassi', 'tampo', 28, 'a parte da mesa assenta na de baixo'],
  ['colchonete', 'mira', 28, 'a luz de mira sai da caixa e marca o colchonete'],
  ['colchonete', 'tampo', 28, 'o colchonete descansa no tampo'],
  ['colchonete', 'travesseiro', 28, 'o colchonete descansa no tampo'],
  ['coluna', 'guia0', 28, 'a parte da mesa assenta na de baixo'],
  ['coluna', 'guia1', 28, 'a parte da mesa assenta na de baixo'],
  ['coluna', 'luva', 55, 'a parte prende no braço do raio X'],
  ['gaveta', 'puxador', 28, 'a parte da mesa assenta na de baixo'],
  ['guia0', 'luva', 28, 'a parte prende no braço do raio X'],
  ['guia1', 'luva', 28, 'a parte prende no braço do raio X'],
  ['painel', 'visor', 28, 'a parte prende no braço do raio X'],
  ['pedestalD', 'sapataD', 28, 'a parte da mesa assenta na de baixo'],
  ['pedestalE', 'sapataE', 28, 'a parte da mesa assenta na de baixo'],
  ['ranhura', 'trilho', 28, 'a coluna corre no trilho do chão'],
  ['sapataD', 'travessaD', 29, 'a parte da mesa assenta na de baixo'],
  ['sapataE', 'travessaE', 29, 'a parte da mesa assenta na de baixo'],
  ['travessaD', 'trilho', 28, 'a coluna corre no trilho do chão'],
  ['travessaE', 'trilho', 28, 'a coluna corre no trilho do chão'],
  ['visor', 'visorAlvo', 28, 'a parte prende no braço do raio X'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-mesa-de-raio-x', desc: 'mesa de raio X com colchonete, coluna no trilho, braço, tubo grande arredondado e luz de mira' },
  PARAMS: TABELA,
  MATERIAIS: {
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
    'lencol': { tipo: 'liso', cor: '#DCEBEA' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'mesa de raio X com colchonete, coluna no trilho, braço, tubo grande arredondado e luz de mira',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
