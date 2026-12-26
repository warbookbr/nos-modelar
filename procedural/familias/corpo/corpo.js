/* corpo.js — dos parâmetros da família à malha: o corpo contínuo no nível 1 e o de partes rígidas no nível 0, em milímetro, com o chão em y = 0 e a frente em +z. */
import { HUMANOIDE } from '../../movimentos/esqueletos.js';
import { PERFIS } from './perfis.js';
import { corpoContinuo, corpoRigido } from './tubos.js';

/** O esqueleto de todos os corpos da família: a receita o declara em ESQUELETO, e os clipes de `procedural/movimentos/` são dele. */
export const ESQUELETO_DO_CORPO = HUMANOIDE;
const guardados = new Map();
/** A malha pelos parâmetros completos da família. A última de cada pedido fica guardada, porque a receita e a semente pedem a mesma. */
export function corpo({ corpo: qual, nivel, transicao, ossosPorVertice }) {
  const chave = JSON.stringify([qual, nivel, transicao, ossosPorVertice]);
  if (!guardados.has(chave)) {
    if (guardados.size >= 16) guardados.delete(guardados.keys().next().value);
    guardados.set(chave, nivel === 0 ? corpoRigido(PERFIS[qual], HUMANOIDE) : corpoContinuo(PERFIS[qual], HUMANOIDE, { transicao, ossosPorVertice }));
  }
  return guardados.get(chave);
}
const unicos = (l) => [...new Set(l.filter(Boolean))].sort();
/** As zonas de aparência e, no nível 0, os ossos que têm peça. Não dependem da transição nem do teto de ossos. */
export function gruposDoCorpo(qual, nivel) {
  const m = corpo({ corpo: qual, nivel, transicao: 1, ossosPorVertice: 2 }); return { zonas: unicos(m.zonas), ossos: unicos(m.ossosDasFaces) };
}
