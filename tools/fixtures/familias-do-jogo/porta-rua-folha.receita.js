/* porta-rua-folha.receita.js — a jp-porta-rua-folha do jogo, pela família `porta-e-vao`. */
import { receitaDaPorta } from './porta-e-vao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaPorta({ perfil: 'porta-rua-folha' }, { '': 'madeira', vidro: 'cortina' });
