// controle: o mesmo defeito plantado (fracao f do peso do osso auxiliar passa ao braco) em tres larguras de ombro
import { clipes, comRegioes, malha, noInstante, vol } from './lib.mjs';
import { juntaFixa, volumeFixo } from './janela.mjs';
const G = clipes['golpe-a'];
const def = (f) => (m) => m.pesos.forEach((w) => { const x = w.get('meio-braco.D'); if (x && f) { if (f === 1) w.delete('meio-braco.D'); else w.set('meio-braco.D', x * (1 - f)); w.set('braco.D', (w.get('braco.D') ?? 0) + x * f); } });
const ref = malha(comRegioes(0, {}));
for (const o of [0.75, 1, 1.2]) { const f = comRegioes(0, { ombro: o }); const l = [0, 0.1, 0.2, 0.3, 0.4, 0.6, 1].map((q) => { const m = malha(f, { pesos: def(q) }); return `f${q}: ${vol(noInstante(m, G, 0.4), 'braco.D').toFixed(3)}/${volumeFixo(m, juntaFixa(ref, 'braco.D'), G, 0.4).toFixed(3)}`; }); console.log('ombro', o, 'propria/base', l.join('  ')); }
