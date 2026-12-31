/* Variação do SUV curto realista na entrada de ar, cuja moldura deixava uma lâmina dentro da lataria.
 * ---
 * defeito: moldura da entrada de ar 0,548 mm dentro da lataria, numa lâmina de 250 mm rente ao pé do para-choque, com limite de 0,4
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-enxugar.js]
 * camada: lento
 * teto: 500
 * origem: em 2026-12-30, de 60 variações do SUV longo 13 tinham achado, o SUV médio tinha 2 e o curto 3, e o teto de triângulos e os contatos declarados não eram cobrados nelas
 * prova: procedural/familias/carro-lowpoly/realista-variacoes-suvs-entrada.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { carroRealistaDe } from './index.js';
import { malhaDesmentida } from './provas-do-realista.mjs';

it('a moldura da entrada de ar assenta na lataria sem lâmina dentro dela', () => {
  const pedido = { construcao: 'interior', perfil: 'suv-curto', farol: 'refletor', comprimento: 3735.2, largura: 1831.9, altura: 1793.6, entreEixos: 0.62279, comprimentoDoTeto: 0.57271, inclinacaoDoParaBrisa: 25.115, alturaDaCintura: 0.65933, diametroPneu: 0.39803 };
  expect(malhaDesmentida(pedido, carroRealistaDe(pedido))).toEqual([]);
}, 400_000);
