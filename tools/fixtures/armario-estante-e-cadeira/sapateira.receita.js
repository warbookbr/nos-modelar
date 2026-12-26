/* sapateira.receita.js — o jp-sapateira do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

const NOMES = {'corpo': 'fundoMovel', 'porta0': 'portaEsq', 'porta1': 'portaDir', 'puxadorPorta0': 'puxadorEsq', 'puxadorPorta1': 'puxadorDir'};
const nomear = (nome) => NOMES[nome] ?? nome;

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'sapateira' }, { '': 'madeira', rodape: 'madeira-escura', costas: 'madeira-escura', puxador: 'madeira-escura', porta: 'madeira-clara' }, { nomear });
