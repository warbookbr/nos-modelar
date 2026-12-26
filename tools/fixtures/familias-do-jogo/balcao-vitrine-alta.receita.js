/* balcao-vitrine-alta.receita.js — uma vitrine de duas prateleiras que o jogo não tem, pela família `balcao`. */
import { receitaDoBalcao } from './balcao-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoBalcao({ perfil: 'vitrine-alta' }, { '': 'mod-branco', rodape: 'metal-escuro', base: 'madeira', lado: 'vidro', vidroFrente: 'vidro', prateleira: 'metal-claro' });
