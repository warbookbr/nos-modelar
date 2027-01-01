/* Variações de sedã realista feitas inteiras e passadas por todas as conferências: dois em que a cabine corta o banco de trás. Cada uma é um tamanho que o contrato aceitava e
   saía com defeito, e o nome do caso diz qual era.
 * ---
 * defeito: costura do encosto cortada pela caixa da roda, ou pé do banco de trás dentro da parede da cabine, fora dos tamanhos aceitos
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/realista-interior.js, procedural/familias/carro-lowpoly/realista-malha.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-30, de 40 variações de cada sedã, 24 a 37 tinham algum achado, e só os tamanhos aceitos eram conferidos
 * prova: procedural/familias/carro-lowpoly/realista-variacoes-cabine.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { carroDesmentido } from './provas-do-realista.mjs';

it.each([
  ['caixa da roda por cima do encosto de trás: a costura acaba antes dela', { construcao: 'interior', perfil: 'base', farol: 'refletor', comprimento: 3844.2, largura: 1632.3, altura: 1404.8, entreEixos: 0.58513, comprimentoDoTeto: 0.31667, inclinacaoDoParaBrisa: 53.709, alturaDaCintura: 0.62581, diametroPneu: 0.45046 }],
  ['pé do banco de trás na parede atrás dele: os dois não se atravessam', { construcao: 'interior', perfil: 'compacto', farol: 'regua', comprimento: 3267.3, largura: 1489.6, altura: 1502.4, entreEixos: 0.65083, comprimentoDoTeto: 0.30478, inclinacaoDoParaBrisa: 53.493, alturaDaCintura: 0.68388, diametroPneu: 0.37275 }],
])('%s', (_, pedido) => { expect(carroDesmentido(pedido)).toEqual([]); }, 600_000);
