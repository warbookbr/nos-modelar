/* armario-de-tres-faixas.receita.js — variante que o jogo não tem: gaveteiro, portas e cristaleira num móvel só, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'armario-de-tres-faixas' }, { '': 'mod-branco', rodape: 'mod-grafite', gaveta: 'mod-verde', porta: 'mod-cinza', vidro: 'vidro', puxador: 'mod-grafite', tampo: 'mod-madeira' });
