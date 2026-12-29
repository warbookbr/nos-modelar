/* variantes do anel alto-do-ombro: so peso, nenhum vertice se move */
import { comRegioes, malha, E } from './lib.mjs';
import { limitarPesos } from '../../procedural/familias/corpo/tubos.js';
const ordem = new Map(E.ossos.map((o, i) => [o.nome, i]));
const rings = malha(comRegioes(0, {})).aneis.filter((a) => a.tubo === 'tronco' && !a.costura);
export const S = { axila: rings[7].s, alto: rings[8].s, gola: rings[9].s };
const degrau = (u) => u * u * (3 - 2 * u);
export const anel = (ponto, mexe) => (m) => {
  const a = m.aneis.find((x) => x.tubo === 'tronco' && !x.costura && Math.abs(x.s - S[ponto]) < 0.5); const largo = Math.max(...a.vs.map((v) => Math.abs(m.vertices[v][0])));
  for (const v of a.vs) { const x = m.vertices[v][0]; if (Math.abs(x) < 1) continue; const u = degrau(Math.min(1, Math.abs(x) / largo)); const p = new Map(m.pesos[v]); mexe(p, u, x > 0 ? 'E' : 'D'); m.pesos[v] = limitarPesos(p, 2, ordem); }
};
const passa = (p, de, para, k) => { const q = p.get(de) ?? 0; if (!q || !k) return; p.set(de, q * (1 - k)); p.set(para, (p.get(para) ?? 0) + q * k); };
export const semPescoco = (k) => anel('alto', (p, u) => passa(p, 'pescoco', 'torax', Math.min(1, k * u)));
export const pescocoAoOmbro = (k) => anel('alto', (p, u, l) => passa(p, 'pescoco', `ombro.${l}`, Math.min(1, k * u)));
export const toraxAoOmbro = (k) => anel('alto', (p, u, l) => { passa(p, 'pescoco', 'torax', 1); passa(p, 'torax', `ombro.${l}`, k * u); });
export const lado = (kf, kt) => (m) => anel('alto', (p, u, l) => { passa(p, 'pescoco', 'torax', 1); });
/* k diferente na frente e atras do anel */
export const frenteTras = (kf, kt) => (m) => { const a = m.aneis.find((x) => x.tubo === 'tronco' && !x.costura && Math.abs(x.s - S.alto) < 0.5); const largo = Math.max(...a.vs.map((v) => Math.abs(m.vertices[v][0]))); const zm = a.vs.reduce((s, v) => s + m.vertices[v][2], 0) / a.vs.length;
  for (const v of a.vs) { const [x, , z] = m.vertices[v]; if (Math.abs(x) < 1) continue; const u = degrau(Math.min(1, Math.abs(x) / largo)); const k = z > zm + 1 ? kf : z < zm - 1 ? kt : (kf + kt) / 2; const p = new Map(m.pesos[v]); passa(p, 'pescoco', 'torax', 1); passa(p, 'torax', `ombro.${x > 0 ? 'E' : 'D'}`, k * u); m.pesos[v] = limitarPesos(p, 2, ordem); }
};
