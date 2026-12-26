/* rack-moderno.receita.js — o jp-rack-moderno do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

const NOMES = {'rodape': 'pe'};
const nomear = (nome) => NOMES[nome] ?? nome;

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'rack-moderno' }, { corpo: 'mod-madeira', pe: 'mod-grafite', porta0: 'mod-cinza', porta1: 'mod-branco', tampo: 'mod-branco' }, { nomear });
