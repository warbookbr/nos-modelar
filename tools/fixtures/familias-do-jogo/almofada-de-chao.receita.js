/* almofada-de-chao.receita.js — a jp-almofada do jogo, pela família `estofado`. */
import { receitaDoEstofado } from './estofado-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoEstofado({ perfil: 'almofada-de-chao' }, { '': 'tecido-creme', estofado: 'tecido-azul' });
