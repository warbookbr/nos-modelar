/* realista-nivel-perto-formas.js — as formas de poucas seções do nível de computador: casca entre anéis, cilindro, chapa de contorno, tubo, arco com espessura e remendo sobre uma superfície. Todas fechadas; a face que fica escondida reaproveita a normal que o ponto já tem, para não custar vértice no arquivo. Milímetro. */
import { cruz, escalar, menos, soma, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { contorno, solido } from './carcaca-solidos.js';
import { base, noRetangulo } from './realista-solidos.js';

export { contorno };
export { juntar } from './realista-solidos.js';

/* até este ângulo entre si, dois triângulos seguidos com um lado comum são o mesmo quadrilátero */
const MESMO_QUADRILATERO = 45;

/**
 * As normais de canto contadas por quadrilátero, e não por triângulo: cada um entra uma vez, com o peso do ângulo dele no ponto, e o vinco é medido entre quadriláteros.
 * Assim a luz não depende de qual diagonal o cortou. Contada por triângulo e pela área, um lado do ponto pesava o dobro do outro e o vinco caía no meio de um quadrilátero, em manchas em cunha.
 */
export function normaisPorQuadrilatero(V, F, vinco) {
  const area = F.map(([a, b, c]) => cruz(menos(V[b], V[a]), menos(V[c], V[a]))), un = area.map(unitario), junto = Math.cos((MESMO_QUADRILATERO * Math.PI) / 180);
  const grupos = [], de = [];
  for (let i = 0; i < F.length; i += 1) {
    const par = i + 1 < F.length && F[i].filter((v) => F[i + 1].includes(v)).length === 2 && escalar(un[i], un[i + 1]) >= junto;
    const faces = par ? [i, i + 1] : [i];
    for (const f of faces) de[f] = grupos.length;
    grupos.push({ faces, n: unitario(faces.reduce((s, f) => soma(s, area[f]), [0, 0, 0])) });
    if (par) i += 1;
  }
  /* em cada ponto, o ângulo que cada quadrilátero abre ali */
  const noPonto = V.map(() => new Map());
  F.forEach((f, i) => f.forEach((v, k) => {
    const a = unitario(menos(V[f[(k + 1) % 3]], V[v])), b = unitario(menos(V[f[(k + 2) % 3]], V[v]));
    noPonto[v].set(de[i], (noPonto[v].get(de[i]) ?? 0) + Math.acos(Math.max(-1, Math.min(1, escalar(a, b)))));
  }));
  const lim = Math.cos((vinco * Math.PI) / 180) - 1e-9;
  return F.map((f, i) => f.map((v) => unitario([...noPonto[v]].filter(([g]) => escalar(grupos[de[i]].n, grupos[g].n) >= lim).reduce((s, [g, a]) => soma(s, vezes(grupos[g].n, a)), [0, 0, 0]))));
}

/** Fecha e vira para fora como `solido`; o canto de uma face de `ocultas` toma a normal que o ponto tem numa face visível. */
export function forma(V, F, vinco = 50, ocultas = new Set()) {
  const fechada = solido(V, F, vinco), s = { ...fechada, normais: normaisPorQuadrilatero(V, fechada.faces, vinco) };
  if (!ocultas.size) return s;
  const de = new Map();
  s.faces.forEach((f, i) => { if (!ocultas.has(i)) f.forEach((v, k) => { if (!de.has(v)) de.set(v, s.normais[i][k]); }); });
  return { ...s, normais: s.normais.map((n, i) => (ocultas.has(i) ? s.faces[i].map((v, k) => de.get(v) ?? n[k]) : n)) };
}

/** A casca entre anéis convexos de mesmo número de pontos; `tampas` diz, para o primeiro e o último, se a tampa fica à vista. */
export function aneis(lista, { vinco = 50, tampas = [true, true] } = {}) {
  const n = lista[0].length, V = lista.flat(), F = [], ocultas = new Set();
  for (let a = 0; a + 1 < lista.length; a += 1) for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n, p = a * n, q = p + n;
    F.push([p + i, p + j, q + j], [p + i, q + j, q + i]);
  }
  const u = (lista.length - 1) * n;
  for (const [k, de, vira] of [[0, 0, true], [1, u, false]]) for (let i = 1; i + 1 < n; i += 1) {
    if (!tampas[k]) ocultas.add(F.length);
    F.push(vira ? [de, de + i + 1, de + i] : [de, de + i, de + i + 1]);
  }
  return forma(V, F, vinco, ocultas);
}

/* o ponto de uma extrusão no eixo `e`, com o plano em (e+1, e+2) */
export const no3 = (e, ao, a, b) => { const p = [0, 0, 0]; p[e] = ao; p[(e + 1) % 3] = a; p[(e + 2) % 3] = b; return p; };

/** O cilindro de `n` lados no eixo `e` (0, 1 ou 2) em torno de `c`, de `de` a `ate` (posições no eixo). `chanfro` corta as duas bordas, ou só a de cima com `lado` 1. */
export function cilindro(c, e, raio, de, ate, n, { chanfro = 0, lado = 0, tampas = [true, true], fase = 0.5, vinco = n < 5 ? 50 : Math.max(50, 366 / n) } = {}) {
  const anel = (h, r) => Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * (i + fase)) / n, p = no3(e, h - c[e], r * Math.cos(t), r * Math.sin(t));
    return soma(c, p);
  });
  const l = [anel(de, raio), anel(ate, raio)];
  if (chanfro && lado >= 0) l.splice(1, 1, anel(ate - chanfro, raio), anel(ate, raio - chanfro));
  if (chanfro && lado <= 0) l.splice(0, 1, anel(de, raio - chanfro), anel(de + chanfro, raio));
  return aneis(l, { tampas, vinco });
}

