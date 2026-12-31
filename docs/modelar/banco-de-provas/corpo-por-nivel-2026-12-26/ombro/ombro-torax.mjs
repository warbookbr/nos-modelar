/* da peso no osso do ombro aos pontos do anel do tronco (por nome), do lado de cada um: k no ponto mais de lado, zero no meio. Muda so peso. */
import { E } from './lib.mjs';
import { limitarPesos } from '../../procedural/familias/corpo/tubos.js';
const ordem = new Map(E.ossos.map((o, i) => [o.nome, i]));
import { comRegioes, malha } from './lib.mjs';
const vivo = malha(comRegioes(0, {})); const rings = vivo.aneis.filter((a) => a.tubo === 'tronco' && !a.costura);
const S = { axila: rings[7].s, 'alto-do-ombro': rings[8].s, gola: rings[9].s };
export const ombroNoTronco = (quais) => (m) => {
  const aneis = m.aneis.filter((a) => a.tubo === 'tronco' && !a.costura);
  for (const [ponto, k] of Object.entries(quais)) {
    const a = aneis.find((x) => Math.abs(x.s - S[ponto]) < 0.5); if (!a) throw new Error('sem o anel ' + ponto); const largo = Math.max(...a.vs.map((v) => Math.abs(m.vertices[v][0])));
    for (const v of a.vs) { const x = m.vertices[v][0]; if (Math.abs(x) < 1) continue; const u = Math.min(1, Math.abs(x) / largo), w = k * u * u * (3 - 2 * u), osso = x > 0 ? 'ombro.E' : 'ombro.D';
      const p = new Map([...m.pesos[v]].map(([n, q]) => [n, q * (1 - w)])); p.set(osso, (p.get(osso) ?? 0) + w); m.pesos[v] = limitarPesos(p, 2, ordem); }
  }
};
