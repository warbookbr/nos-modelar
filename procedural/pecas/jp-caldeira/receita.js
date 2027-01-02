/* jp-caldeira — caldeira deitada com porta de fornalha, canos, manômetro e saída de chaminé.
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

export const TABELA = { altura: 2200, largura: 1600, fundo: 1200, eixo: { x: -120, y: 830, raio: 500 } };

/** Forma redonda deitada, com o eixo para a frente: `perfil` é [raio, z]. */
function deitado(nome, material, perfil, x, y, n = 12) {
  torno(nome, material, perfil, 0, 0, n);
  const P = lista.at(-1).pontos;
  for (const k of Object.keys(P)) { const [a, b, c] = P[k]; P[k] = [a + m(x), c + m(y), b]; }
}
/** Volante de registro, de frente. */
function volante(nome, x, y, z, R) {
  argola(nome, 'tecido-vermelho', 0, 0, 0, R, 9, 8, 3);
  const P = lista.at(-1).pontos;
  for (const k of Object.keys(P)) { const [a, b, c] = P[k]; P[k] = [c + m(x), b + m(y), a + m(z)]; }
  caixa(`${nome}Raio`, 'tecido-vermelho', x - R, x + R, y - 8, y + 8, z - 7, z + 7);
}

/** Cinta de seção em cunha em volta do corpo deitado ou em pé: `s` é o lugar no eixo; `poe` leva (lado, eixo, frente) ao lugar. */
function cinta(nome, material, R, s, meia, poe, n = 14) {
  const pontos = {}, faces = [], q = (j, i) => `${nome}_${j % 3}_${(i + n) % n}`;
  [[R + 14, s - meia], [R + 14, s + meia], [R - 12, s]].forEach(([r, a], j) => { for (let i = 0; i < n; i++) { const w = 2 * Math.PI * i / n; pontos[q(j, i)] = poe(r * Math.sin(w), a, r * Math.cos(w)).map(m); } });
  for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) faces.push([q(j, i), q(j, i + 1), q(j + 1, i + 1), q(j + 1, i)]);
  lista.push({ nome, material, liso: 50, pontos, faces, vincos: [] });
}

