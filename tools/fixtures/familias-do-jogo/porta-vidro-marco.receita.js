/* porta-vidro-marco.receita.js — o jp-porta-vidro-marco do jogo, pela família `porta-e-vao`. */
import { receitaDaPorta } from './porta-e-vao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaPorta({ perfil: 'porta-vidro-marco' }, { '': 'metal-escuro', soleira: 'cinza', trilho: 'metal-claro', vidro: 'vidro' }, { cinza: '#A9A79F' });
