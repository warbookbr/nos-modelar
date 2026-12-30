/* A picape de cabine estendida realista inteira: os três faróis passam nas conferências da chapa e da caçamba, e a receita feita só com a tabela diz a
   verdade. Os defeitos plantados da caçamba estão em `realista-picape.test.mjs`.
 * ---
 * defeito: caçamba tampada, furada, com o fundo à vista ou de borda sem espessura, tampa de trás amassada ou sem linha, chapa ondulada, peça solta ou cruzada, carro
 *   fora da medida, ou contato e forma declarados que a malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-cacamba.js, procedural/familias/carro-lowpoly/realista-campo.js, procedural/familias/carro-lowpoly/conferencia-da-cacamba.js, procedural/familias/carro-lowpoly/conferencia-do-realista.js, procedural/familias/carro-lowpoly/provas-do-realista.mjs]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-30 a picape passou a sair realista, depois dos SUVs
 * prova: procedural/familias/carro-lowpoly/realista-picape-estendida.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { carroDesmentido, receitaDesmentida } from './provas-do-realista.mjs';

it.each(['projetores', 'refletor', 'regua'])('a picape de cabine estendida realista: com o farol %s a chapa e a caçamba passam, e a receita diz a verdade', (farol) => {
  expect(carroDesmentido({ perfil: 'picape-estendida', farol })).toEqual([]);
  if (farol === 'regua') expect(receitaDesmentida({ perfil: 'picape-estendida', farol })).toEqual([]);
}, 600_000);
