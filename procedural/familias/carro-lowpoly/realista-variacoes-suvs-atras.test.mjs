/* Variações do SUV longo realista no vidro de trás, que entrava na chapa, e nas faces compridas e finas da carroceria.
 * ---
 * defeito: vidro de trás 0,422 mm dentro da chapa, com limite de 0,4, ou face de 2,9 mm de comprido e sem área, com a qual os contatos da carroceria não se medem
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-enxugar.js]
 * camada: lento
 * teto: 500
 * origem: em 2026-12-30, de 60 variações do SUV longo 13 tinham achado, o SUV médio tinha 2 e o curto 3, e o teto de triângulos e os contatos declarados não eram cobrados nelas
 * prova: procedural/familias/carro-lowpoly/realista-variacoes-suvs-atras.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { carroRealistaDe } from './index.js';
import { malhaDesmentida } from './provas-do-realista.mjs';

it.each([
  ['o vidro de trás assenta na chapa sem entrar mais do que a bancada aceita', { farol: 'regua', comprimento: 5138.5, largura: 1835.1, altura: 1876, entreEixos: 0.61149, comprimentoDoTeto: 0.55188, inclinacaoDoParaBrisa: 36.302, alturaDaCintura: 0.64664, diametroPneu: 0.44514 }],
  ['a face fina de 2,9 mm sai da carroceria', { farol: 'refletor', comprimento: 5236, largura: 1804, altura: 1796.6, entreEixos: 0.61321, comprimentoDoTeto: 0.56392, inclinacaoDoParaBrisa: 40.733, alturaDaCintura: 0.58264, diametroPneu: 0.41276 }],
])('%s', (_, medidas) => {
  const pedido = { construcao: 'interior', perfil: 'suv-longo', ...medidas };
  expect(malhaDesmentida(pedido, carroRealistaDe(pedido))).toEqual([]);
}, 400_000);
