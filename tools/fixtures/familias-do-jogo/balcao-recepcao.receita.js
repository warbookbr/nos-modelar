/* balcao-recepcao.receita.js — o jp-balcao-recepcao do jogo, pela família `balcao`. */
import { receitaDoBalcao } from './balcao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoBalcao({ perfil: 'recepcao-de-ripas' }, { '': 'madeira', rodape: 'metal-escuro', ripa: 'madeira-clara', tampo: 'madeira-escura' });
