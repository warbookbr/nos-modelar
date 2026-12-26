/* estante-paes.receita.js — a jp-estante-paes do jogo, pela família `estante`. */
import { receitaDaEstante, serie } from './estante-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaEstante({ perfil: 'estante-de-paes' }, { '': 'madeira-clara', lado: 'madeira', testeira: 'tecido-verde', ripa: 'madeira-escura' }, { nomes: { lateralEsq: 'ladoEsq', lateralDir: 'ladoDir', topo: 'testeira', fundo: 'costas', base: 'armario', ...serie('nivel', 'bandeja', 0), ...serie('borda', 'ripa', 0) } });
