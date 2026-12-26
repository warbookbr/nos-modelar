/* cama-casal-moderna.receita.js — o jp-cama-casal-moderna do jogo, pela família `cama`. */
import { receitaDaCama } from './cama-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCama({ perfil: 'cama-casal-moderna' }, { '': 'mod-madeira', base: 'mod-grafite', pe: 'mod-aco', cabeceira: 'mod-estofado', colchao: 'mod-branco', coberta: 'mod-cinza', manta: 'mod-verde', travesseiro: 'mod-branco' });
