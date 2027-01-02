/* jp-lavatorio — lavatório de salão com duas cubas de lavar cabeça, torneiras, chuveirinho e frascos.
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

export const TABELA = { altura: 1075, largura: 1200, fundo: 600, cuba: { x: 320, z: 350, a: 222, b: 215, raio: 84, borda: 862, fundo: 690 } };

/** Placa deitada com furos: `X` e `Z` são as linhas da grade; `furos` traz as casas [i, k] vazadas. */
function vazada(nome, material, X, Z, y0, y1, furos) {
  const pontos = {}, faces = [], id = (i, k, l) => `${nome}_${i}_${k}_${l}`, cheia = (i, k) => i >= 0 && k >= 0 && i < X.length - 1 && k < Z.length - 1 && !furos.some(([a, b]) => a === i && b === k);
  X.forEach((x, i) => Z.forEach((z, k) => [y0, y1].forEach((y, l) => { pontos[id(i, k, l)] = [x, y, z].map(m); })));
  for (let i = 0; i < X.length - 1; i++) for (let k = 0; k < Z.length - 1; k++) if (cheia(i, k)) {
    faces.push([id(i, k, 1), id(i, k + 1, 1), id(i + 1, k + 1, 1), id(i + 1, k, 1)], [id(i, k, 0), id(i + 1, k, 0), id(i + 1, k + 1, 0), id(i, k + 1, 0)]);
    for (const [di, dk, p, q] of [[-1, 0, [i, k], [i, k + 1]], [1, 0, [i + 1, k + 1], [i + 1, k]], [0, -1, [i + 1, k], [i, k]], [0, 1, [i, k + 1], [i + 1, k + 1]]]) if (!cheia(i + di, k + dk)) faces.push([id(...p, 0), id(...q, 0), id(...q, 1), id(...p, 1)]);
  }
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}

/** Cuba de cantos redondos e dois lados (fora e dentro): anéis [recuo, altura]; na frente a beira desce em curva para o pescoço. */
function cuba(nome, material, x, z, { a, b, raio }, aneis, bancada) {
  const pontos = {}, faces = [], frente = [[-0.68, 0.3], [-0.36, 0.8], [0, 1], [0.36, 0.8], [0.68, 0.3]];
  const volta = (d) => { const r = Math.max(raio - d, 46), A = a - d - r, D = b - d - r, canto = (sx, sz, g0) => [0, 30, 60, 90].map((g) => { const w = (g0 + g) * Math.PI / 180; return [sx * A + r * Math.cos(w), sz * D + r * Math.sin(w), 0]; });
    return [...canto(1, -1, -90), ...canto(1, 1, 0), ...frente.map(([f, q]) => [-f * A, D + r, q]), ...canto(-1, 1, 90), ...canto(-1, -1, 180)]; };
  const n = volta(0).length, q = (j, i) => `${nome}_${j}_${(i + n) % n}`, fim = aneis.length - 1;
  aneis.forEach(([d, y], j) => volta(d).forEach(([u, v, f], i) => { pontos[q(j, i)] = [x + u, y > bancada ? bancada + (y - bancada) * (1 - 0.72 * f) : y, z + v].map(m); }));
  for (let j = 0; j < fim; j++) for (let i = 0; i < n; i++) faces.push([q(j, i), q(j + 1, i), q(j + 1, i + 1), q(j, i + 1)]);
  faces.push(Array.from({ length: n }, (_, i) => q(0, i)), Array.from({ length: n }, (_, i) => q(fim, n - 1 - i)));
  lista.push({ nome, material, liso: 60, pontos, faces, vincos: [] });
}

