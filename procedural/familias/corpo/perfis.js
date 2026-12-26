/* perfis.js — os corpos, como dados dos tubos de `tubos.js`, em milímetro, sobre o esqueleto `palito-humanoide` de 1,80 m. A roupa é cor e volume do próprio corpo:
   a seção e o tubo com `soPerto` saem da versão de longe. Cada junta que dobra muito tem um anel de cada lado, a cerca de um terço do raio; a barra da manga e a da calça são dois anéis no mesmo lugar, o de fora mais largo. */
import { ESQUELETO_DO_CORPO } from './esqueleto.js';
import { ROSTOS } from './rostos.js';

const s = (osso, em, largura, frente, tras, resto = {}) => ({ osso, em, largura, frente, tras, ...resto });

function tronco() {
  return {
    id: 'tronco', lados: 16, ossos: ['quadril', 'lombar', 'torax', 'pescoco', 'cabeca'], ponta: [0, 1800, 10], frente: [0, 0, 1], lado: [1, 0, 0], incha: 6,
    rigidoInteiro: ['cabeca'], inicio: { divide: { meio: 3, desce: 8 } },
    secoes: [
      s('quadril', -0.42, 162, 92, 112, { sobe: 72, zona: 'calca' }),
      s('quadril', 0.32, 159, 96, 114, { sobe: 38, zona: 'calca' }),
      s('lombar', 0, 146, 94, 96, { sobe: 8, zona: 'calca', soPerto: true }),
      s('lombar', 0.14, 147, 98, 96, { zona: 'camisa' }),
      s('lombar', 0.55, 139, 95, 88, { zona: 'camisa' }),
      s('torax', 0.02, 144, 100, 94, { zona: 'camisa' }),
      s('torax', 0.26, 154, 110, 104, { zona: 'camisa', soPerto: true }),
      s('torax', 0.5, 160, 114, 110, { quina: 2.3, zona: 'camisa', marca: 'axila' }),
      s('torax', 0.71, 152, 103, 110, { quina: 2.3, zona: 'camisa' }),
      s('torax', 0.92, 116, 72, 92, { sobe: 20, zona: 'camisa', marca: 'alto-do-ombro' }),
      s('pescoco', 0.18, 74, 50, 66, { desloca: [0, 2], empina: -12, zona: 'pele' }),
      s('pescoco', 0.6, 56, 48, 60, { desloca: [0, 6], empina: -10, zona: 'pele' }),
      s('cabeca', -0.02, 54, 48, 66, { desloca: [0, 8], empina: -8, zona: 'pele' }),
      s('cabeca', 0.05, 54, 84, 78, { empina: -12, quina: 2.6, zona: 'pele' }),
      s('cabeca', 0.2, 64, 91, 90, { quina: 2.3, zona: 'pele' }),
      s('cabeca', 0.37, 71, 93, 98, { quina: 2.2, zona: 'pele' }),
      s('cabeca', 0.42, 73, 94, 99, { quina: 2.2, zona: 'pele' }),
      s('cabeca', 0.58, 75, 91, 101, { quina: 2.3, zona: 'pele' }),
      s('cabeca', 0.69, 76, 96, 101, { quina: 2.3, zona: 'pele' }),
      s('cabeca', 0.82, 71, 86, 93, { zona: 'cabelo' }),
      s('cabeca', 0.94, 48, 56, 62, { zona: 'cabelo' }),
    ],
    pintas: [{ aneis: [14, 17], lados: [5, 11], zona: 'cabelo' }, { aneis: [17, 19], lados: [4, 12], zona: 'cabelo' }],
  };
}
function braco() {
  return {
    id: 'braco', suaviza: 0, transicoes: { 'antebraco.E': 0.6 }, lados: 12, espelha: true, raiz: 'torax', ossos: ['ombro.E', 'braco.E', 'antebraco.E', 'mao.E'], ponta: [690, 950, 0], frente: [0, 0, 1], lado: [1, 0, 0], incha: 3,
    inicio: { janela: { tubo: 'tronco', aneis: ['axila', 'alto-do-ombro'], lados: [2, 6] } },
    secoes: [
      s('braco.E', 0.02, 50, 57, 59, { desloca: [-3, 0], pesos: { 'meio-braco.E': 1 }, zona: 'camisa' }),
      s('braco.E', 0.27, 54, 56, 58, { pesos: { 'braco.E': 1 }, zona: 'camisa' }),
      s('braco.E', 0.5, 53, 53, 54, { zona: 'camisa' }),
      s('braco.E', 0.505, 44, 45, 46, { zona: 'pele' }),
      s('braco.E', 0.8, 39, 41, 41, { zona: 'pele' }),
      s('braco.E', 0.95, 38, 41, 41, { zona: 'pele' }),
      s('antebraco.E', 0.055, 38, 41, 41, { zona: 'pele' }),
      s('antebraco.E', 0.2, 41, 43, 42, { zona: 'pele' }),
      s('antebraco.E', 0.55, 34, 38, 37, { zona: 'pele', soPerto: true }),
      s('antebraco.E', 0.9, 24, 30, 29, { zona: 'pele' }),
      s('mao.E', 0.05, 21, 33, 30, { quina: 2.6, zona: 'pele', marca: 'polegar-de' }),
      s('mao.E', 0.3, 19, 43, 39, { quina: 3, zona: 'pele', marca: 'polegar-ate' }),
      s('mao.E', 0.55, 17, 43, 41, { quina: 3, zona: 'pele', soPerto: true }),
      s('mao.E', 0.8, 14, 39, 38, { quina: 3, desloca: [-5, 0], zona: 'pele', soPerto: true }),
      s('mao.E', 1.02, 9, 31, 31, { quina: 3, desloca: [-13, 0], zona: 'pele' }),
    ],
  };
}
const polegar = () => ({
  id: 'polegar', soPerto: true, lados: 6, espelha: true, ossos: ['mao.E'], de: [604, 1034, 40], ponta: [646, 978, 92], frente: [0.7, 0.7, 0], lado: [-1, 1, 0], incha: 3, inicio: { janela: { tubo: 'braco', aneis: ['polegar-de', 'polegar-ate'], lados: [-1, 1] } },
  secoes: [s('mao.E', 0.3, 15, 13, 13, { eixo: [0.25, -0.25, 1], zona: 'pele' }), s('mao.E', 0.64, 13, 13, 13, { zona: 'pele' }), s('mao.E', 1, 9, 9, 9, { zona: 'pele' })],
});
function perna() {
  const Z = [0, 0, 1];
  return {
    id: 'perna', transicoes: { 'canela.E': 0.6 }, lados: 12, espelha: true, raiz: 'quadril', ossos: ['coxa.E', 'canela.E', 'pe.E'], ponta: [95, 30, 195], frente: [0, 0, 1], lado: [1, 0, 0], incha: 4, rigidoInteiro: ['pe.E'],
    inicio: { metade: { tubo: 'tronco' } },
    secoes: [
      s('coxa.E', 0.16, 75, 86, 100, { tomba: -34, zona: 'calca' }),
      s('coxa.E', 0.32, 76, 85, 92, { tomba: -14, zona: 'calca', soPerto: true }),
      s('coxa.E', 0.6, 70, 76, 78, { zona: 'calca', soPerto: true }),
      s('coxa.E', 0.83, 61, 65, 65, { zona: 'calca' }),
      s('coxa.E', 0.953, 57, 61, 58, { zona: 'calca' }),
      s('canela.E', 0.047, 56, 60, 57, { zona: 'calca' }),
      s('canela.E', 0.17, 56, 56, 62, { zona: 'calca', soPerto: true }),
      s('canela.E', 0.36, 56, 53, 67, { zona: 'calca' }),
      s('canela.E', 0.7, 51, 50, 58, { zona: 'calca', soPerto: true }),
      s('canela.E', 0.93, 52, 52, 60, { zona: 'calca', soPerto: true }),
      s('canela.E', 0.935, 38, 42, 46, { zona: 'sapato' }),
      s('pe.E', 0.02, 42, 50, 74, { eixo: [0, -1, 1], desloca: [0, -14], quina: 2.6, zona: 'sapato' }),
      s('pe.E', 0.36, 45, 24, 62, { eixo: Z, quina: 3, zona: 'sapato', soPerto: true }),
      s('pe.E', 0.68, 50, 14, 46, { eixo: Z, quina: 3, zona: 'sapato' }),
      s('pe.E', 0.9, 44, 12, 35, { eixo: Z, quina: 3, zona: 'sapato', soPerto: true }),
      s('pe.E', 1, 32, 6, 28, { eixo: Z, quina: 3, zona: 'sapato' }),
    ],
  };
}

