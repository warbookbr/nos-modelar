/* cadeira.receita.js — o jp-cadeira do jogo, pela família `cadeira`. */
import { receitaDaCadeira } from './cadeira-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCadeira({ perfil: 'cadeira-com-almofada' }, { '': 'madeira', assento: 'madeira-clara', travessa: 'madeira-clara', travessao: 'madeira', almofada: 'tecido-azul' });
