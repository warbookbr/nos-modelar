/* sofa.receita.js — o jp-sofa do jogo, pela família `estofado`. */
import { receitaDoEstofado } from './estofado-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoEstofado({ perfil: 'sofa' }, { '': 'tecido-azul', pe: 'madeira-escura', almofada: 'tecido-creme' });
