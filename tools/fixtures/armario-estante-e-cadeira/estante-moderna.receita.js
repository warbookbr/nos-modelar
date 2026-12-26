/* estante-moderna.receita.js — a jp-estante-moderna do jogo, pela família `estante`. */
import { receitaDaEstante, serie } from './estante-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaEstante({ perfil: 'estante-moderna' }, { '': 'mod-grafite', tabua: 'mod-madeira' }, { nomes: { montanteEsqTras: 'pe00', montanteEsqFrente: 'pe01', montanteDirTras: 'pe10', montanteDirFrente: 'pe11', ligacaoEsq: 'liga0', ligacaoDir: 'liga1', ...serie('nivel', 'tabua', 0) } });
