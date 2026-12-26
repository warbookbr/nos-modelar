/* cadeira-giratoria.receita.js — a jp-cadeira-giratoria do jogo, pela família `cadeira-giratoria`. */
import { receitaDaCadeira } from './cadeira-giratoria-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCadeira({ perfil: 'cadeira-giratoria' }, { '': 'mod-grafite', pistao: 'mod-aco', alavanca: 'mod-aco' }, 'mod-azul');
