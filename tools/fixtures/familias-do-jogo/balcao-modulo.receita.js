/* balcao-modulo.receita.js — o jp-balcao-modulo do jogo, pela família `balcao`. */
import { receitaDoBalcao } from './balcao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoBalcao({ perfil: 'modulo-de-ripas' }, { '': 'madeira', rodape: 'metal-escuro', ripa: 'madeira-escura', tampo: 'madeira-clara' });
