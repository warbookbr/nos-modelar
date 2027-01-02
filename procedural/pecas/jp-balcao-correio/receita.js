/* jp-balcao-correio — balcão de correio com faixa vermelha, balança de prato, almofada de carimbo, carimbo e bandeja de selos.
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

export const TABELA = { altura: 1200, x: 600, fundo: 600, tampo: 1000 };

/** Moldura deitada de grossura `g`. */
function aro(nome, material, x0, x1, z0, z1, g, y0, y1) {
  const pontos = {}, q = (j, i) => `${nome}_${j}_${i % 4}`;
  [[0, y0], [0, y1], [g, y1], [g, y0]].forEach(([d, y], j) => [[x0 + d, z0 + d], [x0 + d, z1 - d], [x1 - d, z1 - d], [x1 - d, z0 + d]].forEach(([x, z], i) => { pontos[q(j, i)] = [x, y, z].map(m); }));
  lista.push({ nome, material, liso: 20, pontos, faces: [0, 1, 2, 3].flatMap((j) => [0, 1, 2, 3].map((i) => [q(j, i), q(j, i + 1), q((j + 1) % 4, i + 1), q((j + 1) % 4, i)])), vincos: [] });
}

function montar(T) {
  const { x: X, fundo: F, tampo: Y } = T;
  /* tudo o que chega à lateral é reto: o módulo vizinho continua a mesma linha */
  caixa('rodape', 'metal-escuro', -X, X, 0, 90, 60, F - 60);
  caixa('corpo', 'rotulo-creme', -X, X, 90, Y - 40, 40, F - 40);
  caixa('faixa', 'rotulo-vermelho', -X, X, 740, 880, F - 40, F - 26);
  caixa('filete', 'rotulo-vermelho', -X, X, 696, 718, F - 40, F - 30);
  chapa('tampo', 'madeira-clara', [[0, Y - 40], [F - 10, Y - 40], [F, Y - 30], [F, Y - 10], [F - 10, Y], [0, Y]], -X, X, 'x');
  /* balança: base baixa, prato largo e visor para os dois lados */
  const b = -330;
  chapa('balanca', 'mod-cinza', [[180, Y], [470, Y], [470, Y + 22], [440, Y + 50], [180, Y + 50]], b - 140, b + 140, 'x');
  caixa('pratoPe', 'mod-grafite', b - 30, b + 30, Y + 46, Y + 72, 295, 355);
  torno('prato', 'mod-aco', [[96, Y + 68], [142, Y + 88], [128, Y + 84]], b, 325, 10);
  caixa('embrulho', 'papelao', b - 84, b + 84, Y + 80, Y + 172, 262, 388);
  chapa('barbante', 'rotulo-vermelho', [[270, Y + 170], [386, Y + 170], [386, Y + 92], [392, Y + 92], [392, Y + 177], [270, Y + 177]], b - 11, b + 11, 'x');
  caixa('coluna', 'mod-cinza', b - 26, b + 26, Y + 46, Y + 130, 186, 206);
  caixa('visor', 'mod-grafite', b - 92, b + 92, Y + 118, Y + 200, 180, 212);
  caixa('mostradorF', 'mod-verde', b - 74, b + 74, Y + 134, Y + 184, 210, 216); caixa('mostradorT', 'mod-verde', b - 74, b + 74, Y + 134, Y + 184, 176, 182);
  /* estojo aberto da almofada e carimbo de cabo de madeira */
  caixa('estojo', 'mod-grafite', -110, 30, Y, Y + 20, 300, 410);
  caixa('almofada', 'rotulo-roxo', -98, 18, Y + 18, Y + 26, 312, 398);
  chapa('estojoTampa', 'mod-grafite', [[302, Y + 14], [262, Y + 104], [252, Y + 100], [292, Y + 12]], -110, 30, 'x');
  torno('carimbo', 'mod-grafite', [[34, Y], [34, Y + 26], [20, Y + 34]], 92, 372, 6);
  torno('carimboCabo', 'madeira', [[12, Y + 30], [24, Y + 84], [26, Y + 104], [12, Y + 120]], 92, 372, 6);
  /* bandeja de selos: folha clara com selos coloridos */
  const x0 = 190, x1 = 550, z0 = 230, z1 = 480;
  caixa('bandeja', 'madeira', x0, x1, Y, Y + 14, z0, z1);
  aro('bandejaAro', 'madeira', x0, x1, z0, z1, 14, Y + 12, Y + 34);
  caixa('folha', 'mod-branco', x0 + 28, x1 - 28, Y + 12, Y + 20, z0 + 28, z1 - 28);
  ['rotulo-verde', 'rotulo-rosa', 'rotulo-azul', 'rotulo-amarelo', 'rotulo-azul', 'rotulo-amarelo', 'rotulo-verde', 'rotulo-rosa'].forEach((cor, i) => {
    const x = x0 + 42 + (i % 4) * 72, z = z0 + 42 + (i > 3) * 88; caixa(`selo${i}`, cor, x, x + 58, Y + 18, Y + 25, z, z + 76); });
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
  ['almofada', 'estojo', 28, 'o carimbo e a almofada assentam no tampo'],
  ['balanca', 'coluna', 28, 'a balança assenta no tampo e o embrulho no prato'],
  ['balanca', 'pratoPe', 28, 'a balança assenta no tampo e o embrulho no prato'],
  ['balanca', 'tampo', 28, 'a balança assenta no tampo e o embrulho no prato'],
  ['bandeja', 'bandejaAro', 28, 'a bandeja assenta no tampo e os selos na folha'],
  ['bandeja', 'folha', 28, 'a bandeja assenta no tampo e os selos na folha'],
  ['bandeja', 'tampo', 28, 'a bandeja assenta no tampo e os selos na folha'],
  ['barbante', 'embrulho', 28, 'a balança assenta no tampo e o embrulho no prato'],
  ['carimbo', 'carimboCabo', 28, 'o carimbo e a almofada assentam no tampo'],
  ['carimbo', 'tampo', 28, 'o carimbo e a almofada assentam no tampo'],
  ['coluna', 'prato', 28, 'a balança assenta no tampo e o embrulho no prato'],
  ['coluna', 'visor', 28, 'a balança assenta no tampo e o embrulho no prato'],
  ['corpo', 'faixa', 28, 'o corpo do balcão é uma peça só'],
  ['corpo', 'filete', 28, 'o corpo do balcão é uma peça só'],
  ['corpo', 'rodape', 28, 'o corpo do balcão é uma peça só'],
  ['corpo', 'tampo', 28, 'o corpo do balcão é uma peça só'],
  ['embrulho', 'prato', 28, 'a balança assenta no tampo e o embrulho no prato'],
  ['estojo', 'estojoTampa', 28, 'o carimbo e a almofada assentam no tampo'],
  ['estojo', 'tampo', 28, 'o carimbo e a almofada assentam no tampo'],
  ['folha', 'selo0', 28, 'a bandeja assenta no tampo e os selos na folha'],
  ['folha', 'selo1', 28, 'a bandeja assenta no tampo e os selos na folha'],
  ['folha', 'selo2', 28, 'a bandeja assenta no tampo e os selos na folha'],
  ['folha', 'selo3', 28, 'a bandeja assenta no tampo e os selos na folha'],
  ['folha', 'selo4', 28, 'a bandeja assenta no tampo e os selos na folha'],
  ['folha', 'selo5', 28, 'a bandeja assenta no tampo e os selos na folha'],
  ['folha', 'selo6', 28, 'a bandeja assenta no tampo e os selos na folha'],
  ['folha', 'selo7', 28, 'a bandeja assenta no tampo e os selos na folha'],
  ['mostradorF', 'visor', 28, 'a balança assenta no tampo e o embrulho no prato'],
  ['mostradorT', 'visor', 28, 'a balança assenta no tampo e o embrulho no prato'],
  ['prato', 'pratoPe', 28, 'a balança assenta no tampo e o embrulho no prato'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-balcao-correio', desc: 'balcão de correio com faixa vermelha, balança de prato, almofada de carimbo, carimbo e bandeja de selos' },
  PARAMS: TABELA,
  MATERIAIS: {
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'papelao': { tipo: 'liso', cor: '#C39A66' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-roxo': { tipo: 'liso', cor: '#A08BBE' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'balcão de correio com faixa vermelha, balança de prato, almofada de carimbo, carimbo e bandeja de selos',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
