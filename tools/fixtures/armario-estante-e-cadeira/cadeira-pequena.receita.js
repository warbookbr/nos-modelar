/* cadeira-pequena.receita.js — variante que o jogo não tem: a cadeira de criança, pela família `cadeira`. */
import { receitaDaCadeira } from './cadeira-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCadeira({ perfil: 'cadeira-pequena' }, { '': 'madeira', assento: 'madeira-clara', travessa: 'madeira-clara', travessao: 'madeira' });
