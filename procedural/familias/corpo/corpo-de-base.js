/* corpo-de-base.js — o corpo antes das camadas, no formato de `tubos.js`, em milímetro, sobre o esqueleto `palito-humanoide` de 1,80 m. Cada seção tem um `ponto`,
   que é o nome com que as camadas a citam; nenhuma camada usa o número dela. A seção sem `ponto` recebe o que as camadas dão às vizinhas, na proporção do lugar.
   A zona é `pele`, a não ser onde a base diz outra: a roupa a troca. A seção e o tubo com `soPerto` saem da versão de longe. Cada junta que dobra muito tem um
   anel de cada lado, a cerca de um terço do raio; a barra da manga e a da calça são dois anéis no mesmo lugar, o de fora mais largo. */

const s = (ponto, osso, em, largura, frente, tras, resto = {}) => ({ ponto, osso, em, largura, frente, tras, ...resto });

function tronco() {
  return {
    id: 'tronco', lados: 16, ossos: ['quadril', 'lombar', 'torax', 'pescoco', 'cabeca'], ponta: [0, 1800, 10], frente: [0, 0, 1], lado: [1, 0, 0], incha: 6,
    rigidoInteiro: ['cabeca'], inicio: { divide: { meio: 3, desce: 8 } },
    secoes: [
      s('virilha', 'quadril', -0.42, 162, 92, 112, { sobe: 72 }),
      s('quadril', 'quadril', 0.32, 159, 96, 114, { sobe: 38 }),
      s('cos', 'lombar', 0, 146, 94, 96, { sobe: 8, soPerto: true }),
      s('barra-da-camisa', 'lombar', 0.14, 147, 98, 96),
      s('cintura', 'lombar', 0.55, 139, 95, 88),
      s('costela', 'torax', 0.02, 144, 100, 94),
      s('peito-baixo', 'torax', 0.26, 154, 110, 104, { soPerto: true }),
      s('axila', 'torax', 0.5, 160, 114, 110, { quina: 2.3, marca: 'axila' }),
      s('peito-alto', 'torax', 0.71, 152, 103, 110, { quina: 2.3 }),
      s('alto-do-ombro', 'torax', 0.92, 116, 72, 92, { sobe: 20, marca: 'alto-do-ombro', pesoDoLado: { osso: 'ombro.E', de: 'torax', tira: 'pescoco', frente: 1, tras: 0 } }),
      s('gola', 'pescoco', 0.18, 74, 50, 66, { desloca: [0, 2], empina: -12 }),
      s('pescoco', 'pescoco', 0.6, 56, 48, 60, { desloca: [0, 6], empina: -10 }),
      s('nuca', 'cabeca', -0.02, 54, 48, 66, { desloca: [0, 8], empina: -8 }),
      s('queixo', 'cabeca', 0.05, 54, 84, 78, { empina: -12, quina: 2.6 }),
      s('boca', 'cabeca', 0.2, 64, 91, 90, { quina: 2.3 }),
      s('nariz', 'cabeca', 0.37, 71, 93, 98, { quina: 2.2 }),
      s('olhos-baixo', 'cabeca', 0.42, 73, 94, 99, { quina: 2.2 }),
      s('olhos-alto', 'cabeca', 0.58, 75, 91, 101, { quina: 2.3 }),
      s('testa', 'cabeca', 0.69, 76, 96, 101, { quina: 2.3 }),
      s('alto-da-testa', 'cabeca', 0.82, 71, 86, 93, { zona: 'cabelo' }),
      s('cocuruto', 'cabeca', 0.94, 48, 56, 62, { zona: 'cabelo' }),
    ],
  };
}
/* o desenho da emenda do braço, no formato de `tubos.js`: a boca inclinada como a cava de uma camisa, com um laço que não passa pelo alto. Os números saíram de uma
   busca sobre o corpo de 1,80 m, pela quebra do ombro parado e nos golpes, e `ombro.test.mjs` cobra o que eles dão */
