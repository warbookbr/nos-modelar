/* jp-roupas-combate — cabideiro de bombeiro com três roupas de combate completas: capacete na prateleira, jaqueta e calça rígidas penduradas e botas embaixo.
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

export const TABELA = { altura: 1862, vao: 580 };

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

/** Roupa rígida: silhueta de frente [x, y], de costas retas e com a quina da frente chanfrada em `c`. */
function estofo(nome, material, cont, z0, z1, c, x0) {
  const n = cont.length, mx = cont.reduce((t, p) => t + p[0], 0) / n, my = cont.reduce((t, p) => t + p[1], 0) / n, pontos = {}, faces = [], id = (j, i) => `${nome}_${j}_${(i + n) % n}`;
  [[0, z0], [0, z1 - c], [c, z1]].forEach(([d, z], j) => cont.forEach(([x, y], i) => { pontos[id(j, i)] = [x0 + x - d * Math.max(-1, Math.min(1, (x - mx) / 60)), y - d * Math.max(-1, Math.min(1, (y - my) / 60)), z].map(m); }));
  for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) faces.push([id(j, i), id(j, i + 1), id(j + 1, i + 1), id(j + 1, i)]);
  faces.push(cont.map((_, i) => id(0, n - 1 - i)), cont.map((_, i) => id(2, i)));
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}

