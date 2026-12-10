/* jogo-grama-alta-b — tufo de grama alta, variante alta e esguia (rascunho fora dos gates): lâminas de 360 a 450 mm. Peça solta, origem na base. Gerador: rascunho-jogo/grama-alta-base.js. */
import { receitaDeGrama } from '../../../rascunho-jogo/grama-alta-base.js';
export const TABELA = { semente: 23, laminas: 21, raio: 100, h_min: 360, h_max: 450, lamina_raio: 18, inclina_min: 4, inclina_max: 14 };
export default receitaDeGrama({ nome: 'jogo-grama-alta-b', desc: 'tufo de grama alta, alto e esguio, 360 a 450 mm', TABELA, variante: 'b, alta e esguia' });
