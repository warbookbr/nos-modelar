/* banco-de-seis-lugares.receita.js — variante que o jogo não tem, pela família `estofado`. */
import { receitaDoEstofado } from './estofado-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoEstofado({ perfil: 'banco-de-seis-lugares' }, { '': 'mod-aco', assento: 'mod-verde', encosto: 'mod-verde' });
