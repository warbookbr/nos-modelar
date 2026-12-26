/* porta-rua-marco.receita.js — o jp-porta-rua-marco do jogo, pela família `porta-e-vao`. */
import { receitaDaPorta } from './porta-e-vao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaPorta({ perfil: 'porta-rua-marco' }, { '': 'madeira-escura', soleira: 'cinza', vidro: 'cortina' });
