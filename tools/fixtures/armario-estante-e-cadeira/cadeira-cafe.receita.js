/* cadeira-cafe.receita.js — o jp-cadeira-cafe do jogo, pela família `cadeira`. */
import { receitaDaCadeira } from './cadeira-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCadeira({ perfil: 'cadeira-de-cafe' }, { '': 'madeira-clara', ripa: 'madeira', almofada: 'tecido-azul' });
