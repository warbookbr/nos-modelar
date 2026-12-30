/* Variação do SUV longo realista na tampa de trás: a face comprida que o enxugo deixava, e em que a sombra voltava.
 * ---
 * defeito: chapa da tampa de trás em que a sombra volta 2,93 graus, com limite de 2,5, ou carroceria com face que a bancada recusa por falta de área
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-ondulacao.js, procedural/familias/carro-lowpoly/realista-enxugar.js]
 * camada: lento
 * teto: 500
 * origem: em 2026-12-30, de 60 variações do SUV longo 12 tinham achado, o SUV médio tinha 2 e o curto 3, e o teto de triângulos e os contatos declarados não eram cobrados nelas
 * prova: procedural/familias/carro-lowpoly/realista-variacoes-suvs-tampa.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { conferirRealista } from './conferencia-do-realista.js';
import { carroRealistaDe } from './index.js';
import { malhaDesmentida } from './provas-do-realista.mjs';

const TEMPO = 400_000;
const longo = (medidas) => ({ construcao: 'interior', perfil: 'suv-longo', ...medidas });

it('a sombra não volta atrás na tampa de trás', () => {
  expect(conferirRealista(carroRealistaDe(longo({ farol: 'regua', comprimento: 5116, largura: 2005.7, altura: 1762.3, entreEixos: 0.55916, comprimentoDoTeto: 0.53055, inclinacaoDoParaBrisa: 40.726, alturaDaCintura: 0.57484, diametroPneu: 0.4056 }))).defeitos).toEqual([]);
}, TEMPO);

it('a carroceria não tem face que a bancada recusa, e por isso os contatos dela se medem', () => {
  const pedido = longo({ farol: 'projetores', comprimento: 4586.3, largura: 1850.9, altura: 1687.4, entreEixos: 0.61242, comprimentoDoTeto: 0.57106, inclinacaoDoParaBrisa: 36.084, alturaDaCintura: 0.64963, diametroPneu: 0.44422 });
  expect(malhaDesmentida(pedido, carroRealistaDe(pedido))).toEqual([]);
}, TEMPO);
