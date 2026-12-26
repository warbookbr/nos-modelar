/* cadeira-alta-almofadada.receita.js — variante que o jogo não tem: estreita, de encosto alto e com almofada, pela família `cadeira`. */
import { receitaDaCadeira } from './cadeira-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCadeira({ perfil: 'cadeira-alta-almofadada' }, { '': 'madeira-escura', ripa: 'madeira', almofada: 'tecido-verde' });
