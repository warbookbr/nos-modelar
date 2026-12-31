/* a menor largura da manga (15 a 90 mm do ombro) no golpe-a, como em fim.mjs */
import * as L from './lib.mjs'; import { golpeNovo } from './novo.mjs'; const Me = L.M, le = Me.lerClipeDoCorpo(L.prep, golpeNovo()); const Q = [0.22, 0.3, 0.35, 0.4, 0.45, 0.5].map((t) => le.postura(t));
export function manga(m) { const g = Me.mangaDaMalha(m, L.prep), r = { D: 9, E: 9 }; for (const q of Q) { const x = Me.larguraDaManga(g, L.prep, q, Me.deformar(m, L.prep, q)); for (const l of ['D', 'E']) r[l] = Math.min(r[l], x[l]); } return r; }
