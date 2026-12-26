/* criado-moderno.receita.js — o jp-criado-moderno do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

const NOMES = {'rodape': 'fundo', 'gaveta0': 'gaveta', 'puxadorGaveta0': 'fio'};
const nomear = (nome) => NOMES[nome] ?? nome;

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'criado-moderno' }, { fundo: 'lux-preto', gaveta: 'lux-nogueira', fio: 'lux-dourado' }, { nomear });
