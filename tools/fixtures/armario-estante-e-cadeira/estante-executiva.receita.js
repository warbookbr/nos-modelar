/* estante-executiva.receita.js — o jp-estante-executiva do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

const NOMES = {'corpo': 'baixo', 'lateralEsq': 'lado0', 'lateralDir': 'lado1', 'costas': 'fundo', 'prateleira': 'tabua0', 'prateleira1': 'tabua1', 'tampo': 'topo'};
const nomear = (nome) => NOMES[nome] ?? nome;

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'estante-executiva' }, { '': 'lux-nogueira', fundo: 'lux-preto', porta: 'lux-preto' }, { nomear });
