/* jogo-carro-n2 — hatch compacto arrumado de duas portas (1.450 mm de altura), azul-escuro, para-choques pretos retos e pneus bons.
 * Receita fina: a forma sai de `gerarCarro` (rascunho-jogo/carro-lowpoly) com a predefinição 'hatch-compacto'. Referencial: y para cima, chão em y = 0, frente em +z. */
import { gerarCarroDaPredefinicao } from '../../../rascunho-jogo/carro-lowpoly/carro-lowpoly.mjs';

export const AJUSTES = { cores: { carroceria: 'azul-escuro' } };

const receita = { ...gerarCarroDaPredefinicao('hatch-compacto', { nome: 'jogo-carro-n2', ...AJUSTES }) };
receita.meta = { nome: 'jogo-carro-n2', desc: 'hatch compacto arrumado, azul-escuro, por carro-lowpoly' };
export default receita;
