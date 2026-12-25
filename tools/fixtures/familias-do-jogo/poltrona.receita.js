/* poltrona.receita.js — a jp-poltrona-moderna do jogo, pela família `estofado`. */
import { receitaDoEstofado } from './estofado-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoEstofado({ perfil: 'poltrona' }, { '': 'lux-linho', pe: 'lux-dourado', almofada: 'lux-terracota' });
