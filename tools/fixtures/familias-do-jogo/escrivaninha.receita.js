/* escrivaninha.receita.js — a jp-escrivaninha do jogo, pela família `mesa`. */
import { receitaDaMesa } from './mesa-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaMesa({ perfil: 'escrivaninha' }, { '': 'madeira', tampo: 'madeira-clara', rodape: 'madeira-escura', gaveta: 'madeira-clara', puxador: 'metal-escuro' }, { tons: { 'madeira-clara': '#C99A66' } });
