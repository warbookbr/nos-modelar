/* O interior do carro realista no SUV curto: a cabine tem tudo, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem fica solto
   com as portas em qualquer ângulo, e a receita diz a verdade. Os defeitos plantados estão em
   `realista-interior.test.mjs` e `realista-interior-suv.test.mjs`.
 * ---
 * defeito: banco, volante, pedal ou painel fora do alcance ou atravessado, peça solta, costura torta, lataria à vista de quem está sentado, forro que bate ao abrir
 *   a porta, prateleira com buraco sob o vidro de trás, vidro opaco, ou contato e forma declarados que a malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista-interior.js, procedural/familias/carro-lowpoly/conferencia-do-interior.js, procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/realista-montagem.js, procedural/familias/carro-lowpoly/provas-do-realista.mjs, procedural/familias/carro-lowpoly/conferencia-do-vao.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-29 o SUV passou a sair realista, depois do hatch
 * prova: procedural/familias/carro-lowpoly/realista-interior-suv-curto.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { carroDesmentido, receitaDesmentida } from './provas-do-realista.mjs';

const PEDIDO = { construcao: 'interior', perfil: 'suv-curto' };
it('o interior do carro realista: o SUV curto serve a quem senta, e nada se atravessa nem fica solto, e a receita dele diz a verdade', () => {
  expect(receitaDesmentida(PEDIDO)).toEqual([]);
  expect(carroDesmentido(PEDIDO)).toEqual([]);
}, 600_000);
