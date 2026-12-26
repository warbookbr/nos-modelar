/* armario-remedios.receita.js — o jp-armario-remedios do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

const NOMES = {'corpo': 'base', 'lateralEsq': 'ladoE', 'lateralDir': 'ladoD', 'prateleira': 'nivel1', 'prateleira1': 'nivel2', 'prateleira2': 'nivel3', 'porta0': 'portaE', 'porta1': 'portaD', 'vidro0': 'vidro', 'tampo': 'topo'};
const nomear = (nome) => NOMES[nome] ?? nome;

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'armario-remedios' }, { '': 'branco', porta: 'metal-claro', nivel: 'metal-claro', vidro: 'vidro' }, { nomear });