const congelar = (x) => { if (x && typeof x === 'object') Object.values(x).forEach(congelar); return Object.freeze(x); };
const BOCA_DO_BRACO = congelar({
  osso: 'ombro.E', de: ['torax', 'pescoco'],
  contorno: { desliza: [0.2145, 0.0226, -0.0477, 0.0242], x: [0.0251, 0.1451, -0.0406, 0.3528], y: [0.062, -0.0736, -0.0131, -0.1219], paraOsso: [0.4092, 0.4775, 0.352, -0.1055], paraAnel: [-0.027100000000000006, 0.1572, 0.1219, 0.2087] },
  anel: { abre: [-0.1222, -0.0094, -0.17, -0.1888], avanca: [-0.1727, 0.0808, 0.0883, 0.4567], paraOsso: [-0.2243, -0.1863, 0.3314, -0.2045] },
  laco: { soPerto: true, desde: 0.15, em: [0.5056, -0.0968, -0.0102, -0.084], paraAnel: [0.4789, 0.0521, -0.1132, 0.1029], estufa: [0.0625, 0.0806, 0.1278, 0.2447] },
});
function braco() {
  return {
    id: 'braco', suaviza: 0, transicoes: { 'antebraco.E': 0.6 }, lados: 12, espelha: true, raiz: 'torax', ossos: ['ombro.E', 'braco.E', 'antebraco.E', 'mao.E'], ponta: [690, 950, 0], frente: [0, 0, 1], lado: [1, 0, 0], incha: 3,
    inicio: { janela: { tubo: 'tronco', aneis: ['axila', 'alto-do-ombro'], lados: [2, 6], boca: BOCA_DO_BRACO } },
    secoes: [
      s('ombro', 'braco.E', 0.02, 50, 57, 59, { desloca: [-3, 0], pesos: { 'meio-braco.E': 1 } }),
      s('deltoide', 'braco.E', 0.27, 54, 56, 58, { pesos: { 'braco.E': 1 } }),
      s('boca-da-manga', 'braco.E', 0.5, 53, 53, 54),
      s('barra-da-manga', 'braco.E', 0.505, 44, 45, 46),
      s('braco-baixo', 'braco.E', 0.8, 39, 41, 41),
      s('cotovelo-alto', 'braco.E', 0.95, 38, 41, 41),
      s('cotovelo-baixo', 'antebraco.E', 0.055, 38, 41, 41),
      s('antebraco', 'antebraco.E', 0.2, 41, 43, 42),
      s('antebraco-meio', 'antebraco.E', 0.55, 34, 38, 37, { soPerto: true }),
      s('punho', 'antebraco.E', 0.9, 24, 30, 29),
      s('palma', 'mao.E', 0.05, 21, 33, 30, { quina: 2.6, marca: 'polegar-de' }),
      s('base-dos-dedos', 'mao.E', 0.3, 19, 43, 39, { quina: 3, marca: 'polegar-ate' }),
      s('dedos', 'mao.E', 0.55, 17, 43, 41, { quina: 3, soPerto: true }),
      s('dedos-baixos', 'mao.E', 0.8, 14, 39, 38, { quina: 3, desloca: [-5, 0], soPerto: true }),
      s('ponta-da-mao', 'mao.E', 1.02, 9, 31, 31, { quina: 3, desloca: [-13, 0] }),
    ],
  };
}
const polegar = () => ({
  id: 'polegar', soPerto: true, lados: 6, espelha: true, ossos: ['mao.E'], de: [604, 1034, 40], ponta: [646, 978, 92], frente: [0.7, 0.7, 0], lado: [-1, 1, 0], incha: 3, inicio: { janela: { tubo: 'braco', aneis: ['polegar-de', 'polegar-ate'], lados: [-1, 1] } },
  secoes: [s('raiz-do-polegar', 'mao.E', 0.3, 15, 13, 13, { eixo: [0.25, -0.25, 1] }), s('meio-do-polegar', 'mao.E', 0.64, 13, 13, 13), s('ponta-do-polegar', 'mao.E', 1, 9, 9, 9)],
});
/* o que a mão de dedos tem de igual em toda mão, no referencial de `mao.js` ([para os dedos, para as costas, para o polegar], em milímetro a partir do punho). `palma` são as seções dela.
   `membrana` é o anel de que os dedos saem: o lugar de cada um dos 12 pontos e o de dois no meio de um lado, a cumeeira dos dedos do meio. O corte entre um dedo e o vizinho é nos pares
   2 e 10, 3 e 9, 4 e 8. `nos` são os pontos das costas em que o nó do dedo salta. Em `dedos`, `sai` são os pontos do anel de cada um e `forma` os mesmos pontos na seção dele, em meias larguras.
   Os números saíram da mão desenhada em 2026-12-27 e conferida nas três larguras e nos 13 movimentos; `mao.test.mjs` cobra o vão, a grossura e o espelho que eles dão. */
