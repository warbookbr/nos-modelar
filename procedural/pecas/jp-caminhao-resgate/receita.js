/* jp-caminhao-resgate — caminhão de resgate de cabine simples, com baú alto de teto branco, armários de ferramenta abertos nas laterais, guincho e holofotes.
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

export const TABELA = { altura: 2690, meia: 880, eixos: [1640, -1420], raio: 390 };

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
/** Lataria: contorno de lado [z, y, recuo?] com a quina das laterais chanfrada em `c`; `W(y)` é a meia largura. Sem `recuo` = [dz, dy], a quina recua por igual. */
function casco(nome, material, cont, W, c) {
  const n = cont.length, area = cont.reduce((t, p, i) => t + p[0] * cont[(i + 1) % n][1] - cont[(i + 1) % n][0] * p[1], 0), g = Math.sign(area);
  const dentro = cont.map((p, i) => {
    if (p[2]) return [p[0] + p[2][0], p[1] + p[2][1]];
    const a = cont[(i + n - 1) % n], b = cont[(i + 1) % n], N = (q, r) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [-g * (r[1] - q[1]) / l, g * (r[0] - q[0]) / l]; };
    const A = N(a, p), B = N(p, b), k = c / Math.max(0.4, 1 + A[0] * B[0] + A[1] * B[1]);
    return [p[0] + k * (A[0] + B[0]), p[1] + k * (A[1] + B[1])];
  });
  const pontos = {}, faces = [], id = (j, i) => `${nome}_${j}_${(i + n) % n}`;
  [[dentro, -1, 0], [cont, -1, c], [cont, 1, c], [dentro, 1, 0]].forEach(([P, s, r], j) => P.forEach(([z, y], i) => { pontos[id(j, i)] = [s * (W(y) - r), y, z].map(m); }));
  for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) faces.push([id(j, i), id(j + 1, i), id(j + 1, i + 1), id(j, i + 1)]);
  faces.push(cont.map((_, i) => id(0, i)), cont.map((_, i) => id(3, n - 1 - i)));
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}
/** Vão da roda no contorno da lataria, de trás para a frente. */
const vaoRoda = (z, r, y, base) => [180, 144, 108, 72, 36, 0].map((g, i) => { const C = Math.cos(g * Math.PI / 180), S = Math.sin(g * Math.PI / 180); return i % 5 ? [z + r * C, y + r * S, [14 * C, 14 * S]] : [z + r * C, base, [14 * C, 0]]; });
/** Roda inteira: pneu, aro fundo e miolo, virada para o lado `s`; `x` é a face de fora. */
function rodaInteira(nome, s, x, y, z, R, larg, aro, n = 12) {
  const V = [[R, -larg], [R, -30], [R * 0.66, 0], [R * 0.52, -56], [R * 0.2, 4]], pontos = {}, faces = [], q = (j, i) => `${nome}_${j}_${(i + n) % n}`;
  V.forEach(([r, h], j) => { for (let i = 0; i < n; i++) { const a = 2 * Math.PI * (i + 0.5) / n; pontos[q(j, i)] = [s * (x + h), y + r * Math.sin(a), z + r * Math.cos(a)].map(m); } });
  for (let j = 0; j + 1 < V.length; j++) for (let i = 0; i < n; i++) faces.push([q(j, i), q(j, i + 1), q(j + 1, i + 1), q(j + 1, i)]);
  faces.push(Array.from({ length: n }, (_, i) => q(0, n - 1 - i)), Array.from({ length: n }, (_, i) => q(V.length - 1, i)));
  const anel = (...js) => js.flatMap((j) => Array.from({ length: n }, (_, i) => q(j, i)));
  lista.push({ nome, material: null, liso: 30, pontos, faces, vincos: [], grupos: [{ nome: 'borracha', pontos: anel(0, 1, 2) }, { nome: aro, pontos: anel(2, 3, 4) }] });
}
/** Portinhola de rolo: ripas em degrau e, embaixo, a barra escura de puxar. */
function rolo(nome, z0, z1, y0, y1, L, ripas = 4) {
  const b = y0 + 60, p = (y1 - b) / ripas, cont = [[0, y0], [34, y0], [34, b]];
  for (let i = 0; i < ripas; i++) cont.push(...(i ? [[26, b + i * p]] : []), [8, b + (i + 1) * p]);
  cont.push([0, y1 + 1]);
  placa(nome, null, cont, z0, z1, (h, y, z) => L(z, y, h));
  const q = (...i) => i.flatMap((k) => [`${nome}_${k}_0`, `${nome}_${k}_1`]);
  lista.at(-1).grupos = [{ nome: 'mod-aco', pontos: q(...cont.keys()) }, { nome: 'mod-grafite', pontos: q(0, 1, 2) }];
}
/** Caixa de quinas cortadas vista de frente (`eixo` 'z'), de lado ('x') ou de cima ('y'): mais leve que a chanfrada inteira. */
function bloco(nome, material, x0, x1, y0, y1, z0, z1, r, eixo = 'x') {
  if (eixo === 'x') placa(nome, material, quadro(z0, z1, y0, y1, r), x0, x1, (z, y, x) => [x, y, z]);
  else if (eixo === 'z') placa(nome, material, quadro(x0, x1, y0, y1, r), z0, z1, (x, y, z) => [x, y, z]);
  else placa(nome, material, quadro(x0, x1, z0, z1, r), y0, y1, (x, z, y) => [x, y, z]);
}

