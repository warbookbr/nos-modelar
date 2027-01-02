/* jp-lavar-ilha — mureta de banho com dois lugares de lavar de cada lado.
 *
 * Gerada por ferramentas/pecas_macias.py do jogo; mude lá. Medidas em mm; frente em +z. */
import { gaiolaVarrida } from '../../nucleo/gaiola-varrida.js';
import { nosDaHaste, resolverElastica } from '../../familias/cabo/curva.js';
import { criarCaminho } from '../../familias/cabo/caminho.js';
const m = (mm) => mm / 1000;
const lista = [];

/** Tubo redondo pelo caminho `pts`, com raio de curva `dobra` nos cantos; `fechado` dá uma argola. */
function tubo(nome, material, pts, raio, { lados = 5, dobra = 0, fechado = false, u = [1, 0, 0] } = {}) {
  const secao = Array.from({ length: lados }, (_, i) => { const w = 2 * Math.PI * (i + 0.5) / lados; return [raio * Math.cos(w), raio * Math.sin(w)]; });
  const G = gaiolaVarrida({ nome, trilho: { pontos: pts, ...(dobra ? { raios: dobra } : {}), ...(fechado ? { fechado: true } : {}) }, quadro: { u, modo: 'acompanha' }, secao, fechada: true, ...(fechado ? {} : { tampas: true }), estacoes: { passo: 2000, graus: 45, flecha: 12 } });
  lista.push({ nome, material, liso: 80, pontos: G.pontos, faces: G.faces, vincos: G.vincos ?? [] });
}

/** Mangueira, fio ou cabo solto entre duas pontas: a curva é a da família `cabo` do nos-modelar (sai de cada ponta na direção `dA`/`dB`, tem o comprimento `L` e não faz quina). */
function cabo(nome, material, raio, A, dA, B, dB, L, { lados = 4, trechos = 11, caimento = 3 } = {}) {
  const un = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); }, d = 2 * raio, a = un(dA), b = un(dB);
  const r = resolverElastica({ A, B, dA: a, dB: b, caimento, diametro: d, L, nos: nosDaHaste(L, d) });
  if (r.violacao > 1e-8) throw new Error(`${nome}: o cabo de ${L} mm não chega de uma ponta à outra nessas direções`);
  const c = criarCaminho({ nos: r.nos, dA: a, dB: b });
  if (c.raioLiso < 3 * d) throw new Error(`${nome}: o cabo dobra até ${Math.round(c.raioLiso)} mm de raio; aumente o comprimento`);
  tubo(nome, material, Array.from({ length: trechos + 1 }, (_, i) => c.em(c.comprimento * i / trechos).p), raio, { lados });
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

export const TABELA = { altura: 1300, largura: 1800, fundo: 700 };

/** Um lugar de lavar. Medidas a partir do meio do lugar: `u` de lado e `d` para a frente; `P` é a face do painel e `M` a face da mureta. `s` = -1 vira o lugar para trás. */
function lugar(k, xc, zc, s, P, M, bacia, cor) {
  const p = (u, y, d) => [xc + s * u, y, zc + s * d], ord = (a, b) => (a < b ? [a, b] : [b, a]);
  const bloco = (nome, mat, u0, u1, y0, y1, d0, d1) => caixa(`${nome}${k}`, mat, ...ord(xc + s * u0, xc + s * u1), y0, y1, ...ord(zc + s * d0, zc + s * d1));
  bloco('espelho', 'lux-espelho', -230, 200, 645, 1115, P - 4, P + 16);
  /* torneira dupla: quente e fria nas pontas, bico no meio */
  const t = M + 38;
  bloco('torneira', 'mod-aco', -105, 105, 395, 431, M - 5, t + 16); bloco('quente', 'tecido-vermelho', -122, -72, 426, 458, t - 32, t + 26); bloco('fria', 'mod-azul', 72, 122, 426, 458, t - 32, t + 26);
  tubo(`bico${k}`, 'mod-aco', [p(0, 412, t), p(0, 412, t + 70), p(0, 335, t + 82)], 17, { lados: 4 });
  /* ducha no gancho ao lado do espelho, com a mangueira até a torneira */
  bloco('gancho', 'mod-grafite', 275, 325, 955, 995, P - 4, P + 62);
  tubo(`ducha${k}`, 'mod-aco', [p(300, 1045, P + 22), p(300, 985, P + 88)], 48, { lados: 5 });
  cabo(`mangueira${k}`, 'mod-grafite', 9, p(60, 400, t), [0, -1, 0.25 * s], p(300, 960, P + 45), [0, -1, 0.4 * s], 950);
  /* frascos na prateleira */
  const f = (P + M) / 2 + 12;
  [[-330, 0], [-265, 1]].forEach(([u, i]) => { const [x, , z] = p(u, 0, f), a = i ? 120 : 155; torno(`frasco${k}${i}`, cor[i], [[27, 572], [21, 580 + a]], x, z, 5); });
  const [bx, , bz] = p(-10, 0, M + 112);
  torno(`bacia${k}`, bacia, [[74, 127], [101, 222], [89, 222], [66, 148]], bx, bz, 7);
}

