/* sofa-reto.receita.js — o jp-sofa-reto do jogo, pela família `estofado`. */
import { receitaDoEstofado } from './estofado-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoEstofado({ perfil: 'sofa-de-pe-fino' }, { '': 'mod-estofado', pe: 'mod-aco', assento: 'mod-cinza', almofada: 'mod-verde' });
