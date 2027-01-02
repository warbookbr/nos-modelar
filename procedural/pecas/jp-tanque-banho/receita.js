/* jp-tanque-banho — tanque coletivo de água quente, com borda de pedra, ladrilhos, degrau e bica de madeira.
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

export const TABELA = { altura: 600, largura: 3600, corpo: 1500, fundo: 1800, borda: 445, agua: 385, degrau: 800 };

/** Moldura retangular fechada: `perfil` é [recuo para dentro, altura], em volta fechada; `canto` corta as quinas. */
function moldura(nome, material, x0, x1, z0, z1, perfil, canto = 0) {
  const pontos = {}, faces = [], P = perfil.length, n = canto ? 8 : 4, q = (j, i) => `${nome}_${(j + P) % P}_${(i + n) % n}`;
  perfil.forEach(([d, y], j) => {
    const [a, b, e, f, c] = [x0 + d, x1 - d, z0 + d, z1 - d, canto - 0.586 * d];
    (canto ? [[a + c, e], [b - c, e], [b, e + c], [b, f - c], [b - c, f], [a + c, f], [a, f - c], [a, e + c]] : [[a, e], [b, e], [b, f], [a, f]]).forEach(([x, z], i) => { pontos[q(j, i)] = [x, y, z].map(m); });
  });
  for (let j = 0; j < P; j++) for (let i = 0; i < n; i++) faces.push([q(j, i), q(j + 1, i), q(j + 1, i + 1), q(j, i + 1)]);
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}

