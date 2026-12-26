/* cadeira-alta-de-balcao.receita.js — variante que o jogo não tem, só com parâmetros. */
import { receitaDaCadeira } from './cadeira-giratoria-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCadeira({ perfil: 'cadeira-alta-de-balcao' }, { '': 'metal-claro', base: 'metal-escuro', assento: 'tecido-vermelho', encosto: 'tecido-vermelho' });
