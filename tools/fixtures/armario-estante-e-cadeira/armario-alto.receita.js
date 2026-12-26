/* armario-alto.receita.js — o jp-armario-alto do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'armario-alto' }, { '': 'mod-branco', luz: 'luz', porta1: 'mod-madeira' });
