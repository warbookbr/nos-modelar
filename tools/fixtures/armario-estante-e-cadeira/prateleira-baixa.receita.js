/* prateleira-baixa.receita.js — a jp-prateleira-baixa do jogo, pela família `estante`. */
import { receitaDaEstante, serie } from './estante-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaEstante({ perfil: 'prateleira-baixa' }, { '': 'madeira-clara', costas: 'branco', ripa: 'madeira-escura' }, { nomes: { lateralEsq: 'ladoEsq', lateralDir: 'ladoDir', fundo: 'costas', ...serie('nivel', 'degrau', 0), ...serie('borda', 'ripa', 0) } });