/* `muda` troca campos de seções, pelo número delas, e `escala` as larguras, da seção `de` até antes de `ate` */
const comAjustes = (tubo, { muda = {}, escala = [], ...resto }) => ({
  ...tubo, ...resto,
  secoes: tubo.secoes.map((q, i) => { const e = escala.filter((x) => i >= x.de && i < x.ate).reduce((k, x) => k * x.vezes, 1); return { ...q, largura: q.largura * e, frente: q.frente * e, tras: q.tras * e, ...muda[i] }; }),
});

const NEUTRO = {
  esqueleto: ESQUELETO_DO_CORPO, suaviza: 1, rosto: ROSTOS['pessoa-1'].rosto,
  tubos: [tronco(), braco(), polegar(), perna()],
  relevos: [
    { em: [30, 1716, 97], raio: 22, move: [0, 0, -11], espelha: true },
    { em: [0, 1684, 104], raio: 22, move: [0, 0, 22] },
    { em: [0, 1674, 103], raio: 8, move: [0, 2, 12] },
    { em: [62, 1330, 112], raio: 90, move: [0, 0, 10], espelha: true },
    { em: [70, 930, -112], raio: 90, move: [0, 0, -14], espelha: true },
  ],
};

/* Magro e torto: costela aberta sobre a barriga funda, pescoço fino com a cabeça à frente, membros finos com junta grossa e mão comprida. O esqueleto é o mesmo e
   simétrico; o torto está nos relevos sem par (um ombro caído, a escápula do outro lado saltada, o queixo para o lado) e nas manchas. */
