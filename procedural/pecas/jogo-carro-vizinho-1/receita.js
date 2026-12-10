/* jogo-carro-vizinho-1 — hatch moderno baixo e vermelho, o carro da vizinha chique 1 (rascunho fora dos gates), pelo gerador carro-lowpoly com a predefinição 'hatch-moderno'.
 * Referencial: y para cima, chão em y = 0, frente em +z. */
import { gerarCarroDaPredefinicao } from '../../../rascunho-jogo/carro-lowpoly/carro-lowpoly.mjs';

export const AJUSTES = { cores: { carroceria: 'vermelho', teto: 'carvao' }, estiloDaRoda: 'liga' };

const receita = { ...gerarCarroDaPredefinicao('hatch-moderno', { nome: 'jogo-carro-vizinho-1', ...AJUSTES }) };
receita.meta = { nome: 'jogo-carro-vizinho-1', desc: 'hatch moderno vermelho de teto escuro, o carro da vizinha chique 1, por carro-lowpoly' };
export default receita;
