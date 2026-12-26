/* gavetas-frias.receita.js — o jp-gavetas-frias do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

const nomear = (nome) => nome.replace('puxadorPorta', 'macaneta');

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'gavetas-frias' }, { '': 'mod-aco', porta: 'mod-branco', macaneta: 'mod-grafite' }, { nomear });
