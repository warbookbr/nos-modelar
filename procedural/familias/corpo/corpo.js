/* corpo.js — dos parâmetros da família à malha: o corpo contínuo no nível 1 e o de partes rígidas no nível 0, em milímetro, com o chão em y = 0 e a frente em +z. */
import { ESQUELETO_DO_CORPO } from './esqueleto.js';
import { PERFIS } from './perfis.js';
import { corpoContinuo, corpoRigido } from './tubos.js';

export { ESQUELETO_DO_CORPO };
const guardados = new Map();
/** A malha pelos parâmetros completos da família. A última de cada pedido fica guardada, porque a receita e a semente pedem a mesma, e sai uma cópia dela. */
export function corpo({ corpo: qual, nivel, transicao, ossosPorVertice }) {
  if (!Object.hasOwn(PERFIS, qual)) throw new Error(`corpo: o corpo '${qual}' não existe; existem: ${Object.keys(PERFIS).join(', ')}`);
  if (nivel !== 0 && nivel !== 1) throw new Error(`corpo: o nível ${nivel} não existe; use 0 (em partes) ou 1 (contínuo)`);
  const chave = JSON.stringify([qual, nivel, transicao, ossosPorVertice]);
  if (!guardados.has(chave)) {
    if (guardados.size >= 16) guardados.delete(guardados.keys().next().value);
    guardados.set(chave, nivel === 0 ? corpoRigido(PERFIS[qual], ESQUELETO_DO_CORPO) : corpoContinuo(PERFIS[qual], ESQUELETO_DO_CORPO, { transicao, ossosPorVertice }));
  }
  return structuredClone(guardados.get(chave));
}
const unicos = (l) => [...new Set(l.filter(Boolean))].sort();
/** As zonas de aparência e, no nível 0, os ossos que têm peça. Não dependem da transição nem do teto de ossos. */
export function gruposDoCorpo(qual, nivel) {
  const m = corpo({ corpo: qual, nivel, transicao: 1, ossosPorVertice: 2 }); return { zonas: unicos(m.zonas), ossos: unicos(m.ossosDasFaces) };
}
