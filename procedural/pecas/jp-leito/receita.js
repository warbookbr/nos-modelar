/* jp-leito — cama de hospital com costas erguidas, travesseiro, cobertor dobrado, grades curvas e base com rodinhas.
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

export const TABELA = {
  altura: 1101,
  colchao: { meiaLargura: 415, grosso: 130, topo: 600, dobra: 770, costas: 770, graus: 38, pe: 1900 },
  grade: { x: 463, z0: 640, z1: 1500, alto: 850, baixo: 545 },
  rodinha: { x: 370, z: [300, 1690], raio: 58, eixo: 56 },
};

/** Sólido por anéis de pontos [x, y, z] em mm, um atrás do outro; `capa` lista as faces das duas pontas (sem ela, a ponta é um polígono só). */
function anelado(nome, material, aneis, capa = null, liso = 80) {
  const n = aneis[0].length, pontos = {}, faces = [], q = (j, i) => `${nome}_${j}_${(i + n) % n}`, fim = aneis.length - 1;
  aneis.forEach((A, j) => A.forEach((p, i) => { pontos[q(j, i)] = p.map(m); }));
  for (let j = 0; j < fim; j++) for (let i = 0; i < n; i++) faces.push([q(j, i), q(j, i + 1), q(j + 1, i + 1), q(j + 1, i)]);
  for (const f of capa ?? [Array.from({ length: n }, (_, i) => i)]) faces.push([...f].reverse().map((i) => q(0, i)), f.map((i) => q(fim, i)));
  lista.push({ nome, material, liso, pontos, faces, vincos: [] });
}

/** Pano sobre a cama: em cima, dois cantos redondos e a barra caída; por dentro acompanha o colchão. `corte(z)` dá { topo, barra, largura, onda }. */
const CAPA_DO_PANO = [[0, 1, 11, 12], [1, 2, 11], [2, 3, 11], [3, 4, 10, 11], [4, 5, 10], [5, 6, 10], [6, 7, 10], [7, 8, 9, 10]];
function pano(nome, material, cortes) {
  anelado(nome, material, cortes.map(({ z, topo, w, barraE, barraD, abreE, abreD, onda }) => [
    [-w - abreE, barraE, z], [-w, topo - 34, z], [-w + 26, topo - 3, z], [-w * 0.5, topo + 4 + onda, z], [0, topo + 7 - onda, z], [w * 0.5, topo + 4 + onda * 0.6, z], [w - 26, topo - 3, z], [w, topo - 34, z], [w + abreD, barraD, z],
    [w + abreD - 12, barraD, z], [w - 16, topo - 16, z], [-w + 16, topo - 16, z], [-w - abreE + 12, barraE, z],
  ]), CAPA_DO_PANO);
}

/** Junta as partes já feitas numa só, com um grupo por material: pano que veste outro pano cruza a caixa dele inteira, e a medida de encaixe é pela caixa. */
function juntar(nome, nomes) {
  const g = {}, P = { nome, material: null, liso: 80, pontos: {}, faces: [], vincos: [] };
  for (const M of lista.filter((x) => nomes.includes(x.nome)).map(virar)) { Object.assign(P.pontos, M.pontos); P.faces.push(...M.faces); (g[M.material] ??= []).push(...Object.keys(M.pontos)); }
  P.grupos = Object.entries(g).map(([mat, pontos]) => ({ nome: mat, pontos }));
  for (const n of nomes) lista.splice(lista.findIndex((x) => x.nome === n), 1);
  lista.push(P);
}

