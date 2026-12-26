/* armarios.receita.js — o jp-armarios do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

const nomear = (nome) => nome.replace(/^fresta(\d)x(\d)$/, 'fresta$1$2').replace('puxadorPorta', 'puxador');

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'armarios' }, { '': 'cela', porta: 'tecido-azul', fresta: 'metal-escuro', puxador: 'metal-claro' }, { nomear });
