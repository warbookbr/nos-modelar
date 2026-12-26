/* criado-hospital.receita.js — o jp-criado-hospital do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

const NOMES = {'pe0': 'pem19050', 'pe1': 'pem190370', 'pe2': 'pe19050', 'pe3': 'pe190370', 'porta0': 'porta', 'gaveta0': 'gaveta', 'puxadorGaveta0': 'puxador'};
const nomear = (nome) => NOMES[nome] ?? nome;

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'criado-hospital' }, { '': 'mod-branco', pe: 'mod-grafite', porta: 'mod-cinza', gaveta: 'mod-verde', puxador: 'mod-aco', tampo: 'mod-madeira' }, { nomear });
