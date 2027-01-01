/* realista-tronco-casca.js — a superfície em que o tronco e a cabeça do nível realista são desenhados: um loft de seções de cantos redondos, e placas fechadas recortadas dele, com
   espessura e borda arredondada, a calota que fecha no alto e a moldura em degrau, para a emenda entre duas placas ser um vão de verdade. Milímetro; `u` é a fração da volta (0 na frente, 0,25 em +x, 0,5 atrás) e `h` a altura. */
import { cruz, menos, soma, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { solido } from './carcaca-solidos.js';
import { curva, noRetangulo } from './realista-solidos.js';
import { coluna, detalhe, grade, manter } from './realista-detalhe.js';

const misto = (a, b, t) => a + (b - a) * t;
const valor = (x, t) => (typeof x === 'function' ? x(t) : x);

/** O loft de `secoes` `[{ h, a, b, r, c }]`: meia largura em x, meio fundo em z, raio do canto e centro em z. */
export function loft(secoes) {
  const chaves = ['h', 'a', 'b', 'r', 'c'];
  const denso = curva(secoes.map((s) => chaves.map((k) => s[k] ?? 0)), 12);
  const em = (h) => {
    let i = 1; while (i < denso.length - 1 && denso[i][0] < h) i += 1;
    const [p, q] = [denso[i - 1], denso[i]], t = (h - p[0]) / (q[0] - p[0] || 1);
    return chaves.map((_, e) => p[e] + (q[e] - p[e]) * t);
  };
  const ponto = (u, h) => {
    const [, a, b, r, c] = em(h), [[z, x]] = noRetangulo(b, a, r, u);
    return [x, h, c + z];
  };
  const normal = (u, h) => unitario(cruz(menos(ponto(u + 0.002, h), ponto(u - 0.002, h)), menos(ponto(u, h + 0.5), ponto(u, h - 0.5))));
  /* o ponto a `fora` mm da superfície, pela normal */
  const afastado = (u, h, fora) => soma(ponto(u, h), vezes(normal(u, h), fora));
  /* a fração da volta em que a superfície passa por `x`, na metade da frente ou na de trás */
  const uDeX = (x, h, atras = false) => {
    const alvo = Math.abs(x);
    let lo = 0, hi = 0.25;
    for (let i = 0; i < 30; i += 1) {
      const m = (lo + hi) / 2, p = ponto(atras ? 0.5 - m : m, h);
      if (p[0] < alvo) lo = m; else hi = m;
    }
    const u = atras ? 0.5 - lo : lo;
    /* o lado -x fica do outro lado da volta, sem atravessar a metade oposta */
    return x < 0 ? (atras ? 1 - u : -u) : u;
  };
  return { ponto, normal, afastado, uDeX, h0: secoes[0].h, h1: secoes.at(-1).h };
}

/* as frações de um lado de `largura` mm: a borda redonda em três passos em cada ponta e o meio dividido em `n` */
function passos(largura, borda, n, degraus) {
  const b = Math.min(borda, largura * 0.3) / Math.max(largura, 1e-6);
  /* a peça fina leva um chanfro só, que a normal lisa arredonda */
  const ponta = degraus === 2 ? [[0, 1], [b, 0]] : [[0, 1], [0.29 * b, 0.29], [b, 0]];
  const meio = Array.from({ length: n - 1 }, (_, i) => [b + ((1 - 2 * b) * (i + 1)) / n, 0]);
  return [...ponta, ...meio, ...ponta.map(([s, q]) => [1 - s, q]).reverse()];
}
/* junta aos passos as paradas pedidas, para um degrau cair numa linha da malha */
const com = (lista, extras) => [...lista, ...extras.filter((x) => !lista.some(([s]) => Math.abs(s - x) < 0.012)).map((x) => [x, 0])].sort((a, b) => a[0] - b[0]);
const comprimento = (f) => Array.from({ length: 9 }, (_, i) => f(i / 8)).reduce((s, p, i, l) => (i ? s + Math.hypot(...menos(p, l[i - 1])) : 0), 0);

/**
 * Uma placa sobre o loft `L`. `u0` e `u1` são as beiradas laterais (número ou função de `h`), `h0` e `h1` as de baixo e de cima (número ou função de `s`, de 0 a 1 entre u0 e u1).
 * Fora do anel, as costas da placa são um leque até o meio do contorno de dentro, escondido no corpo, para não gastar triângulo no que não se vê.
 * `onde` troca as beiradas por uma função `(s, t) => [u, h]`, e `se` e `te` são paradas a mais da malha.
 * `diagonalCurta` divide cada quadrado da face pela diagonal menor: é para a placa cujas colunas se inclinam muito, em que a diagonal fixa deixa uma dobra só de um lado.
 * A face de fora fica a `fora` mm da superfície (número ou função de `s, t`) e a placa tem `grossura` mm. `volta` fecha a placa em anel. `n` e `m` são as divisões.
 */
export function placa(L, { u0 = 0, u1 = 1, h0, h1, fora = 0, grossura = 6, borda = 3, n = 10, m = 8, volta = false, onde = null, se = [], te = [], degraus = 3, diagonalCurta = false }) {
  const emST = onde ?? ((s, t) => {
    const base = valor(h0, s), topo = valor(h1, s), h = misto(base, topo, t);
    return [volta ? s : misto(valor(u0, h), valor(u1, h), s), h];
  });
  const em = (s, t, d) => { const [u, h] = emST(s, t); return L.afastado(u, h, d); };
  let S = volta ? Array.from({ length: n }, (_, i) => [i / n, 0]) : com(passos(comprimento((s) => em(s, 0.5, 0)), borda, n, degraus), se);
  let T = com(passos(comprimento((t) => em(0.5, t, 0)), borda, m, degraus), te);
  if (detalhe()) {
    /* a grade é escolhida pela face de fora, com a beirada redonda */
    const frente = S.map(([s, qs]) => T.map(([t, qt]) => em(s, t, (typeof fora === 'function' ? fora(s, t) : fora) - Math.max(qs, qt) * Math.min(borda, grossura * 0.8))));
    const deS = manter(T.map((_, j) => coluna(frente, j)), { fechada: volta, minimo: volta ? 8 : 2 }), deT = manter(deS.map((i) => frente[i]));
    [S, T] = [deS.map((i) => S[i]), deT.map((j) => T[j])];
  }
  const I = S.length, J = T.length, V = [], F = [];
  for (const dentro of [false, true]) for (const [s, qs] of S) for (const [t, qt] of T) {
    const q = Math.max(qs, qt), d = typeof fora === 'function' ? fora(s, t) : fora;
    V.push(em(s, t, dentro ? d - grossura : d - q * Math.min(borda, grossura * 0.8)));
  }
  const id = (dentro, i, j) => dentro * I * J + (i % I) * J + j;
  const quadra = (a, b, c, d) => F.push([a, b, c], [a, c, d]);
  const voltas = volta ? I : I - 1;
  for (let i = 0; i < voltas; i += 1) {
    for (let j = 0; j + 1 < J; j += 1) {
      const [a, b, c, d] = [id(0, i, j), id(0, i + 1, j), id(0, i + 1, j + 1), id(0, i, j + 1)], longe = (p, q) => Math.hypot(...menos(V[p], V[q]));
      if (diagonalCurta && longe(b, d) < longe(a, c) - 1e-6) quadra(b, c, d, a); else quadra(a, b, c, d);
      if (volta) quadra(id(1, i + 1, j), id(1, i, j), id(1, i, j + 1), id(1, i + 1, j + 1));
    }
    quadra(id(1, i, 0), id(1, i + 1, 0), id(0, i + 1, 0), id(0, i, 0));
    quadra(id(0, i, J - 1), id(0, i + 1, J - 1), id(1, i + 1, J - 1), id(1, i, J - 1));
  }
  if (!volta) for (let j = 0; j + 1 < J; j += 1) {
    quadra(id(1, 0, j), id(0, 0, j), id(0, 0, j + 1), id(1, 0, j + 1));
    quadra(id(0, I - 1, j), id(1, I - 1, j), id(1, I - 1, j + 1), id(0, I - 1, j + 1));
  }
  if (!volta) {
    /* o contorno de dentro, no sentido em que as paredes o deixam aberto */
    const contorno = [...Array.from({ length: I }, (_, i) => id(1, i, 0)), ...Array.from({ length: J - 2 }, (_, j) => id(1, I - 1, j + 1)), ...Array.from({ length: I }, (_, i) => id(1, I - 1 - i, J - 1)), ...Array.from({ length: J - 2 }, (_, j) => id(1, 0, J - 2 - j))];
    const c = V.push([0, 1, 2].map((e) => contorno.reduce((t, k) => t + V[k][e] / contorno.length, 0))) - 1;
    contorno.forEach((k, i) => F.push([c, contorno[(i + 1) % contorno.length], k]));
  }
  /* os pontos de dentro que o leque não usa saem da lista */
  const usados = [...new Set(F.flat())].sort((a, b) => a - b), novo = new Map(usados.map((k, i) => [k, i]));
  return solido(usados.map((k) => V[k]), F.map((f) => f.map((k) => novo.get(k))), 46);
}

/** O miolo inteiro do loft, fechado nas duas pontas, a `fora` mm da superfície e com as pontas arredondadas de raio `borda`. */
export function miolo(L, { fora = 0, borda = 8, n = 40, m = 14, de = L.h0, ate = L.h1 }) {
  const b = Math.min(borda, (ate - de) * 0.3), q = [[0, 1], [0.29, 0.29], [1, 0]];
  const niveis = [...q.map(([a, e]) => [de + a * b, e]), ...Array.from({ length: m - 1 }, (_, i) => [de + b + ((ate - de - 2 * b) * (i + 1)) / m, 0]), ...q.slice().reverse().map(([a, e]) => [ate - a * b, e])];
  let lista = niveis.map(([h, e]) => Array.from({ length: n }, (_, i) => L.afastado(i / n, h, fora - e * b)));
  if (detalhe()) lista = grade(lista, { minimo: 8 }).aneis;
  const V = lista.flat(), F = [], K = lista.length;
  n = lista[0].length;
  for (let k = 0; k + 1 < K; k += 1) for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n, p = k * n, s = p + n;
    F.push([p + i, p + j, s + j], [p + i, s + j, s + i]);
  }
  for (const [k, vira] of [[0, true], [K - 1, false]]) {
    const c = V.push([0, 1, 2].map((e) => V.slice(k * n, (k + 1) * n).reduce((t, p) => t + p[e] / n, 0))) - 1;
    for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; F.push(vira ? [c, k * n + j, k * n + i] : [c, k * n + i, k * n + j]); }
  }
  return solido(V, F, 46);
}