const ZUMBI = {
  esqueleto: ESQUELETO_DO_CORPO, suaviza: 1, rosto: ROSTOS['zumbi-b'].rosto,
  tubos: [
    comAjustes(tronco(), {
      escala: [{ de: 0, ate: 3, vezes: 0.93 }, { de: 10, ate: 13, vezes: 0.82 }],
      muda: {
        3: { largura: 142, frente: 90, tras: 90 }, 4: { largura: 124, frente: 70, tras: 82 }, 5: { largura: 128, frente: 78, tras: 88 }, 6: { largura: 144, frente: 102, tras: 100 }, 7: { largura: 150, frente: 104, tras: 112 },
        8: { largura: 146, frente: 90, tras: 116 }, 9: { frente: 60, tras: 98 },
        10: { desloca: [0, 6] }, 11: { desloca: [0, 14] }, 12: { desloca: [0, 20] },
        13: { largura: 46, frente: 78, tras: 66, desloca: [0, 16], empina: -20 }, 14: { largura: 54, frente: 82, tras: 80, desloca: [0, 15] }, 15: { largura: 61, frente: 84, tras: 92, desloca: [0, 14] },
        16: { largura: 69, frente: 87, tras: 95, desloca: [0, 13] }, 17: { largura: 71, frente: 85, tras: 98, desloca: [0, 12] }, 18: { largura: 74, frente: 91, tras: 99, desloca: [0, 11] }, 19: { desloca: [0, 9] }, 20: { desloca: [0, 7] },
      },
      pintas: [
        { aneis: [15, 17], lados: [6, 10], zona: 'cabelo' }, { aneis: [17, 19], lados: [5, 12], zona: 'cabelo' }, { aneis: [16, 17], lados: [1, 2], zona: 'orbita' }, { aneis: [16, 17], lados: [-2, -1], zona: 'orbita' },
      ],
      feridas: [{ aneis: [4, 6], lados: [0, 3], comprido: 68, largo: 46, eixo: 65, irregular: 0.45, borda: 6, fundo: 14, talude: 9, barras: 3 }],
    }),
    comAjustes(braco(), {
      escala: [{ de: 0, ate: 3, vezes: 0.9 }, { de: 3, ate: 5, vezes: 0.78 }, { de: 5, ate: 7, vezes: 0.88 }, { de: 7, ate: 10, vezes: 0.78 }, { de: 10, ate: 15, vezes: 0.94 }],
      feridas: [{ aneis: [7, 9], lados: [-2, 2], so: 'par', comprido: 52, largo: 23, eixo: 80, irregular: 0.1, borda: 3, fundo: 4, talude: 6, miolo: 'osso' }],
    }),
    polegar(),
    comAjustes(perna(), {
      escala: [{ de: 0, ate: 2, vezes: 0.93 }, { de: 2, ate: 4, vezes: 0.84 }, { de: 4, ate: 6, vezes: 0.93 }, { de: 6, ate: 8, vezes: 0.86 }, { de: 10, ate: 11, vezes: 0.9 }],
      feridas: [{ aneis: [6, 8], lados: [-2, 2], so: 'proprio', comprido: 66, largo: 30, eixo: 85, irregular: 0.45, borda: 5, fundo: 5, talude: 8, miolo: 'osso' }],
    }),
  ],
  relevos: [
    { em: [28, 1716, 104], raio: 24, move: [0, 0, -19], espelha: true },
    { em: [0, 1684, 108], raio: 20, move: [0, 0, 15] },
    { em: [0, 1608, 90], raio: 70, move: [9, -7, 0] },
    { em: [190, 1480, 0], raio: 130, move: [4, -16, 6] },
    { em: [-90, 1420, -112], raio: 95, move: [0, 6, -20] },
    { em: [80, 1420, -112], raio: 80, move: [0, 0, -8] },
    { em: [0, 1290, 100], raio: 70, move: [0, 0, -8] },
  ],
};
/** O rosto de cada corpo, entre os de `rostos.js`. */
export const ROSTO_DO_CORPO = Object.freeze({ neutro: 'pessoa-1', zumbi: 'zumbi-b' });
export const PERFIS = { neutro: NEUTRO, zumbi: ZUMBI };
