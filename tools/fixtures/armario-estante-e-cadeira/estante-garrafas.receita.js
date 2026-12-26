/* estante-garrafas.receita.js — a jp-estante-garrafas do jogo, pela família `estante`. */
import { receitaDaEstante, serie } from './estante-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaEstante({ perfil: 'estante-de-garrafas' }, { '': 'madeira-escura', costas: 'madeira' }, { nomes: { lateralEsq: 'ladoE', lateralDir: 'ladoD', fundo: 'costas', ...serie('nivel', 'nivel', 0) } });