/**
 * A calota: de uma beirada `h0(u)` até o alto do loft, fechada num ponto, para o contorno do alto não ter quina. `grossura` mm de parede e a beirada de raio `borda`.
 */
export function calota(L, { h0, fora = 4, grossura = 6, borda = 3, n = 48, m = 14 }) {
  let niveis = [[0, 1], [0.012, 0.3], [0.04, 0], ...Array.from({ length: m }, (_, i) => [0.04 + 0.96 * Math.sin((Math.PI / 2) * ((i + 1) / (m + 0.35))) ** 0.9, 0])];
  let us = Array.from({ length: n }, (_, i) => i / n);
  const V = [], F = [];
  if (detalhe()) {
    const frente = us.map((u) => niveis.map(([t, q]) => L.afastado(u, misto(h0(u), L.h1, t), fora - q * borda)));
    const deU = manter(niveis.map((_, j) => coluna(frente, j)), { fechada: true, minimo: 8 }), deT = manter(deU.map((i) => frente[i]));
    [us, niveis] = [deU.map((i) => us[i]), deT.map((j) => niveis[j])];
    n = us.length;
  }
  const J = niveis.length;
  for (const dentro of [false, true]) for (let i = 0; i < n; i += 1) {
    const u = us[i], base = h0(u);
    for (const [t, q] of niveis) V.push(L.afastado(u, misto(base, L.h1, t), dentro ? fora - grossura : fora - q * borda));
  }
  const id = (d, i, j) => d * n * J + (i % n) * J + j;
  const quadra = (a, b, c, d) => F.push([a, b, c], [a, c, d]);
  const topo = [false, true].map((dentro) => { const p = L.ponto(0, L.h1), q = L.ponto(0.5, L.h1); return V.push([0, L.h1 + (dentro ? fora - grossura : fora), (p[2] + q[2]) / 2]) - 1; });
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j + 1 < J; j += 1) {
      quadra(id(0, i, j), id(0, i + 1, j), id(0, i + 1, j + 1), id(0, i, j + 1));
      quadra(id(1, i + 1, j), id(1, i, j), id(1, i, j + 1), id(1, i + 1, j + 1));
    }
    quadra(id(1, i, 0), id(1, i + 1, 0), id(0, i + 1, 0), id(0, i, 0));
    F.push([id(0, i, J - 1), id(0, i + 1, J - 1), topo[0]], [id(1, i + 1, J - 1), id(1, i, J - 1), topo[1]]);
  }
  return solido(V, F, 50);
}

