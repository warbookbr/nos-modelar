/* aparador-moderno.receita.js — o jp-aparador-moderno do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

const NOMES = {'pe0': 'pe00', 'pe1': 'pe01', 'pe2': 'pe10', 'pe3': 'pe11'};
const nomear = (nome) => NOMES[nome] ?? nome;

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'aparador-moderno' }, { '': 'lux-nogueira', pe: 'lux-dourado', porta1: 'lux-preto', tampo: 'lux-marmore' }, { nomear });
