/* jp-caminhao-bomba — caminhão de bombeiro com bomba, de cabine dupla curta e avançada, painel da bomba, portinholas de rolo, escada e mangotes no teto.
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

export const TABELA = { altura: 2507, meia: 925, eixos: [1960, -1640], raio: 400 };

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
  const w = T.meia, [zf, zt] = T.eixos, V = 'posto-vermelho', W = () => w, Wc = (y) => w - 60 * Math.max(0, y - 1290) / 960;
  const lado = (s, larg = W) => (z, y, h) => [s * (larg(y) + h), y, z], nariz = (y) => 2870 - 130 * Math.max(0, y - 1290) / 800, frente = (x, y, h) => [x, y, nariz(y) + h], tras = (x, y, h) => [x, y, -2880 - h];
  /* lataria: cabine em duas partes (a emenda é o vinco da cintura), bomba no meio e corpo de armários */
  casco('cabineBaixa', V, [[1010, 1290, [0, 0]], [1010, 440, [0, 0]], ...vaoRoda(zf, 480, 400, 440), [2800, 440, [-60, 0]], [2870, 520, [-60, 0]], [2870, 1290, [-60, 0]]], W, 60);
  casco('cabine', V, [[1010, 1290, [0, 0]], [2870, 1290, [-60, 0]], [2740, 2090, [-50, 0]], [2650, 2210, [-40, -30]], [2500, 2250, [0, -50]], [1100, 2250, [0, -50]], [1010, 2180, [20, -30]]], Wc, 50);
  caixa('bomba', 'mod-grafite', -860, 860, 440, 1900, 500, 1015);
  casco('corpo', V, [[-2880, 1960], [-2880, 440, [40, 0]], ...vaoRoda(zt, 480, 400, 440), [510, 440, [0, 0]], [510, 1960, [0, -40]]], W, 40);
  caixa('chassi', 'mod-grafite', -380, 380, 375, 450, -2800, 2700);
  for (const [i, z] of T.eixos.entries()) for (const [s, k] of [[-1, 'E'], [1, 'D']]) rodaInteira(`roda${k}${i}`, s, w - 12, 386, z, 400, i ? 420 : 260, i ? 'mod-aco' : 'mod-branco');
  T.eixos.forEach((z, i) => caixa(`eixo${i}`, 'mod-grafite', -w + 252 + i * 150, w - 252 - i * 150, 330, 415, z - 45, z + 45));
  /* frente: para-brisa grande, grade, faróis redondos e para-choque branco */
  placa('parabrisa', 'janela-carro', quadro(-770, 770, 1370, 2060, 70), -4, 10, frente);
  [-560, 80].forEach((x, i) => placa(`limpador${i}`, 'preto', [[x, 1385], [x + 26, 1378], [x + 440, 1560], [x + 432, 1580]], 9, 22, frente));
  placa('grade', 'mod-grafite', quadro(-430, 430, 800, 1010, 40), -4, 14, frente);
  placa('faixaF', 'mod-branco', quadro(-850, 850, 1120, 1200), -4, 9, frente);
  [-640, 640].forEach((x, i) => { placa(`aroFarol${i}`, 'mod-aco', roda(x, 880, 165, 10), -4, 26, frente); placa(`farol${i}`, 'luz', roda(x, 880, 122, 8), 25, 38, frente); placa(`pisca${i}`, 'rotulo-laranja', quadro(x * 1.2 - 70, x * 1.2 + 70, 625, 685), -4, 14, frente); });
  bloco('parachoque', 'mod-branco', -w + 5, w - 5, 330, 590, 2815, 2985, 40);
  /* lados */
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
    const L = lado(s), C = lado(s, Wc);
    placa(`janela${k}0`, 'janela-carro', [[1960, 1370], [2680, 1370], [2600, 1990], [2560, 2040], [1960, 2040]], -4, 9, C);
    placa(`janela${k}1`, 'janela-carro', quadro(1120, 1850, 1370, 2040, 40), -4, 9, C);
    placa(`faixa${k}`, 'mod-branco', quadro(1090, 2800, 1120, 1200), -4, 9, L);
    [1990].forEach((z, i) => placa(`macaneta${k}${i}`, 'mod-aco', quadro(z, z + 150, 1020, 1060), -4, 24, L));
    [[-1110, 440]].forEach(([a, b], i) => rolo(`rolo${k}${i}`, a, b, 540, 1810, L));
    rolo(`rolo${k}2`, -2120, -1170, 960, 1810, L, 3); rolo(`rolo${k}3`, -2800, -2180, 540, 1810, L);
    /* painel da bomba: relógios, bocas de mangueira e volantes */
    const B = lado(s, () => 860);
    placa(`painel${k}`, 'mod-aco', quadro(545, 975, 520, 1840), -4, 14, B);
    [[655, 1690], [865, 1690]].forEach(([z, y], i) => junta(`relogio${k}${i}`, () => { placa(`relogioA${k}${i}`, 'mod-grafite', quadro(z - 102, z + 102, y - 102, y + 102), 13, 22, B); placa(`mostrador${k}${i}`, 'tela-branco', roda(z, y, 84, 8), 21, 31, B); placa(`relogioP${k}${i}`, 'posto-vermelho', [[z - 8, y - 14], [z + 10, y - 8], [z + (i ? 40 : -40), y + 46]], 30, 35, B); }));
    [0, 1].forEach((i) => placa(`volante${k}${i}`, ['gab-amarelo', 'gab-vermelho'][i], quadro(600 + i * 210, 710 + i * 210, 1430, 1530), 13, 44, B));
    placa(`saida${k}`, 'dourado', roda(760, 1180, 130, 8), 13, 45, B); placa(`tampa${k}`, 'mod-grafite', roda(760, 1180, 88, 6), 44, 82, B); [650, 870].forEach((z, i) => placa(`boca${k}${i}`, 'dourado', roda(z, 830, 84, 6), 13, 82, B));
    placa(`estribo${k}`, 'mod-grafite', quadro(520, 1000, 425, 470), -120, 50, L);
    /* retrovisor na quina da cabine */
    tubo(`haste${k}`, 'mod-grafite', [[s * 850, 2060, 2660], [s * 985, 2040, 2800], [s * 985, 1700, 2805]], 13, { lados: 4 });
    bloco(`retro${k}`, 'mod-grafite', s > 0 ? 930 : -1042, s > 0 ? 1042 : -930, 1590, 1940, 2780, 2840, 26, 'z');
  }
  /* traseira */
  rolo('roloT', -520, 520, 720, 1810, tras);
  [-720, 720].forEach((x, i) => { placa(`lanterna${i}`, 'tela-vermelho', quadro(x - 85, x + 85, 860, 1080), -4, 18, tras); placa(`re${i}`, 'rotulo-laranja', quadro(x - 85, x + 85, 740, 850), -4, 18, tras); placa(`luzT${i}`, 'tela-vermelho', quadro(x - 85, x + 85, 1660, 1780), -4, 26, tras); });
  caixa('degrauT', 'mod-grafite', -880, 880, 420, 520, -2990, -2860, 0);
  /* barra de luz: vermelha nas pontas, azul no meio, com alto-falante */
  caixa('barra', 'mod-grafite', -640, 640, 2240, 2290, 2150, 2430);
  [[-680, -260], [260, 680]].forEach(([a, b], i) => bloco(`luz${i}`, 'tela-vermelho', a, b, 2280, 2440, 2130, 2450, 44));
  caixa('luzM', 'tela-azul', -262, 262, 2280, 2400, 2170, 2410);
  /* teto: leito de mangueira dobrada, dois arcos, escada e mangotes */
  caixa('leito', 'mod-grafite', -640, 640, 1950, 1985, -2750, 380);
  [-400, 0, 400].forEach((x, i) => caixa(`dobra${i}`, i % 2 ? 'lux-linho' : 'tecido-creme', x - 190, x + 190, 1980, 2110 + (i % 2) * 22, -2650, 60, 0));
  [-2280, 240].forEach((z, i) => tubo(`arco${i}`, 'mod-aco', [[-790, 1945, z], [-790, 2336, z], [790, 2336, z], [790, 1945, z]], 30, { lados: 4, u: [0, 0, 1] }));
  junta('escada', () => { [210, 640].forEach((x, i) => caixa(`trilho${i}`, 'mod-aco', x, x + 48, 2335, 2435, -2800, 1420)); Array.from({ length: 6 }, (_, i) => caixa(`degrau${i}`, 'mod-aco', 250, 648, 2365, 2405, -2560 + i * 720, -2510 + i * 720)); });
  [-600, -400].forEach((x, i) => junta(`mangote${i}`, () => { tubo(`borracha${i}`, 'mangueira', [[x, 2418, -2500], [x, 2418, 700]], 82, { lados: 6, u: [0, 1, 0] }); [-2620, 660].forEach((z, j) => tubo(`bocal${i}${j}`, 'dourado', [[x, 2418, z], [x, 2418, z + 160]], 100, { lados: 6, u: [0, 1, 0] })); }));
  torno('giroT', 'tela-vermelho', [[74, 2342], [74, 2450], [44, 2500]], 0, -2280, 6);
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
  ['arco0', 'corpo', 28, 'a carga do teto prende nos arcos e no leito'],
  ['arco0', 'escada', 28, 'a carga do teto prende nos arcos e no leito'],
  ['arco0', 'giroT', 28, 'a carga do teto prende nos arcos e no leito'],
  ['arco0', 'mangote0', 28, 'a carga do teto prende nos arcos e no leito'],
  ['arco0', 'mangote1', 28, 'a carga do teto prende nos arcos e no leito'],
  ['arco1', 'corpo', 28, 'a carga do teto prende nos arcos e no leito'],
  ['arco1', 'escada', 28, 'a carga do teto prende nos arcos e no leito'],
  ['arco1', 'mangote0', 28, 'a carga do teto prende nos arcos e no leito'],
  ['arco1', 'mangote1', 28, 'a carga do teto prende nos arcos e no leito'],
  ['aroFarol0', 'cabineBaixa', 28, 'a parte prende na lataria do caminhão'],
  ['aroFarol0', 'farol0', 28, 'a parte prende na lataria do caminhão'],
  ['aroFarol1', 'cabineBaixa', 28, 'a parte prende na lataria do caminhão'],
  ['aroFarol1', 'farol1', 28, 'a parte prende na lataria do caminhão'],
  ['barra', 'cabine', 28, 'a luz prende na barra do teto'],
  ['barra', 'luz0', 28, 'a luz prende na barra do teto'],
  ['barra', 'luz1', 28, 'a luz prende na barra do teto'],
  ['barra', 'luzM', 28, 'a luz prende na barra do teto'],
  ['bocaD0', 'painelD', 28, 'o comando prende na bomba do caminhão'],
  ['bocaD1', 'painelD', 28, 'o comando prende na bomba do caminhão'],
  ['bocaE0', 'painelE', 28, 'o comando prende na bomba do caminhão'],
  ['bocaE1', 'painelE', 28, 'o comando prende na bomba do caminhão'],
  ['bomba', 'cabine', 28, 'o comando prende na bomba do caminhão'],
  ['bomba', 'cabineBaixa', 28, 'o comando prende na bomba do caminhão'],
  ['bomba', 'chassi', 28, 'o comando prende na bomba do caminhão'],
  ['bomba', 'corpo', 28, 'o comando prende na bomba do caminhão'],
  ['bomba', 'estriboD', 35, 'o comando prende na bomba do caminhão'],
  ['bomba', 'estriboE', 35, 'o comando prende na bomba do caminhão'],
  ['bomba', 'painelD', 28, 'o comando prende na bomba do caminhão'],
  ['bomba', 'painelE', 28, 'o comando prende na bomba do caminhão'],
  ['cabine', 'cabineBaixa', 28, 'a parte prende na lataria do caminhão'],
  ['cabine', 'hasteD', 87, 'o retrovisor prende na haste da cabine'],
  ['cabine', 'hasteE', 87, 'o retrovisor prende na haste da cabine'],
  ['cabine', 'janelaD0', 56, 'a parte prende na lataria do caminhão'],
  ['cabine', 'janelaD1', 56, 'a parte prende na lataria do caminhão'],
  ['cabine', 'janelaE0', 56, 'a parte prende na lataria do caminhão'],
  ['cabine', 'janelaE1', 56, 'a parte prende na lataria do caminhão'],
  ['cabine', 'parabrisa', 131, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'chassi', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'faixaD', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'faixaE', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'faixaF', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'grade', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'macanetaD0', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'macanetaE0', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'parachoque', 60, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'pisca0', 28, 'a parte prende na lataria do caminhão'],
  ['cabineBaixa', 'pisca1', 28, 'a parte prende na lataria do caminhão'],
  ['chassi', 'corpo', 28, 'a parte prende na lataria do caminhão'],
  ['chassi', 'eixo0', 45, 'a parte prende na lataria do caminhão'],
  ['chassi', 'eixo1', 45, 'a parte prende na lataria do caminhão'],
  ['corpo', 'degrauT', 28, 'a carga do teto prende nos arcos e no leito'],
  ['corpo', 'lanterna0', 28, 'a parte prende na lataria do caminhão'],
  ['corpo', 'lanterna1', 28, 'a parte prende na lataria do caminhão'],
  ['corpo', 'leito', 28, 'a carga do teto prende nos arcos e no leito'],
  ['corpo', 'luzT0', 28, 'a luz prende na barra do teto'],
  ['corpo', 'luzT1', 28, 'a luz prende na barra do teto'],
  ['corpo', 're0', 28, 'a parte prende na lataria do caminhão'],
  ['corpo', 're1', 28, 'a parte prende na lataria do caminhão'],
  ['corpo', 'roloD0', 28, 'a parte prende na lataria do caminhão'],
  ['corpo', 'roloD2', 28, 'a parte prende na lataria do caminhão'],
  ['corpo', 'roloD3', 28, 'a parte prende na lataria do caminhão'],
  ['corpo', 'roloE0', 28, 'a parte prende na lataria do caminhão'],
  ['corpo', 'roloE2', 28, 'a parte prende na lataria do caminhão'],
  ['corpo', 'roloE3', 28, 'a parte prende na lataria do caminhão'],
  ['corpo', 'roloT', 28, 'a parte prende na lataria do caminhão'],
  ['dobra0', 'leito', 28, 'a carga do teto prende nos arcos e no leito'],
  ['dobra1', 'leito', 28, 'a carga do teto prende nos arcos e no leito'],
  ['dobra2', 'leito', 28, 'a carga do teto prende nos arcos e no leito'],
  ['eixo0', 'rodaD0', 28, 'a roda prende no eixo do caminhão'],
  ['eixo0', 'rodaE0', 28, 'a roda prende no eixo do caminhão'],
  ['eixo1', 'rodaD1', 35, 'a roda prende no eixo do caminhão'],
  ['eixo1', 'rodaE1', 35, 'a roda prende no eixo do caminhão'],
  ['hasteD', 'retroD', 43, 'o retrovisor prende na haste da cabine'],
  ['hasteE', 'retroE', 43, 'o retrovisor prende na haste da cabine'],
  ['limpador0', 'parabrisa', 40, 'a parte prende na lataria do caminhão'],
  ['limpador1', 'parabrisa', 40, 'a parte prende na lataria do caminhão'],
  ['luz0', 'luzM', 28, 'a luz prende na barra do teto'],
  ['luz1', 'luzM', 28, 'a luz prende na barra do teto'],
  ['mangote0', 'mangote1', 28, 'a carga do teto prende nos arcos e no leito'],
  ['painelD', 'relogioD0', 28, 'o comando prende na bomba do caminhão'],
  ['painelD', 'relogioD1', 28, 'o comando prende na bomba do caminhão'],
  ['painelD', 'saidaD', 28, 'o comando prende na bomba do caminhão'],
  ['painelD', 'volanteD0', 28, 'o comando prende na bomba do caminhão'],
  ['painelD', 'volanteD1', 28, 'o comando prende na bomba do caminhão'],
  ['painelE', 'relogioE0', 28, 'o comando prende na bomba do caminhão'],
  ['painelE', 'relogioE1', 28, 'o comando prende na bomba do caminhão'],
  ['painelE', 'saidaE', 28, 'o comando prende na bomba do caminhão'],
  ['painelE', 'volanteE0', 28, 'o comando prende na bomba do caminhão'],
  ['painelE', 'volanteE1', 28, 'o comando prende na bomba do caminhão'],
  ['saidaD', 'tampaD', 28, 'o comando prende na bomba do caminhão'],
  ['saidaE', 'tampaE', 28, 'o comando prende na bomba do caminhão'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-caminhao-bomba', desc: 'caminhão de bombeiro com bomba, de cabine dupla curta e avançada, painel da bomba, portinholas de rolo, escada e mangotes no teto' },
  PARAMS: TABELA,
  MATERIAIS: {
    'preto': { tipo: 'liso', cor: '#2E2C2B' },
    'tecido-creme': { tipo: 'liso', cor: '#E8DCC0' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'luz': { tipo: 'liso', cor: '#FFE9B0' },
    'gab-vermelho': { tipo: 'liso', cor: '#CF3B44' },
    'gab-amarelo': { tipo: 'liso', cor: '#F2BC2E' },
    'tela-azul': { tipo: 'liso', cor: '#2F7DFF' },
    'tela-vermelho': { tipo: 'liso', cor: '#FF4238' },
    'tela-branco': { tipo: 'liso', cor: '#F4FAFF' },
    'janela-carro': { tipo: 'liso', cor: '#3A4A5A' },
    'borracha': { tipo: 'liso', cor: '#2E2D33' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'mangueira': { tipo: 'liso', cor: '#26262B' },
    'dourado': { tipo: 'liso', cor: '#D9B24A' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
    'lux-linho': { tipo: 'liso', cor: '#D8CFC2' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'caminhão de bombeiro com bomba, de cabine dupla curta e avançada, painel da bomba, portinholas de rolo, escada e mangotes no teto',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