/**
 * A moldura em degrau: um anel entre dois contornos fechados `fora(k)` e `dentro(k)` em `[u, h]`, com o corte `[[w, mm]]` (w de 0, o contorno de fora, a 1, o de dentro) fechado sobre si.
 */
export function moldura(L, { de, ate, corte, n = 44, vinco = 30 }) {
  const F = [];
  let lista = Array.from({ length: n }, (_, i) => {
    const a = de(i / n), b = ate(i / n);
    return corte.map(([w, d]) => L.afastado(misto(a[0], b[0], w), misto(a[1], b[1], w), d));
  });
  if (detalhe()) {
    const volta = manter(corte.map((_, j) => coluna(lista, j)), { fechada: true, minimo: 8 }), secao = manter(volta.map((i) => lista[i]), { fechada: true, minimo: 3 });
    lista = volta.map((i) => secao.map((j) => lista[i][j]));
  }
  const V = lista.flat(), J = lista[0].length;
  n = lista.length;
  for (let i = 0; i < n; i += 1) for (let j = 0; j < J; j += 1) {
    const p = i * J + j, q = i * J + ((j + 1) % J), r = ((i + 1) % n) * J + j, s = ((i + 1) % n) * J + ((j + 1) % J);
    F.push([p, r, s], [p, s, q]);
  }
  return solido(V, F, vinco);
}
