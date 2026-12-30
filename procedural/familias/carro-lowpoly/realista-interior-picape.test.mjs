/* O interior do carro realista na picape: a cabine tem uma fila de bancos, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem
   fica solto com as portas em qualquer ângulo, e a receita diz a verdade. Os outros defeitos plantados estão em `realista-interior.test.mjs`.
 * ---
 * defeito: banco, volante, pedal ou painel fora do alcance ou atravessado, encosto na parede da caçamba, porta de trás sem banco, peça solta, costura torta, lataria à vista de
 *   quem está sentado, forro que bate ao abrir a porta, vidro opaco, ou contato e forma declarados que a malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista-interior.js, procedural/familias/carro-lowpoly/conferencia-do-interior.js, procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/realista-montagem.js, procedural/familias/carro-lowpoly/provas-do-realista.mjs, procedural/familias/carro-lowpoly/conferencia-do-vao.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-30 a picape passou a sair realista, depois dos SUVs
 * prova: procedural/familias/carro-lowpoly/realista-interior-picape.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { carroDesmentido, receitaDesmentida } from './provas-do-realista.mjs';

const PEDIDO = { construcao: 'interior', perfil: 'picape' };
it('o interior do carro realista: a picape de cabine simples, com uma fila de bancos, serve a quem senta, e nada se atravessa nem fica solto, e a receita dela diz a verdade', () => {
  expect(receitaDesmentida(PEDIDO)).toEqual([]);
  expect(carroDesmentido(PEDIDO)).toEqual([]);
}, 600_000);
/* o vizinho 18: o vidro de trás, curvo, perdia o ponto do meio e entrava 0,44 mm na chapa */
it('o interior da picape de cabine simples num tamanho vizinho sai com o vidro de trás fora da chapa', () => {
  expect(carroDesmentido({ ...PEDIDO, comprimento: 4975.9, largura: 1811.5, altura: 1579.2, entreEixos: 0.57299, comprimentoDoTeto: 0.14406, inclinacaoDoParaBrisa: 44.59, alturaDaCintura: 0.66808, diametroPneu: 0.4304 })).toEqual([]);
}, 600_000);