function montar(T) {
  const F = (x, y, z) => [x, y, z], par = (P) => [...P, ...[...P].reverse().map(([x, y]) => [-x, y])];
  /* armação */
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) caixa(`lado${k}`, 'mod-grafite', s > 0 ? 865 : -900, s > 0 ? 900 : -865, 0, 1610, 0, 440);
  caixa('prateleira', 'mod-aco', -897, 897, 1600, 1632, 0, 470); caixa('estrado', 'mod-aco', -870, 870, 90, 122, 0, 450); caixa('fundo', 'mod-grafite', -870, 870, 1380, 1480, 0, 30);
  [-1, 0, 1].forEach((k, i) => {
    const x = k * T.vao, J = i === 1 ? 'posto-faixa' : 'amarelo';
    /* jaqueta com mangas caídas, calça de duas pernas, faixas refletivas */
    estofo(`calca${i}`, 'policia-azul', par([[0, 720], [35, 330], [190, 330], [175, 900]]).filter((p, j) => j !== 7), 70, 235, 26, x);
    estofo(`jaqueta${i}`, J, par([[165, 760], [168, 1130], [182, 840], [268, 850], [222, 1390], [80, 1500]]), 26, 300, 34, x);
    placa(`gola${i}`, 'mod-grafite', [[x - 74, 1520], [x - 88, 1450], [x, 1330], [x + 88, 1450], [x + 74, 1520]], 80, 308, F);
    caixa(`faixaB${i}`, 'tela-branco', x - 168, x + 168, 850, 905, 250, 309); caixa(`faixaA${i}`, 'tela-branco', x - 150, x + 150, 1130, 1185, 250, 309);
    [-1, 1].forEach((s, j) => { caixa(`faixaC${i}${j}`, 'tela-branco', x + s * 110 - 82, x + s * 110 + 82, 440, 490, 185, 243); });
    [-1, 1].forEach((s, j) => placa(`bota${i}${j}`, 'borracha', [[90, 118], [370, 118], [370, 185], [240, 228], [240, 370], [90, 370]], x + s * 105 - 58, x + s * 105 + 58, (z, y, q) => [q, y, z]));
    /* capacete: casco, aba e viseira */
    const c = ['mod-branco', 'gab-vermelho', 'mod-branco'][i];
    torno(`capacete${i}`, c, [[192, 1630], [138, 1662], [132, 1770], [66, 1862]], x, 235, 7);
    placa(`viseira${i}`, 'janela-carro', quadro(x - 80, x + 80, 1672, 1752), 300, 374, F);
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
  ['bota00', 'calca0', 45, 'a bota fica no estrado'],
  ['bota00', 'estrado', 28, 'a bota fica no estrado'],
  ['bota01', 'calca0', 45, 'a bota fica no estrado'],
  ['bota01', 'estrado', 28, 'a bota fica no estrado'],
  ['bota10', 'calca1', 45, 'a bota fica no estrado'],
  ['bota10', 'estrado', 28, 'a bota fica no estrado'],
  ['bota11', 'calca1', 45, 'a bota fica no estrado'],
  ['bota11', 'estrado', 28, 'a bota fica no estrado'],
  ['bota20', 'calca2', 45, 'a bota fica no estrado'],
  ['bota20', 'estrado', 28, 'a bota fica no estrado'],
  ['bota21', 'calca2', 45, 'a bota fica no estrado'],
  ['bota21', 'estrado', 28, 'a bota fica no estrado'],
  ['calca0', 'faixaC00', 55, 'a roupa pende do gancho do cabideiro'],
  ['calca0', 'faixaC01', 55, 'a roupa pende do gancho do cabideiro'],
  ['calca0', 'jaqueta0', 145, 'a roupa pende do gancho do cabideiro'],
  ['calca1', 'faixaC10', 55, 'a roupa pende do gancho do cabideiro'],
  ['calca1', 'faixaC11', 55, 'a roupa pende do gancho do cabideiro'],
  ['calca1', 'jaqueta1', 145, 'a roupa pende do gancho do cabideiro'],
  ['calca2', 'faixaC20', 55, 'a roupa pende do gancho do cabideiro'],
  ['calca2', 'faixaC21', 55, 'a roupa pende do gancho do cabideiro'],
  ['calca2', 'jaqueta2', 145, 'a roupa pende do gancho do cabideiro'],
  ['capacete0', 'prateleira', 28, 'o capacete assenta na prateleira'],
  ['capacete0', 'viseira0', 79, 'o capacete assenta na prateleira'],
  ['capacete1', 'prateleira', 28, 'o capacete assenta na prateleira'],
  ['capacete1', 'viseira1', 79, 'o capacete assenta na prateleira'],
  ['capacete2', 'prateleira', 28, 'o capacete assenta na prateleira'],
  ['capacete2', 'viseira2', 79, 'o capacete assenta na prateleira'],
  ['estrado', 'ladoD', 28, 'a armação do cabideiro é uma peça só'],
  ['estrado', 'ladoE', 28, 'a armação do cabideiro é uma peça só'],
  ['faixaA0', 'jaqueta0', 55, 'a roupa pende do gancho do cabideiro'],
  ['faixaA1', 'jaqueta1', 55, 'a roupa pende do gancho do cabideiro'],
  ['faixaA2', 'jaqueta2', 55, 'a roupa pende do gancho do cabideiro'],
  ['faixaB0', 'jaqueta0', 55, 'a roupa pende do gancho do cabideiro'],
  ['faixaB1', 'jaqueta1', 55, 'a roupa pende do gancho do cabideiro'],
  ['faixaB2', 'jaqueta2', 55, 'a roupa pende do gancho do cabideiro'],
  ['fundo', 'jaqueta0', 28, 'a roupa pende do gancho do cabideiro'],
  ['fundo', 'jaqueta1', 28, 'a roupa pende do gancho do cabideiro'],
  ['fundo', 'jaqueta2', 28, 'a roupa pende do gancho do cabideiro'],
  ['fundo', 'ladoD', 28, 'a armação do cabideiro é uma peça só'],
  ['fundo', 'ladoE', 28, 'a armação do cabideiro é uma peça só'],
  ['gola0', 'jaqueta0', 175, 'a roupa pende do gancho do cabideiro'],
  ['gola1', 'jaqueta1', 175, 'a roupa pende do gancho do cabideiro'],
  ['gola2', 'jaqueta2', 175, 'a roupa pende do gancho do cabideiro'],
  ['ladoD', 'prateleira', 28, 'a armação do cabideiro é uma peça só'],
  ['ladoE', 'prateleira', 28, 'a armação do cabideiro é uma peça só'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-roupas-combate', desc: 'cabideiro de bombeiro com três roupas de combate completas: capacete na prateleira, jaqueta e calça rígidas penduradas e botas embaixo' },
  PARAMS: TABELA,
  MATERIAIS: {
    'amarelo': { tipo: 'liso', cor: '#E0B04A' },
    'gab-vermelho': { tipo: 'liso', cor: '#CF3B44' },
    'tela-branco': { tipo: 'liso', cor: '#F4FAFF' },
    'janela-carro': { tipo: 'liso', cor: '#3A4A5A' },
    'borracha': { tipo: 'liso', cor: '#2E2D33' },
    'posto-faixa': { tipo: 'liso', cor: '#F3B73B' },
    'policia-azul': { tipo: 'liso', cor: '#2B3F63' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'cabideiro de bombeiro com três roupas de combate completas: capacete na prateleira, jaqueta e calça rígidas penduradas e botas embaixo',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
