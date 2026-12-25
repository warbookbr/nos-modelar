/* cortina-de-leito.receita.js — a cortina presa nas argolas, com a faixa clara no alto, pela família `tecido` (perfil `cortina-de-leito`), para exportar em `.glb`. */
import { MATERIAIS, receitaDoPano } from './panos-do-jogo.js';

export { MATERIAIS };
export const PASSOS = receitaDoPano({ perfil: 'cortina-de-leito', material: 'mod-verde', faixa: { alturaM: 0.33, material: 'mod-branco' } });
