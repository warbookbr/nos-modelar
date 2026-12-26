/* cadeira-executiva.receita.js — a jp-cadeira-executiva do jogo, pela família `cadeira-giratoria`. */
import { receitaDaCadeira } from './cadeira-giratoria-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCadeira({ perfil: 'cadeira-executiva' }, { '': 'mod-grafite', pistao: 'lux-dourado', alavanca: 'mod-aco' }, 'lux-couro');
