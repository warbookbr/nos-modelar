/* mesa-de-jantar.receita.js — a jp-mesa-jantar do jogo, pela família `mesa`. */
import { receitaDaMesa } from './mesa-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaMesa({ perfil: 'mesa-de-jantar' }, { '': 'madeira', tampo: 'madeira-clara' }, { tons: { 'madeira-clara': '#C99A66' } });