function montar(T) {
  const h = T.largura / 2, C = T.cuba, Y = C.borda;
  caixa('rodape', 'metal-escuro', -h + 40, h - 40, 0, 84, 20, 470); caixa('armario', 'mod-branco', -h + 8, h - 8, 80, 640, 4, 516, 6);
  [-1, 0, 1].forEach((k, i) => { caixa(`porta${i}`, 'madeira-clara', k * 392 - 186, k * 392 + 186, 104, 618, 512, 532); caixa(`puxador${i}`, 'mod-grafite', k * 392 - 60, k * 392 + 60, 572, 586, 530, 548); });
  /* o alto do móvel é oco: a cuba desce por ele */
  vazada('caixilho', 'mod-branco', [-h + 4, -h + 26, h - 26, h - 4], [2, 24, 514, 538], 636, 764, [[1, 1]]);
  const f = 188; vazada('tampo', 'mod-cinza', [-h, -C.x - f, -C.x + f, C.x - f, C.x + f, h], [0, C.z - 180, C.z + 180, 554], 760, 800, [[1, 1], [3, 1]]);
  caixa('respingo', 'mod-branco', -h + 4, h - 4, 796, 930, 2, 24, 4);
  [-C.x, C.x].forEach((x, i) => {
    cuba(`cuba${i}`, 'mod-branco', x, C.z, C, [[90, 668], [40, 766], [0, 797], [0, Y - 9], [8, Y], [26, Y], [46, 740], [70, C.fundo + 8], [112, C.fundo]], 800);
    torno(`ralo${i}`, 'metal-escuro', [[26, C.fundo - 6], [26, C.fundo + 4], [18, C.fundo + 6]], x, C.z, 8);
    torno(`suporte${i}`, 'mod-aco', [[30, 797], [30, 808], [20, 816]], x, 76, 8);
    tubo(`torneira${i}`, 'mod-aco', [[x, 806, 76], [x, 1030, 76], [x, 1030, 232], [x, 965, 240]], 13, { lados: 6, dobra: 60 });
    tubo(`punho${i}`, 'mod-aco', [[x + 6, 850, 76], [x + 62, 868, 76]], 8, { lados: 6, u: [0, 0, 1] });
    /* chuveirinho em pé no suporte, com a cabeça virada para a cuba */
    torno(`suporteChuveirinho${i}`, 'mod-grafite', [[24, 797], [24, 826], [18, 834]], x + 130, 76, 8);
    tubo(`chuveirinho${i}`, 'mod-aco', [[x + 130, 826, 76], [x + 130, 985, 76], [x + 130, 1020, 104]], 12, { lados: 6, dobra: 30 });
    tubo(`chuveirinhoCabeca${i}`, 'mod-grafite', [[x + 130, 1032, 90], [x + 130, 1004, 128]], 30, { lados: 9 });
  });
  [['rotulo-verde', -64, 140], ['rotulo-rosa', 0, 165], ['mod-branco', 64, 120]].forEach(([mat, x, a], i) => {
    torno(`frasco${i}`, mat, [[25, 797], [28, 803], [28, 786 + a], [12, 806 + a]], x, 110, 8);
    torno(`bomba${i}`, 'mod-grafite', [[7, 800 + a], [7, 828 + a], [15, 830 + a], [15, 842 + a]], x, 110, 6); tubo(`bico${i}`, 'mod-grafite', [[x, 836 + a, 112], [x, 834 + a, 146]], 5, { lados: 4 });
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
  ['armario', 'caixilho', 28, 'o móvel é uma peça só'],
  ['armario', 'porta0', 28, 'o móvel é uma peça só'],
  ['armario', 'porta1', 28, 'o móvel é uma peça só'],
  ['armario', 'porta2', 28, 'o móvel é uma peça só'],
  ['armario', 'rodape', 28, 'o móvel é uma peça só'],
  ['bico0', 'bomba0', 28, 'o frasco assenta na bancada'],
  ['bico1', 'bomba1', 28, 'o frasco assenta na bancada'],
  ['bico2', 'bomba2', 28, 'o frasco assenta na bancada'],
  ['bomba0', 'frasco0', 28, 'o frasco assenta na bancada'],
  ['bomba1', 'frasco1', 28, 'o frasco assenta na bancada'],
  ['bomba2', 'frasco2', 28, 'o frasco assenta na bancada'],
  ['caixilho', 'cuba0', 101, 'a cuba encaixa na bancada'],
  ['caixilho', 'cuba1', 101, 'a cuba encaixa na bancada'],
  ['caixilho', 'tampo', 28, 'o móvel é uma peça só'],
  ['chuveirinho0', 'chuveirinhoCabeca0', 28, 'a torneira sai da bancada'],
  ['chuveirinho0', 'suporteChuveirinho0', 28, 'a torneira sai da bancada'],
  ['chuveirinho1', 'chuveirinhoCabeca1', 28, 'a torneira sai da bancada'],
  ['chuveirinho1', 'suporteChuveirinho1', 28, 'a torneira sai da bancada'],
  ['cuba0', 'ralo0', 28, 'a cuba encaixa na bancada'],
  ['cuba0', 'tampo', 45, 'a cuba encaixa na bancada'],
  ['cuba1', 'ralo1', 28, 'a cuba encaixa na bancada'],
  ['cuba1', 'tampo', 45, 'a cuba encaixa na bancada'],
  ['frasco0', 'tampo', 28, 'o frasco assenta na bancada'],
  ['frasco1', 'tampo', 28, 'o frasco assenta na bancada'],
  ['frasco2', 'tampo', 28, 'o frasco assenta na bancada'],
  ['porta0', 'puxador0', 28, 'o móvel é uma peça só'],
  ['porta1', 'puxador1', 28, 'o móvel é uma peça só'],
  ['porta2', 'puxador2', 28, 'o móvel é uma peça só'],
  ['punho0', 'torneira0', 28, 'a torneira sai da bancada'],
  ['punho1', 'torneira1', 28, 'a torneira sai da bancada'],
  ['respingo', 'tampo', 28, 'o móvel é uma peça só'],
  ['suporte0', 'tampo', 28, 'a torneira sai da bancada'],
  ['suporte0', 'torneira0', 28, 'a torneira sai da bancada'],
  ['suporte1', 'tampo', 28, 'a torneira sai da bancada'],
  ['suporte1', 'torneira1', 28, 'a torneira sai da bancada'],
  ['suporteChuveirinho0', 'tampo', 28, 'a torneira sai da bancada'],
  ['suporteChuveirinho1', 'tampo', 28, 'a torneira sai da bancada'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-lavatorio', desc: 'lavatório de salão com duas cubas de lavar cabeça, torneiras, chuveirinho e frascos' },
  PARAMS: TABELA,
  MATERIAIS: {
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'lavatório de salão com duas cubas de lavar cabeça, torneiras, chuveirinho e frascos',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
