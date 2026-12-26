/* contas.js — a geometria dos formatos do humanoide: normais, raio e ponto contra triângulo e aresta, e o arredondamento que repete entre máquinas. Só lê vértices e faces. */
import { cruz, escalar, menos, soma, unitario, vezes } from '../../modulos/movimento/src/vetor.js';

/* `casas` decimais passando por três a mais, para o valor em cima do meio não mudar com o último bit do seno */
export const arredondar = (x, casas) => Math.round(Math.round(x * 10 ** (casas + 3)) / 1000) / 10 ** casas + 0;

export const normalDaFace = (vertices, [a, b, c]) => cruz(menos(vertices[b], vertices[a]), menos(vertices[c], vertices[a]));

/** A normal de cada vértice, pela soma das normais das faces dele com o peso da área. */
export function normaisDosVertices(vertices, faces) {
  const soma3 = vertices.map(() => [0, 0, 0]);
  for (const f of faces) {
    const n = normalDaFace(vertices, f);
    for (const v of f) for (let e = 0; e < 3; e += 1) soma3[v][e] += n[e];
  }
  return soma3.map((n) => (Math.hypot(...n) > 1e-9 ? unitario(n) : [0, 1, 0]));
}

/** Onde o raio `origem + t·dir` atravessa o triângulo: `{ t, u, v }`, ou nulo. `u` e `v` são os pesos do segundo e do terceiro canto. */
export function raioNoTriangulo(origem, dir, a, b, c) {
  const e1 = menos(b, a), e2 = menos(c, a), h = cruz(dir, e2), det = escalar(e1, h); if (Math.abs(det) < 1e-9) return null;
  const s = menos(origem, a), u = escalar(s, h) / det; if (u < -1e-9 || u > 1 + 1e-9) return null;
  const q = cruz(s, e1), v = escalar(dir, q) / det; if (v < -1e-9 || u + v > 1 + 1e-9) return null;
  const t = escalar(e2, q) / det; return t > 1e-6 ? { t, u, v } : null;
}

const distancia = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const fracaoNaAresta = (p, a, b) => { const d = menos(b, a); const q = escalar(d, d); return q > 0 ? Math.min(1, Math.max(0, escalar(menos(p, a), d) / q)) : 0; };

/** O ponto do triângulo mais perto de `p`: `{ d, ponto }`, pela face quando o pé da perpendicular cai dentro, senão pelas arestas. */
export function pontoNoTriangulo(p, a, b, c) {
  const n = unitario(cruz(menos(b, a), menos(c, a))); const h = escalar(menos(p, a), n); const pe = menos(p, vezes(n, h));
  if ([[a, b], [b, c], [c, a]].every(([x, y]) => escalar(cruz(menos(y, x), menos(pe, x)), n) >= 0)) return { d: Math.abs(h), ponto: pe };
  return [[a, b], [b, c], [c, a]].map(([x, y]) => { const q = soma(x, vezes(menos(y, x), fracaoNaAresta(p, x, y))); return { d: distancia(p, q), ponto: q }; }).reduce((m, x) => (x.d < m.d ? x : m));
}

/** O quanto o raio passa perto do segmento `a`-`b`: `{ d, k }`, com `k` a fração do segmento no ponto mais perto. `dir` tem comprimento 1. */
export function raioJuntoDaAresta(origem, dir, a, b) {
  const s = menos(b, a), w = menos(a, origem);
  const s2 = escalar(s, s), sd = escalar(s, dir), det = s2 - sd * sd;
  let k = det > 1e-9 ? Math.min(1, Math.max(0, (sd * escalar(w, dir) - escalar(w, s)) / det)) : 0;
  let t = escalar(menos(soma(a, vezes(s, k)), origem), dir);
  if (t < 0) { t = 0; k = fracaoNaAresta(origem, a, b); }
  return { d: distancia(soma(a, vezes(s, k)), soma(origem, vezes(dir, t))), k, t };
}
