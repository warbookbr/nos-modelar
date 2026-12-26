/* balcao-liso-estreito.receita.js — um módulo de meio metro que o jogo não tem, pela família `balcao`. */
import { receitaDoBalcao } from './balcao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoBalcao({ perfil: 'modulo-liso-estreito' }, { '': 'mod-branco', rodape: 'mod-grafite', tampo: 'mod-madeira' });
