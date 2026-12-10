/* jogo-grama-alta-a — tufo de grama alta, variante baixa e densa (rascunho fora dos gates): lâminas de 250 a 330 mm. Peça solta, origem na base. Gerador: rascunho-jogo/grama-alta-base.js. */
import { receitaDeGrama } from '../../../rascunho-jogo/grama-alta-base.js';
export const TABELA = { semente: 11, laminas: 24, raio: 130, h_min: 250, h_max: 330, lamina_raio: 22, inclina_min: 6, inclina_max: 20 };
export default receitaDeGrama({ nome: 'jogo-grama-alta-a', desc: 'tufo de grama alta, baixo e denso, 250 a 330 mm', TABELA, variante: 'a, baixa e densa' });
