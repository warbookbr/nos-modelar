/* sofa-de-tres-lugares.receita.js — variante que o jogo não tem, pela família `estofado`. */
import { receitaDoEstofado } from './estofado-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoEstofado({ perfil: 'sofa-de-tres-lugares' }, { '': 'mod-estofado', pe: 'madeira-escura', assento: 'mod-cinza', encosto: 'mod-cinza', almofada: 'lux-terracota' });
