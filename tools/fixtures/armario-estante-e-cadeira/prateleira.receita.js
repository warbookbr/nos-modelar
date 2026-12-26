/* prateleira.receita.js — a jp-prateleira do jogo, pela família `estante`. */
import { receitaDaEstante, serie } from './estante-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaEstante({ perfil: 'prateleira' }, { '': 'branco', prateleira: 'metal-claro', topo: 'rotulo-verde', trilho: 'rotulo-verde' }, { nomes: { lateralEsq: 'ladoEsq', lateralDir: 'ladoDir', fundo: 'costas', ...serie('nivel', 'prateleira', 0), ...serie('borda', 'trilho', 0) } });