function montar(T) {
  const { colchao: C, grade: G, rodinha: R } = T;
  const a = C.graus * Math.PI / 180, S = Math.sin(a), K = Math.cos(a);
  const sobe = (s, h) => [C.topo + s * S + h * K, C.dobra - s * K + h * S]; // [y, z] nas costas erguidas: s ao longo, h para fora
  /* colchão: uma seção de cantos redondos que dobra na altura do quadril */
  const secao = (py, pz, ny, nz, d) => { const w = C.meiaLargura - d, g = C.grosso, e = d * 0.8; return [[-w, -38], [-w + 30, -e], [w - 30, -e], [w, -38], [w, -g + 34], [w - 26, -g + e], [-w + 26, -g + e], [-w, -g + 34]].map(([x, h]) => [x, py + h * ny, pz + h * nz]); };
  const reta = (s, d) => { const [y, z] = sobe(s, 0); return secao(y, z, K, S, d); }, plano = (z, d) => secao(C.topo, z, 1, 0, d);
  const curva = [0.25, 0.5, 0.75].map((t) => { const [y, z] = sobe(130, 0), u = 1 - t, b = a * u; return secao(u * u * y + 2 * u * t * C.topo + t * t * C.topo, u * u * z + 2 * u * t * C.dobra + t * t * (C.dobra + 130), Math.cos(b), Math.sin(b), 0); });
  anelado('colchao', 'lencol', [reta(C.costas, 28), reta(C.costas - 26, 0), reta(130, 0), ...curva, plano(C.dobra + 130, 0), plano(C.pe - 22, 0), plano(C.pe, 26)]);
  fofo('travesseiro', 'mod-branco', 345, 205, 165, (u, v, h) => { const [y, z] = sobe(562 + v, h - 12); return [u, y, z]; }, { n: 8 });
  /* cobertor com barra ondulada e a dobra do lençol por cima */
  const corte = (z, i, mais, sobra) => ({ z, topo: C.topo + mais, w: C.meiaLargura + 6 + mais * 0.5, barraE: 487 + sobra + (i % 2 ? 16 : -10), barraD: 487 + sobra + (i % 2 ? -12 : 14), abreE: i % 2 ? 2 : 12, abreD: i % 2 ? 12 : 2, onda: [5, -4, 7, -2, 4, -5, 3, 0, 0][i] });
  pano('cobertor', 'mod-verde', [960, 1130, 1290, 1450, 1610, 1770, 1884, 1916].map((z, i) => corte(z, i, i === 7 ? -12 : 13, i ? 0 : 60)));
  pano('dobra', 'mod-branco', [[862, 4], [880, 22], [1062, 25], [1090, 10]].map(([z, h], i) => corte(z, i >> 1, h, 34)));
  /* placas das pontas: moldura clara, miolo de madeira rebaixado */
  const placa = (nome, y0, y1, z, s) => { const b = (y1 - y0) / 2; coxim(nome, null, 470, b, [[0, 0], [0, 32], [11, 42], [52, 42], [60, 35]], (u, v, h) => [u, (y0 + y1) / 2 + v + (v > 0 ? 26 * (1 - (u / 470) ** 2) : 0), z + s * h], { n: 16, e: 5.5, grupos: { 'mod-branco': [0, 4], 'mod-madeira': [4, 4] } }); };
  placa('cabeceira', 368, 1040, 2, 1);
  placa('peseira', 368, 800, 1942, 1);
  caixa('painel', 'mod-grafite', -170, 170, 610, 735, 1974, 1990, 6);
  caixa('visor', 'tela-noite', -150, -20, 632, 713, 1989, 1993);
  [['tela-verde', 25, 690], ['tela-ceu', 80, 690], ['mod-branco', 135, 690], ['mod-branco', 25, 650], ['mod-branco', 80, 650], ['tela-verde', 135, 650]].forEach(([c, x, y], i) => caixa(`tecla${i}`, c, x - 17, x + 17, y - 12, y + 12, 1989, 1996));
  /* chassi, estrado e costas */
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
    caixa(`longarina${k}`, 'mod-branco', s > 0 ? 404 : -453, s > 0 ? 453 : -404, 396, 456, 36, 1950, 9);
    const g = s * G.x;
    tubo(`grade${k}`, 'mod-aco', [[g, 420, G.z0], [g, G.alto, G.z0 - 30], [g, G.alto, 1190], [g, 640, G.z1], [g, 420, G.z1]], 11, { dobra: [90, 110, 90] });
    tubo(`barra${k}`, 'mod-aco', [[g, G.baixo, G.z0 - 9], [g, G.baixo, G.z1]], 8, { lados: 4 });
    [[800, G.alto], [975, G.alto], [1150, G.alto], [1325, 751]].forEach(([z, y], i) => tubo(`barra${k}${i}`, 'mod-aco', [[g, G.baixo, z], [g, y, z]], 7, { lados: 3 }));
    caixa(`trinco${k}`, 'mod-grafite', g - 11, g + 11, 440, 560, 1030, 1100);
    tubo(`tesouraA${k}`, 'mod-aco', [[s * 300, 215, 640], [s * 300, 420, 1330]], 20, { lados: 4 });
    tubo(`tesouraB${k}`, 'mod-aco', [[s * 262, 215, 1330], [s * 262, 420, 640]], 20, { lados: 4 });
    const [y, z] = sobe(440, -C.grosso - 20);
    tubo(`apoioCostas${k}`, 'mod-aco', [[s * 300, 424, 640], [s * 300, y, z]], 13, { lados: 6 });
  }
  for (const [i, z] of [640, 1330].entries()) tubo(`travessa${i}`, 'mod-grafite', [[-410, 424, z], [410, 424, z]], 18, { lados: 4, u: [0, 1, 0] });
  tubo('pinoTesoura', 'mod-grafite', [[-322, 317, 985], [322, 317, 985]], 16, { lados: 6, u: [0, 1, 0] });
  caixa('estrado', 'mod-grafite', -408, 408, 448, 473, 740, 1905);
  anelado('costas', 'mod-grafite', [[-20, 0], [C.costas - 15, 0]].map(([s]) => [[-395, -C.grosso + 3], [395, -C.grosso + 3], [395, -C.grosso - 22], [-395, -C.grosso - 22]].map(([x, h]) => [x, ...sobe(s, h)])), null, 20);
  juntar('cama', ['colchao', 'travesseiro', 'cobertor', 'dobra', 'costas']);
  /* base: carenagem redonda, dois eixos e rodinhas com capa e freio */
  coxim('carenagem', 'mod-branco', 325, 760, [[14, 0], [0, 14], [0, 62], [24, 90]], (u, v, h) => [u, 134 + h, 995 + v], { n: 16, e: 7 });
  R.z.forEach((z, j) => {
    caixa(`eixo${j}`, 'mod-grafite', -R.x - 34, R.x + 34, 126, 164, z - 34, z + 34);
    for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
      const x = s * R.x, n = `${k}${j}`;
      tubo(`pneu${n}`, 'mod-grafite', [[x - 20, R.eixo, z], [x + 20, R.eixo, z]], R.raio, { lados: 12, u: [0, 1, 0] });
      tubo(`calota${n}`, 'mod-aco', [[x - 26, R.eixo, z], [x + 26, R.eixo, z]], 33, { lados: 6, u: [0, 1, 0] });
      anelado(`capa${n}`, 'mod-cinza', [-0.1, 0.25, 0.5, 0.75, 1.1].map((t) => { const w = Math.PI * t, c = Math.cos(w), q = Math.sin(w); return [[-27, 63], [27, 63], [27, 76], [-27, 76]].map(([dx, r]) => [x + dx, R.eixo + r * q, z + r * c]); }), null, 40);
      const f = j ? 1 : -1;
      caixa(`trava${n}`, 'mod-verde', x - 22, x + 22, 66, 80, Math.min(z + f * 58, z + f * 118), Math.max(z + f * 58, z + f * 118), 0);
    }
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
  ['apoioCostasD', 'cama', 28, 'o colchão descansa no estrado'],
  ['apoioCostasD', 'travessa0', 28, 'a tesoura liga a base ao chassi'],
  ['apoioCostasE', 'cama', 28, 'o colchão descansa no estrado'],
  ['apoioCostasE', 'travessa0', 28, 'a tesoura liga a base ao chassi'],
  ['barraD', 'barraD0', 28, 'a grade de tubo prende no chassi'],
  ['barraD', 'barraD1', 28, 'a grade de tubo prende no chassi'],
  ['barraD', 'barraD2', 28, 'a grade de tubo prende no chassi'],
  ['barraD', 'barraD3', 28, 'a grade de tubo prende no chassi'],
  ['barraD', 'gradeD', 28, 'a grade de tubo prende no chassi'],
  ['barraD', 'trincoD', 28, 'a grade de tubo prende no chassi'],
  ['barraD0', 'gradeD', 28, 'a grade de tubo prende no chassi'],
  ['barraD1', 'gradeD', 28, 'a grade de tubo prende no chassi'],
  ['barraD2', 'gradeD', 28, 'a grade de tubo prende no chassi'],
  ['barraD3', 'gradeD', 28, 'a grade de tubo prende no chassi'],
  ['barraE', 'barraE0', 28, 'a grade de tubo prende no chassi'],
  ['barraE', 'barraE1', 28, 'a grade de tubo prende no chassi'],
  ['barraE', 'barraE2', 28, 'a grade de tubo prende no chassi'],
  ['barraE', 'barraE3', 28, 'a grade de tubo prende no chassi'],
  ['barraE', 'gradeE', 28, 'a grade de tubo prende no chassi'],
  ['barraE', 'trincoE', 28, 'a grade de tubo prende no chassi'],
  ['barraE0', 'gradeE', 28, 'a grade de tubo prende no chassi'],
  ['barraE1', 'gradeE', 28, 'a grade de tubo prende no chassi'],
  ['barraE2', 'gradeE', 28, 'a grade de tubo prende no chassi'],
  ['barraE3', 'gradeE', 28, 'a grade de tubo prende no chassi'],
  ['cabeceira', 'longarinaD', 28, 'a placa prende na ponta do chassi'],
  ['cabeceira', 'longarinaE', 28, 'a placa prende na ponta do chassi'],
  ['calotaD0', 'pneuD0', 45, 'a rodinha gira presa na capa dela'],
  ['calotaD1', 'pneuD1', 45, 'a rodinha gira presa na capa dela'],
  ['calotaE0', 'pneuE0', 45, 'a rodinha gira presa na capa dela'],
  ['calotaE1', 'pneuE1', 45, 'a rodinha gira presa na capa dela'],
  ['cama', 'estrado', 28, 'o colchão descansa no estrado'],
  ['capaD0', 'eixo0', 28, 'a rodinha gira presa na capa dela'],
  ['capaD0', 'pneuD0', 45, 'a rodinha gira presa na capa dela'],
  ['capaD0', 'travaD0', 28, 'a rodinha gira presa na capa dela'],
  ['capaD1', 'eixo1', 28, 'a rodinha gira presa na capa dela'],
  ['capaD1', 'pneuD1', 45, 'a rodinha gira presa na capa dela'],
  ['capaD1', 'travaD1', 28, 'a rodinha gira presa na capa dela'],
  ['capaE0', 'eixo0', 28, 'a rodinha gira presa na capa dela'],
  ['capaE0', 'pneuE0', 45, 'a rodinha gira presa na capa dela'],
  ['capaE0', 'travaE0', 28, 'a rodinha gira presa na capa dela'],
  ['capaE1', 'eixo1', 28, 'a rodinha gira presa na capa dela'],
  ['capaE1', 'pneuE1', 45, 'a rodinha gira presa na capa dela'],
  ['capaE1', 'travaE1', 28, 'a rodinha gira presa na capa dela'],
  ['carenagem', 'eixo0', 35, 'a rodinha gira presa na capa dela'],
  ['carenagem', 'eixo1', 35, 'a rodinha gira presa na capa dela'],
  ['carenagem', 'tesouraAD', 28, 'a tesoura liga a base ao chassi'],
  ['carenagem', 'tesouraAE', 28, 'a tesoura liga a base ao chassi'],
  ['carenagem', 'tesouraBD', 28, 'a tesoura liga a base ao chassi'],
  ['carenagem', 'tesouraBE', 28, 'a tesoura liga a base ao chassi'],
  ['estrado', 'longarinaD', 28, 'o colchão descansa no estrado'],
  ['estrado', 'longarinaE', 28, 'o colchão descansa no estrado'],
  ['gradeD', 'longarinaD', 28, 'a grade de tubo prende no chassi'],
  ['longarinaD', 'peseira', 28, 'a placa prende na ponta do chassi'],
  ['longarinaD', 'travessa0', 28, 'a tesoura liga a base ao chassi'],
  ['longarinaD', 'travessa1', 28, 'a tesoura liga a base ao chassi'],
  ['longarinaD', 'trincoD', 28, 'a grade de tubo prende no chassi'],
  ['longarinaE', 'peseira', 28, 'a placa prende na ponta do chassi'],
  ['longarinaE', 'travessa0', 28, 'a tesoura liga a base ao chassi'],
  ['longarinaE', 'travessa1', 28, 'a tesoura liga a base ao chassi'],
  ['longarinaE', 'trincoE', 28, 'a grade de tubo prende no chassi'],
  ['painel', 'peseira', 28, 'o comando prende na peseira'],
  ['painel', 'tecla0', 28, 'o comando prende na peseira'],
  ['painel', 'tecla1', 28, 'o comando prende na peseira'],
  ['painel', 'tecla2', 28, 'o comando prende na peseira'],
  ['painel', 'tecla3', 28, 'o comando prende na peseira'],
  ['painel', 'tecla4', 28, 'o comando prende na peseira'],
  ['painel', 'tecla5', 28, 'o comando prende na peseira'],
  ['painel', 'visor', 28, 'o comando prende na peseira'],
  ['pinoTesoura', 'tesouraAD', 33, 'a tesoura liga a base ao chassi'],
  ['pinoTesoura', 'tesouraAE', 33, 'a tesoura liga a base ao chassi'],
  ['pinoTesoura', 'tesouraBD', 33, 'a tesoura liga a base ao chassi'],
  ['pinoTesoura', 'tesouraBE', 33, 'a tesoura liga a base ao chassi'],
  ['tesouraAD', 'travessa1', 28, 'a tesoura liga a base ao chassi'],
  ['tesouraAE', 'travessa1', 28, 'a tesoura liga a base ao chassi'],
  ['tesouraBD', 'travessa0', 28, 'a tesoura liga a base ao chassi'],
  ['tesouraBE', 'travessa0', 28, 'a tesoura liga a base ao chassi'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-leito', desc: 'cama de hospital com costas erguidas, travesseiro, cobertor dobrado, grades curvas e base com rodinhas' },
  PARAMS: TABELA,
  MATERIAIS: {
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-madeira': { tipo: 'liso', cor: '#D9B98C' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
    'lencol': { tipo: 'liso', cor: '#DCEBEA' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'cama de hospital com costas erguidas, travesseiro, cobertor dobrado, grades curvas e base com rodinhas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
