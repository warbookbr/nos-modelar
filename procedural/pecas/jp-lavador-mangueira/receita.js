/* jp-lavador-mangueira — tanque comprido de aço para lavar mangueira, com água, pórtico de escovas azuis e a mangueira passando por ele.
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

export const TABELA = { altura: 895, larg: 1986 };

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

function montar() {
  /* calha de aço de borda larga, sobre quatro pés */
  caixa('fundoT', 'mod-aco', -900, 900, 330, 365, 40, 640);
  caixa('frente', 'mod-aco', -900, 900, 330, 655, 620, 650); caixa('costa', 'mod-aco', -900, 900, 330, 655, 30, 60);
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
    caixa(`ponta${k}`, 'mod-aco', s > 0 ? 870 : -900, s > 0 ? 900 : -870, 360, 655, 55, 625);
    [90, 590].forEach((z, i) => caixa(`pe${k}${i}`, 'mod-grafite', s * 810 - 35, s * 810 + 35, 0, 340, z - 35, z + 35));
    caixa(`bordaL${k}`, 'mod-cinza', s > 0 ? 850 : -915, s > 0 ? 915 : -850, 650, 685, 85, 595);
    /* pórtico */
    caixa(`portico${k}`, 'posto-vermelho', s * 250 - 40, s * 250 + 40, 650, 895, 90, 590);
  }
  caixa('bordaF', 'mod-cinza', -915, 915, 650, 685, 595, 670); caixa('bordaT', 'mod-cinza', -915, 915, 650, 685, 10, 85);
  caixa('agua', 'tela-ceu', -875, 875, 560, 575, 55, 625); caixa('trave', 'mod-grafite', -820, 820, 130, 180, 565, 615); caixa('faixa', 'mod-azul', -850, 850, 420, 480, 648, 658);
  caixa('tampa', 'posto-vermelho', -212, 212, 850, 895, 90, 200);
  /* escovas deitadas, uma em cima e outra embaixo da mangueira */
  [[620, 230], [620, 450]].forEach(([y, z], i) => escova(`escova${i}`, 760, z));
  tubo('mang', 'tecido-creme', [[-945, 520, 340], [-945, 760, 340], [945, 760, 340], [945, 400, 340]], 48, { lados: 6, dobra: 90, u: [0, 0, 1] });
  [[-1, 430], [1, 310]].forEach(([s, y], i) => torno(`engate${i}`, 'dourado', [[54, y], [54, y + 98]], s * 939, 340, 6));
  /* torneira de pescoço */
  tubo('torneira', 'dourado', [[-620, 670, 48], [-620, 860, 48], [-620, 860, 250], [-620, 780, 250]], 24, { lados: 6, u: [1, 0, 0] });
  caixa('registro', 'gab-vermelho', -680, -560, 720, 760, 52, 105);
}
/** Escova redonda de cerdas em gomos, com o eixo em x. */
function escova(nome, y, z) {
  const n = 8, V = [[60, -205], [92, -170], [70, -85], [92, 0], [70, 85], [92, 170], [60, 205]], pontos = {}, faces = [], q = (j, i) => `${nome}_${j}_${(i + n) % n}`;
  V.forEach(([r, x], j) => { for (let i = 0; i < n; i++) { const a = 2 * Math.PI * (i + 0.5) / n; pontos[q(j, i)] = [x, y + r * Math.sin(a), z + r * Math.cos(a)].map(m); } });
  for (let j = 0; j + 1 < V.length; j++) for (let i = 0; i < n; i++) faces.push([q(j, i), q(j, i + 1), q(j + 1, i + 1), q(j + 1, i)]);
  faces.push(Array.from({ length: n }, (_, i) => q(0, n - 1 - i)), Array.from({ length: n }, (_, i) => q(V.length - 1, i)));
  lista.push({ nome, material: 'mod-azul', liso: 20, pontos, faces, vincos: [] });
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
  ['agua', 'costa', 28, 'o tanque de aço é uma peça só'],
  ['agua', 'frente', 28, 'o tanque de aço é uma peça só'],
  ['agua', 'pontaD', 28, 'o tanque de aço é uma peça só'],
  ['agua', 'pontaE', 28, 'o tanque de aço é uma peça só'],
  ['bordaF', 'bordaLD', 28, 'o tanque de aço é uma peça só'],
  ['bordaF', 'bordaLE', 28, 'o tanque de aço é uma peça só'],
  ['bordaF', 'frente', 28, 'o tanque de aço é uma peça só'],
  ['bordaF', 'pontaD', 28, 'o tanque de aço é uma peça só'],
  ['bordaF', 'pontaE', 28, 'o tanque de aço é uma peça só'],
  ['bordaLD', 'bordaT', 28, 'o tanque de aço é uma peça só'],
  ['bordaLD', 'mang', 40, 'a mangueira corre entre as escovas e apoia na borda'],
  ['bordaLD', 'pontaD', 28, 'o tanque de aço é uma peça só'],
  ['bordaLE', 'bordaT', 28, 'o tanque de aço é uma peça só'],
  ['bordaLE', 'mang', 40, 'a mangueira corre entre as escovas e apoia na borda'],
  ['bordaLE', 'pontaE', 28, 'o tanque de aço é uma peça só'],
  ['bordaT', 'costa', 28, 'o tanque de aço é uma peça só'],
  ['bordaT', 'pontaD', 28, 'o tanque de aço é uma peça só'],
  ['bordaT', 'pontaE', 28, 'o tanque de aço é uma peça só'],
  ['bordaT', 'torneira', 28, 'a torneira prende na borda do tanque'],
  ['costa', 'fundoT', 28, 'o tanque de aço é uma peça só'],
  ['costa', 'peD0', 28, 'o tanque de aço é uma peça só'],
  ['costa', 'peE0', 28, 'o tanque de aço é uma peça só'],
  ['costa', 'pontaD', 28, 'o tanque de aço é uma peça só'],
  ['costa', 'pontaE', 28, 'o tanque de aço é uma peça só'],
  ['engate0', 'mang', 88, 'a mangueira corre entre as escovas e apoia na borda'],
  ['engate0', 'pontaE', 28, 'a mangueira corre entre as escovas e apoia na borda'],
  ['engate1', 'fundoT', 28, 'a mangueira corre entre as escovas e apoia na borda'],
  ['engate1', 'mang', 28, 'a mangueira corre entre as escovas e apoia na borda'],
  ['engate1', 'pontaD', 28, 'a mangueira corre entre as escovas e apoia na borda'],
  ['escova0', 'mang', 28, 'a escova gira presa no pórtico'],
  ['escova1', 'mang', 28, 'a escova gira presa no pórtico'],
  ['faixa', 'frente', 28, 'o tanque de aço é uma peça só'],
  ['frente', 'fundoT', 28, 'o tanque de aço é uma peça só'],
  ['frente', 'peD1', 28, 'o tanque de aço é uma peça só'],
  ['frente', 'peE1', 28, 'o tanque de aço é uma peça só'],
  ['frente', 'pontaD', 28, 'o tanque de aço é uma peça só'],
  ['frente', 'pontaE', 28, 'o tanque de aço é uma peça só'],
  ['fundoT', 'peD0', 28, 'o tanque de aço é uma peça só'],
  ['fundoT', 'peD1', 28, 'o tanque de aço é uma peça só'],
  ['fundoT', 'peE0', 28, 'o tanque de aço é uma peça só'],
  ['fundoT', 'peE1', 28, 'o tanque de aço é uma peça só'],
  ['fundoT', 'pontaD', 28, 'o tanque de aço é uma peça só'],
  ['fundoT', 'pontaE', 28, 'o tanque de aço é uma peça só'],
  ['mang', 'pontaD', 35, 'a mangueira corre entre as escovas e apoia na borda'],
  ['mang', 'pontaE', 35, 'a mangueira corre entre as escovas e apoia na borda'],
  ['mang', 'porticoD', 85, 'a mangueira corre entre as escovas e apoia na borda'],
  ['mang', 'porticoE', 85, 'a mangueira corre entre as escovas e apoia na borda'],
  ['peD1', 'trave', 50, 'o tanque de aço é uma peça só'],
  ['peE1', 'trave', 50, 'o tanque de aço é uma peça só'],
  ['porticoD', 'tampa', 28, 'o tanque de aço é uma peça só'],
  ['porticoE', 'tampa', 28, 'o tanque de aço é uma peça só'],
  ['registro', 'torneira', 45, 'a torneira prende na borda do tanque'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-lavador-mangueira', desc: 'tanque comprido de aço para lavar mangueira, com água, pórtico de escovas azuis e a mangueira passando por ele' },
  PARAMS: TABELA,
  MATERIAIS: {
    'tecido-creme': { tipo: 'liso', cor: '#E8DCC0' },
    'gab-vermelho': { tipo: 'liso', cor: '#CF3B44' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'dourado': { tipo: 'liso', cor: '#D9B24A' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'tanque comprido de aço para lavar mangueira, com água, pórtico de escovas azuis e a mangueira passando por ele',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
