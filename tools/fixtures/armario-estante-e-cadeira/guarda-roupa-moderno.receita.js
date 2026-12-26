/* guarda-roupa-moderno.receita.js — o jp-guarda-roupa-moderno do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

const NOMES = {'porta0': 'portaE', 'porta1': 'portaD', 'puxadorPorta0': 'puxador', 'espelho0': 'espelho', 'tampo': 'topo'};
const nomear = (nome) => NOMES[nome] ?? nome;

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'guarda-roupa-moderno' }, { '': 'mod-grafite', corpo: 'mod-branco', portaE: 'mod-madeira', topo: 'mod-madeira', portaD: 'mod-cinza', espelho: 'janela-carro' }, { nomear });
