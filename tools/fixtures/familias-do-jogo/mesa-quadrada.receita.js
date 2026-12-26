/* mesa-quadrada.receita.js — a jp-mesa-quadrada do jogo, sem o que vai em cima, pela família `mesa`. */
import { receitaDaMesa } from './mesa-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaMesa({ perfil: 'mesa-quadrada' }, { '': 'metal-escuro', tampo: 'madeira-clara' });
