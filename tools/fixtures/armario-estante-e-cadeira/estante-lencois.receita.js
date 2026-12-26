/* estante-lencois.receita.js — a jp-estante-lencois do jogo, pela família `estante`. */
import { receitaDaEstante, serie } from './estante-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaEstante({ perfil: 'estante-de-lencois' }, { '': 'metal-claro' }, { nomes: { montanteEsqFrente: 'ladoF0', montanteEsqTras: 'ladoT0', montanteDirFrente: 'ladoF1', montanteDirTras: 'ladoT1', ...serie('nivel', 'nivel', 0) } });
