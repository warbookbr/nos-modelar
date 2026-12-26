/* mesa-alta.receita.js — a jp-mesa-alta do jogo, sem a fruteira, pela família `mesa`. */
import { receitaDaMesa } from './mesa-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaMesa({ perfil: 'mesa-alta' }, { '': 'mod-grafite', tampo: 'mod-madeira' });
