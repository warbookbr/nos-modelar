/* receitas.mjs — duas receitas gerais com o passo `cortarPorPlano`, para a prova que substitui a das peças do jogo: um cilindro de
   12 lados cortado por um plano inclinado pelo centro, ficando com um lado, e um cubo de 1 m cortado em y = 0,4 (o cubo vai de y = 0 a 1), ficando com os dois
   lados como partes nomeadas. Sem objeto de domínio. */

export const umLado = [
  ['cilindro', { origemId: 1, raio: 0.5, altura: 1, lados: 12 }],
  ['cortarPorPlano', { ponto: [0, 0.5, 0], normal: [0.3, 1, 0.2], ficar: 'abaixo', nomes: { abaixo: 'base' } }],
];

export const doisLados = [
  ['cubo', { origemId: 1, larg: 1, alt: 1, prof: 1 }],
  ['cortarPorPlano', { ponto: [0, 0.4, 0], normal: [0, 1, 0], ficar: 'ambos', nomes: { acima: 'superior', abaixo: 'inferior' } }],
];

export const semCorte = [['cilindro', { origemId: 1, raio: 0.5, altura: 1, lados: 12 }]];
