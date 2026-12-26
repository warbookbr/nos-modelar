/* cama-solteiro.receita.js — o jp-cama-solteiro do jogo, pela família `cama`. */
import { receitaDaCama } from './cama-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCama({ perfil: 'cama-solteiro' }, { '': 'madeira', pe: 'madeira-escura', colchao: 'tecido-creme', coberta: 'tecido-verde', dobra: 'branco', travesseiro: 'branco' });
