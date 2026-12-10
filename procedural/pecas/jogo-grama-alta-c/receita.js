/* jogo-grama-alta-c — tufo de grama alta, variante aberta e média (rascunho fora dos gates): lâminas de 300 a 400 mm, mais espalhadas e mais inclinadas. Peça solta, origem na base. Gerador: rascunho-jogo/grama-alta-base.js. */
import { receitaDeGrama } from '../../../rascunho-jogo/grama-alta-base.js';
export const TABELA = { semente: 37, laminas: 23, raio: 170, h_min: 300, h_max: 400, lamina_raio: 20, inclina_min: 12, inclina_max: 28 };
export default receitaDeGrama({ nome: 'jogo-grama-alta-c', desc: 'tufo de grama alta, aberto e médio, 300 a 400 mm', TABELA, variante: 'c, aberta e média' });
