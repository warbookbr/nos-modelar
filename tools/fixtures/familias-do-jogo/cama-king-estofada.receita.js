/* cama-king-estofada.receita.js — cama larga de cabeceira estofada, que o jogo não tem, pela família `cama`. */
import { receitaDaCama } from './cama-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCama({ perfil: 'cama-king-estofada' }, { '': 'mod-madeira', base: 'mod-grafite', pe: 'mod-aco', cabeceira: 'mod-estofado', colchao: 'mod-branco', coberta: 'mod-azul', manta: 'mod-cinza', travesseiro: 'mod-branco' });
