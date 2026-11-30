/* carro-quadrado/lataria/receita/acabamentos.js — acabamentos das portas (coluna do quebra-vento). Os arcos de roda são estampados na própria malha em chapa.js. */
import { m } from './chapa.js';
import { cantoDeCima, yDaBordaDeCima } from './coluna.js';

export function passosAcabamentos(T, porta, proxId) {
  const passos = [];

  /* coluna fina do quebra-vento (ventarola) acompanhando o tumblehome do vidro da porta, em z `z0` a `z1`: o vidro pequeno da frente fica com um terço da largura da janela. A haste vai de borracha a borracha: as pontas ficam `dentroDoVaoMm` para dentro do contorno do vidro (a borracha cobre 4 a 4,5 mm do vidro a partir dele), de modo que entram 0,5 a 1 mm na borracha sem atravessá-la; a de baixo é reta, em y `yPe` + `dentroDoVaoMm`, e a de cima corta na inclinação da frente do vidro (`porta.linhaVidro`). Antes a de baixo começava 2 mm abaixo da borracha, sobre a lataria da porta, e a de cima era reta em y 1.226 e passava por cima da borracha inclinada */
  const qv = T.quebraVento;
  const xVidroPorta = (y) => 772 - ((y - 956) / (1312 - 956)) * (772 - 626);
  /* a ponta de cima segue a borda de cima da frente do vidro, `dentroDoVaoMm` para dentro: na reta da frente ou no arco do canto, que com r 280 já começa em y 1.233 e cobre a haste */
  const canto = cantoDeCima(porta.linhaVidro, ...T.vidros.porta.topo, T.vidros.porta.frente.raioCanto);
  const yCima = (z) => yDaBordaDeCima(canto, z, qv.dentroDoVaoMm);
  for (const [sinal, partePorta] of [[1, 'portaDireita'], [-1, 'portaEsquerda']]) {
    const idQV = proxId();
    const { z0, z1 } = qv;
    const y0 = T.vidros.porta.frente.yPe + qv.dentroDoVaoMm;
    const yz0 = yCima(z0); const yz1 = yCima(z1);
    const fora = (y) => xVidroPorta(y) + 4; const dentro = (y) => xVidroPorta(y) - 9;
    const vQV = [
      [m(sinal * dentro(y0)), m(y0), m(z0)], [m(sinal * fora(y0)), m(y0), m(z0)], [m(sinal * fora(y0)), m(y0), m(z1)], [m(sinal * dentro(y0)), m(y0), m(z1)],
      [m(sinal * dentro(yz0)), m(yz0), m(z0)], [m(sinal * fora(yz0)), m(yz0), m(z0)], [m(sinal * fora(yz1)), m(yz1), m(z1)], [m(sinal * dentro(yz1)), m(yz1), m(z1)],
    ];
    const fBox = sinal > 0
      ? [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]
      : [[3, 2, 1, 0], [4, 5, 6, 7], [1, 5, 4, 0], [2, 6, 5, 1], [3, 7, 6, 2], [0, 4, 7, 3]];
    passos.push(['subdivisao', { origemId: idQV, niveis: 0, vertices: vQV, faces: fBox }]);
    passos.push(['parte', { nome: partePorta, material: 'borrachaVidro', sel: { origem: { op: 'subdivisao', id: idQV } } }]);
  }

  return passos;
}
