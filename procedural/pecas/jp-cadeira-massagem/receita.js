/* jp-cadeira-massagem — poltrona de massagem antiga, de couro, com rolos no encosto, apoio de pernas e moedeiro.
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

export const TABELA = { altura: 1100, recuo: 52, largura: 800, fundo: 1200, encosto: { y: 415, z: 335, graus: 19 } };

function montar(T) {
  const { encosto: E } = T, c = Math.cos(E.graus * Math.PI / 180), s = Math.sin(E.graus * Math.PI / 180);
  const tomba = (x, v, h) => [x, E.y + c * v + s * h, E.z - s * v + c * h];
  caixa('base', 'metal-escuro', -262, 262, 0, 265, 170, 800);
  gomo('assento', 'lux-couro-claro', -258, 258, 260, 455, 330, 860, { raio: 50, estufa: 18, n: 14 });
  coxim('costas', 'lux-couro', 256, 345, [[14, -72], [0, -50], [0, 14], [14, 28]], (u, v, h) => tomba(u, 325 + v, h), { n: 14, e: 7 });
  /* dois gomos compridos e, no meio, o canal com os rolos à mostra */
  [-1, 1].forEach((k, i) => coxim(`gomo${i}`, 'lux-couro-claro', 82, 255, [[4, 18], [0, 56], [12, 78], [34, 86]], (u, v, h) => tomba(k * 166 + u, 262 + v, h), { n: 10, e: 5 }));
  coxim('canal', 'lux-preto', 80, 250, [[0, 20], [0, 34]], (u, v, h) => tomba(u, 262 + v, h), { n: 8, e: 8 });
  [140, 270, 400].forEach((v, i) => { tubo(`eixo${i}`, 'mod-aco', [tomba(-80, v, 62), tomba(80, v, 62)], 11, { lados: 5, u: [0, 1, 0] }); [-1, 1].forEach((k, j) => tubo(`rolo${i}${j}`, 'rotulo-creme', [tomba(k * 38 - 24, v, 62), tomba(k * 38 + 24, v, 62)], 46, { lados: 8, u: [0, 1, 0] })); });
  coxim('cabeca', 'lux-couro-claro', 205, 72, [[6, 20], [0, 60], [12, 88], [34, 98]], (u, v, h) => tomba(u, 590 + v, h), { n: 12, e: 4 });
  [-1, 1].forEach((k, i) => {
    caixa(`braco${i}`, 'lux-couro', k > 0 ? 254 : -396, k > 0 ? 396 : -254, 30, 575, 190, 870, 26);
    gomo(`apoio${i}`, 'lux-couro-claro', k > 0 ? 250 : -400, k > 0 ? 400 : -250, 565, 650, 175, 895, { raio: 34, estufa: 12, n: 10, e: 5 });
    caixa(`sapata${i}`, 'metal-escuro', k > 0 ? 275 : -375, k > 0 ? 375 : -275, 0, 34, 220, 840);
  });
  /* apoio de pernas inclinado, com dois vãos de panturrilha */
  const g = 46 * Math.PI / 180, desce = (u, v, h) => [u, 262 - Math.sin(g) * v + Math.cos(g) * h, 975 + Math.cos(g) * v + Math.sin(g) * h];
  coxim('perna', 'lux-couro', 246, 205, [[10, -44], [0, -30], [0, 14], [10, 24]], desce, { n: 14, e: 7 });
  [-200, 0, 200].forEach((x, i) => coxim(`panturrilha${i}`, 'lux-couro-claro', 42, 186, [[2, 16], [0, 62], [14, 82]], (u, v, h) => desce(x + u, v, h), { n: 10, e: 4 }));
  /* moedeiro no braço direito */
  caixa('moedeiro', 'mod-aco', 268, 388, 640, 830, 640, 760); caixa('moedeiroTopo', 'tecido-vermelho', 262, 394, 824, 856, 634, 766, 8);
  caixa('fenda', 'metal-escuro', 318, 338, 740, 800, 755, 766); caixa('gaveta', 'metal-escuro', 296, 360, 664, 706, 755, 768); caixa('botao', 'rotulo-verde', 352, 374, 760, 782, 755, 770);
  /* o encosto tombado toca a parede em z 0 */
  lista.forEach((M) => Object.values(M.pontos).forEach((p) => { p[2] -= m(T.recuo); }));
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
  ['apoio0', 'braco0', 28, 'o estofado encosta na armação da poltrona'],
  ['apoio1', 'braco1', 28, 'o estofado encosta na armação da poltrona'],
  ['apoio1', 'moedeiro', 28, 'o moedeiro prende no braço'],
  ['assento', 'base', 28, 'o estofado encosta na armação da poltrona'],
  ['assento', 'braco0', 28, 'o estofado encosta na armação da poltrona'],
  ['assento', 'braco1', 28, 'o estofado encosta na armação da poltrona'],
  ['assento', 'costas', 38, 'o estofado encosta na armação da poltrona'],
  ['assento', 'perna', 57, 'o apoio de pernas sai de baixo do assento'],
  ['base', 'braco0', 28, 'o estofado encosta na armação da poltrona'],
  ['base', 'braco1', 28, 'o estofado encosta na armação da poltrona'],
  ['botao', 'moedeiro', 28, 'o moedeiro prende no braço'],
  ['braco0', 'costas', 28, 'o estofado encosta na armação da poltrona'],
  ['braco0', 'sapata0', 28, 'o estofado encosta na armação da poltrona'],
  ['braco1', 'costas', 28, 'o estofado encosta na armação da poltrona'],
  ['braco1', 'sapata1', 28, 'o estofado encosta na armação da poltrona'],
  ['cabeca', 'costas', 112, 'a almofada de cabeça prende no encosto'],
  ['canal', 'costas', 162, 'os rolos giram no canal do encosto'],
  ['canal', 'rolo00', 53, 'os rolos giram no canal do encosto'],
  ['canal', 'rolo01', 53, 'os rolos giram no canal do encosto'],
  ['canal', 'rolo10', 53, 'os rolos giram no canal do encosto'],
  ['canal', 'rolo11', 53, 'os rolos giram no canal do encosto'],
  ['canal', 'rolo20', 53, 'os rolos giram no canal do encosto'],
  ['canal', 'rolo21', 53, 'os rolos giram no canal do encosto'],
  ['costas', 'gomo0', 166, 'o estofado encosta na armação da poltrona'],
  ['costas', 'gomo1', 166, 'o estofado encosta na armação da poltrona'],
  ['costas', 'rolo00', 53, 'os rolos giram no canal do encosto'],
  ['costas', 'rolo01', 53, 'os rolos giram no canal do encosto'],
  ['costas', 'rolo10', 53, 'os rolos giram no canal do encosto'],
  ['costas', 'rolo11', 53, 'os rolos giram no canal do encosto'],
  ['costas', 'rolo20', 53, 'os rolos giram no canal do encosto'],
  ['costas', 'rolo21', 53, 'os rolos giram no canal do encosto'],
  ['eixo0', 'rolo00', 28, 'os rolos giram no canal do encosto'],
  ['eixo0', 'rolo01', 28, 'os rolos giram no canal do encosto'],
  ['eixo1', 'rolo10', 28, 'os rolos giram no canal do encosto'],
  ['eixo1', 'rolo11', 28, 'os rolos giram no canal do encosto'],
  ['eixo2', 'rolo20', 28, 'os rolos giram no canal do encosto'],
  ['eixo2', 'rolo21', 28, 'os rolos giram no canal do encosto'],
  ['fenda', 'moedeiro', 28, 'o moedeiro prende no braço'],
  ['gaveta', 'moedeiro', 28, 'o moedeiro prende no braço'],
  ['moedeiro', 'moedeiroTopo', 28, 'o moedeiro prende no braço'],
  ['panturrilha0', 'perna', 87, 'o apoio de pernas sai de baixo do assento'],
  ['panturrilha1', 'perna', 87, 'o apoio de pernas sai de baixo do assento'],
  ['panturrilha2', 'perna', 87, 'o apoio de pernas sai de baixo do assento'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-cadeira-massagem', desc: 'poltrona de massagem antiga, de couro, com rolos no encosto, apoio de pernas e moedeiro' },
  PARAMS: TABELA,
  MATERIAIS: {
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
    'lux-preto': { tipo: 'liso', cor: '#262A2F' },
    'lux-couro': { tipo: 'liso', cor: '#6A4431' },
    'lux-couro-claro': { tipo: 'liso', cor: '#7D5540' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'poltrona de massagem antiga, de couro, com rolos no encosto, apoio de pernas e moedeiro',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
