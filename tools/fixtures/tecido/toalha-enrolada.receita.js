/* toalha-enrolada.receita.js — a toalha enrolada em duas voltas, pela família `tecido` (perfil `toalha-enrolada`), para exportar em `.glb`. */
import { MATERIAIS, receitaDoPano } from './panos-do-jogo.js';

export { MATERIAIS };
export const PASSOS = receitaDoPano({ perfil: 'toalha-enrolada', material: 'mod-verde' });