function montar(T) {
  const w = T.meia, [zf, zt] = T.eixos, V = 'posto-vermelho', W = () => w, Wc = (y) => w - 20 - 60 * Math.max(0, y - 1200) / 900, Y = 390;
  const lado = (s, larg = W) => (z, y, h) => [s * (larg(y) + h), y, z], nariz = (y) => 2450 - 230 * Math.max(0, y - 1200) / 800, frente = (x, y, h) => [x, y, nariz(y) + h], tras = (x, y, h) => [x, y, -2480 - h];
  /* cabine simples, mais baixa que o baú */
  casco('cabineBaixa', V, [[1060, 1200, [0, 0]], [1060, 430, [0, 0]], ...vaoRoda(zf, 465, Y, 430), [2380, 430, [-90, 0]], [2450, 520, [-90, 0]], [2450, 1200, [-90, 0]]], () => w - 20, 90);
  casco('cabine', V, [[1060, 1200, [0, 0]], [2450, 1200, [-90, 0]], [2220, 2000, [-70, 0]], [2130, 2090, [-50, -30]], [2000, 2120, [0, -60]], [1060, 2120, [0, -60]]], Wc, 70);
  /* baú: dois blocos vermelhos, piso, vão aberto dos armários e teto branco */
  caixa('blocoF', V, -w, w, 430, 1960, 330, 960);
  casco('blocoT', V, [[-2480, 1960, [40, 0]], [-2480, 430, [40, 0]], ...vaoRoda(zt, 465, Y, 430), [-720, 430, [0, 0]], [-720, 1960, [0, 0]]], W, 40);
  caixa('piso', V, -w, w, 430, 570, -725, 335);
  caixa('nucleo', 'mod-grafite', -470, 470, 565, 1965, -725, 335);
  casco('teto', 'mod-branco', [[-2480, 1955, [40, 0]], [960, 1955, [-40, 0]], [960, 2330], [900, 2400], [-2420, 2400], [-2480, 2330]], W, 40);
  caixa('emenda', 'mod-grafite', -700, 700, 480, 1900, 950, 1070);
  caixa('chassi', 'mod-grafite', -360, 360, 368, 440, -2420, 2300);
  for (const [i, z] of T.eixos.entries()) for (const [s, k] of [[-1, 'E'], [1, 'D']]) rodaInteira(`roda${k}${i}`, s, w - 32 + i * 20, 377, z, Y, i ? 400 : 250, 'mod-aco');
  T.eixos.forEach((z, i) => caixa(`eixo${i}`, 'mod-grafite', -w + 262 + i * 130, w - 262 - i * 130, 325, 410, z - 45, z + 45));
  /* frente: faróis quadrados, faixa branca larga, quebra-mato e guincho */
  placa('parabrisa', 'janela-carro', quadro(-690, 690, 1280, 1960, 70), -4, 10, frente);
  [-500, 60].forEach((x, i) => placa(`limpador${i}`, 'preto', [[x, 1292], [x + 26, 1286], [x + 400, 1470], [x + 392, 1490]], 9, 22, frente));
  placa('faixaF', 'mod-branco', quadro(-765, 765, 690, 960), -4, 9, frente);
  placa('grade', 'mod-grafite', quadro(-740, 740, 725, 925, 40), 8, 20, frente);
  [-570, 570].forEach((x, i) => { placa(`farol${i}`, 'luz', quadro(x - (i ? 135 : 45), x + (i ? 45 : 135), 755, 895), 19, 34, frente); placa(`pisca${i}`, 'rotulo-laranja', quadro(x + (i ? 65 : -140), x + (i ? 140 : -65), 755, 895), 19, 32, frente); });
  bloco('parachoque', 'mod-grafite', -w + 20, w - 20, 340, 580, 2400, 2530, 34);
  tubo('quebra', 'mod-aco', [[-520, 560, 2500], [-520, 1060, 2530], [520, 1060, 2530], [520, 560, 2500]], 28, { lados: 4, dobra: 90 });
  tubo('guincho', 'mod-aco', [[-190, 470, 2545], [190, 470, 2545]], 52, { lados: 8, u: [0, 1, 0] }); caixa('gancho', 'gab-amarelo', -45, 45, 395, 545, 2560, 2600);
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
    const L = lado(s), C = lado(s, Wc), B = lado(s, () => w - 20), N = (nome, mat, z0, z1, y0, y1, x0, x1, ch = 0) => (ch ? bloco : caixa)(nome + k, mat, s > 0 ? x0 : -x1, s > 0 ? x1 : -x0, y0, y1, z0, z1, ch);
    placa(`janela${k}`, 'janela-carro', [[1200, 1280], [2280, 1280], [2110, 1890], [2050, 1940], [1200, 1940]], -4, 9, C);
    placa(`faixa${k}`, 'mod-branco', quadro(1140, 2330, 860, 960), -4, 9, B); placa(`macaneta${k}`, 'mod-aco', quadro(1190, 1340, 1040, 1080), -4, 24, B);
    /* faixa amarela no baú, portinholas fechadas e, no vão do meio, a portinhola enrolada no alto */
    placa(`listra${k}`, 'posto-faixa', quadro(-2400, 900, 2070, 2200), -4, 9, L);
    rolo(`rolo${k}0`, 390, 900, 540, 1890, L); rolo(`rolo${k}1`, -1890, -950, 940, 1890, L, 3); rolo(`rolo${k}2`, -2420, -1950, 540, 1890, L);
    N('enrolada', 'mod-aco', -724, 334, 1834, 1960, 740, 862, 34);
    [1010, 1430].forEach((y, i) => N(`prateleira${i}`, 'mod-aco', -715, 325, y, y + 28, 465, 850));
    /* ferramentas grandes, uma cor para cada */
    N('gerador', 'gab-amarelo', -660, -180, 568, 900, 520, 830, 30); N('geradorP', 'mod-grafite', -600, -240, 640, 760, 825, 840);
    for (const [i, z] of [0, 170].entries()) torno(`cilindro${k}${i}`, 'mod-verde', [[74, 566], [74, 870], [28, 970]], s * 740, z, 6);
    N('maleta', 'posto-vermelho', -660, -240, 1036, 1290, 560, 830, 20);
    placa(`corda${k}`, 'fruta-laranja', roda(60, 1187, 165, 8), 560, 700, (z, y, h) => [s * h, y, z]); placa(`cordaM${k}`, 'mod-grafite', roda(60, 1187, 72, 6), 699, 706, (z, y, h) => [s * h, y, z]);
    N('macaco', 'mod-azul', -620, -120, 1456, 1600, 600, 800, 24);
    torno(`cone${k}`, 'tela-laranja', [[105, 1456], [20, 1780]], s * 720, 180, 5);
    tubo(`haste${k}`, 'mod-grafite', [[s * 790, 1930, 2130], [s * 925, 1900, 2350], [s * 925, 1600, 2355]], 13, { lados: 4 });
    bloco(`retro${k}`, 'mod-grafite', s > 0 ? 868 : -988, s > 0 ? 988 : -868, 1500, 1820, 2325, 2385, 26, 'z');
  }
  /* traseira: portinhola larga e luzes */
  rolo('roloT', -560, 560, 660, 1890, tras);
  [-710, 710].forEach((x, i) => { placa(`lanterna${i}`, 'tela-vermelho', quadro(x - 75, x + 75, 800, 1010), -4, 18, tras); placa(`re${i}`, 'rotulo-laranja', quadro(x - 75, x + 75, 680, 790), -4, 18, tras); });
  caixa('parachoqueT', 'mod-grafite', -840, 840, 400, 510, -2590, -2460);
  /* luzes da cabine: dois giros redondos e barra azul */
  caixa('barra', 'mod-grafite', -560, 560, 2110, 2160, 1560, 1800); caixa('luzM', 'tela-azul', -290, 290, 2150, 2270, 1580, 1780);
  [-440, 440].forEach((x, i) => torno(`giro${i}`, 'tela-vermelho', [[125, 2150], [125, 2270], [80, 2340]], x, 1680, 8));
  /* teto do baú: holofotes, escada e caixote */
  caixa('mastro', 'mod-grafite', -640, 640, 2390, 2470, 700, 840);
  [-460, 0, 460].forEach((x, i) => { bloco(`holofote${i}`, 'mod-grafite', x - 175, x + 175, 2460, 2690, 690, 830, 34, 'z'); caixa(`lampada${i}`, 'luz', x - 140, x + 140, 2495, 2655, 826, 842); });
  junta('escada', () => { [250, 640].forEach((x, i) => caixa(`trilho${i}`, 'mod-aco', x, x + 48, 2395, 2490, -2440, 560)); Array.from({ length: 5 }, (_, i) => caixa(`degrau${i}`, 'mod-aco', 290, 648, 2425, 2465, -2250 + i * 630, -2200 + i * 630)); });
  bloco('caixote', 'mod-azul', -700, -160, 2392, 2600, -2200, -700, 46, 'z');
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
  ['barra', 'cabine', 28, 'a luz prende na barra do teto'],
  ['barra', 'giro0', 28, 'a luz prende na barra do teto'],
  ['barra', 'giro1', 28, 'a luz prende na barra do teto'],
  ['barra', 'luzM', 28, 'a luz prende na barra do teto'],
  ['blocoF', 'chassi', 28, 'a parte prende na lataria do caminhão'],
  ['blocoF', 'emenda', 28, 'a parte prende na lataria do caminhão'],
  ['blocoF', 'enroladaD', 28, 'a parte prende na lataria do caminhão'],
  ['blocoF', 'enroladaE', 28, 'a parte prende na lataria do caminhão'],
  ['blocoF', 'nucleo', 28, 'a ferramenta fica na prateleira do armário'],
  ['blocoF', 'piso', 28, 'a parte prende na lataria do caminhão'],
  ['blocoF', 'roloD0', 28, 'a parte prende na lataria do caminhão'],
  ['blocoF', 'roloE0', 28, 'a parte prende na lataria do caminhão'],
  ['blocoF', 'teto', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 'chassi', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 'enroladaD', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 'enroladaE', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 'lanterna0', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 'lanterna1', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 'nucleo', 28, 'a ferramenta fica na prateleira do armário'],
  ['blocoT', 'parachoqueT', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 'piso', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 're0', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 're1', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 'roloD1', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 'roloD2', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 'roloE1', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 'roloE2', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 'roloT', 28, 'a parte prende na lataria do caminhão'],
  ['blocoT', 'teto', 28, 'a parte prende na lataria do caminhão'],
  ['cabine', 'cabineBaixa', 28, 'a parte prende na lataria do caminhão'],
  ['cabine', 'emenda', 28, 'a parte prende na lataria do caminhão'],
  ['cabine', 'hasteD', 83, 'o retrovisor prende na haste da cabine'],
  ['cabine', 'hasteE', 83, 'o retrovisor prende na haste da cabine'],
  ['cabine', 'janelaD', 58, 'a parte prende na lataria do caminhão'],
  ['cabine', 'janelaE', 58, 'a parte prende na lataria do caminhão'],
  ['cabine', 'parabrisa', 214, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'chassi', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'emenda', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'faixaD', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'faixaE', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'faixaF', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'macanetaD', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'macanetaE', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'parachoque', 55, 'a parte prende na lataria do caminhão'],
  ['caixote', 'teto', 28, 'a carga prende no teto do baú'],
  ['chassi', 'eixo0', 47, 'a parte prende na lataria do caminhão'],
  ['chassi', 'eixo1', 47, 'a parte prende na lataria do caminhão'],
  ['chassi', 'piso', 28, 'a parte prende na lataria do caminhão'],
  ['cilindroD0', 'piso', 28, 'a ferramenta fica na prateleira do armário'],
  ['cilindroD1', 'piso', 28, 'a ferramenta fica na prateleira do armário'],
  ['cilindroE0', 'piso', 28, 'a ferramenta fica na prateleira do armário'],
  ['cilindroE1', 'piso', 28, 'a ferramenta fica na prateleira do armário'],
  ['coneD', 'prateleira1D', 28, 'a ferramenta fica na prateleira do armário'],
  ['coneE', 'prateleira1E', 28, 'a ferramenta fica na prateleira do armário'],
  ['cordaD', 'cordaMD', 28, 'a ferramenta fica na prateleira do armário'],
  ['cordaD', 'prateleira0D', 28, 'a ferramenta fica na prateleira do armário'],
  ['cordaE', 'cordaME', 28, 'a ferramenta fica na prateleira do armário'],
  ['cordaE', 'prateleira0E', 28, 'a ferramenta fica na prateleira do armário'],
  ['eixo0', 'rodaD0', 28, 'a roda prende no eixo do caminhão'],
  ['eixo0', 'rodaE0', 28, 'a roda prende no eixo do caminhão'],
  ['eixo1', 'rodaD1', 28, 'a roda prende no eixo do caminhão'],
  ['eixo1', 'rodaE1', 28, 'a roda prende no eixo do caminhão'],
  ['enroladaD', 'teto', 28, 'a parte prende na lataria do caminhão'],
  ['enroladaE', 'teto', 28, 'a parte prende na lataria do caminhão'],
  ['escada', 'teto', 28, 'a carga prende no teto do baú'],
  ['faixaF', 'grade', 28, 'a parte prende na lataria do caminhão'],
  ['farol0', 'grade', 28, 'a parte prende na lataria do caminhão'],
  ['farol1', 'grade', 28, 'a parte prende na lataria do caminhão'],
  ['gancho', 'guincho', 38, 'o guincho prende no para-choque'],
  ['geradorD', 'geradorPD', 28, 'a ferramenta fica na prateleira do armário'],
  ['geradorD', 'piso', 28, 'a ferramenta fica na prateleira do armário'],
  ['geradorE', 'geradorPE', 28, 'a ferramenta fica na prateleira do armário'],
  ['geradorE', 'piso', 28, 'a ferramenta fica na prateleira do armário'],
  ['grade', 'pisca0', 28, 'a parte prende na lataria do caminhão'],
  ['grade', 'pisca1', 28, 'a parte prende na lataria do caminhão'],
  ['guincho', 'parachoque', 38, 'o guincho prende no para-choque'],
  ['hasteD', 'retroD', 47, 'o retrovisor prende na haste da cabine'],
  ['hasteE', 'retroE', 47, 'o retrovisor prende na haste da cabine'],
  ['holofote0', 'lampada0', 28, 'a carga prende no teto do baú'],
  ['holofote0', 'mastro', 28, 'a carga prende no teto do baú'],
  ['holofote1', 'lampada1', 28, 'a carga prende no teto do baú'],
  ['holofote1', 'mastro', 28, 'a carga prende no teto do baú'],
  ['holofote2', 'lampada2', 28, 'a carga prende no teto do baú'],
  ['holofote2', 'mastro', 28, 'a carga prende no teto do baú'],
  ['limpador0', 'parabrisa', 66, 'a parte prende na lataria do caminhão'],
  ['limpador1', 'parabrisa', 66, 'a parte prende na lataria do caminhão'],
  ['listraD', 'teto', 28, 'a parte prende na lataria do caminhão'],
  ['listraE', 'teto', 28, 'a parte prende na lataria do caminhão'],
  ['macacoD', 'prateleira1D', 28, 'a ferramenta fica na prateleira do armário'],
  ['macacoE', 'prateleira1E', 28, 'a ferramenta fica na prateleira do armário'],
  ['maletaD', 'prateleira0D', 28, 'a ferramenta fica na prateleira do armário'],
  ['maletaE', 'prateleira0E', 28, 'a ferramenta fica na prateleira do armário'],
  ['mastro', 'teto', 28, 'a carga prende no teto do baú'],
  ['nucleo', 'piso', 28, 'a ferramenta fica na prateleira do armário'],
  ['nucleo', 'prateleira0D', 28, 'a ferramenta fica na prateleira do armário'],
  ['nucleo', 'prateleira0E', 28, 'a ferramenta fica na prateleira do armário'],
  ['nucleo', 'prateleira1D', 28, 'a ferramenta fica na prateleira do armário'],
  ['nucleo', 'prateleira1E', 28, 'a ferramenta fica na prateleira do armário'],
  ['nucleo', 'teto', 28, 'a ferramenta fica na prateleira do armário'],
  ['parachoque', 'quebra', 28, 'o guincho prende no para-choque'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-caminhao-resgate', desc: 'caminhão de resgate de cabine simples, com baú alto de teto branco, armários de ferramenta abertos nas laterais, guincho e holofotes' },
  PARAMS: TABELA,
  MATERIAIS: {
    'preto': { tipo: 'liso', cor: '#2E2C2B' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'luz': { tipo: 'liso', cor: '#FFE9B0' },
    'gab-amarelo': { tipo: 'liso', cor: '#F2BC2E' },
    'tela-azul': { tipo: 'liso', cor: '#2F7DFF' },
    'tela-vermelho': { tipo: 'liso', cor: '#FF4238' },
    'tela-laranja': { tipo: 'liso', cor: '#FF9430' },
    'janela-carro': { tipo: 'liso', cor: '#3A4A5A' },
    'borracha': { tipo: 'liso', cor: '#2E2D33' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'posto-faixa': { tipo: 'liso', cor: '#F3B73B' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
    'fruta-laranja': { tipo: 'liso', cor: '#EE9A3C' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'caminhão de resgate de cabine simples, com baú alto de teto branco, armários de ferramenta abertos nas laterais, guincho e holofotes',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