function montar(T) {
  const h = T.largura / 2, c = T.fundo / 2;
  caixa('degrau', 'mod-cinza', -h, h, 0, 130, 0, T.fundo); caixa('mureta', 'mod-branco', -h + 8, h - 8, 125, 545, c - 128, c + 128);
  caixa('prateleira', 'mod-cinza', -h, h, 540, 575, c - 150, c + 150); caixa('painel', 'mod-branco', -h + 3, h - 3, 570, 1255, c - 30, c + 30); caixa('capa', 'gab-turquesa', -h, h, 1250, T.altura, c - 42, c + 42);
  [[-450, 1], [450, 1], [-450, -1], [450, -1]].forEach(([x, s], i) => lugar('ABCD'[i], x, c, s, 30, 128, i % 3 ? 'madeira-clara' : 'rotulo-amarelo', i % 2 ? ['rotulo-azul', 'rotulo-laranja'] : ['rotulo-verde', 'rotulo-rosa']));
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
  ['baciaA', 'degrau', 28, 'a bacia descansa no degrau'],
  ['baciaB', 'degrau', 28, 'a bacia descansa no degrau'],
  ['baciaC', 'degrau', 28, 'a bacia descansa no degrau'],
  ['baciaD', 'degrau', 28, 'a bacia descansa no degrau'],
  ['bicoA', 'torneiraA', 28, 'a torneira sai da mureta'],
  ['bicoB', 'torneiraB', 28, 'a torneira sai da mureta'],
  ['bicoC', 'torneiraC', 28, 'a torneira sai da mureta'],
  ['bicoD', 'torneiraD', 28, 'a torneira sai da mureta'],
  ['capa', 'painel', 28, 'mureta, painel e prateleira são uma obra só'],
  ['degrau', 'mureta', 28, 'mureta, painel e prateleira são uma obra só'],
  ['duchaA', 'ganchoA', 45, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['duchaA', 'mangueiraA', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['duchaA', 'painel', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['duchaB', 'ganchoB', 45, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['duchaB', 'mangueiraB', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['duchaB', 'painel', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['duchaC', 'ganchoC', 45, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['duchaC', 'mangueiraC', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['duchaC', 'painel', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['duchaD', 'ganchoD', 45, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['duchaD', 'mangueiraD', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['duchaD', 'painel', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['espelhoA', 'painel', 28, 'cola na face do painel'],
  ['espelhoB', 'painel', 28, 'cola na face do painel'],
  ['espelhoC', 'painel', 28, 'cola na face do painel'],
  ['espelhoD', 'painel', 28, 'cola na face do painel'],
  ['frascoA0', 'prateleira', 28, 'o frasco assenta na prateleira'],
  ['frascoA1', 'prateleira', 28, 'o frasco assenta na prateleira'],
  ['frascoB0', 'prateleira', 28, 'o frasco assenta na prateleira'],
  ['frascoB1', 'prateleira', 28, 'o frasco assenta na prateleira'],
  ['frascoC0', 'prateleira', 28, 'o frasco assenta na prateleira'],
  ['frascoC1', 'prateleira', 28, 'o frasco assenta na prateleira'],
  ['frascoD0', 'prateleira', 28, 'o frasco assenta na prateleira'],
  ['frascoD1', 'prateleira', 28, 'o frasco assenta na prateleira'],
  ['friaA', 'torneiraA', 28, 'a torneira sai da mureta'],
  ['friaB', 'torneiraB', 28, 'a torneira sai da mureta'],
  ['friaC', 'torneiraC', 28, 'a torneira sai da mureta'],
  ['friaD', 'torneiraD', 28, 'a torneira sai da mureta'],
  ['ganchoA', 'mangueiraA', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['ganchoA', 'painel', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['ganchoB', 'mangueiraB', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['ganchoB', 'painel', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['ganchoC', 'mangueiraC', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['ganchoC', 'painel', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['ganchoD', 'mangueiraD', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['ganchoD', 'painel', 28, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['mangueiraA', 'torneiraA', 41, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['mangueiraB', 'torneiraB', 41, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['mangueiraC', 'torneiraC', 41, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['mangueiraD', 'torneiraD', 41, 'a ducha prende no gancho e a mangueira sai da torneira'],
  ['mureta', 'prateleira', 28, 'mureta, painel e prateleira são uma obra só'],
  ['mureta', 'torneiraA', 28, 'a torneira sai da mureta'],
  ['mureta', 'torneiraB', 28, 'a torneira sai da mureta'],
  ['mureta', 'torneiraC', 28, 'a torneira sai da mureta'],
  ['mureta', 'torneiraD', 28, 'a torneira sai da mureta'],
  ['painel', 'prateleira', 28, 'mureta, painel e prateleira são uma obra só'],
  ['quenteA', 'torneiraA', 28, 'a torneira sai da mureta'],
  ['quenteB', 'torneiraB', 28, 'a torneira sai da mureta'],
  ['quenteC', 'torneiraC', 28, 'a torneira sai da mureta'],
  ['quenteD', 'torneiraD', 28, 'a torneira sai da mureta'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-lavar-ilha', desc: 'mureta de banho com dois lugares de lavar de cada lado' },
  PARAMS: TABELA,
  MATERIAIS: {
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'gab-turquesa': { tipo: 'liso', cor: '#25A79E' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
    'lux-espelho': { tipo: 'liso', cor: '#C9DDE4' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'mureta de banho com dois lugares de lavar de cada lado',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
