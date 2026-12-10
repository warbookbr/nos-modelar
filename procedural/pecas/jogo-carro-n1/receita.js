/* jogo-carro-n1 — perua quadrada velha de duas portas (4.050 mm de comprimento, 1.620 de largura, 1.390 de altura, entre-eixos 2.360, pneu de 580): branco-quente, um para-lama
 * dianteiro azul-escuro e saliente, bagageiro de teto, para-choque dianteiro caído, faróis amarelos.
 * Receita fina: a forma sai de `gerarCarro` (rascunho-jogo/carro-lowpoly) com a predefinição 'perua-quadrada' e o perfil lateral lido da prancha do carro-quadrado.
 * Confira com `node rascunho-jogo/conferir-lateral.mjs procedural/pecas/jogo-carro-n1/receita.js procedural/pecas/carro-quadrado/referencias/lateral.prancha.mjs`.
 * Referencial: y para cima, chão em y = 0, frente em +z. */
import { gerarCarroDaPredefinicao } from '../../../rascunho-jogo/carro-lowpoly/carro-lowpoly.mjs';
import { ESPEC as lateral } from '../carro-quadrado/referencias/lateral.prancha.mjs';

export const AJUSTES = {
  pranchaLateral: lateral,
  paraChoqueFrenteGiro: -4,
  extras: {
    paraLamas: { saliencia: 40, quais: ['frenteDir'], cor: 'azul-escuro' },
    bagageiro: { x: 380 },
  },
  cores: { carroceria: 'branco-quente', vidros: 'carvao', paraChoques: 'carvao', pneus: 'carvao', aros: 'cinza-cubo', farois: 'branco-quente', lanternas: 'vermelho' },
};

const receita = { ...gerarCarroDaPredefinicao('perua-quadrada', { nome: 'jogo-carro-n1', ...AJUSTES }) };
receita.meta = { nome: 'jogo-carro-n1', desc: 'perua quadrada velha de duas portas, branco-quente, para-lama azul, bagageiro e para-choque torto, por carro-lowpoly' };
export default receita;
