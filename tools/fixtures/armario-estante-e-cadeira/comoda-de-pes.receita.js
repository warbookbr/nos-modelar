/* comoda-de-pes.receita.js — variante que o jogo não tem: cômoda de quatro gavetas sobre pés torneados, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'comoda-de-pes' }, { '': 'madeira', pe: 'madeira-escura', gaveta: 'madeira-clara', puxador: 'metal-escuro', tampo: 'madeira-escura' });
