/* Variações dos SUVs realistas nos vidros: a janela que entrava na porta mais do que a bancada aceita, e a fresta em cima da emenda da lente.
 * ---
 * defeito: vidro da janela 0,416 mm dentro da porta que o segura, com limite de 0,4, ou fresta de 3,62 mm onde o ponto medido cai na emenda de dois pedaços da lente
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-luzes.js, procedural/familias/carro-lowpoly/realista-enxugar.js]
 * camada: lento
 * teto: 500
 * origem: em 2026-12-30, de 60 variações do SUV longo 13 tinham achado, o SUV médio tinha 2 e o curto 3, e o teto de triângulos e os contatos declarados não eram cobrados nelas
 * prova: procedural/familias/carro-lowpoly/realista-variacoes-suvs-vidros.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { conferirRealista } from './conferencia-do-realista.js';
import { carroRealistaDe } from './index.js';
import { malhaDesmentida } from './provas-do-realista.mjs';

const TEMPO = 400_000;

it('a janela da porta assenta nela sem entrar mais do que a bancada aceita', () => {
  const pedido = { construcao: 'interior', perfil: 'suv-longo', farol: 'regua', comprimento: 5213.5, largura: 1992.2, altura: 1810.3, entreEixos: 0.57002, comprimentoDoTeto: 0.5578, inclinacaoDoParaBrisa: 39.721, alturaDaCintura: 0.58245, diametroPneu: 0.44533 };
  expect(malhaDesmentida(pedido, carroRealistaDe(pedido))).toEqual([]);
}, TEMPO);

it('a fresta da lanterna tem a largura pedida também na emenda da lente', () => {
  const pedido = { perfil: 'suv', farol: 'refletor', comprimento: 4691.9, largura: 1766.1, altura: 1744.9, entreEixos: 0.61789, comprimentoDoTeto: 0.52213, inclinacaoDoParaBrisa: 45.73, alturaDaCintura: 0.62412, diametroPneu: 0.40711 };
  expect(conferirRealista(carroRealistaDe(pedido)).defeitos).toEqual([]);
}, TEMPO);
