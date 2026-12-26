/* porta-parede-grossa-marco.receita.js — variante: marco interno para parede de 200 mm, pela família `porta-e-vao`. */
import { receitaDaPorta } from './porta-e-vao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaPorta({ perfil: 'porta-parede-grossa-marco' }, { '': 'madeira-clara', marco: 'madeira' });
