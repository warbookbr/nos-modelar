/* jp-desfibrilador — carrinho de emergência com gavetas coloridas, desfibrilador com tela e duas pás, e cilindro de oxigênio.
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

export const TABELA = { altura: 1200, corpo: { x0: -215, x1: 185, y0: 150, y1: 850, z0: 40, z1: 440 } };

/** Traço em relevo no plano xy: cada linha vira uma tira de `larg`, de z0 a z1. */
function fita(nome, material, linhas, larg, z0, z1, mapa = (x, y, z) => [x, y, z]) {
  const pontos = {}, faces = [], rumo = (a, b) => { const c = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / c, (b[1] - a[1]) / c]; };
  linhas.forEach((pts, l) => {
    const q = (i, k) => `${nome}_${l}_${i}_${k % 4}`, n = pts.length;
    pts.forEach((p, i) => {
      const B = rumo(...(i < n - 1 ? [p, pts[i + 1]] : [pts[i - 1], p])), A = i ? rumo(pts[i - 1], p) : B, s = [-(A[1] + B[1]), A[0] + B[0]], c = Math.hypot(...s) || 1, N = [s[0] / c, s[1] / c];
      const w = larg / 2 / Math.max(0.5, N[1] * A[0] - N[0] * A[1]);
      [[w, z0], [w, z1], [-w, z1], [-w, z0]].forEach(([d, z], k) => { pontos[q(i, k)] = mapa(p[0] + d * N[0], p[1] + d * N[1], z).map(m); });
    });
    for (let i = 0; i + 1 < n; i++) for (let k = 0; k < 4; k++) faces.push([q(i, k), q(i + 1, k), q(i + 1, k + 1), q(i, k + 1)]);
    faces.push([0, 1, 2, 3].map((k) => q(0, k)), [3, 2, 1, 0].map((k) => q(n - 1, k)));
  });
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}

/** Cabo solto: passa por todos os pontos com `n` pedaços macios entre cada par. */
function curva(p, n = 3) {
  const r = [];
  for (let i = 0; i + 1 < p.length; i++) { const [a, b, c, d] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]]; for (let k = 0; k < n; k++) { const t = k / n; r.push([0, 1, 2].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3))); } }
  return [...r, p.at(-1)];
}

/** Batimento do coração: `n` batidas de `passo` mm a partir de (x, y), com o pico em `alto`. */
const batida = (x, y, passo, alto, n) => [...Array.from({ length: n }, (_, i) => [[0, 0], [0.3, 0], [0.37, -0.16], [0.46, 1], [0.56, -0.4], [0.63, 0], [0.75, 0.24], [0.87, 0]].map(([a, b]) => [x + (i + a) * passo, y + b * alto])).flat(), [x + n * passo, y]];

