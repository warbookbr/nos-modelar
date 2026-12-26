/* planificar.js — abre no plano um pedaço da pele, em milímetro: parte de um desenho sem dobra e o relaxa até cada triângulo ficar o mais perto possível do
   tamanho e da forma que tem no corpo. O número de voltas é fixo e a conta não sorteia nada, e por isso o resultado é sempre o mesmo. */
const area2 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/* os lados do triângulo do corpo no plano dele, no sentido em que a face corre vista de fora, com v para baixo */
function noPlano([a, b, c]) {
  const d = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const ab = d(a, b), bc = d(b, c), ca = d(c, a); const x = (ab * ab + ca * ca - bc * bc) / (2 * ab), y = Math.sqrt(Math.max(1e-6, ca * ca - x * x));
  return [[0, 0], [ab, 0], [x, -y]];
}
/** Os pontos de dentro na média dos vizinhos, com a beira parada: com a beira convexa não há dobra. `P` é um mapa de nome a [u, v], já com a beira. */
export function assentar(triangulos, P, beira, voltas = 300) {
  const viz = new Map(); for (const t of triangulos) for (let i = 0; i < 3; i += 1) for (const j of [1, 2]) { if (!viz.has(t[i])) viz.set(t[i], new Set()); viz.get(t[i]).add(t[(i + j) % 3]); }
  const dentro = [...viz.keys()].filter((n) => !beira.has(n)); const centro = [0, 1].map((e) => [...beira].reduce((s, n) => s + P.get(n)[e], 0) / beira.size); for (const n of dentro) P.set(n, [...centro]);
  for (let k = 0; k < voltas; k += 1) for (const n of dentro) { let x = 0, y = 0; const l = viz.get(n); for (const q of l) { const p = P.get(q); x += p[0]; y += p[1]; } P.set(n, [x / l.size, y / l.size]); }
  return P;
}
export const virados = (triangulos, P) => triangulos.filter((t) => area2(...t.map((n) => P.get(n))) >= -1e-9);
/** Relaxa `P`. `lugar(nome)` dá o ponto no corpo. O passo que viraria um triângulo na imagem não se dá. */
export function relaxar(triangulos, P, lugar, voltas = 250) {
  const T = triangulos.map((n) => ({ n, q: noPlano(n.map(lugar)) })); const deles = new Map(); T.forEach((t) => t.n.forEach((n, i) => { if (!deles.has(n)) deles.set(n, []); deles.get(n).push([t, i]); }));
  /* o peso de cada lado é a cotangente do canto oposto, com chão, para nenhum lado empurrar ao contrário */
  for (const t of T) t.w = [0, 1, 2].map((i) => { const [a, b, c] = [t.q[i], t.q[(i + 1) % 3], t.q[(i + 2) % 3]]; const cruz = Math.abs(area2(a, b, c)); return Math.min(4, Math.max(0.15, ((b[0] - a[0]) * (c[0] - a[0]) + (b[1] - a[1]) * (c[1] - a[1])) / cruz)); });
  for (let k = 0; k < voltas; k += 1) {
    for (const t of T) {
      let co = 0, se = 0; for (let i = 0; i < 3; i += 1) { const j = (i + 1) % 3, w = t.w[(i + 2) % 3], [a, b] = [P.get(t.n[i]), P.get(t.n[j])]; const x = t.q[j][0] - t.q[i][0], y = t.q[j][1] - t.q[i][1], u = b[0] - a[0], v = b[1] - a[1]; co += w * (x * u + y * v); se += w * (x * v - y * u); }
      const m = Math.hypot(co, se) || 1; t.r = [co / m, se / m];
    }
    for (const [n, l] of deles) {
      let x = 0, y = 0, soma = 0; for (const [t, i] of l) for (const d of [1, 2]) { const j = (i + d) % 3, w = t.w[3 - i - j], p = P.get(t.n[j]), dx = t.q[i][0] - t.q[j][0], dy = t.q[i][1] - t.q[j][1]; x += w * (p[0] + t.r[0] * dx - t.r[1] * dy); y += w * (p[1] + t.r[1] * dx + t.r[0] * dy); soma += w; }
      const de = P.get(n); let para = [x / soma, y / soma];
      const piso = (t) => 0.12 * Math.abs(area2(...t.q)); const mede = () => Math.min(...l.map(([t]) => -area2(...t.n.map((q) => P.get(q))) - piso(t))); const antes = mede();
      for (let m = 0; m < 5; m += 1) { P.set(n, para); const agora = mede(); if (agora >= 0 || agora > antes) break; para = [(para[0] + de[0]) / 2, (para[1] + de[1]) / 2]; if (m === 4) P.set(n, de); }
    }
  }
  return P;
}
