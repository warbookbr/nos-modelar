/* prateleira-conservas.receita.js — a jp-prateleira-conservas do jogo, pela família `estante`. */
import { receitaDaEstante, serie } from './estante-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaEstante({ perfil: 'prateleira-de-conservas' }, { '': 'madeira', costas: 'madeira-clara' }, { nomes: { lateralEsq: 'ladoEsq', lateralDir: 'ladoDir', fundo: 'costas', ...serie('nivel', 'tabua', 0) } });
