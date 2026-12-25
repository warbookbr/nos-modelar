/* banco-de-espera.receita.js — o jp-banco-espera do jogo, pela família `estofado`. */
import { receitaDoEstofado } from './estofado-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoEstofado({ perfil: 'banco-de-espera' }, { '': 'tecido-azul', poste: 'metal-escuro', sapata: 'metal-escuro', trave: 'metal-claro' });
