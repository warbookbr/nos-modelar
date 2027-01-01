/* O interior do carro realista no hatch: a cabine tem tudo, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem fica solto
   com as portas em qualquer ângulo, e a receita diz a verdade. O defeito plantado aqui é o que só existe no carro
   sem porta-malas separado, a prateleira que se vê pelo vidro de trás; os outros estão em `realista-interior.test.mjs`.
 * ---
 * defeito: banco, volante, pedal ou painel fora do alcance ou atravessado, peça solta, costura torta, lataria à vista de quem está sentado, forro que bate ao abrir
 *   a porta, prateleira com buraco sob o vidro de trás, vidro opaco, ou contato e forma declarados que a malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista-interior.js, procedural/familias/carro-lowpoly/conferencia-do-interior.js, procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/realista-montagem.js, procedural/familias/carro-lowpoly/provas-do-realista.mjs, procedural/familias/carro-lowpoly/conferencia-do-vao.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-29 o hatch passou a sair realista, depois do sedã
 * prova: procedural/familias/carro-lowpoly/realista-interior-hatch.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { conferirInterior } from './conferencia-do-interior.js';
import { carroRealistaDe } from './index.js';
import { carroDesmentido, comPecas, mexer, receitaDesmentida } from './provas-do-realista.mjs';

const PEDIDO = { construcao: 'interior', perfil: 'hatch' };
it('o interior do carro realista: o hatch serve a quem senta, e nada se atravessa nem fica solto, e a receita dele diz a verdade', () => {
  expect(receitaDesmentida(PEDIDO)).toEqual([]);
  expect(carroDesmentido(PEDIDO)).toEqual([]);
}, 600_000);
it('defeito plantado: um canto da prateleira afundado reprova', () => {
  const carro = carroRealistaDe(PEDIDO);
  const { y } = carro.usoDoInterior.prateleira;
  const { defeitos } = conferirInterior(comPecas(carro, { carroceria: mexer(([a, b, c]) => (a > 200 && Math.abs(b - y) < 3 && c < -1200 ? [a, b - 110, c] : [a, b, c])) }));
  expect(defeitos.join('\n')).toMatch(/^prateleira: \d+ lugares dela/m);
}, 600_000);
