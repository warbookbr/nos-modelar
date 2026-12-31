/* o degrau no contorno: a maior mudanca de inclinacao entre dois trechos seguidos de 24 mm, da coxa a costela, de lado, atras e na frente */
import { contorno } from './silhueta.mjs';
export function degrau(m, sentidos = ['x', 'atras', 'frente', 'diagonalFrente', 'diagonalTras'], ate = 1272) {
  const c = contorno(m, 600, ate, 24); const out = {};
  for (const s of sentidos) { const d = c.slice(1).map((p, i) => (p[s] - c[i][s]) / 24); out[s] = Math.max(...d.slice(1).map((x, i) => Math.abs(x - d[i]))); }
  return out;
}