function montar(T) {
  const h = T.largura / 2, D = T.corpo, B = T.borda, A = T.agua, zf = D - 40;
  moldura('parede', 'mod-branco', -h, h, 0, D, [[40, 0], [40, B - 45], [210, B - 45], [210, 0]]);
  /* a borda passa 40 mm da parede: é a pingadeira */
  moldura('borda', 'mod-cinza', -h, h, 0, D, [[0, B - 55], [0, B - 16], [16, B], [204, B], [220, B - 16], [220, B - 55]]);
  moldura('aguaBeira', 'mod-verde', -h, h, 0, D, [[200, A - 60], [200, A], [330, A], [330, A - 60]]);
  caixa('aguaMeio', 'gab-turquesa', -h + 330, h - 330, A - 60, A, 330, D - 330);
  caixa('degrau', 'mod-branco', -T.degrau + 30, T.degrau - 30, 0, 165, zf - 5, T.fundo - 30); caixa('piso', 'mod-cinza', -T.degrau, T.degrau, 160, 205, zf - 5, T.fundo, 12);
  /* ladrilhos em volta, logo abaixo da borda */
  const cores = ['gab-turquesa', 'rotulo-azul'], q = 75, y0 = 222, y1 = 372;
  const nF = Math.floor((2 * h - 160) / 200), nL = 7;
  for (let i = 0; i < nF; i++) { const x = (i - (nF - 1) / 2) * 200; caixa(`ladrilhoF${i}`, cores[i % 2], x - q, x + q, y0, y1, zf - 5, zf + 8); }
  for (const s of [-1, 1]) for (let i = 0; i < nL; i++) { const z = 750 + (i - 3) * 200; caixa(`ladrilho${s > 0 ? 'D' : 'E'}${i}`, cores[i % 2], Math.min(s * (h - 45), s * (h - 32)), Math.max(s * (h - 45), s * (h - 32)), y0, y1, z - q, z + q); }
  /* bica: calha de madeira sobre um bloco de pedra, com a água caindo */
  caixa('bloco', 'cinza', -190, 190, B - 5, 525, 12, 212, 22);
  caixa('calha', 'madeira', -100, 100, 520, 545, 30, 340); [-1, 1].forEach((s, i) => caixa(`aba${i}`, 'madeira', s > 0 ? 75 : -100, s > 0 ? 100 : -75, 540, 600, 30, 340)); caixa('abaFundo', 'madeira', -78, 78, 540, 600, 30, 55);
  chapa('jato', 'lencol', [[52, 542], [345, 542], [375, 520], [392, 470], [396, A - 8], [440, A - 8], [434, 480], [412, 538], [370, 575], [52, 580]], -72, 72, 'x');
  argolaDeitada('onda0', 'lencol', 0, A, 420, 130, 9, 8, 3); argolaDeitada('onda1', 'lencol', 0, A - 2, 420, 220, 8, 9, 3);
  torno('balde', 'madeira-clara', [[72, B - 3], [90, B + 125], [77, B + 125], [66, B + 30]], -h + 110, 1130, 10); torno('arco', 'dourado', [[80, B + 34], [84, B + 58]], -h + 110, 1130, 10);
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
  ['aba0', 'abaFundo', 28, 'a bica assenta na borda de pedra'],
  ['aba0', 'calha', 28, 'a bica assenta na borda de pedra'],
  ['aba1', 'abaFundo', 28, 'a bica assenta na borda de pedra'],
  ['aba1', 'calha', 28, 'a bica assenta na borda de pedra'],
  ['abaFundo', 'calha', 28, 'a bica assenta na borda de pedra'],
  ['abaFundo', 'jato', 28, 'a água enche o tanque e corre pela bica'],
  ['aguaBeira', 'aguaMeio', 28, 'a água enche o tanque e corre pela bica'],
  ['aguaBeira', 'onda0', 28, 'a água enche o tanque e corre pela bica'],
  ['aguaBeira', 'onda1', 28, 'a água enche o tanque e corre pela bica'],
  ['aguaBeira', 'parede', 65, 'a água enche o tanque e corre pela bica'],
  ['aguaMeio', 'jato', 28, 'a água enche o tanque e corre pela bica'],
  ['aguaMeio', 'onda0', 28, 'a água enche o tanque e corre pela bica'],
  ['aguaMeio', 'onda1', 28, 'a água enche o tanque e corre pela bica'],
  ['arco', 'balde', 29, 'o balde descansa na borda'],
  ['balde', 'borda', 28, 'o balde descansa na borda'],
  ['bloco', 'borda', 28, 'a bica assenta na borda de pedra'],
  ['bloco', 'calha', 28, 'a bica assenta na borda de pedra'],
  ['borda', 'parede', 28, 'a borda de pedra cobre a parede do tanque'],
  ['calha', 'jato', 30, 'a água enche o tanque e corre pela bica'],
  ['degrau', 'parede', 28, 'o degrau encosta na frente do tanque'],
  ['degrau', 'piso', 28, 'o degrau encosta na frente do tanque'],
  ['ladrilhoD0', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoD1', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoD2', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoD3', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoD4', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoD5', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoD6', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoE0', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoE1', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoE2', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoE3', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoE4', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoE5', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoE6', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF0', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF1', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF10', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF11', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF12', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF13', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF14', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF15', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF16', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF2', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF3', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF4', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF5', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF6', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF7', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF8', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['ladrilhoF9', 'parede', 28, 'o ladrilho cola na parede do tanque'],
  ['onda1', 'parede', 28, 'a água enche o tanque e corre pela bica'],
  ['parede', 'piso', 28, 'o degrau encosta na frente do tanque'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-tanque-banho', desc: 'tanque coletivo de água quente, com borda de pedra, ladrilhos, degrau e bica de madeira' },
  PARAMS: TABELA,
  MATERIAIS: {
    'cinza': { tipo: 'liso', cor: '#A9A79F' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'gab-turquesa': { tipo: 'liso', cor: '#25A79E' },
    'dourado': { tipo: 'liso', cor: '#D9B24A' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'lencol': { tipo: 'liso', cor: '#DCEBEA' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'tanque coletivo de água quente, com borda de pedra, ladrilhos, degrau e bica de madeira',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