function montar(T) {
  const { x: X, y: Y, raio: R } = T.eixo, H = T.altura;
  caixa('base', 'rotulo-marrom', X - 520, X + 520, 0, 150, 40, 1090);
  [230, 850].forEach((z, i) => chapa(`berco${i}`, 'metal-escuro', [[X - 430, 145], [X + 430, 145], [X + 400, 560], [X + 250, 420], [X - 250, 420], [X - 400, 560]], z - 45, z + 45, 'z'));
  deitado('corpo', 'tecido-verde', [[R, 40], [R, 985], [R - 70, 1040]], X, Y, 14);
  [130, 880].forEach((z, i) => cinta(`aro${i}`, 'dourado', R, z, 28, (a, e, b) => [X + a, Y + b, e]));
  /* porta da fornalha: redonda, com a brasa atrás da grade */
  deitado('porta', 'mod-grafite', [[335, 1030], [318, 1090]], X, Y - 30, 12);
  caixa('brasa', 'rotulo-laranja', X - 170, X + 170, Y - 190, Y - 30, 1082, 1096); for (let i = 0; i < 3; i++) caixa(`grade${i}`, 'metal-escuro', X - 96 + i * 85, X - 74 + i * 85, Y - 200, Y - 20, 1085, 1110);
  caixa('dobradica', 'metal-claro', X - 370, X - 240, Y + 40, Y + 90, 1060, 1108); caixa('trinco', 'metal-claro', X + 170, X + 350, Y - 12, Y + 26, 1080, 1125);
  /* chaminé */
  torno('gola', 'metal-escuro', [[225, Y + R - 60], [165, Y + R + 80]], X, 400, 10);
  torno('chamine', 'cinza', [[140, Y + R + 55], [140, H - 70]], X, 400, 10); torno('chamineAnel', 'metal-escuro', [[168, H - 90], [168, H]], X, 400, 10);
  /* manômetro no alto da frente */
  tubo('hasteM', 'dourado', [[X, Y + R - 30, 800], [X, Y + R + 150, 800]], 20, { lados: 4 });
  deitado('mostrador', 'dourado', [[120, 770], [120, 825]], X, Y + R + 220, 10); deitado('visor', 'mod-branco', [[98, 820], [98, 832]], X, Y + R + 220, 10); chapa('ponteiro', 'tecido-vermelho', [[X - 14, Y + R + 200], [X + 8, Y + R + 194], [X + 58, Y + R + 280]], 828, 840, 'z');
  /* canos: um sobe, outro volta para o chão */
  tubo('canoA', 'lux-terracota', [[X + 440, Y + 180, 640], [610, Y + 180, 640], [610, 2060, 640], [610, 2060, 0]], 48, { lados: 6, dobra: 90, u: [0, 0, 1] });
  tubo('canoB', 'metal-claro', [[X + 440, Y - 190, 820], [690, Y - 190, 820], [690, 12, 820]], 42, { lados: 6, dobra: 80, u: [0, 0, 1] });
  torno('flangeA', 'dourado', [[70, 1290], [70, 1350]], 610, 640, 6); torno('flangeB', 'dourado', [[64, 0], [64, 40]], 690, 820, 6);
  tubo('registroA', 'dourado', [[610, 1320, 670], [610, 1320, 770]], 16, { lados: 4, u: [1, 0, 0] }); volante('registroAv', 610, 1320, 765, 80);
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
  ['aro0', 'corpo', 61, 'a peça redonda abraça o corpo da caldeira'],
  ['aro1', 'berco1', 48, 'a peça redonda abraça o corpo da caldeira'],
  ['aro1', 'canoB', 28, 'o cano sai do corpo da caldeira'],
  ['aro1', 'corpo', 61, 'a peça redonda abraça o corpo da caldeira'],
  ['base', 'berco0', 28, 'o corpo assenta na base de tijolo'],
  ['base', 'berco1', 28, 'o corpo assenta na base de tijolo'],
  ['berco0', 'corpo', 95, 'o corpo assenta na base de tijolo'],
  ['berco1', 'corpo', 95, 'o corpo assenta na base de tijolo'],
  ['brasa', 'grade0', 28, 'a porta fecha a boca da fornalha'],
  ['brasa', 'grade1', 28, 'a porta fecha a boca da fornalha'],
  ['brasa', 'grade2', 28, 'a porta fecha a boca da fornalha'],
  ['brasa', 'porta', 28, 'a porta fecha a boca da fornalha'],
  ['canoA', 'corpo', 52, 'o cano sai do corpo da caldeira'],
  ['canoA', 'flangeA', 65, 'o cano sai do corpo da caldeira'],
  ['canoA', 'registroA', 28, 'o cano sai do corpo da caldeira'],
  ['canoB', 'corpo', 52, 'o cano sai do corpo da caldeira'],
  ['canoB', 'flangeB', 33, 'o cano sai do corpo da caldeira'],
  ['chamine', 'chamineAnel', 28, 'a peça redonda abraça o corpo da caldeira'],
  ['chamine', 'gola', 30, 'a peça redonda abraça o corpo da caldeira'],
  ['corpo', 'gola', 65, 'a peça redonda abraça o corpo da caldeira'],
  ['corpo', 'hasteM', 33, 'o manômetro prende no corpo'],
  ['corpo', 'porta', 28, 'a porta fecha a boca da fornalha'],
  ['dobradica', 'porta', 35, 'a porta fecha a boca da fornalha'],
  ['flangeA', 'registroA', 28, 'o cano sai do corpo da caldeira'],
  ['grade0', 'porta', 28, 'a porta fecha a boca da fornalha'],
  ['grade1', 'porta', 28, 'a porta fecha a boca da fornalha'],
  ['grade2', 'porta', 28, 'a porta fecha a boca da fornalha'],
  ['hasteM', 'mostrador', 33, 'o manômetro prende no corpo'],
  ['mostrador', 'visor', 28, 'o manômetro prende no corpo'],
  ['ponteiro', 'visor', 28, 'o manômetro prende no corpo'],
  ['porta', 'trinco', 28, 'a porta fecha a boca da fornalha'],
  ['registroA', 'registroAvRaio', 28, 'o cano sai do corpo da caldeira'],
  ['registroAv', 'registroAvRaio', 28, 'o cano sai do corpo da caldeira'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-caldeira', desc: 'caldeira deitada com porta de fornalha, canos, manômetro e saída de chaminé' },
  PARAMS: TABELA,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'cinza': { tipo: 'liso', cor: '#A9A79F' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'rotulo-marrom': { tipo: 'liso', cor: '#A67C5E' },
    'dourado': { tipo: 'liso', cor: '#D9B24A' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'lux-terracota': { tipo: 'liso', cor: '#C8785A' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'caldeira deitada com porta de fornalha, canos, manômetro e saída de chaminé',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
