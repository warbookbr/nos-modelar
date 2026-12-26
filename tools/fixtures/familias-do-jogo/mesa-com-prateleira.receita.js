/* mesa-com-prateleira.receita.js — mesa de saia e prateleira, que o jogo não tem, pela família `mesa`. */
import { receitaDaMesa } from './mesa-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaMesa({ perfil: 'mesa-com-prateleira' }, { '': 'madeira', tampo: 'madeira-clara' });
