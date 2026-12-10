/* jogo-carro-vizinho-2 — sedã clássico lilás, o carro da vizinha chique 2 (rascunho fora dos gates), pelo gerador carro-lowpoly com a predefinição 'sedan-classico'.
 * Referencial: y para cima, chão em y = 0, frente em +z. */
import { gerarCarroDaPredefinicao } from '../../../rascunho-jogo/carro-lowpoly/carro-lowpoly.mjs';

export const AJUSTES = { cores: { carroceria: 'lilas' }, rodaLados: 12 };

const receita = { ...gerarCarroDaPredefinicao('sedan-classico', { nome: 'jogo-carro-vizinho-2', ...AJUSTES }) };
receita.meta = { nome: 'jogo-carro-vizinho-2', desc: 'sedã clássico lilás, o carro da vizinha chique 2, por carro-lowpoly' };
export default receita;