function montar(T) {
  const C = T.corpo, xm = (C.x0 + C.x1) / 2;
  caixa('corpo', 'mod-branco', C.x0, C.x1, C.y0, C.y1, C.z0, C.z1);
  caixa('parachoque', 'mod-grafite', C.x0 - 14, C.x1 + 14, 118, 162, 24, 456);
  [[C.x0 + 34, 74], [C.x1 - 34, 74], [C.x0 + 34, 406], [C.x1 - 34, 406]].forEach(([x, z], i) => {
    caixa(`garfo${i}`, 'mod-aco', x - 23, x + 23, 58, 122, z - 9, z + 9);
    tubo(`roda${i}`, 'mod-grafite', [[x - 15, 39, z], [x + 15, 39, z]], 42, { lados: 8, u: [0, 1, 0] });
  });
  [['posto-vermelho', 742, 836], ['tela-amarelo', 640, 734], ['mod-verde', 538, 632], ['mod-azul', 392, 530], ['mod-cinza', 176, 384]].forEach(([c, a, b], i) => {
    caixa(`gaveta${i}`, c, C.x0 + 18, C.x1 - 18, a, b, C.z1 - 1, C.z1 + 20);
    caixa(`puxador${i}`, 'mod-aco', xm - 70, xm + 70, b - 34, b - 20, C.z1 + 19, C.z1 + 38);
  });
  caixa('tampo', 'mod-cinza', C.x0 - 16, C.x1 + 16, 846, 878, 24, 462, 10);
  tubo('alca', 'mod-aco', [[C.x0 + 6, 790, 90], [-262, 790, 90], [-286, 790, 116], [-286, 790, 364], [-262, 790, 390], [C.x0 + 6, 790, 390]], 14, { lados: 4, u: [0, 1, 0] });
  /* aparelho */
  caixa('aparelho', 'mod-branco', xm - 165, xm + 165, 876, 1108, 120, 370, 22);
  caixa('faixa', 'posto-vermelho', xm - 142, xm + 142, 1068, 1086, 369, 374);
  caixa('moldura', 'mod-grafite', xm - 142, xm + 62, 912, 1056, 369, 374);
  caixa('tela', 'tela-noite', xm - 132, xm + 52, 922, 1046, 373, 377);
  fita('traco', 'tela-verde', [batida(xm - 124, 978, 84, 52, 2)], 6, 376.5, 380);
  caixa('valor', 'tela-amarelo', xm - 122, xm - 78, 932, 948, 376.5, 380);
  coxim('botaoGrande', 'tela-vermelho', 24, 24, [[0, 0], [3, 12]], (u, v, h) => [xm + 106 + u, 1022 + v, 369 + h], { n: 8, e: 2 });
  ['tela-verde', 'mod-azul'].forEach((c, i) => caixa(`botao${i}`, c, xm + 84, xm + 128, 946 - i * 32, 968 - i * 32, 369, 376));
  /* pás: base, punho e fio enrolado que desce pela lateral até o aparelho */
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
    const x = xm + s * 82;
    coxim(`pa${k}`, 'mod-grafite', 58, 80, [[4, 0], [0, 8], [0, 22], [14, 34]], (u, v, h) => [x + u, 1106 + h, 235 + v], { n: 8, e: 4 });
    tubo(`punho${k}`, 'posto-vermelho', [[x, 1132, 180], [x, 1166, 182], [x, 1185, 204], [x, 1185, 270], [x, 1166, 292], [x, 1132, 294]], 16, { lados: 4 });
  }
  const voltas = 4, passos = 4, mola = (p, q, r) => Array.from({ length: voltas * passos + 1 }, (_, i) => { const t = i / (voltas * passos), w = 2 * Math.PI * i / passos, barriga = Math.sin(Math.PI * t); return [p[0] + (q[0] - p[0]) * t + r * Math.cos(w), p[1] + (q[1] - p[1]) * t + 6 - 4 * barriga, p[2] + (q[2] - p[2]) * t + r * Math.sin(w)]; });
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
    const x = xm + s * 180;
    tubo(`fio${k}`, 'mod-grafite', [[xm + s * 130, 1122, 250], [x, 1118, 246], ...mola([x, 1080, 240], [x, 930, 240], 15), [x - s * 24, 905, 240]], 5, { lados: 3 });
  }
  /* oxigênio */
  const ox = 246, oz = 215;
  caixa('berco', 'mod-grafite', C.x1 - 6, 299, 196, 226, oz - 50, oz + 50);
  torno('cilindro', 'mod-verde', [[40, 224], [46, 236], [46, 700], [36, 744], [16, 768]], ox, oz, 8);
  torno('valvula', 'mod-aco', [[13, 764], [13, 800], [22, 804], [22, 822]], ox, oz, 6);
  [330, 600].forEach((y, i) => tubo(`cinta${i}`, 'mod-grafite', [[C.x1 - 6, y, oz - 46], [ox + 18, y, oz - 46], [ox + 46, y, oz - 18], [ox + 46, y, oz + 18], [ox + 18, y, oz + 46], [C.x1 - 6, y, oz + 46]], 7, { lados: 3, u: [0, 1, 0] }));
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
  ['alca', 'corpo', 11, 'a parte prende no corpo do carrinho'],
  ['aparelho', 'botao0', 6, 'a pá descansa em cima do aparelho'],
  ['aparelho', 'botao1', 6, 'a pá descansa em cima do aparelho'],
  ['aparelho', 'botaoGrande', 6, 'a pá descansa em cima do aparelho'],
  ['aparelho', 'faixa', 6, 'a pá descansa em cima do aparelho'],
  ['aparelho', 'fioD', 41, 'o fio enrolado liga a pá ao aparelho'],
  ['aparelho', 'fioE', 40, 'o fio enrolado liga a pá ao aparelho'],
  ['aparelho', 'moldura', 6, 'a pá descansa em cima do aparelho'],
  ['aparelho', 'paD', 7, 'a pá descansa em cima do aparelho'],
  ['aparelho', 'paE', 7, 'a pá descansa em cima do aparelho'],
  ['aparelho', 'tampo', 7, 'a pá descansa em cima do aparelho'],
  ['berco', 'cilindro', 7, 'o cilindro fica preso na lateral do carrinho'],
  ['berco', 'corpo', 11, 'o cilindro fica preso na lateral do carrinho'],
  ['cilindro', 'cinta0', 16, 'o cilindro fica preso na lateral do carrinho'],
  ['cilindro', 'cinta1', 16, 'o cilindro fica preso na lateral do carrinho'],
  ['cilindro', 'valvula', 9, 'o cilindro fica preso na lateral do carrinho'],
  ['cinta0', 'corpo', 11, 'o cilindro fica preso na lateral do carrinho'],
  ['cinta1', 'corpo', 11, 'o cilindro fica preso na lateral do carrinho'],
  ['corpo', 'gaveta0', 6, 'a gaveta corre na frente do carrinho'],
  ['corpo', 'gaveta1', 6, 'a gaveta corre na frente do carrinho'],
  ['corpo', 'gaveta2', 6, 'a gaveta corre na frente do carrinho'],
  ['corpo', 'gaveta3', 6, 'a gaveta corre na frente do carrinho'],
  ['corpo', 'gaveta4', 6, 'a gaveta corre na frente do carrinho'],
  ['corpo', 'parachoque', 17, 'a pá descansa em cima do aparelho'],
  ['corpo', 'tampo', 9, 'a parte prende no corpo do carrinho'],
  ['fioD', 'paD', 13, 'o fio enrolado liga a pá ao aparelho'],
  ['fioE', 'paE', 13, 'o fio enrolado liga a pá ao aparelho'],
  ['garfo0', 'parachoque', 9, 'a pá descansa em cima do aparelho'],
  ['garfo0', 'roda0', 23, 'a rodinha prende embaixo do carrinho'],
  ['garfo1', 'parachoque', 9, 'a pá descansa em cima do aparelho'],
  ['garfo1', 'roda1', 23, 'a rodinha prende embaixo do carrinho'],
  ['garfo2', 'parachoque', 9, 'a pá descansa em cima do aparelho'],
  ['garfo2', 'roda2', 23, 'a rodinha prende embaixo do carrinho'],
  ['garfo3', 'parachoque', 9, 'a pá descansa em cima do aparelho'],
  ['garfo3', 'roda3', 23, 'a rodinha prende embaixo do carrinho'],
  ['gaveta0', 'puxador0', 6, 'a gaveta corre na frente do carrinho'],
  ['gaveta1', 'puxador1', 6, 'a gaveta corre na frente do carrinho'],
  ['gaveta2', 'puxador2', 6, 'a gaveta corre na frente do carrinho'],
  ['gaveta3', 'puxador3', 6, 'a gaveta corre na frente do carrinho'],
  ['gaveta4', 'puxador4', 6, 'a gaveta corre na frente do carrinho'],
  ['moldura', 'tela', 6, 'a parte fica no aparelho em cima do carrinho'],
  ['paD', 'punhoD', 14, 'a pá descansa em cima do aparelho'],
  ['paE', 'punhoE', 14, 'a pá descansa em cima do aparelho'],
  ['tela', 'traco', 6, 'a parte fica no aparelho em cima do carrinho'],
  ['tela', 'valor', 6, 'a parte fica no aparelho em cima do carrinho'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-desfibrilador', desc: 'carrinho de emergência com gavetas coloridas, desfibrilador com tela e duas pás, e cilindro de oxigênio' },
  PARAMS: TABELA,
  MATERIAIS: {
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'tela-vermelho': { tipo: 'liso', cor: '#FF4238' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'carrinho de emergência com gavetas coloridas, desfibrilador com tela e duas pás, e cilindro de oxigênio',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
