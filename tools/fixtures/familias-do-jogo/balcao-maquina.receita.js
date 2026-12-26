/* balcao-maquina.receita.js — o jp-balcao-maquina do jogo, de mesmo móvel que o jp-balcao-cafe, pela família `balcao`. */
import { receitaDoBalcao } from './balcao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoBalcao({ perfil: 'modulo-de-cafe' }, { '': 'madeira', rodape: 'metal-escuro', ripa: 'madeira-clara', tampo: 'madeira-clara' });
