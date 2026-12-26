/* expositor-em-degraus-de-montantes.receita.js — variante de montantes com degraus, base fechada e ripa, pela família `estante`. */
import { receitaDaEstante } from './estante-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaEstante({ perfil: 'expositor-em-degraus-de-montantes' }, { '': 'metal-escuro', nivel: 'madeira-clara', base: 'madeira', borda: 'madeira-escura' });
