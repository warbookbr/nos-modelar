/* As portas em peças do carro realista no SUV longo: abrem até o fim do curso sem atravessar nada nem chegar a menos de 0,9 mm, e a receita
   feita só com a tabela diz a verdade. O defeito plantado está em `realista-portas.test.mjs`.
 * ---
 * defeito: porta que atravessa a lataria ou a vizinha em algum ângulo, folga abaixo de 0,9 mm, porta furada ou em pedaços, fresta desigual, ou contato e forma
 *   declarados que a malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/conferencia-das-portas.js, procedural/familias/carro-lowpoly/realista-montagem.js, procedural/familias/carro-lowpoly/provas-do-realista.mjs, procedural/familias/carro-lowpoly/conferencia-do-vao.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-29 o SUV passou a sair realista, depois do hatch
 * prova: procedural/familias/carro-lowpoly/realista-portas-suv-longo.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { carroDesmentido, receitaDesmentida } from './provas-do-realista.mjs';

const PEDIDO = { construcao: 'portas', perfil: 'suv-longo' };
it('as portas em peças do carro realista: o SUV longo abre as quatro portas livre, e a receita dele diz a verdade', () => {
  expect(receitaDesmentida(PEDIDO)).toEqual([]);
  expect(carroDesmentido(PEDIDO)).toEqual([]);
}, 600_000);
