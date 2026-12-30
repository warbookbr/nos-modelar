/* realista-tronco.js — o tronco do nível realista, com o pescoço e a cabeça. O tronco é um miolo preto com o peito, o ventre e os flancos em placas de planos, os colares dos motores de
   ombro e a cintura: o disco sobre o motor, a coluna com o garfo de duas colunas pretas e a carcaça aberta na frente. O peito, as costas, o pescoço e a cabeça têm arquivo próprio.
   Contrato: `tronco(ficha, arranjo)` devolve `{ nome, osso, material, vertices, faces, normais }`, em mm no repouso. */
import { pescocoECabeca } from './realista-tronco-cabeca.js';
import { costas } from './realista-tronco-costas.js';
import { peito } from './realista-tronco-peito.js';
import { LADOS, aro, chapa, cilindro, juntar, loft, parafusos, placa, revolucao } from './realista-tronco-pecas.js';

export function tronco(f, a) {
  const { p, folga: g, motores } = a;
  const meio = [];
  const um = (nome, osso, material, q) => meio.push({ nome, osso, material, ...q });
  cintura(um, p, g, motores.tronco);
  peito(um, p, motores['ombro-inclinar.E']);
  costas(um, p);
  pescocoECabeca(um, f.altura, a);
  return meio;
}

/* a cintura, de baixo para cima: o disco que assenta no motor, a coluna do meio entre as duas colunas do garfo, o disco de cima e a carcaça que cobre atrás e os lados */
function cintura(um, p, g, motor) {
  const de = motor.centro[1] + motor.espessura / 2 + g, c = p.cintura;
  um('disco-da-cintura', 'tronco', 'preto', revolucao([[56, de], [59, de + 2.5], [59, c + 46], [56.5, c + 48]], { eixo: [0, 1, 0], n: 28 }));
  um('aro-da-cintura', 'tronco', 'prata', aro({ centro: [0, c + 50, 0], eixo: [0, 1, 0], raio: 62, dentro: 50, largura: 5, borda: 1.5, n: 28 }));
  um('nucleo-da-cintura', 'tronco', 'preto', revolucao([[23, c + 50], [23, c + 60], [19, c + 63], [19, c + 68], [23, c + 71], [23, c + 82]], { eixo: [0, 1, 0], n: 20 }));
  um('disco-de-cima', 'tronco', 'preto', revolucao([[52, c + 76], [56, c + 79], [56, c + 82], [54, c + 84]], { eixo: [0, 1, 0], n: 28 }));
  /* a saia do disco desce por fora do motor, sem encostar, e fecha a fresta por onde se via através da cintura */
  um('saia-da-cintura', 'tronco', 'preto', revolucao([[50, de + 0.2], [61, de + 0.2], [61, de - 8], [64, de - 6.5], [64, de + 4], [50, de + 4]], { eixo: [0, 1, 0], n: 28, anel: true }));
  /* o garfo: uma coluna larga e lisa de cada lado, que sobe do disco ao peito, com o pino grosso na face da frente */
  const corte = [[c + 49, -26], [c + 49, 43], [c + 56, 43], [c + 80, 35], [c + 80, -26]];
  um('garfo-da-cintura', 'tronco', 'preto', juntar(LADOS.map((s) => chapa(corte, { eixo: 0, de: Math.min(s * 28, s * 50), ate: Math.max(s * 28, s * 50), borda: 3.5 }))));
  um('pinos-do-garfo', 'tronco', 'prata', juntar(LADOS.map((s) => cilindro({ centro: [s * 39, c + 61, 41], eixo: [0, 0, 1], raio: 8, de: -4, ate: 4, borda: 1.6, n: 16 }))));
  um('sextavados-do-garfo', 'tronco', 'preto', juntar(LADOS.map((s) => cilindro({ centro: [s * 39, c + 61, 45], eixo: [0, 0, 1], raio: 3.4, de: -2, ate: 1.2, borda: 0.6, n: 6 }))));
  /* a carcaça é um quarto de volta para cada lado de trás, com a beirada de baixo subindo nas pontas */
  const C = loft([{ h: c + 36, a: 68, b: 68, r: 68 }, { h: c + 92, a: 68, b: 68, r: 68 }]);
  const ponta = (s) => Math.max(0, Math.abs(2 * s - 1) - 0.62) / 0.38;
  um('carenagem-da-cintura', 'tronco', 'prata', placa(C, { u0: 0.22, u1: 0.78, h0: (s) => c + 47 + 18 * ponta(s) ** 2, h1: (s) => c + 82 - 3 * ponta(s) ** 2, fora: 0, grossura: 5, borda: 2.4, n: 14, m: 2 }));
  parafusos(um, 'da-carenagem', 'tronco', [0.25, 0.75].map((u) => ({ centro: C.afastado(u, c + 71, 0), eixo: C.normal(u, c + 71) })), 2.8);
}
