/* jp-tomografo — tomógrafo com anel grande e liso, abertura redonda iluminada, painéis e mesa deslizante com colchonete.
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

export const TABELA = { altura: 1900, anel: { meiaLargura: 1000, meiaAltura: 950, furo: 360, centro: 985 }, mesa: { z0: 470, z1: 2800 } };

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

/** Anel de borda quase quadrada com furo redondo: cada volta é [z, raio] (redonda) ou [z, recuo, 'fora'] (na borda de fora). */
function anelao(nome, voltas, A, n, grupos) {
  const pontos = {}, faces = [], q = (j, i) => `${nome}_${j % voltas.length}_${i % n}`, pot = (c) => Math.sign(c) * Math.abs(c) ** (2 / 3.4);
  voltas.forEach(([z, r, fora], j) => { for (let i = 0; i < n; i++) { const w = 2 * Math.PI * (i + 0.5) / n, C = Math.cos(w), S = Math.sin(w); pontos[q(j, i)] = (fora ? [(A.meiaLargura - r) * pot(C), A.meiaAltura + (A.meiaAltura - r) * pot(S), z] : [r * C, A.centro + r * S, z]).map(m); } });
  voltas.forEach((_, j) => { for (let i = 0; i < n; i++) faces.push([q(j, i), q(j, i + 1), q(j + 1, i + 1), q(j + 1, i)]); });
  lista.push({ nome, material: null, liso: 40, pontos, faces, vincos: [], grupos: Object.entries(grupos).map(([mat, js]) => ({ nome: mat, pontos: js.flatMap((j) => Array.from({ length: n }, (_, i) => q(j, i))) })) });
}

/** Peça comprida em z com a seção em calha: `fundo(x)` é a altura de baixo; `voltas` são [z, meia largura, espessura]. */
function calha(nome, material, fundo, voltas, n = 6) {
  const pontos = {}, faces = [], q = (j, k, i) => `${nome}_${j}_${k}_${i}`, fim = voltas.length - 1;
  voltas.forEach(([z, a, e, sobe = 0], j) => { for (let i = 0; i <= n; i++) { const x = a * (2 * i / n - 1); pontos[q(j, 0, i)] = [x, fundo(x) + sobe, z].map(m); pontos[q(j, 1, i)] = [x, fundo(x) + sobe + e, z].map(m); } });
  for (let j = 0; j < fim; j++) { for (let i = 0; i < n; i++) faces.push([q(j, 1, i), q(j + 1, 1, i), q(j + 1, 1, i + 1), q(j, 1, i + 1)], [q(j, 0, i + 1), q(j + 1, 0, i + 1), q(j + 1, 0, i), q(j, 0, i)]); faces.push([q(j, 0, 0), q(j + 1, 0, 0), q(j + 1, 1, 0), q(j, 1, 0)], [q(j, 1, n), q(j + 1, 1, n), q(j + 1, 0, n), q(j, 0, n)]); }
  for (let i = 0; i < n; i++) faces.push([q(0, 0, i), q(0, 1, i), q(0, 1, i + 1), q(0, 0, i + 1)], [q(fim, 0, i + 1), q(fim, 1, i + 1), q(fim, 1, i), q(fim, 0, i)]);
  lista.push({ nome, material, liso: 40, pontos, faces, vincos: [] });
}

