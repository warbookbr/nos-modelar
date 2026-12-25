/* jp-mesa-de-parto — cama de parto com encosto erguido, estofado em gomos, apoios de perna em calha, pegadores, coluna sanfonada e base com rodinhas.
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

export const TABELA = { largura: 1900, profundidade: 800, altura: 1290 };

function montar(T) {
  const Z = T.profundidade / 2;
  /* base e coluna */
  gomo('base', 'mod-branco', -430, 430, 74, 168, Z - 250, Z + 250, { raio: 44, estufa: 6, n: 16, e: 6 });
  for (const [i, x, z] of [[0, -370, -190], [1, 370, -190], [2, -370, 190], [3, 370, 190]]) { torno(`garfo${i}`, 'mod-aco', [[22, 50], [26, 86]], x, Z + z, 8); torno(`roda${i}`, 'mod-grafite', [[20, 0], [34, 14], [34, 42], [20, 56]], x, Z + z, 10); }
  [0, 1, 2].forEach((k) => gomo(`sanfona${k}`, k % 2 ? 'mod-cinza' : 'mod-grafite', -205 + 12 * k, 205 - 12 * k, 158 + 80 * k, 246 + 80 * k, Z - 165 + 10 * k, Z + 165 - 10 * k, { raio: 30, estufa: 0, n: 12, e: 6 }));
  c2('chassi', 'mod-branco', -250, 520, 396, 440, Z - 230, Z + 230, 14);
  [-1, 1].forEach((s) => tubo(`trilho${s > 0 ? 'D' : 'E'}`, 'mod-aco', [[-190, 436, Z + s * 238], [-190, 436, Z + s * 292], [500, 436, Z + s * 292], [500, 436, Z + s * 238]], 11, { dobra: 26, lados: 6, u: [0, 1, 0] }));
  /* assento em gomo, com borda clara */
  gomo('bordaAssento', 'mod-branco', -110, 560, 432, 474, Z - 272, Z + 272, { raio: 18, estufa: 0, n: 16, e: 7 });
  gomo('assento', 'mod-verde', -118, 550, 464, 566, Z - 262, Z + 262, { raio: 46, estufa: 16, n: 16, e: 6 });
  /* encosto: concha clara, lombar e cabeça */
  const g = 41 * Math.PI / 180, C = Math.cos(g), S = Math.sin(g), sobe = (x, h, z) => [-62 - C * x + S * h, 452 + S * x + C * h, z];
  coxim('concha', 'mod-branco', 505, 278, [[26, -30], [0, -12], [0, 14], [10, 22]], (u, v, h) => sobe(520 + u, h, Z + v), { n: 16, e: 7 });
  coxim('lombar', 'mod-verde', 330, 264, [[22, 12], [0, 34], [0, 76], [14, 100], [52, 112]], (u, v, h) => sobe(350 + u, h + (h > 60 ? 12 * (v / 264) ** 2 : 0), Z + v), { n: 16, e: 6 });
  coxim('cabeca', 'mod-verde', 172, 232, [[22, 12], [0, 34], [0, 80], [14, 106], [50, 118]], (u, v, h) => sobe(846 + u, h, Z + v), { n: 16, e: 5 });
  fofo('travesseiro', 'lencol', 118, 185, 100, (u, v, h) => sobe(862 + u, 108 + h, Z + v), { n: 6 });
  tubo('pistao', 'mod-aco', [[-150, 416, Z], [-420, 716, Z]], 17, { lados: 8, u: [0, 0, 1] });
  /* parte dos pés, mais baixa, e bandeja de aço que corre embaixo do assento */
  tubo('corre', 'mod-aco', [[470, 414, Z - 130], [730, 392, Z - 130], [730, 392, Z + 130], [470, 414, Z + 130]], 12, { dobra: 30, lados: 6, u: [0, 1, 0] });
  gomo('pes', 'mod-verde', 588, 948, 398, 486, Z - 235, Z + 235, { raio: 40, estufa: 14, n: 16, e: 5 });
  coxim('bandeja', 'mod-aco', 130, 150, [[30, 0], [8, 10], [0, 62], [10, 62], [22, 16]], (u, v, h) => [400 + u, 338 + h, Z + v], { n: 14, e: 5 });
  /* apoios de perna: haste curva, calha estofada e cinta */
  [-1, 1].forEach((s) => { const q = s > 0 ? 'D' : 'E', zc = Z + s * 325, inclina = (u) => -0.2 * u;
    tubo(`haste${q}`, 'mod-aco', [[400, 440, Z + s * 284], [400, 560, Z + s * 330], [430, 872, zc]], 14, { dobra: 60, lados: 6 });
    torno(`gancho${q}`, 'mod-grafite', [[26, 418], [26, 462]], 400, Z + s * 292, 8);
    coxim(`calha${q}`, 'mod-branco', 175, 72, [[24, 0], [0, 10], [0, 24], [8, 30]], (u, v, h) => [460 + u, 846 + inclina(u) + h + 62 * (v / 72) ** 2, zc + v], { n: 14, e: 5 });
    coxim(`estofoPerna${q}`, 'mod-grafite', 162, 62, [[12, 20], [0, 32], [4, 46], [20, 52]], (u, v, h) => [460 + u, 848 + inclina(u) + h + 56 * (v / 66) ** 2, zc + v], { n: 14, e: 5 });
    tubo(`cinta${q}`, 'mod-azul', [[480, 896, zc - 70], [480, 962, zc - 46], [480, 962, zc + 46], [480, 896, zc + 70]], 9, { dobra: 30, lados: 4, u: [1, 0, 0] });
    tubo(`pegador${q}`, 'mod-aco', [[60, 436, Z + s * 294], [60, 660, Z + s * 300], [180, 660, Z + s * 300], [180, 436, Z + s * 294]], 11, { dobra: 44, lados: 6, u: [0, 0, 1] });
    tubo(`punho${q}`, 'mod-grafite', [[92, 661, Z + s * 300], [148, 661, Z + s * 300]], 18, { lados: 8, u: [0, 1, 0] }); });
  /* controle com fio, na frente */
  c2('controle', 'mod-grafite', -76, -24, 300, 442, Z + 296, Z + 324, 5); [0, 1, 2].forEach((k) => c2(`tecla${k}`, ['tela-verde', 'tela-ceu', 'tela-amarelo'][k], -64, -36, 388 - 32 * k, 406 - 32 * k, Z + 323, Z + 327));
  tubo('fio', 'mod-grafite', [[-50, 304, Z + 312], [-50, 226, Z + 300], [-150, 210, Z + 220], [-196, 300, Z + 120]], 6, { dobra: 40, lados: 4 });
}
const c2 = caixa;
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
  ['assento', 'bordaAssento', 28, 'o estofado prende na estrutura da cama'],
  ['assento', 'concha', 55, 'o estofado prende na estrutura da cama'],
  ['assento', 'lombar', 81, 'o estofado prende na estrutura da cama'],
  ['bandeja', 'chassi', 28, 'a bandeja corre embaixo do assento'],
  ['bandeja', 'corre', 28, 'a bandeja corre embaixo do assento'],
  ['base', 'garfo0', 28, 'a rodinha prende embaixo da base'],
  ['base', 'garfo1', 28, 'a rodinha prende embaixo da base'],
  ['base', 'garfo2', 28, 'a rodinha prende embaixo da base'],
  ['base', 'garfo3', 28, 'a rodinha prende embaixo da base'],
  ['base', 'sanfona0', 28, 'a coluna sanfonada sobe da base'],
  ['bordaAssento', 'chassi', 28, 'o estofado prende na estrutura da cama'],
  ['bordaAssento', 'concha', 28, 'o estofado prende na estrutura da cama'],
  ['bordaAssento', 'ganchoD', 28, 'o controle fica pendurado no trilho'],
  ['bordaAssento', 'ganchoE', 28, 'o controle fica pendurado no trilho'],
  ['bordaAssento', 'trilhoD', 28, 'o estofado prende na estrutura da cama'],
  ['bordaAssento', 'trilhoE', 28, 'o estofado prende na estrutura da cama'],
  ['cabeca', 'concha', 220, 'o estofado prende na estrutura da cama'],
  ['cabeca', 'lombar', 44, 'o estofado prende na estrutura da cama'],
  ['cabeca', 'travesseiro', 149, 'o travesseiro descansa no encosto'],
  ['calhaD', 'cintaD', 28, 'o apoio de perna prende na haste ao lado da cama'],
  ['calhaD', 'estofoPernaD', 109, 'o apoio de perna prende na haste ao lado da cama'],
  ['calhaD', 'hasteD', 54, 'o apoio de perna prende na haste ao lado da cama'],
  ['calhaE', 'cintaE', 28, 'o apoio de perna prende na haste ao lado da cama'],
  ['calhaE', 'estofoPernaE', 109, 'o apoio de perna prende na haste ao lado da cama'],
  ['calhaE', 'hasteE', 54, 'o apoio de perna prende na haste ao lado da cama'],
  ['chassi', 'corre', 33, 'a bandeja corre embaixo do assento'],
  ['chassi', 'pistao', 36, 'o estofado prende na estrutura da cama'],
  ['chassi', 'sanfona2', 28, 'a coluna sanfonada sobe da base'],
  ['cintaD', 'estofoPernaD', 28, 'o apoio de perna prende na haste ao lado da cama'],
  ['cintaE', 'estofoPernaE', 28, 'o apoio de perna prende na haste ao lado da cama'],
  ['concha', 'lombar', 481, 'o estofado prende na estrutura da cama'],
  ['concha', 'pistao', 36, 'o estofado prende na estrutura da cama'],
  ['controle', 'fio', 28, 'o controle fica pendurado no trilho'],
  ['controle', 'tecla0', 28, 'o controle fica pendurado no trilho'],
  ['controle', 'tecla1', 28, 'o controle fica pendurado no trilho'],
  ['controle', 'tecla2', 28, 'o controle fica pendurado no trilho'],
  ['controle', 'trilhoD', 28, 'o controle fica pendurado no trilho'],
  ['corre', 'pes', 31, 'a bandeja corre embaixo do assento'],
  ['ganchoD', 'hasteD', 32, 'o apoio de perna prende na haste ao lado da cama'],
  ['ganchoD', 'trilhoD', 28, 'o controle fica pendurado no trilho'],
  ['ganchoE', 'hasteE', 32, 'o apoio de perna prende na haste ao lado da cama'],
  ['ganchoE', 'trilhoE', 28, 'o controle fica pendurado no trilho'],
  ['garfo0', 'roda0', 28, 'a rodinha prende embaixo da base'],
  ['garfo1', 'roda1', 28, 'a rodinha prende embaixo da base'],
  ['garfo2', 'roda2', 28, 'a rodinha prende embaixo da base'],
  ['garfo3', 'roda3', 28, 'a rodinha prende embaixo da base'],
  ['hasteD', 'trilhoD', 28, 'o apoio de perna prende na haste ao lado da cama'],
  ['hasteE', 'trilhoE', 28, 'o apoio de perna prende na haste ao lado da cama'],
  ['pegadorD', 'punhoD', 30, 'o pegador prende no trilho ao lado do assento'],
  ['pegadorD', 'trilhoD', 28, 'o pegador prende no trilho ao lado do assento'],
  ['pegadorE', 'punhoE', 30, 'o pegador prende no trilho ao lado do assento'],
  ['pegadorE', 'trilhoE', 28, 'o pegador prende no trilho ao lado do assento'],
  ['sanfona0', 'sanfona1', 28, 'a coluna sanfonada sobe da base'],
  ['sanfona1', 'sanfona2', 28, 'a coluna sanfonada sobe da base'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-mesa-de-parto', desc: 'cama de parto com encosto erguido, estofado em gomos, apoios de perna em calha, pegadores, coluna sanfonada e base com rodinhas' },
  PARAMS: TABELA,
  MATERIAIS: {
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
    'lencol': { tipo: 'liso', cor: '#DCEBEA' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'cama de parto com encosto erguido, estofado em gomos, apoios de perna em calha, pegadores, coluna sanfonada e base com rodinhas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
