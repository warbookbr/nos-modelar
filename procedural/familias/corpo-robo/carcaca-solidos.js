/* carcaca-solidos.js — os sólidos fechados de que a carcaça é feita: seção de n lados, casca entre seções, peça extrudada, disco chanfrado e as normais por vinco. Milímetro. */
import { cruz, escalar, menos, soma, unitario } from '../../../modulos/movimento/src/vetor.js';
import { detalhe, grade, manter, coluna } from './realista-detalhe.js';

const sinal = (x) => (x < 0 ? -1 : 1);
const volume = (V, F) => F.reduce((s, [a, b, c]) => s + escalar(V[a], cruz(V[b], V[c])), 0) / 6;

/** Fecha `{ vertices, faces }` com as faces viradas para fora e a normal por canto, lisa só entre faces que dobram até `vinco` graus. */
export function solido(vertices, faces, vinco = 30) {
  const F = volume(vertices, faces) < 0 ? faces.map(([a, b, c]) => [a, c, b]) : faces;
  const d = detalhe();
  if (d?.normais) return { vertices, faces: F, normais: d.normais(vertices, F, Math.max(vinco, d.vinco ?? 0)) };
  const area = F.map(([a, b, c]) => cruz(menos(vertices[b], vertices[a]), menos(vertices[c], vertices[a]))), un = area.map((n) => unitario(n));
  const de = vertices.map(() => []);
  F.forEach((f, i) => f.forEach((v) => de[v].push(i)));
  const lim = Math.cos((vinco * Math.PI) / 180) - 1e-9;
  return { vertices, faces: F, normais: F.map((f, i) => f.map((v) => unitario(de[v].filter((j) => escalar(un[i], un[j]) >= lim).reduce((s, j) => soma(s, area[j]), [0, 0, 0])))) };
}

/** O polígono de uma superelipse de `lados` pontos, que cabe exatamente em [-1, 1] nos dois eixos; `expoente` 2 é a elipse e os altos se aproximam do retângulo; `fase` em parte do passo. */
export function secao(lados, expoente, fase = 0) {
  const p = Array.from({ length: lados }, (_, i) => {
    const t = (2 * Math.PI * (i + fase)) / lados, c = Math.cos(t), s = Math.sin(t);
    return [sinal(c) * Math.abs(c) ** (2 / expoente), sinal(s) * Math.abs(s) ** (2 / expoente)];
  });
  const mx = Math.max(...p.map(([x]) => Math.abs(x))), mz = Math.max(...p.map(([, z]) => Math.abs(z)));
  return p.map(([x, z]) => [x / mx, z / mz]);
}

/** A casca entre seções de mesmo número de pontos, `[[x, y, z]...]` cada, tampada nas duas pontas. */
export function casca(lista, vinco) {
  const aneis = detalhe() ? grade(lista).aneis : lista;
  const n = aneis[0].length, V = aneis.flat(), F = [];
  for (let a = 0; a + 1 < aneis.length; a += 1) for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n, p = a * n, q = p + n;
    F.push([p + i, p + j, q + j], [p + i, q + j, q + i]);
  }
  const u = (aneis.length - 1) * n;
  for (let i = 1; i + 1 < n; i += 1) F.push([0, i + 1, i], [u, u + i, u + i + 1]);
  return { ...solido(V, F, vinco), anel: n };
}

/* o ponto de uma extrusão no eixo `e`: o polígono vem em (e+1, e+2), isto é, (y, z) no eixo x, (z, x) no y e (x, y) no z */
const no = (e, ao, a, b) => { const p = [0, 0, 0]; p[e] = ao; p[(e + 1) % 3] = a; p[(e + 2) % 3] = b; return p; };
/** O polígono convexo extrudado no eixo `e` de `de` a `ate`. */
export const prisma = (e, poligono, de, ate, vinco = 20) => casca([poligono.map(([a, b]) => no(e, de, a, b)), poligono.map(([a, b]) => no(e, ate, a, b))], vinco);

/** Disco no eixo `e`; com `chanfro`, a borda do lado `lado` (-1 ou 1) é cortada. */
export function disco(centro, e, diametro, espessura, lados, chanfro = 0, lado = 1, fase = 0.5) {
  const anel = (ao, r) => Array.from({ length: lados }, (_, i) => {
    const t = (2 * Math.PI * (i + fase)) / lados, p = no(e, ao, r * Math.cos(t), r * Math.sin(t));
    return soma(centro, p);
  });
  const r = diametro / 2, m = espessura / 2;
  const aneis = chanfro ? [anel(-m * lado, r), anel((m - chanfro) * lado, r), anel(m * lado, r - chanfro)] : [anel(-m, r), anel(m, r)];
  return casca(aneis, 30);
}

/** O contorno convexo de pontos no plano. */
export function contorno(pontos) {
  const p = [...pontos].sort((a, b) => a[0] - b[0] || a[1] - b[1]), vira = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const meia = (l) => l.reduce((h, q) => { while (h.length > 1 && vira(h.at(-2), h.at(-1), q) <= 1e-6) h.pop(); h.push(q); return h; }, []).slice(0, -1);
  return [...meia(p), ...meia([...p].reverse())];
}
/** Os pontos de um círculo de `lados` lados, para o contorno. */
export const circulo = ([a, b], raio, lados) => Array.from({ length: lados }, (_, i) => { const t = (2 * Math.PI * (i + 0.5)) / lados; return [a + raio * Math.cos(t), b + raio * Math.sin(t)]; });

/** O mesmo sólido refletido em x. */
export const espelhar = (s) => ({
  vertices: s.vertices.map(([x, y, z]) => [-x, y, z]), faces: s.faces.map(([a, b, c]) => [a, c, b]),
  normais: s.normais.map(([a, b, c]) => [a, c, b].map(([x, y, z]) => [-x, y, z])),
});

/** Uma faixa curva entre duas folhas: `frente[k][i]` e `tras[k][i]`, com k a altura e i o ponto ao longo do arco. Fecha em cima, embaixo e nas duas pontas. */
export function faixa(deFora, deDentro, vinco) {
  let frente = deFora, tras = deDentro;
  if (detalhe()) {
    const colunas = manter([...frente, ...tras]), linhas = manter(colunas.flatMap((i) => [coluna(frente, i), coluna(tras, i)]));
    [frente, tras] = [frente, tras].map((folha) => linhas.map((k) => colunas.map((i) => folha[k][i])));
  }
  const A = frente.length, n = frente[0].length, V = [...frente.flat(), ...tras.flat()], F = [], de = (folha, k, i) => folha * A * n + k * n + i;
  const quadra = (a, b, c, d) => F.push([a, b, c], [a, c, d]);
  for (let k = 0; k + 1 < A; k += 1) {
    for (let i = 0; i + 1 < n; i += 1) { quadra(de(0, k, i), de(0, k, i + 1), de(0, k + 1, i + 1), de(0, k + 1, i)); quadra(de(1, k, i + 1), de(1, k, i), de(1, k + 1, i), de(1, k + 1, i + 1)); }
    quadra(de(1, k, 0), de(0, k, 0), de(0, k + 1, 0), de(1, k + 1, 0)); quadra(de(0, k, n - 1), de(1, k, n - 1), de(1, k + 1, n - 1), de(0, k + 1, n - 1));
  }
  for (let i = 0; i + 1 < n; i += 1) { quadra(de(1, 0, i), de(1, 0, i + 1), de(0, 0, i + 1), de(0, 0, i)); quadra(de(0, A - 1, i), de(0, A - 1, i + 1), de(1, A - 1, i + 1), de(1, A - 1, i)); }
  return solido(V, F, vinco);
}
