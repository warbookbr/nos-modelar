/* jp-estante-triagem — estante de triagem do correio: escaninhos com cartas em cima, bancada e caixas de cartas embaixo.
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

export const TABELA = { altura: 1900, x: 750, fundo: 450, raso: 330, mesa: 640, colunas: 6, linhas: 6 };

function montar(T) {
  const { x: X, altura: A, fundo: F, raso: R, mesa: M, colunas: C, linhas: L } = T, W = 'madeira-clara', e = 22;
  /* corpo: lado em degrau, fundo embaixo e raso em cima */
  [-1, 1].forEach((s) => chapa(s < 0 ? 'ladoE' : 'ladoD', W, [[0, 0], [F - 14, 0], [F - 14, M - 20], [R, M - 20], [R, A - 30], [0, A - 30]], s * X, s * (X - e), 'x'));
  caixa('costas', 'madeira', -X + e, X - e, 60, A - 34, 0, 14);
  caixa('rodape', 'metal-escuro', -X + e, X - e, 0, 60, 14, F - 50); caixa('chao', W, -X + e, X - e, 60, 84, 14, F - 18);
  caixa('mesa', W, -X, X, M - 22, M + 8, 14, F); caixa('topo', W, -X, X, A - 32, A, 0, R + 12);
  /* escaninhos */
  const y0 = M + 8, passo = (A - 32 - y0) / L, vao = (2 * X - 2 * e) / C, xc = (j) => -X + e + vao * (j + 0.5);
  for (let i = 1; i < L; i++) caixa(`prateleira${i}`, W, -X + e, X - e, y0 + i * passo - 8, y0 + i * passo + 8, 14, R - 4);
  for (let j = 1; j < C; j++) caixa(`divisao${j}`, W, -X + e + j * vao - 6, -X + e + j * vao + 6, y0, A - 32, 14, R - 12);
  /* cartas: cada casa tem um arranjo; d = deitada [altura, meia largura, recuo, desvio], uma sobre a outra; p = em pé [x0, x1, altura, recuo]; t = tombada no lado da casa [altura, recuo] */
  const ARRANJOS = { A: { d: [[46, 92, 34, -4], [22, 78, 60, 10]] }, B: { d: [[26, 82, 54, 2], [44, 94, 30, 0]] }, C: { d: [[60, 95, 28, 0]] }, D: { p: [[-108, -46, 138, 36], [-46, 2, 118, 56]] }, E: { p: [[-104, -34, 128, 40]], t: [[126, 48]] }, F: { d: [[30, 88, 44, 6]] }, G: { p: [[44, 110, 134, 34]], d: [[34, 70, 50, -40]] }, H: { d: [[84, 92, 32, 2]] }, I: { p: [[-20, 108, 122, 38]] } };
  const br = 'mod-branco', cr = 'rotulo-creme', kr = 'rotulo-marrom', az = 'rotulo-azul', rs = 'rotulo-rosa', am = 'rotulo-amarelo', vd = 'rotulo-verde';
  const casas = [
    ['H', cr], ['A', br, az], ['E', kr, br], ['C', br], ['D', cr, br], null,
    ['D', br, kr], ['F', cr], ['C', kr], ['G', br, cr], null, ['B', kr, br],
    ['A', cr, rs], null, ['D', br, az], ['F', br], ['H', cr], ['E', br, am],
    ['I', kr], ['B', az, br], ['C', cr], null, ['A', kr, br], ['F', cr],
    null, ['D', cr, br], ['F', br], ['A', br, vd], ['E', cr, kr], ['C', br],
    ['F', br], ['C', kr], ['G', cr, br], ['F', am], ['B', cr, br], ['I', br],
  ];
  casas.forEach((casa, k) => { if (!casa) return;
    const [qual, ...cor] = casa, { d = [], p = [], t = [] } = ARRANJOS[qual], x = xc(k % C), i = Math.floor(k / C), y0c = i ? y0 + i * passo + 8 : y0; let y = y0c, c = 0;
    p.forEach(([a, b, h, z]) => { caixa(`carta${k}c${c}`, cor[c++], x + a, x + b, y0c, y0c + h, 60, R - z); });
    d.forEach(([h, a, z, s]) => { caixa(`carta${k}c${c}`, cor[c++], x - a + s, x + a + s, y, y + h, 60, R - z); y += h; });
    t.forEach(([h, z]) => { const r = x + vao / 2 - 6; chapa(`carta${k}c${c}`, cor[c++], [[r - 84, y0c], [r - 60, y0c], [r, y0c + h], [r - 24, y0c + h + 6]], 60, R - z, 'z'); });
  });
  /* embaixo: três caixas de plástico com maços em pé */
  [['mod-azul', -482], ['rotulo-vermelho', 0], ['mod-azul', 482]].forEach(([cor, x], i) => {
    chapa(`cesto${i}`, cor, [[x - 196, 84], [x + 196, 84], [x + 216, 330], [x - 216, 330]], 40, F - 40, 'z');
    [[br, -190, -20, 430], [[cr, kr, br][i], -6, 180, [470, 400, 450][i]]].forEach(([c, a, b, h], k) => caixa(`maco${i}${k}`, c, x + a, x + b, 326, h, 90, F - 90 - 30 * k));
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
  ['carta0c0', 'mesa', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta11c0', 'carta11c1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta11c0', 'prateleira1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta12c0', 'carta12c1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta12c0', 'prateleira2', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta14c0', 'carta14c1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta14c0', 'prateleira2', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta14c1', 'prateleira2', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta15c0', 'prateleira2', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta16c0', 'prateleira2', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta17c0', 'prateleira2', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta17c1', 'prateleira2', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta18c0', 'prateleira3', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta19c0', 'carta19c1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta19c0', 'prateleira3', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta1c0', 'carta1c1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta1c0', 'mesa', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta20c0', 'prateleira3', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta22c0', 'carta22c1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta22c0', 'prateleira3', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta23c0', 'prateleira3', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta25c0', 'carta25c1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta25c0', 'prateleira4', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta25c1', 'prateleira4', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta26c0', 'prateleira4', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta27c0', 'carta27c1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta27c0', 'prateleira4', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta28c0', 'prateleira4', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta28c1', 'divisao5', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta28c1', 'prateleira4', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta29c0', 'prateleira4', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta2c0', 'mesa', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta2c1', 'divisao3', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta2c1', 'mesa', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta30c0', 'prateleira5', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta31c0', 'prateleira5', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta32c0', 'prateleira5', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta32c1', 'prateleira5', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta33c0', 'prateleira5', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta34c0', 'carta34c1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta34c0', 'prateleira5', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta35c0', 'prateleira5', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta3c0', 'mesa', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta4c0', 'carta4c1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta4c0', 'mesa', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta4c1', 'mesa', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta6c0', 'carta6c1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta6c0', 'prateleira1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta6c1', 'prateleira1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta7c0', 'prateleira1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta8c0', 'prateleira1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta9c0', 'prateleira1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['carta9c1', 'prateleira1', 28, 'a carta assenta no escaninho ou na caixa'],
  ['cesto0', 'chao', 28, 'a caixa de cartas assenta na prateleira de baixo'],
  ['cesto0', 'maco00', 28, 'a carta assenta no escaninho ou na caixa'],
  ['cesto0', 'maco01', 28, 'a carta assenta no escaninho ou na caixa'],
  ['cesto1', 'chao', 28, 'a caixa de cartas assenta na prateleira de baixo'],
  ['cesto1', 'maco10', 28, 'a carta assenta no escaninho ou na caixa'],
  ['cesto1', 'maco11', 28, 'a carta assenta no escaninho ou na caixa'],
  ['cesto2', 'chao', 28, 'a caixa de cartas assenta na prateleira de baixo'],
  ['cesto2', 'maco20', 28, 'a carta assenta no escaninho ou na caixa'],
  ['cesto2', 'maco21', 28, 'a carta assenta no escaninho ou na caixa'],
  ['chao', 'costas', 28, 'as chapas da estante se encontram coladas'],
  ['chao', 'ladoD', 28, 'as chapas da estante se encontram coladas'],
  ['chao', 'ladoE', 28, 'as chapas da estante se encontram coladas'],
  ['chao', 'rodape', 28, 'as chapas da estante se encontram coladas'],
  ['costas', 'divisao1', 28, 'as chapas da estante se encontram coladas'],
  ['costas', 'divisao2', 28, 'as chapas da estante se encontram coladas'],
  ['costas', 'divisao3', 28, 'as chapas da estante se encontram coladas'],
  ['costas', 'divisao4', 28, 'as chapas da estante se encontram coladas'],
  ['costas', 'divisao5', 28, 'as chapas da estante se encontram coladas'],
  ['costas', 'ladoD', 28, 'as chapas da estante se encontram coladas'],
  ['costas', 'ladoE', 28, 'as chapas da estante se encontram coladas'],
  ['costas', 'mesa', 28, 'as chapas da estante se encontram coladas'],
  ['costas', 'prateleira1', 28, 'as chapas da estante se encontram coladas'],
  ['costas', 'prateleira2', 28, 'as chapas da estante se encontram coladas'],
  ['costas', 'prateleira3', 28, 'as chapas da estante se encontram coladas'],
  ['costas', 'prateleira4', 28, 'as chapas da estante se encontram coladas'],
  ['costas', 'prateleira5', 28, 'as chapas da estante se encontram coladas'],
  ['costas', 'rodape', 28, 'as chapas da estante se encontram coladas'],
  ['divisao1', 'mesa', 28, 'as chapas da estante se encontram coladas'],
  ['divisao1', 'prateleira1', 28, 'as chapas da estante se encontram coladas'],
  ['divisao1', 'prateleira2', 28, 'as chapas da estante se encontram coladas'],
  ['divisao1', 'prateleira3', 28, 'as chapas da estante se encontram coladas'],
  ['divisao1', 'prateleira4', 28, 'as chapas da estante se encontram coladas'],
  ['divisao1', 'prateleira5', 28, 'as chapas da estante se encontram coladas'],
  ['divisao1', 'topo', 28, 'as chapas da estante se encontram coladas'],
  ['divisao2', 'mesa', 28, 'as chapas da estante se encontram coladas'],
  ['divisao2', 'prateleira1', 28, 'as chapas da estante se encontram coladas'],
  ['divisao2', 'prateleira2', 28, 'as chapas da estante se encontram coladas'],
  ['divisao2', 'prateleira3', 28, 'as chapas da estante se encontram coladas'],
  ['divisao2', 'prateleira4', 28, 'as chapas da estante se encontram coladas'],
  ['divisao2', 'prateleira5', 28, 'as chapas da estante se encontram coladas'],
  ['divisao2', 'topo', 28, 'as chapas da estante se encontram coladas'],
  ['divisao3', 'mesa', 28, 'as chapas da estante se encontram coladas'],
  ['divisao3', 'prateleira1', 28, 'as chapas da estante se encontram coladas'],
  ['divisao3', 'prateleira2', 28, 'as chapas da estante se encontram coladas'],
  ['divisao3', 'prateleira3', 28, 'as chapas da estante se encontram coladas'],
  ['divisao3', 'prateleira4', 28, 'as chapas da estante se encontram coladas'],
  ['divisao3', 'prateleira5', 28, 'as chapas da estante se encontram coladas'],
  ['divisao3', 'topo', 28, 'as chapas da estante se encontram coladas'],
  ['divisao4', 'mesa', 28, 'as chapas da estante se encontram coladas'],
  ['divisao4', 'prateleira1', 28, 'as chapas da estante se encontram coladas'],
  ['divisao4', 'prateleira2', 28, 'as chapas da estante se encontram coladas'],
  ['divisao4', 'prateleira3', 28, 'as chapas da estante se encontram coladas'],
  ['divisao4', 'prateleira4', 28, 'as chapas da estante se encontram coladas'],
  ['divisao4', 'prateleira5', 28, 'as chapas da estante se encontram coladas'],
  ['divisao4', 'topo', 28, 'as chapas da estante se encontram coladas'],
  ['divisao5', 'mesa', 28, 'as chapas da estante se encontram coladas'],
  ['divisao5', 'prateleira1', 28, 'as chapas da estante se encontram coladas'],
  ['divisao5', 'prateleira2', 28, 'as chapas da estante se encontram coladas'],
  ['divisao5', 'prateleira3', 28, 'as chapas da estante se encontram coladas'],
  ['divisao5', 'prateleira4', 28, 'as chapas da estante se encontram coladas'],
  ['divisao5', 'prateleira5', 28, 'as chapas da estante se encontram coladas'],
  ['divisao5', 'topo', 28, 'as chapas da estante se encontram coladas'],
  ['ladoD', 'mesa', 28, 'as chapas da estante se encontram coladas'],
  ['ladoD', 'prateleira1', 28, 'as chapas da estante se encontram coladas'],
  ['ladoD', 'prateleira2', 28, 'as chapas da estante se encontram coladas'],
  ['ladoD', 'prateleira3', 28, 'as chapas da estante se encontram coladas'],
  ['ladoD', 'prateleira4', 28, 'as chapas da estante se encontram coladas'],
  ['ladoD', 'prateleira5', 28, 'as chapas da estante se encontram coladas'],
  ['ladoD', 'rodape', 28, 'as chapas da estante se encontram coladas'],
  ['ladoD', 'topo', 28, 'as chapas da estante se encontram coladas'],
  ['ladoE', 'mesa', 28, 'as chapas da estante se encontram coladas'],
  ['ladoE', 'prateleira1', 28, 'as chapas da estante se encontram coladas'],
  ['ladoE', 'prateleira2', 28, 'as chapas da estante se encontram coladas'],
  ['ladoE', 'prateleira3', 28, 'as chapas da estante se encontram coladas'],
  ['ladoE', 'prateleira4', 28, 'as chapas da estante se encontram coladas'],
  ['ladoE', 'prateleira5', 28, 'as chapas da estante se encontram coladas'],
  ['ladoE', 'rodape', 28, 'as chapas da estante se encontram coladas'],
  ['ladoE', 'topo', 28, 'as chapas da estante se encontram coladas'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-estante-triagem', desc: 'estante de triagem do correio: escaninhos com cartas em cima, bancada e caixas de cartas embaixo' },
  PARAMS: TABELA,
  MATERIAIS: {
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
    'rotulo-marrom': { tipo: 'liso', cor: '#A67C5E' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'estante de triagem do correio: escaninhos com cartas em cima, bancada e caixas de cartas embaixo',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