/** O contorno convexo `[[a, b]]` do plano (e+1, e+2) extrudado de `de` a `ate`; `chanfro` corta a borda dos lados de `lados` (-1 o de `de`, 1 o de `ate`). */
export function prisma(e, pontos, de, ate, { chanfro = 0, lados = [-1, 1], tampas = [true, true], vinco = 50 } = {}) {
  const m = [0, 1].map((k) => pontos.reduce((s, q) => s + q[k] / pontos.length, 0));
  const anel = (h, entra) => pontos.map(([a, b]) => { const l = Math.hypot(a - m[0], b - m[1]) || 1; return no3(e, h, a - ((a - m[0]) / l) * entra, b - ((b - m[1]) / l) * entra); });
  const l = [];
  if (chanfro && lados.includes(-1)) l.push(anel(de, chanfro), anel(de + chanfro, 0)); else l.push(anel(de, 0));
  if (chanfro && lados.includes(1)) l.push(anel(ate - chanfro, 0), anel(ate, chanfro)); else l.push(anel(ate, 0));
  return aneis(l, { tampas, vinco });
}

/** O tubo de `lados` faces pelos `pontos`, sem torcer. */
export function tubo(pontos, raio, lados = 5, tampas = [false, false]) {
  const t = pontos.map((_, i) => unitario(menos(pontos[Math.min(pontos.length - 1, i + 1)], pontos[Math.max(0, i - 1)])));
  let { u } = base(t[0]);
  const raios = Array.isArray(raio) ? raio : pontos.map(() => raio);
  return aneis(pontos.map((p, i) => {
    const d = u[0] * t[i][0] + u[1] * t[i][1] + u[2] * t[i][2];
    u = unitario(menos(u, vezes(t[i], d)));
    const v = cruz(t[i], u);
    return Array.from({ length: lados }, (_, k) => { const g = (2 * Math.PI * k) / lados; return soma(p, soma(vezes(u, raios[i] * Math.cos(g)), vezes(v, raios[i] * Math.sin(g)))); });
  }), { vinco: 80, tampas });
}

/** O anel de seções `[h, meia largura em x, meio fundo em z, raio do canto, centro x, centro z]` num loft de eixo y, com `n` pontos por volta. */
export const voltaRedonda = (n, fase = 0.5) => ([h, a, b, r, ca = 0, cb = 0]) => Array.from({ length: n }, (_, i) => {
  const [p] = noRetangulo(Math.max(0.5, b), Math.max(0.5, a), r, (i + fase) / n);
  return [ca + p[1], h, cb + p[0]];
});

/**
 * O remendo fechado sobre uma superfície `L` (`afastado(u, h, mm)`): `onde(s, t)` dá `[u, h]`, a face de fora tem `n` por `m` pontos a `fora` mm e a parede desce `grossura`.
 * O verso fica escondido e é um leque só.
 */
export function remendo(L, onde, { n = 4, m = 3, fora = 3, grossura = 6, vinco = 50 } = {}) {
  const em = (i, j, d) => { const [u, h] = onde(i / (n - 1), j / (m - 1)); return L.afastado(u, h, d); };
  const V = [], F = [], ocultas = new Set();
  for (let j = 0; j < m; j += 1) for (let i = 0; i < n; i += 1) V.push(em(i, j, fora));
  for (let j = 0; j + 1 < m; j += 1) for (let i = 0; i + 1 < n; i += 1) { const a = j * n + i; F.push([a, a + 1, a + n + 1], [a, a + n + 1, a + n]); }
  const borda = [...Array.from({ length: n }, (_, i) => [i, 0]), ...Array.from({ length: m - 2 }, (_, j) => [n - 1, j + 1]), ...Array.from({ length: n }, (_, i) => [n - 1 - i, m - 1]), ...Array.from({ length: m - 2 }, (_, j) => [0, m - 2 - j])];
  const tras = borda.map(([i, j]) => V.push(em(i, j, fora - grossura)) - 1), P = borda.length;
  for (let k = 0; k < P; k += 1) {
    const q = (k + 1) % P, a = borda[k][1] * n + borda[k][0], b = borda[q][1] * n + borda[q][0];
    F.push([b, a, tras[k]], [b, tras[k], tras[q]]);
  }
  for (let k = 1; k + 1 < P; k += 1) { ocultas.add(F.length); F.push([tras[0], tras[k + 1], tras[k]]); }
  return forma(V, F, vinco, ocultas);
}

/** A moldura fechada: `pontos(k)` dá, para k de 0 a n-1, os cantos da seção, e a seção gira em volta sem tampa. */
export function volta(n, pontos, vinco = 50) {
  const V = [], F = [];
  for (let i = 0; i < n; i += 1) V.push(...pontos(i));
  const J = V.length / n;
  for (let i = 0; i < n; i += 1) for (let j = 0; j < J; j += 1) {
    const p = i * J + j, q = i * J + ((j + 1) % J), r = ((i + 1) % n) * J + j, s = ((i + 1) % n) * J + ((j + 1) % J);
    F.push([p, r, s], [p, s, q]);
  }
  return forma(V, F, vinco);
}
