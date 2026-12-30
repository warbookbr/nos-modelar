/* Variações de sedã realista feitas inteiras e passadas por todas as conferências: dois tamanhos do alto. Cada uma é um tamanho que o contrato aceitava e
   saía com defeito, e o nome do caso diz qual era.
 * ---
 * defeito: porta com furo de décimos no nicho da dobradiça, ou banco de trás dentro da parede da cabine, fora dos tamanhos aceitos
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/realista-interior.js, procedural/familias/carro-lowpoly/realista-malha.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-30, de 40 variações de cada sedã, 24 a 37 tinham algum achado, e só os tamanhos aceitos eram conferidos
 * prova: procedural/familias/carro-lowpoly/realista-variacoes-altos.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { carroDesmentido } from './provas-do-realista.mjs';

it.each([
  ['nicho da dobradiça a um fio da borda do miolo: a porta tem um furo só', { construcao: 'interior', perfil: 'alto', farol: 'regua', comprimento: 4371.9, largura: 1966.3, altura: 1742.6, entreEixos: 0.6249, comprimentoDoTeto: 0.31418, inclinacaoDoParaBrisa: 35.007, alturaDaCintura: 0.5814, diametroPneu: 0.42546 }],
  ['pé do banco de trás no plano do lado do piso: os dois não se atravessam', { construcao: 'interior', perfil: 'alto', farol: 'refletor', comprimento: 4827.5, largura: 1887.4, altura: 1932.1, entreEixos: 0.63999, comprimentoDoTeto: 0.31333, inclinacaoDoParaBrisa: 34.7, alturaDaCintura: 0.60935, diametroPneu: 0.39669 }],
])('%s', (_, pedido) => { expect(carroDesmentido(pedido)).toEqual([]); }, 600_000);
