/* vetor.js — vetor de três, quaternion `[x, y, z, w]` e curvas, sem estado e sem dependência. Ângulo entra em radiano. */
export const GRAU = Math.PI / 180;
export const soma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const vezes = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const tamanho = (a) => Math.sqrt(escalar(a, a));
export const distancia = (a, b) => tamanho(menos(a, b));
export const mistura = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
export const limitar = (x, min, max) => Math.min(max, Math.max(min, x));
export const suave = (u) => u * u * (3 - 2 * u);
export function unitario(a) {
  const t = tamanho(a);
  if (!(t > 1e-12)) throw new Error('movimento: direção de comprimento zero');
  return vezes(a, 1 / t);
}
/* `a` sem a parte ao longo do unitário `eixo`; sem resto, um perpendicular qualquer, sempre o mesmo. */
export function perpendicular(a, eixo) {
  const p = menos(a, vezes(eixo, escalar(a, eixo)));
  if (tamanho(p) > 1e-9) return unitario(p);
  const outro = Math.abs(eixo[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  return unitario(menos(outro, vezes(eixo, escalar(outro, eixo))));
}

export const IDENTIDADE = Object.freeze([0, 0, 0, 1]);
export function giroNoEixo(eixo, angulo) {
  const s = Math.sin(angulo / 2);
  return [eixo[0] * s, eixo[1] * s, eixo[2] * s, Math.cos(angulo / 2)];
}
export const compor = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const inverso = (q) => [-q[0], -q[1], -q[2], q[3]];
export function normalizar(q) {
  const t = Math.hypot(...q);
  return q.map((x) => x / t);
}
export function girar(q, v) {
  const t = vezes(cruz(q, v), 2);
  return soma(soma(v, vezes(t, q[3])), cruz(q, t));
}
export const escalar4 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
/* O ângulo entre duas rotações, em radiano; pelo seno, que não perde precisão perto de zero. */
export function anguloEntre(a, b) {
  const d = compor(inverso(a), b);
  return 2 * Math.atan2(Math.hypot(d[0], d[1], d[2]), Math.abs(d[3]));
}
/* A interpolação linear do glTF para rotação (slerp pelo caminho curto). */
export function interpolarGiro(a, b, u) {
  let c = escalar4(a, b);
  const sinal = c < 0 ? -1 : 1;
  c = Math.min(1, c * sinal);
  if (c > 0.999999) return normalizar(a.map((x, i) => x + (sinal * b[i] - x) * u));
  const t = Math.acos(c), s = Math.sin(t);
  const ka = Math.sin((1 - u) * t) / s, kb = (sinal * Math.sin(u * t)) / s;
  return normalizar(a.map((x, i) => x * ka + b[i] * kb));
}
/* O giro que leva o par (direção, lado) de repouso ao par pedido; os lados são postos perpendiculares às direções. */
export function giroEntreReferenciais(dirA, ladoA, dirB, ladoB) {
  const a1 = unitario(dirA), a2 = perpendicular(ladoA, a1), a3 = cruz(a1, a2);
  const b1 = unitario(dirB), b2 = perpendicular(ladoB, b1), b3 = cruz(b1, b2);
  const m = [0, 1, 2].map((l) => [0, 1, 2].map((c) => b1[l] * a1[c] + b2[l] * a2[c] + b3[l] * a3[c]));
  return deMatriz(m);
}
export function deMatriz(m) {
  const tr = m[0][0] + m[1][1] + m[2][2];
  if (tr > 0) {
    const s = 2 * Math.sqrt(tr + 1);
    return normalizar([(m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s, s / 4]);
  }
  const i = m[0][0] > m[1][1] && m[0][0] > m[2][2] ? 0 : m[1][1] > m[2][2] ? 1 : 2;
  const j = (i + 1) % 3, k = (i + 2) % 3;
  const s = 2 * Math.sqrt(1 + m[i][i] - m[j][j] - m[k][k]);
  const q = [0, 0, 0, (m[k][j] - m[j][k]) / s];
  q[i] = s / 4; q[j] = (m[j][i] + m[i][j]) / s; q[k] = (m[k][i] + m[i][k]) / s;
  return normalizar(q);
}
/* Orientação em graus `[x, y, z]`: primeiro a rolagem em z, depois a inclinação em x, por fim o rumo em y. */
export const deOrientacao = ([x, y, z]) => compor(giroNoEixo([0, 1, 0], y * GRAU), compor(giroNoEixo([1, 0, 0], x * GRAU), giroNoEixo([0, 0, 1], z * GRAU)));

export function hermite(p0, m0, p1, m1, u) {
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * p1 + (u3 - u2) * m1;
}
export function arredondar(x, casas = 6) {
  const k = 10 ** casas, r = Math.round(x * k) / k;
  return r === 0 ? 0 : r;
}
