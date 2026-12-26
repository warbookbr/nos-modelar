/* mesa-de-jantar-moderna.receita.js — a jp-mesa-jantar-moderna do jogo, sem o caminho e a fruteira, pela família `mesa`. */
import { receitaDaMesa } from './mesa-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaMesa({ perfil: 'mesa-de-jantar-moderna' }, { '': 'mod-grafite', tampo: 'mod-madeira' }, { nomes: { peEsqTras: 'pe00', peEsqFrente: 'pe01', peDirTras: 'pe10', peDirFrente: 'pe11' } });
