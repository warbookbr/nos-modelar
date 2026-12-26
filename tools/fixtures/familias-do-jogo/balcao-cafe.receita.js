/* balcao-cafe.receita.js — o jp-balcao-cafe do jogo, pela família `balcao`. */
import { receitaDoBalcao } from './balcao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoBalcao({ perfil: 'modulo-de-cafe' }, { '': 'madeira', rodape: 'metal-escuro', ripa: 'madeira-clara', tampo: 'madeira-clara' });
