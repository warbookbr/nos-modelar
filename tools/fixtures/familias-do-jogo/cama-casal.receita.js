/* cama-casal.receita.js — o jp-cama-casal do jogo, pela família `cama`. */
import { receitaDaCama } from './cama-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCama({ perfil: 'cama-casal' }, { '': 'madeira', pe: 'madeira-escura', colchao: 'tecido-creme', coberta: 'tecido-azul', dobra: 'branco', travesseiro: 'branco' });
