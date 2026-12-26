/* mesa-de-reuniao.receita.js — a jp-mesa-reuniao do jogo, sem a tomada e os blocos, pela família `mesa`. */
import { receitaDaMesa } from './mesa-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaMesa({ perfil: 'mesa-de-reuniao' }, { '': 'mod-aco', tampo: 'mod-madeira' });
