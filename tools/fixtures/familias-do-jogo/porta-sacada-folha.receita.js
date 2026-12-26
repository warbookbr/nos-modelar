/* porta-sacada-folha.receita.js — a jp-porta-sacada-folha do jogo, pela família `porta-e-vao`. */
import { receitaDaPorta } from './porta-e-vao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaPorta({ perfil: 'porta-sacada-folha' }, { '': 'metal-escuro', vidro: 'vidro', vidroCortina: 'vidro-cortina', puxador: 'metal-claro' });
