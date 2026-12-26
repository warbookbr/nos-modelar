/* cama-moderna.receita.js — o jp-cama-moderna do jogo, pela família `cama`. */
import { receitaDaCama } from './cama-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCama({ perfil: 'cama-moderna' }, { '': 'mod-madeira', base: 'mod-grafite', pe: 'mod-aco', cabeceira: 'mod-estofado', colchao: 'mod-branco', coberta: 'mod-azul', manta: 'mod-cinza', travesseiro: 'mod-branco' });
