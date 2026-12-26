/* criado.receita.js — o jp-criado do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

const NOMES = {'pe0': 'peFundoEsq', 'pe1': 'peFrenteEsq', 'pe2': 'peFundoDir', 'pe3': 'peFrenteDir', 'lateralEsq': 'ladoEsq', 'lateralDir': 'ladoDir', 'costas': 'fundo', 'corpo': 'caixaDaGaveta', 'gaveta0': 'gaveta', 'puxadorGaveta0': 'puxador'};
const nomear = (nome) => NOMES[nome] ?? nome;

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'criado' }, { '': 'madeira', pe: 'madeira-escura', fundo: 'madeira-escura', gaveta: 'madeira-clara', tampo: 'madeira-clara', puxador: 'metal-escuro' }, { nomear });
