/* porta-vidro-folha.receita.js — a jp-porta-vidro-folha do jogo, pela família `porta-e-vao`. */
import { receitaDaPorta } from './porta-e-vao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaPorta({ perfil: 'porta-vidro-folha' }, { '': 'metal-claro', faixa: 'tecido-verde', vidro: 'vidro' });