export const DESENHO_DA_MAO = congelar({
  punho: [580, 1060, 0], polegar: [28, -4, 35], falanges: [0.4, 0.33, 0.27], vinco: 80,
  palma: { palma: { largura: 20, frente: 32, tras: 30, desloca: [-1, 0] }, 'base-dos-dedos': { largura: 17, frente: 39, tras: 37.5, desloca: [0, 0], quina: 2.7 }, dedos: { largura: 14, frente: 38, tras: 36 } },
  membrana: { 0: [86, 0, 39.5], 1: [82, 10, 32], 2: [91, 7.5, 19.5], 2.5: [85, 12.5, 10], 3: [93, 8, 0], 3.5: [83, 12, -9.5], 4: [87, 6.5, -18.5], 5: [75, 8.5, -30], 6: [75, -1, -37.5], 7: [83, -10, -30.5], 8: [92, -9, -18.5], 9: [98, -9.5, 0], 10: [97, -9.5, 19.5], 11: [91, -10.5, 32] },
  nos: [1, 2.5, 3.5, 5],
  dedos: {
    indicador: { sai: [10, 11, 0, 1, 2], comeca: [90, 0, 29], forma: [[-0.8, -0.85], [0.45, -0.95], [1, 0], [0.45, 0.95], [-0.75, 0.8]] },
    medio: { sai: [2, 2.5, 3, 9, 10], comeca: [94, 0.5, 9.7], forma: [[0.9, 0.5], [0, 1], [-0.9, 0.5], [-0.72, -0.9], [0.72, -0.9]] },
    anelar: { sai: [3, 3.5, 4, 8, 9], comeca: [90, 0, -9.3], forma: [[0.9, 0.5], [0, 1], [-0.9, 0.5], [-0.72, -0.9], [0.72, -0.9]] },
    minimo: { sai: [4, 5, 6, 7, 8], comeca: [81, -0.5, -28], forma: [[0.75, 0.8], [-0.45, 0.95], [-1, 0], [-0.45, -0.95], [0.8, -0.85]] },
  },
});
/** As mãos prontas. `palma` multiplica a grossura e a largura dela. Em cada dedo, `longo` vai da membrana à ponta e `largo` é a meia largura, em milímetro; `abre`, em graus para o lado do
 * polegar, e `dobra`, em graus para a palma, nas três juntas. `junta`, `afunila` e `ponta` multiplicam a largura na primeira, na segunda e na ponta;
 * `nos` é quanto o nó salta, em milímetro. No polegar, `ponta` é o lugar dela e `raiz`, `meio`, `junta` e `fim` são as meias medidas de cada anel; `dobra`, quanto ele se encurva, em milímetro. */
export const MAOS = congelar({
  viva: {
    palma: { grossa: 1, larga: 1 }, junta: 1, afunila: 0.9, ponta: 0.78, nos: 0,
    dedos: { indicador: { longo: 64, largo: 8.8, abre: 5, dobra: [-4, 16, 12] }, medio: { longo: 72, largo: 9.1, abre: 1, dobra: [-1, 18, 14] }, anelar: { longo: 66, largo: 8.6, abre: -3, dobra: [2, 20, 15] }, minimo: { longo: 52, largo: 7.5, abre: -9, dobra: [6, 22, 16] } },
    polegar: { ponta: [99, -13, 74], raiz: [15.5, 14], meio: [11.5, 11.5], junta: [11, 10], fim: [7.5, 6.5], dobra: 3.5 },
  },
  garra: {
    palma: { grossa: 0.95, larga: 0.98 }, junta: 1.12, afunila: 0.92, ponta: 0.6, nos: 3,
    dedos: { indicador: { longo: 74, largo: 8, abre: 8, dobra: [-24, 48, 36] }, medio: { longo: 83, largo: 8.2, abre: 2, dobra: [-21, 53, 38] }, anelar: { longo: 76, largo: 7.8, abre: -4, dobra: [-17, 54, 38] }, minimo: { longo: 61, largo: 6.8, abre: -13, dobra: [-15, 48, 36] } },
    polegar: { ponta: [101, -16, 74], raiz: [13, 12], meio: [8.8, 8.8], junta: [10, 9.5], fim: [5, 4.5], dobra: 5 },
  },
});
function perna() {
  const Z = [0, 0, 1];
  return {
    id: 'perna', transicoes: { 'canela.E': 0.45 }, lados: 12, espelha: true, raiz: 'quadril', ossos: ['coxa.E', 'canela.E', 'pe.E'], ponta: [95, 30, 195], frente: [0, 0, 1], lado: [1, 0, 0], incha: 4, rigidoInteiro: ['pe.E'],
    inicio: { metade: { tubo: 'tronco' } },
    secoes: [
      s('coxa-alta', 'coxa.E', 0.16, 75, 86, 100, { tomba: -34 }),
      s('coxa', 'coxa.E', 0.32, 76, 85, 92, { tomba: -14, soPerto: true }),
      s('coxa-meio', 'coxa.E', 0.6, 70, 76, 78, { soPerto: true }),
      s('coxa-baixa', 'coxa.E', 0.83, 61, 65, 65),
      s('joelho-alto', 'coxa.E', 0.953, 57, 61, 58),
      s('joelho-baixo', 'canela.E', 0.047, 56, 60, 57),
      s('abaixo-do-joelho', 'canela.E', 0.17, 56, 56, 62, { soPerto: true }),
      s('panturrilha', 'canela.E', 0.36, 56, 53, 67),
      s('canela', 'canela.E', 0.7, 51, 50, 58, { soPerto: true }),
      s('boca-da-calca', 'canela.E', 0.93, 52, 52, 60, { soPerto: true }),
      s('barra-da-calca', 'canela.E', 0.935, 38, 42, 46),
      s('tornozelo', 'pe.E', 0.02, 42, 50, 74, { eixo: [0, -1, 1], desloca: [0, -14], quina: 2.6 }),
      s('peito-do-pe', 'pe.E', 0.36, 45, 24, 62, { eixo: Z, quina: 3, soPerto: true }),
      s('meio-do-pe', 'pe.E', 0.68, 50, 14, 46, { eixo: Z, quina: 3 }),
      s('bico-do-pe', 'pe.E', 0.9, 44, 12, 35, { eixo: Z, quina: 3, soPerto: true }),
      s('ponta-do-pe', 'pe.E', 1, 32, 6, 28, { eixo: Z, quina: 3 }),
    ],
  };
}

