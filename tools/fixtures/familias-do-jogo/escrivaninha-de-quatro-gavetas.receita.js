/* escrivaninha-de-quatro-gavetas.receita.js — escrivaninha de quatro gavetas, que o jogo não tem, pela família `mesa`. */
import { receitaDaMesa } from './mesa-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaMesa({ perfil: 'escrivaninha-de-quatro-gavetas' }, { '': 'madeira', tampo: 'madeira-clara', rodape: 'madeira-escura', gaveta: 'madeira-clara', puxador: 'metal-escuro' });
