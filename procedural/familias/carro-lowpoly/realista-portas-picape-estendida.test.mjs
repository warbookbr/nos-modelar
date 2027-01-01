/* As portas em peças do carro realista na picape estendida: abrem até o fim do curso sem atravessar nada nem chegar a menos de 0,9 mm, e a receita
   feita só com a tabela diz a verdade. O defeito plantado está em `realista-portas.test.mjs`.
 * ---
 * defeito: porta que atravessa a lataria ou a vizinha em algum ângulo, folga abaixo de 0,9 mm, porta furada ou em pedaços, fresta desigual, caçamba tampada ou furada, ou
 *   contato e forma declarados que a malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/realista-cacamba.js, procedural/familias/carro-lowpoly/conferencia-das-portas.js, procedural/familias/carro-lowpoly/realista-montagem.js, procedural/familias/carro-lowpoly/provas-do-realista.mjs, procedural/familias/carro-lowpoly/conferencia-do-vao.js, procedural/familias/carro-lowpoly/conferencia-da-cacamba.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-30 a picape passou a sair realista, depois dos SUVs
 * prova: procedural/familias/carro-lowpoly/realista-portas-picape-estendida.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { carroDesmentido, receitaDesmentida } from './provas-do-realista.mjs';

const PEDIDO = { construcao: 'portas', perfil: 'picape-estendida' };
it('as portas em peças do carro realista: a picape de cabine estendida abre as duas portas livre, e a receita dela diz a verdade', () => {
  expect(receitaDesmentida(PEDIDO)).toEqual([]);
  expect(carroDesmentido(PEDIDO)).toEqual([]);
}, 600_000);
