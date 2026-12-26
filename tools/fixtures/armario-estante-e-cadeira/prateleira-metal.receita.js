/* prateleira-metal.receita.js — a jp-prateleira-metal do jogo, pela família `estante`. */
import { receitaDaEstante, serie } from './estante-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaEstante({ perfil: 'prateleira-de-metal' }, { '': 'metal-escuro', chapa: 'cinza' }, { nomes: { montanteEsqTras: 'pe0', montanteDirTras: 'pe1', montanteEsqFrente: 'pe2', montanteDirFrente: 'pe3', ...serie('nivel', 'chapa', 0) } });
