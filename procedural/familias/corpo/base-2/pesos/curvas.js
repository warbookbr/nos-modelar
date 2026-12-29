/* curvas.js — as passagens lisas de que os pesos das juntas são feitos. */

/** Curva monótona por pontos `[s, fração]`, com inclinação contínua (Fritsch e Carlson). */
export function curva(P) {
  const n = P.length, h = [], d = []; for (let i = 0; i < n - 1; i += 1) { h.push(P[i + 1][0] - P[i][0]); d.push((P[i + 1][1] - P[i][1]) / h[i]); }
  const m = P.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (3 * (h[i - 1] + h[i])) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i])));
  return (s) => {
    if (s <= P[0][0]) return P[0][1]; if (s >= P[n - 1][0]) return P[n - 1][1];
    let i = 0; while (s > P[i + 1][0]) i += 1;
    const t = (s - P[i][0]) / h[i], a = t * t * (3 - 2 * t), b = t * (1 - t) * (1 - t), c = t * t * (t - 1); return P[i][1] + a * (P[i + 1][1] - P[i][1]) + h[i] * (b * m[i] + c * m[i + 1]);
  };
}

/** De 0 em `a` a 1 em `b`, liso; `a` maior que `b` inverte o sentido. */
export const passa = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