/** Os pontos da pele que não são anel, em milímetro, no porte de 1,80 m: é neles que os relevos se ancoram. */
export const PONTOS = Object.freeze({ 'peito.E': [62, 1330, 112], 'gluteo.E': [70, 930, -112], 'ombro.E': [190, 1480, 0], 'escapula.D': [-90, 1420, -112], 'escapula.E': [80, 1420, -112], barriga: [0, 1290, 100] });

/** As regiões do corpo, cada uma com os anéis dela, pelos nomes do primeiro e do último. A compleição e o estado engrossam e afinam por região. */
export const REGIOES = Object.freeze({
  bacia: ['tronco', 'virilha', 'cos'], barriga: ['tronco', 'barra-da-camisa', 'cintura'], peito: ['tronco', 'costela', 'alto-do-ombro'], pescoco: ['tronco', 'gola', 'nuca'], cranio: ['tronco', 'queixo', 'cocuruto'],
  ombro: ['braco', 'ombro', 'boca-da-manga'], braco: ['braco', 'barra-da-manga', 'braco-baixo'], cotovelo: ['braco', 'cotovelo-alto', 'cotovelo-baixo'], antebraco: ['braco', 'antebraco', 'punho'], mao: ['braco', 'palma', 'ponta-da-mao'],
  polegar: ['polegar', 'raiz-do-polegar', 'ponta-do-polegar'],
  'coxa-alta': ['perna', 'coxa-alta', 'coxa'], coxa: ['perna', 'coxa-meio', 'coxa-baixa'], joelho: ['perna', 'joelho-alto', 'joelho-baixo'], panturrilha: ['perna', 'abaixo-do-joelho', 'panturrilha'], canela: ['perna', 'canela', 'boca-da-calca'],
  tornozelo: ['perna', 'barra-da-calca', 'barra-da-calca'], pe: ['perna', 'peito-do-pe', 'ponta-do-pe'],
});

/** Quanto o polegar sai, em milímetro por unidade de mão acima de 1: a palma engorda e, parado, ele ficava dentro dela. */
export const AFASTA_DO_POLEGAR = Object.freeze([0, 0, 30]);

/** As regiões que se encostam: a compleição de uma não pode diferir da vizinha mais que o degrau, senão a passagem entre elas vira um ressalto. */
export const DEGRAU_DA_COMPLEICAO = 0.35;
export const VIZINHAS = Object.freeze([
  ['bacia', 'barriga'], ['barriga', 'peito'], ['peito', 'pescoco'], ['pescoco', 'cranio'], ['peito', 'ombro'], ['ombro', 'braco'], ['braco', 'cotovelo'], ['cotovelo', 'antebraco'], ['antebraco', 'mao'], ['mao', 'polegar'],
  ['bacia', 'coxa-alta'], ['coxa-alta', 'coxa'], ['coxa', 'joelho'], ['joelho', 'panturrilha'], ['panturrilha', 'canela'], ['canela', 'tornozelo'], ['tornozelo', 'pe'],
]);

/** O corpo de base: os tubos e os relevos, cada relevo com o nome dele e o ponto em que se ancora. */
export function corpoDeBase() {
  return {
    suaviza: 1,
    tubos: [tronco(), braco(), polegar(), perna()],
    relevos: [
      { nome: 'peitoral', em: 'peito.E', raio: 90, move: [0, 0, 10], espelha: true },
      { nome: 'gluteo', em: 'gluteo.E', raio: 90, move: [0, 0, -14], espelha: true },
    ],
  };
}
