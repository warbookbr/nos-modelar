/* balcao-vidro.receita.js — o jp-balcao-vidro do jogo, pela família `balcao`. */
import { receitaDoBalcao } from './balcao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoBalcao({ perfil: 'vitrine' }, { '': 'branco', base: 'madeira-clara', lado: 'vidro', vidroFrente: 'vidro', prateleira: 'metal-claro' });
