/* porta-de-abrir-folha.receita.js — variante: folha de abrir, com a origem na dobradiça, pela família `porta-e-vao`. */
import { receitaDaPorta } from './porta-e-vao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaPorta({ perfil: 'porta-de-abrir-folha' }, { '': 'madeira', painel: 'madeira-clara', vidro: 'vidro', puxador: 'metal-escuro' });
