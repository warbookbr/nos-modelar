/* sofa-de-couro.receita.js — o jp-sofa-couro do jogo, pela família `estofado`. */
import { receitaDoEstofado } from './estofado-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoEstofado({ perfil: 'sofa-de-pe-fino' }, { '': 'lux-couro', pe: 'lux-dourado', assento: 'lux-couro-claro', almofada: 'lux-linho' });
