/* armario-de-oito-portas.receita.js — variante que o jogo não tem: armário de oito portas em duas fileiras, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'armario-de-oito-portas' }, { '': 'madeira', rodape: 'madeira-escura', porta: 'madeira-clara', porta1: 'madeira', porta2: 'madeira', porta4: 'madeira', porta7: 'madeira', puxador: 'metal-escuro' });
