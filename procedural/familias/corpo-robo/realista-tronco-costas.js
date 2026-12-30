/* realista-tronco-costas.js — as costas do tronco realista, em três degraus: a placa de fundo, o dorso em trapézio largo nos ombros, com a grelha de ventilação no alto, e o módulo da
   bateria, que é o degrau de baixo dele, com as aletas de calor e a barra do fecho. Um cabo só, com conector, sai por baixo do módulo e entra num prensa-cabo da carenagem da cintura. */
import { facetada, naGrade } from './realista-tronco-facetas.js';
import { secoesDoTronco } from './realista-tronco-peito.js';
import { LINHA } from './realista-solidos.js';
import { cilindro, fio, juntar, parafusos } from './realista-tronco-pecas.js';

const ATRAS = [0, 0, -1];

export function costas(um, p) {
  const c = p.cintura, o = p.ombro, S = secoesDoTronco(p);
  const fundo = (h, k) => { const q = S(h), s = Math.sign(k), a = Math.abs(k); return [s * (a <= 1 ? q.xb * a : q.xb + (q.xs - q.xb) * (a - 1) * 0.94), h, -(a <= 1 ? q.zb : q.zb - (q.zb - q.zc) * (a - 1) * 0.94)]; };
  const base = [-2, -1, 1, 2].map((k) => [c + 86, c + 140, o - 18, o + 26, o + (Math.abs(k) > 1 ? 40 : 50)].map((h) => fundo(h, k)));
  um('placa-das-costas', 'tronco', 'prata', facetada(base, { fora: ATRAS, grossura: 8, raio: 2.6 }));
  parafusos(um, 'das-costas', 'tronco', [[0.3, 3.5], [2.7, 3.5], [0.3, 0.4], [2.7, 0.4]].map(([i, j]) => naGrade(base, i, j, ATRAS)), 3);

  /* o dorso: o primeiro degrau, com as duas abas inclinadas */
  const no = (h, x, sai) => [x, h, -(S(h).zb + sai)];
  const linhas = [[c + 128, 34], [o - 18, 52], [o + 26, 64], [o + 41, 52]];
  const dorso = [-1, -0.68, 0.68, 1].map((k) => linhas.map(([h, w]) => no(h, k * w, Math.abs(k) === 1 ? 6 : 18)));
  /* a emenda escura em volta do degrau */
  um('junta-do-dorso', 'tronco', 'preto', facetada([-1, 1].map((k) => linhas.map(([h, w], j) => no(h + (j === 0 ? -LINHA.largura : j === 3 ? LINHA.largura : 0), k * (w + LINHA.largura), 2))), { fora: ATRAS, grossura: 5, raio: 1.4 }));
  um('dorso', 'tronco', 'prata', facetada(dorso, { fora: ATRAS, grossura: 19, raio: 2.8 }));
  parafusos(um, 'do-dorso', 'tronco', [[1.12, 2.55], [1.88, 2.55]].map(([i, j]) => naGrade(dorso, i, j, ATRAS)), 3);

  /* a grelha: a boca escura e as lâminas atravessadas */
  const boca = (h0, h1, w, sai) => [-w, w].map((x) => [h0, h1].map((h) => no(h, x, sai)));
  um('boca-da-grelha', 'tronco', 'preto', facetada(boca(o - 20, o + 24, 40, 20), { fora: ATRAS, grossura: 4, raio: 1.6 }));
  um('laminas-da-grelha', 'tronco', 'prata', juntar([0, 1, 2].map((i) => facetada(boca(o - 14 + i * 12.5, o - 9.5 + i * 12.5, 35, 22.5), { fora: ATRAS, grossura: 3.5, raio: 1 }))));

  /* o módulo da bateria, o segundo degrau: desliza para baixo e sai */
  const perfilDoModulo = [[c + 99, 21, 38], [c + 112, 32, 45], [c + 172, 32, 47], [c + 188, 22, 43]];
  const mod = [-1, -0.76, 0.76, 1].map((k) => perfilDoModulo.map(([h, sai, w]) => no(h, k * w, Math.abs(k) === 1 ? sai - 10 : sai)));
  um('junta-do-modulo', 'tronco', 'preto', facetada([-1, 1].map((k) => perfilDoModulo.map(([h, , w], j) => no(h + (j === 0 ? -LINHA.largura : j === 3 ? LINHA.largura : 0), k * (w + LINHA.largura), 14))), { fora: ATRAS, grossura: 14, raio: 1.6 }));
  um('modulo-da-bateria', 'tronco', 'prata', facetada(mod, { fora: ATRAS, grossura: 16, raio: 2.8 }));
  /* as aletas que tiram o calor da bateria e, embaixo delas, a barra do fecho, que se puxa para soltar o módulo */
  const aleta = (h0, h1, w, sai) => [-w, w].map((x) => [h0, h1].map((h) => no(h, x, sai)));
  um('aletas-da-bateria', 'tronco', 'preto', juntar([0, 1, 2].map((i) => facetada(aleta(c + 141 + i * 11, c + 146 + i * 11, 28, 35.5), { fora: ATRAS, grossura: 5, raio: 1.2 }))));
  um('fecho-da-bateria', 'tronco', 'borracha', facetada(aleta(c + 113, c + 125, 17, 37), { fora: ATRAS, grossura: 6, raio: 2 }));
  parafusos(um, 'do-modulo', 'tronco', [-1, 1].map((s) => naGrade(mod, s > 0 ? 1.93 : 1.07, 1.1, ATRAS)), 2.6);

  /* o cabo de força: conector no fundo do módulo, o cabo e o prensa-cabo na carenagem da cintura */
  const z = -(S(c + 101).zb + 13), x = 22;
  um('conector-do-cabo', 'tronco', 'preto', cilindro({ centro: [x, c + 98, z], eixo: [0, 1, 0], raio: 8, de: -9, ate: 6, borda: 1.6, n: 16 }));
  um('porca-do-conector', 'tronco', 'prata', cilindro({ centro: [x, c + 88, z], eixo: [0, 1, 0], raio: 6.6, de: -3.5, ate: 3, borda: 1, n: 10 }));
  um('cabo-da-bateria', 'tronco', 'borracha', fio([[x, c + 87, z], [x + 2, c + 75, z - 5], [x + 5, c + 63, z + 2], [30, c + 60, -66]], 5.2, { lados: 8, passos: 4 }));
  um('prensa-do-cabo', 'tronco', 'preto', cilindro({ centro: [30, c + 60, -63], eixo: [0.42, 0, -0.91], raio: 8, de: -4, ate: 8, borda: 1.5, n: 16 }));
}
