/* banqueta.receita.js — a jp-banqueta do jogo, pela família `cadeira-giratoria`. */
import { receitaDaCadeira } from './cadeira-giratoria-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCadeira({ perfil: 'banqueta' }, { '': 'metal-claro', base: 'metal-escuro', assento: 'tecido-vermelho' });
