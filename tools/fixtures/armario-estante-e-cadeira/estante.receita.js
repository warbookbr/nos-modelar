/* estante.receita.js — a jp-estante do jogo, pela família `estante`. */
import { receitaDaEstante, serie } from './estante-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaEstante({ perfil: 'estante' }, { '': 'madeira' }, { nomes: { topo: 'tampo', fundo: 'costas', base: 'rodape', ...serie('nivel', 'prateleira', 1) } });
