/* Variações do SUV longo realista: a porta da frente que raspava ao abrir, e a borda dela à vista de quem senta atrás.
 * ---
 * defeito: porta que passa a 0,72 mm da borracha no pé da coluna do para-brisa, ponteira do escapamento funda demais na carroceria, ou borda da cor da lataria à vista por trás da coluna do meio
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/realista-vista.js]
 * camada: lento
 * teto: 500
 * origem: em 2026-12-30, de 60 variações do SUV longo 13 tinham achado, o SUV médio tinha 2 e o curto 3, e o teto de triângulos e os contatos declarados não eram cobrados nelas
 * prova: procedural/familias/carro-lowpoly/realista-variacoes-suvs-longos.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { conferirInterior } from './conferencia-do-interior.js';
import { conferirPortas } from './conferencia-das-portas.js';
import { carroRealistaDe } from './index.js';
import { malhaDesmentida } from './provas-do-realista.mjs';

const TEMPO = 400_000;
const longo = (medidas) => ({ construcao: 'interior', perfil: 'suv-longo', ...medidas });

it('a borda inclinada da porta da frente abre longe da borracha, e a ponteira entra na carroceria só o que a bancada aceita', () => {
  const pedido = longo({ farol: 'refletor', comprimento: 4583.4, largura: 1975.9, altura: 1744.5, entreEixos: 0.6065, comprimentoDoTeto: 0.56009, inclinacaoDoParaBrisa: 36.161, alturaDaCintura: 0.58337, diametroPneu: 0.44056 });
  const carro = carroRealistaDe(pedido);
  expect(conferirPortas(carro).defeitos).toEqual([]);
  expect(malhaDesmentida(pedido, carro)).toEqual([]);
}, TEMPO);

it('quem senta atrás não vê a cor da lataria na borda da porta da frente', () => {
  const carro = carroRealistaDe(longo({ farol: 'projetores', comprimento: 5194.8, largura: 1860.9, altura: 1794, entreEixos: 0.58564, comprimentoDoTeto: 0.55776, inclinacaoDoParaBrisa: 36.011, alturaDaCintura: 0.60943, diametroPneu: 0.41076 }));
  expect(conferirInterior(carro).defeitos).toEqual([]);
}, TEMPO);
