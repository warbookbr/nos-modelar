/* Variações dos SUVs realistas: o carro acima do teto de triângulos, o teto e os contatos que a prova cobra sem executar a receita, e o banco de trás que saía em três pedaços.
 * ---
 * defeito: carro acima do teto de triângulos ou contato que a receita declara e a malha desmente sem ninguém acusar, ou canto do banco cortado pela caixa da roda, solto no ar, ou ponta de borracha de até 30 mm no vão do vidro de trás do mesmo carro
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-enxugar.js, procedural/familias/carro-lowpoly/realista-interior.js, procedural/familias/carro-lowpoly/realista-vista.js, procedural/familias/carro-lowpoly/provas-do-realista.mjs]
 * camada: lento
 * teto: 500
 * origem: em 2026-12-30, de 60 variações do SUV longo 13 tinham achado, o SUV médio tinha 2 e o curto 3, e o teto de triângulos e os contatos declarados não eram cobrados nelas
 * prova: procedural/familias/carro-lowpoly/realista-variacoes-suvs.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { conferirInterior } from './conferencia-do-interior.js';
import { carroRealistaDe, montagemDoCarro } from './index.js';
import { malhaDesmentida } from './provas-do-realista.mjs';

const TEMPO = 400_000;

it('o SUV longo de pneu grande cabe no teto de triângulos com os contatos que declara, e a prova acusa quem não cabe e quem mente', () => {
  const pedido = { construcao: 'interior', perfil: 'suv-longo', farol: 'refletor', comprimento: 5241.6, largura: 1961.5, altura: 1751.1, entreEixos: 0.61686, comprimentoDoTeto: 0.53317, inclinacaoDoParaBrisa: 36.017, alturaDaCintura: 0.60085, diametroPneu: 0.455 };
  const carro = carroRealistaDe(pedido);
  expect(malhaDesmentida(pedido, carro)).toEqual([]);
  /* as rodas feitas duas vezes no mesmo lugar passam do teto */
  const demais = { corpos: [...carro.corpos, ...carro.corpos.filter((c) => c.parte === 'rodas')] };
  const mentira = ({ contatos, ...m }) => ({ ...m, contatos: [...contatos.slice(1), { ...contatos[0], par: ['bancos', 'rodas'] }] });
  const [faltando] = montagemDoCarro({ detalhe: 'realista', ...pedido }).contatos;
  const achados = malhaDesmentida(pedido, demais, mentira);
  expect(achados).toContainEqual(expect.stringMatching(/triângulos, e o teto é 250000/));
  expect(achados).toContain(`contato não declarado: ${faltando.par.join(' e ')}`);
  expect(achados).toContain('contato declarado que não há: bancos e rodas');
}, TEMPO);

it('o canto do banco de trás que a caixa da roda corta sai dele, e o encosto não baixa por causa do canto', () => {
  const carro = carroRealistaDe({ construcao: 'interior', perfil: 'suv-curto', farol: 'projetores', comprimento: 4096.4, largura: 1797.7, altura: 1875.9, entreEixos: 0.5523, comprimentoDoTeto: 0.53648, inclinacaoDoParaBrisa: 22.679, alturaDaCintura: 0.64465, diametroPneu: 0.44191 });
  expect(conferirInterior(carro).defeitos).toEqual([]);
  /* com o canto contado como pedaço o encosto descia até 1149 mm do chão */
  expect(Math.max(...carro.corpos.find((c) => c.nome === 'bancoDeTras').vertices.map((p) => p[1]))).toBeGreaterThan(1300);
}, TEMPO);
