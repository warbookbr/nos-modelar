/* arquivo-moderno.receita.js — o jp-arquivo-moderno do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

const NOMES = {'corpo': 'caixa', 'lateralEsq': 'lado0', 'lateralDir': 'lado1', 'costas': 'fundo', 'prateleira': 'tabua0', 'tampo': 'tabua1', 'puxadorPorta0': 'puxador0', 'puxadorPorta1': 'puxador1'};
const nomear = (nome) => NOMES[nome] ?? nome;

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'arquivo-moderno' }, { '': 'mod-branco', porta: 'mod-cinza', puxador: 'mod-aco' }, { nomear });
