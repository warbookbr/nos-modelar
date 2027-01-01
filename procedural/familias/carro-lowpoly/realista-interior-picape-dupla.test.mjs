/* O interior do carro realista na picape dupla: a cabine tem duas filas de bancos, uma pessoa senta e dirige, ninguém vê a lataria de dentro, nada se atravessa nem
   fica solto com as portas em qualquer ângulo, e a receita diz a verdade. Os outros defeitos plantados estão em `realista-interior.test.mjs`.
 * ---
 * defeito: banco, volante, pedal ou painel fora do alcance ou atravessado, encosto na parede da caçamba, porta de trás sem banco, peça solta, costura torta, lataria à vista de
 *   quem está sentado, forro que bate ao abrir a porta, vidro opaco, ou contato e forma declarados que a malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista-interior.js, procedural/familias/carro-lowpoly/conferencia-do-interior.js, procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/realista-montagem.js, procedural/familias/carro-lowpoly/provas-do-realista.mjs, procedural/familias/carro-lowpoly/conferencia-do-vao.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-30 a picape passou a sair realista, depois dos SUVs
 * prova: procedural/familias/carro-lowpoly/realista-interior-picape-dupla.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { conferirInterior } from './conferencia-do-interior.js';
import { carroRealistaDe } from './index.js';
import { carroDesmentido, receitaDesmentida } from './provas-do-realista.mjs';

const PEDIDO = { construcao: 'interior', perfil: 'picape-dupla' };
it('o interior do carro realista: a picape de cabine dupla, com duas filas de bancos, serve a quem senta, e nada se atravessa nem fica solto, e a receita dela diz a verdade', () => {
  expect(receitaDesmentida(PEDIDO)).toEqual([]);
  expect(carroDesmentido(PEDIDO)).toEqual([]);
}, 600_000);
it('defeito plantado: o carro de quatro portas que diz não ter banco de trás, o que o perdeu, o de encosto na parede e o de degrau na parede reprovam', () => {
  const carro = carroRealistaDe(PEDIDO);
  const semBanco = { ...carro, corpos: carro.corpos.filter((c) => c.nome !== 'bancoDeTras'), usoDoInterior: { ...carro.usoDoInterior, costuras: {}, encostoAParede: 2 } };
  expect(conferirInterior(semBanco).defeitos.join()).toMatch(/devia ter banco de trás, e não tem.*encostoAParede é 2/s);
  /* um bloco de 200 por 40 mm pendurado na parede de trás: a face de baixo dele */
  const [z, y] = [carro.esqueleto.baseTampa[0] + 60, carro.esqueleto.A.yCintura - 100];
  const comDegrau = (c) => { const n = c.vertices.length; return c.nome === 'carroceria' ? { ...c, vertices: [...c.vertices, [100, y, z], [300, y, z], [300, y, z + 40], [100, y, z + 40]], triangulos: [...c.triangulos, [n, n + 1, n + 2], [n, n + 2, n + 3]], etiquetas: [...c.etiquetas, { material: 'plastico' }, { material: 'plastico' }] } : c; };
  expect(conferirInterior({ ...carro, corpos: carro.corpos.map(comDegrau) }).defeitos.join()).toMatch(/degrau pendurado embaixo do vidro de trás/);
  expect(conferirInterior({ ...semBanco, usoDoInterior: { ...semBanco.usoDoInterior, semBancoDeTras: true } }).defeitos.join()).toMatch(/há porta de trás e nenhum banco/);
}, 600_000);
