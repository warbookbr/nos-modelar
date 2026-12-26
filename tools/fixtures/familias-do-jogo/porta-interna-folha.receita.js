/* porta-interna-folha.receita.js — a jp-porta-interna-folha do jogo, pela família `porta-e-vao`. */
import { receitaDaPorta } from './porta-e-vao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaPorta({ perfil: 'porta-interna-folha' }, { '': 'madeira-clara', painel: 'madeira', papel: 'papel', puxador: 'metal-escuro' });
