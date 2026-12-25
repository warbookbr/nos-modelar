/* sofa-pequeno.receita.js — o jp-sofa-dois do jogo, pela família `estofado`. */
import { receitaDoEstofado } from './estofado-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoEstofado({ perfil: 'sofa-pequeno' }, { '': 'tecido-azul', pe: 'madeira-escura', almofada: 'tecido-creme' });
