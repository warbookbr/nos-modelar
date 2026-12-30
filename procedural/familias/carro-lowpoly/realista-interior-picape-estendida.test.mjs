/* O interior do carro realista na picape estendida: a cabine tem uma fila de bancos e o espaço atrás deles, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem
   fica solto com as portas em qualquer ângulo, e a receita diz a verdade. Os outros defeitos plantados estão em `realista-interior.test.mjs`.
 * ---
 * defeito: banco, volante, pedal ou painel fora do alcance ou atravessado, encosto na parede da caçamba, porta de trás sem banco, peça solta, costura torta, lataria à vista de
 *   quem está sentado, forro que bate ao abrir a porta, vidro opaco, ou contato e forma declarados que a malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista-interior.js, procedural/familias/carro-lowpoly/conferencia-do-interior.js, procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/realista-montagem.js, procedural/familias/carro-lowpoly/provas-do-realista.mjs, procedural/familias/carro-lowpoly/conferencia-do-vao.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-30 a picape passou a sair realista, depois dos SUVs
 * prova: procedural/familias/carro-lowpoly/realista-interior-picape-estendida.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { carroDesmentido, receitaDesmentida } from './provas-do-realista.mjs';

const PEDIDO = { construcao: 'interior', perfil: 'picape-estendida' };
it('o interior do carro realista: a picape de cabine estendida, com uma fila de bancos e o espaço atrás deles, serve a quem senta, e nada se atravessa nem fica solto, e a receita dela diz a verdade', () => {
  expect(receitaDesmentida(PEDIDO)).toEqual([]);
  expect(carroDesmentido(PEDIDO)).toEqual([]);
}, 600_000);
