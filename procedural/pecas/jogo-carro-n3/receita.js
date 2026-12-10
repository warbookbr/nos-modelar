/* jogo-carro-n3 — hatch moderno (1.400 mm de altura): para-brisa deitado, cintura alta, vidros finos, faróis rasgados, branco-quente com o teto em carvão.
 * Receita fina: a forma sai de `gerarCarro` (rascunho-jogo/carro-lowpoly) com a predefinição 'hatch-moderno'. Referencial: y para cima, chão em y = 0, frente em +z. */
import { gerarCarroDaPredefinicao } from '../../../rascunho-jogo/carro-lowpoly/carro-lowpoly.mjs';

export const AJUSTES = { cores: { carroceria: 'branco-quente', teto: 'carvao' } };

const receita = { ...gerarCarroDaPredefinicao('hatch-moderno', { nome: 'jogo-carro-n3', ...AJUSTES }) };
receita.meta = { nome: 'jogo-carro-n3', desc: 'hatch moderno branco-quente com teto carvão, por carro-lowpoly' };
export default receita;
