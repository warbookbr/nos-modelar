/* toalha-dobrada.receita.js — a toalha dobrada em quatro camadas, pela família `tecido` (perfil `toalha-dobrada`), para exportar em `.glb`. */
import { MATERIAIS, receitaDoPano } from './panos-do-jogo.js';

export { MATERIAIS };
export const PASSOS = receitaDoPano({ perfil: 'toalha-dobrada', material: 'mod-verde' });
