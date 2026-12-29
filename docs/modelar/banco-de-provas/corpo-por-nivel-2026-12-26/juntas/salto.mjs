/* o salto de peso: metade da soma das diferencas de peso entre os dois pontos de uma aresta, em volta do ombro. `alto` tira a axila, que fica presa ao tronco:
   conta a aresta com ao menos um ponto acima do pivo do braco menos meio raio */
import * as Me from './base/procedural/familias/corpo/medidas.js'; import { ESQUELETO_DO_CORPO as E } from './base/procedural/familias/corpo/esqueleto.js';
export const difere = (a, b) => { let s = 0; for (const k of new Set([...a.keys(), ...b.keys()])) s += Math.abs((a.get(k) ?? 0) - (b.get(k) ?? 0)); return s / 2; };
export function salto(m) {
  const out = { maior: 0, alto: 0, acima: 0, onde: null, arestas: [] }; const visto = new Set();
  for (const j of Me.juntasDaMalha(m, E).filter((j) => j.osso.startsWith('braco.'))) for (const f of j.pedaco) for (let i = 0; i < 3; i += 1) {
    const [a, b] = [f[i], f[(i + 1) % 3]].sort((x, y) => x - y), k = `${a}-${b}`; if (visto.has(k)) continue; visto.add(k);
    const d = difere(m.pesos[a], m.pesos[b]), alto = Math.max(m.vertices[a][1], m.vertices[b][1]) > j.pivo[1] - 0.5 * j.raio; out.arestas.push({ a, b, d, alto });
    if (d > out.maior) out.maior = d; if (d > 0.5) out.acima += 1; if (alto && d > out.alto) { out.alto = d; out.onde = [a, b]; }
  }
  return out;
}
