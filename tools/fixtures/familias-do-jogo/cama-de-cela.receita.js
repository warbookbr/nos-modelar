/* cama-de-cela.receita.js — a jp-cama-de-cela do jogo, pela família `cama`. */
import { receitaDaCama } from './cama-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCama({ perfil: 'cama-de-cela' }, { '': 'cela', colchao: 'tecido-azul', manta: 'tecido-creme', travesseiro: 'branco' });
