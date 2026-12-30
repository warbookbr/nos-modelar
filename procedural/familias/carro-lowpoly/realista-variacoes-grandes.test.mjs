/* Variações de sedã realista feitas inteiras e passadas por todas as conferências: o grande, o baixo comprido e o base. Cada uma é um tamanho que o contrato aceitava e
   saía com defeito, e o nome do caso diz qual era.
 * ---
 * defeito: borracha que encosta na porta fechada, face da lataria a mais de 1,5 mm da chapa, moldura da grade fora dela, ou costura cortada pela caixa da roda, fora dos tamanhos aceitos
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/realista-interior.js, procedural/familias/carro-lowpoly/realista-malha.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-30, de 40 variações de cada sedã, 24 a 37 tinham algum achado, e só os tamanhos aceitos eram conferidos
 * prova: procedural/familias/carro-lowpoly/realista-variacoes-grandes.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { carroDesmentido } from './provas-do-realista.mjs';

it.each([
  ['chapa de duas curvas na quina de trás da porta: a borracha do batente não encosta nela', { construcao: 'interior', perfil: 'grande', farol: 'projetores', comprimento: 5280.5, largura: 1962.5, altura: 1460.8, entreEixos: 0.58788, comprimentoDoTeto: 0.28208, inclinacaoDoParaBrisa: 48.712, alturaDaCintura: 0.67866, diametroPneu: 0.44256 }],
  ['face da lataria longe da chapa depois do corte, e moldura da grade além dela: as duas ficam na chapa', { construcao: 'interior', perfil: 'baixo', farol: 'refletor', comprimento: 4617.6, largura: 1887.4, altura: 1201.1, entreEixos: 0.63999, comprimentoDoTeto: 0.31333, inclinacaoDoParaBrisa: 59.486, alturaDaCintura: 0.62967, diametroPneu: 0.51569 }],
  ['caixa da roda por cima do encosto de trás: a costura acaba antes dela', { construcao: 'interior', perfil: 'base', farol: 'refletor', comprimento: 3844.2, largura: 1632.3, altura: 1404.8, entreEixos: 0.58513, comprimentoDoTeto: 0.31667, inclinacaoDoParaBrisa: 53.709, alturaDaCintura: 0.62581, diametroPneu: 0.45046 }],
])('%s', (_, pedido) => { expect(carroDesmentido(pedido)).toEqual([]); }, 600_000);
