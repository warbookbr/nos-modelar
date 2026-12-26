/* contas.js — a geometria dos formatos do humanoide: normais, raio contra triângulo e o arredondamento que repete entre máquinas. Só lê vértices e faces. */
import { cruz, escalar, menos, soma, unitario, vezes } from '../../modulos/movimento/src/vetor.js';

/* `casas` decimais passando por três a mais, para o valor em cima do meio não mudar com o último bit do seno */
export const arredondar = (x, casas) => Math.round(Math.round(x * 10 ** (casas + 3)) / 1000) / 10 ** casas + 0;

/** A normal de cada vértice, pela soma das normais das faces dele com o peso da área. */
export function normaisDosVertices(vertices, faces) {
  const soma3 = vertices.map(() => [0, 0, 0]);
  for (const [a, b, c] of faces) {
    const n = cruz(menos(vertices[b], vertices[a]), menos(vertices[c], vertices[a]));
    for (const v of [a, b, c]) for (let e = 0; e < 3; e += 1) soma3[v][e] += n[e];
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

/** Até onde vai a folga, em milímetro: daqui para cima não há parte vizinha. */
export const ALCANCE_DA_FOLGA = 200;
/* a partir de um ponto da pele, para fora, o que está no caminho; as faces que tocam o ponto não contam */
export function folgaNoPonto(vertices, faces, ponto, normal, ignorar = () => false) {
  let menor = ALCANCE_DA_FOLGA;
  const origem = soma(ponto, vezes(normal, 0.05));
  for (const f of faces) {
    if (ignorar(f)) continue;
    const r = raioNoTriangulo(origem, normal, vertices[f[0]], vertices[f[1]], vertices[f[2]]); if (r && r.t < menor) menor = r.t;
  }
  return menor < ALCANCE_DA_FOLGA ? menor : null;
}
/** A folga até a parte vizinha em cada vértice, em milímetro com uma casa; nula onde não há nada à frente. */
export function folgas(vertices, faces, normais) {
  /* as caixas das faces, para não testar o raio contra o que está do lado de trás */
  const caixas = faces.map((f) => [0, 1, 2].map((e) => [Math.min(...f.map((v) => vertices[v][e])), Math.max(...f.map((v) => vertices[v][e]))]));
  return vertices.map((p, v) => {
    const n = normais[v]; const fim = soma(p, vezes(n, ALCANCE_DA_FOLGA));
    const perto = faces.filter((f, i) => !f.includes(v) && caixas[i].every(([min, max], e) => max >= Math.min(p[e], fim[e]) - 1 && min <= Math.max(p[e], fim[e]) + 1));
    const d = folgaNoPonto(vertices, perto, p, n); return d === null ? null : arredondar(d, 1);
  });
}
