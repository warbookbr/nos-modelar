/* Variações de sedã realista feitas inteiras e passadas por todas as conferências: o baixo e o compacto. Cada uma é um tamanho que o contrato aceitava e
   saía com defeito, e o nome do caso diz qual era.
 * ---
 * defeito: parede do vão que some, fita, miolo ou coluna de porta que raspam ao abrir, pé do retrovisor que encosta na porta, vidro que vira com o teto, ou banco de trás dentro da parede, fora dos tamanhos aceitos
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/realista-interior.js, procedural/familias/carro-lowpoly/realista-malha.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-30, de 40 variações de cada sedã, 24 a 37 tinham algum achado, e só os tamanhos aceitos eram conferidos
 * prova: procedural/familias/carro-lowpoly/realista-variacoes-baixos.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { carroDesmentido } from './provas-do-realista.mjs';

it.each([
  ['carro baixo de volta de para-lama junto da porta: o vão tem parede, a fita e a coluna abrem livres, e o pé do retrovisor não vara o triângulo', { construcao: 'interior', perfil: 'baixo', farol: 'projetores', comprimento: 4136.9, largura: 1843.1, altura: 1191.2, entreEixos: 0.65152, comprimentoDoTeto: 0.29452, inclinacaoDoParaBrisa: 61.295, alturaDaCintura: 0.60018, diametroPneu: 0.51647 }],
  ['vidro de trás quase em pé: o alto dele acaba antes da volta do teto, e o alto da porta gira livre', { construcao: 'interior', perfil: 'compacto', farol: 'refletor', comprimento: 3172.4, largura: 1563, altura: 1434.5, entreEixos: 0.62591, comprimentoDoTeto: 0.3412, inclinacaoDoParaBrisa: 53.709, alturaDaCintura: 0.62581, diametroPneu: 0.41232 }],
  ['pé do banco de trás na parede atrás dele: os dois não se atravessam', { construcao: 'interior', perfil: 'compacto', farol: 'regua', comprimento: 3267.3, largura: 1489.6, altura: 1502.4, entreEixos: 0.65083, comprimentoDoTeto: 0.30478, inclinacaoDoParaBrisa: 53.493, alturaDaCintura: 0.68388, diametroPneu: 0.37275 }],
])('%s', (_, pedido) => { expect(carroDesmentido(pedido)).toEqual([]); }, 600_000);
