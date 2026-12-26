/* cama-sem-cabeceira.receita.js — cama sem cabeceira, que o jogo não tem, pela família `cama`. */
import { receitaDaCama } from './cama-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCama({ perfil: 'cama-sem-cabeceira' }, { '': 'madeira', pe: 'madeira-escura', colchao: 'tecido-creme', coberta: 'tecido-verde', travesseiro: 'branco' });