function montar(T) {
  const A = T.anel, F = 760, R = A.furo, { z0, z1 } = T.mesa;
  anelao('anel', [[20, R], [470, R], [F - 60, R + 105], [F - 18, R + 135], [F, R + 160], [F, 110, 'fora'], [F - 36, 34, 'fora'], [F - 120, 0, 'fora'], [90, 0, 'fora'], [0, 60, 'fora'], [0, R + 40]], A, 32, { 'mod-cinza': [0, 1, 2], 'tela-ceu': [2, 3], 'mod-branco': [3, 4, 5, 6, 7, 8, 9, 10, 0] });
  /* painéis dos dois lados e visor no alto */
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
    const x = s * 715;
    caixa(`painel${k}`, 'mod-grafite', x - 78, x + 78, 850, 1130, F - 1, F + 14);
    caixa(`visor${k}`, 'tela-noite', x - 58, x + 58, 1010, 1110, F + 13, F + 17);
    ['tela-verde', 'tela-amarelo', 'tela-ceu', 'tela-branco'].forEach((c, i) => { const a = x - 56 + (i % 2) * 62, b = 932 - 58 * (i >> 1); caixa(`tecla${k}${i}`, c, a, a + 50, b, b + 44, F + 13, F + 20); });
    fita(`traco${k}`, 'tela-ceu', [[[x - 46, 1034], [x - 18, 1072], [x + 10, 1048], [x + 46, 1092]]], 7, F + 16.5, F + 20);
  }
  caixa('moldura', 'mod-grafite', -190, 190, 1595, 1735, F - 1, F + 14);
  caixa('visorAlto', 'tela-noite', -172, 172, 1613, 1717, F + 13, F + 17);
  /* corte do corpo na tela: contorno e dois pulmões */
  const oval = (x, a, b, n) => Array.from({ length: n + 1 }, (_, i) => [x + a * Math.cos(2 * Math.PI * i / n), 1665 + b * Math.sin(2 * Math.PI * i / n)]);
  fita('corte', 'tela-verde', [oval(0, 76, 40, 12), oval(-34, 20, 22, 6), oval(34, 20, 22, 6)], 6, F + 16.5, F + 20);
  ['tela-verde', 'tela-amarelo', 'tela-vermelho'].forEach((c, i) => caixa(`luz${i}`, c, 116, 146, 1690 - i * 32, 1706 - i * 32, F + 16.5, F + 20));
  caixa('rodape', 'mod-azul', -560, 560, 90, 130, F - 1, F + 5);
  /* mesa */
  caixa('passadeira', 'mod-grafite', -170, 170, 0, 55, F - 135, 1130);
  coxim('sapata', 'mod-grafite', 300, 640, [[0, 0], [0, 34], [24, 56]], (u, v, h) => [u, h, 1750 + v], { n: 12, e: 5 });
  coxim('pedestal', 'mod-branco', 235, 540, [[0, 0], [30, 120], [30, 470], [6, 560]], (u, v, h) => [u, 52 + h, 1750 + v], { n: 12, e: 5 });
  caixa('trilho', 'mod-cinza', -200, 200, 606, 690, 960, 2740);
  for (const s of [-1, 1]) caixa(`lateral${s > 0 ? 'D' : 'E'}`, 'mod-azul', s > 0 ? 199 : -212, s > 0 ? 212 : -199, 630, 668, 1000, 2700);
  const cava = (y) => (x) => y + 44 * (x / 240) ** 2;
  calha('berco', 'mod-branco', cava(684), [[z0, 170, 16, 4], [z0 + 60, 232, 26], [z1 - 60, 240, 26], [z1, 200, 18, 4]]);
  calha('colchonete', 'mod-azul', cava(708), [[z0 + 330, 180, 14], [z0 + 370, 205, 40], [z1 - 110, 208, 40], [z1 - 70, 185, 14]]);
  calha('apoio', 'mod-grafite', cava(706), [[z0 + 50, 130, 20], [z0 + 90, 165, 46], [z0 + 290, 170, 46], [z0 + 334, 150, 20]]);
  fofo('travesseiro', 'lencol', 120, 108, 72, (u, v, h) => [u, 740 + h + 0.0016 * u * u, z0 + 190 + v], { n: 6 });
  [1500, 2100].forEach((z, i) => calha(`cinta${i}`, 'mod-grafite', cava(744), [[z, 212, 9], [z + 70, 212, 9]]));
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
  ['anel', 'moldura', 28, 'a parte prende na frente do anel'],
  ['anel', 'painelD', 28, 'a parte prende na frente do anel'],
  ['anel', 'painelE', 28, 'a parte prende na frente do anel'],
  ['anel', 'passadeira', 57, 'o berço corre no pedestal da mesa'],
  ['anel', 'rodape', 28, 'a parte prende na frente do anel'],
  ['apoio', 'berco', 53, 'o paciente deita no berço que desliza'],
  ['apoio', 'colchonete', 28, 'o paciente deita no berço que desliza'],
  ['apoio', 'travesseiro', 39, 'o paciente deita no berço que desliza'],
  ['berco', 'colchonete', 51, 'o paciente deita no berço que desliza'],
  ['berco', 'trilho', 28, 'o paciente deita no berço que desliza'],
  ['cinta0', 'colchonete', 42, 'o paciente deita no berço que desliza'],
  ['cinta1', 'colchonete', 42, 'o paciente deita no berço que desliza'],
  ['corte', 'visorAlto', 28, 'a parte prende na frente do anel'],
  ['lateralD', 'trilho', 28, 'o berço corre no pedestal da mesa'],
  ['lateralE', 'trilho', 28, 'o berço corre no pedestal da mesa'],
  ['luz0', 'visorAlto', 28, 'a parte prende na frente do anel'],
  ['luz1', 'visorAlto', 28, 'a parte prende na frente do anel'],
  ['luz2', 'visorAlto', 28, 'a parte prende na frente do anel'],
  ['moldura', 'visorAlto', 28, 'a parte prende na frente do anel'],
  ['painelD', 'teclaD0', 28, 'a parte prende na frente do anel'],
  ['painelD', 'teclaD1', 28, 'a parte prende na frente do anel'],
  ['painelD', 'teclaD2', 28, 'a parte prende na frente do anel'],
  ['painelD', 'teclaD3', 28, 'a parte prende na frente do anel'],
  ['painelD', 'visorD', 28, 'a parte prende na frente do anel'],
  ['painelE', 'teclaE0', 28, 'a parte prende na frente do anel'],
  ['painelE', 'teclaE1', 28, 'a parte prende na frente do anel'],
  ['painelE', 'teclaE2', 28, 'a parte prende na frente do anel'],
  ['painelE', 'teclaE3', 28, 'a parte prende na frente do anel'],
  ['painelE', 'visorE', 28, 'a parte prende na frente do anel'],
  ['passadeira', 'sapata', 28, 'o berço corre no pedestal da mesa'],
  ['pedestal', 'sapata', 28, 'o berço corre no pedestal da mesa'],
  ['pedestal', 'trilho', 28, 'o berço corre no pedestal da mesa'],
  ['tracoD', 'visorD', 28, 'a parte prende na frente do anel'],
  ['tracoE', 'visorE', 28, 'a parte prende na frente do anel'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-tomografo', desc: 'tomógrafo com anel grande e liso, abertura redonda iluminada, painéis e mesa deslizante com colchonete' },
  PARAMS: TABELA,
  MATERIAIS: {
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'tela-vermelho': { tipo: 'liso', cor: '#FF4238' },
    'tela-branco': { tipo: 'liso', cor: '#F4FAFF' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'lencol': { tipo: 'liso', cor: '#DCEBEA' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'tomógrafo com anel grande e liso, abertura redonda iluminada, painéis e mesa deslizante com colchonete',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
