/* esqueletos.js — os dois corpos de palitos em que os movimentos são julgados antes de existir corpo de verdade.
 *
 * Humanoide de 1,80 m, no repouso com os braços a 45 graus, e um corpo de quatro apoios com 0,80 m no quadril. O volume de cada palito
 * é só para a tela e fica à parte, porque o formato do esqueleto não guarda forma. */
const K = Math.SQRT1_2, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const nega = (v) => v.map((x) => (x === 0 ? 0 : -x));
const arruma = (x) => Math.round(x * 1e6) / 1e6 || 0;

/* Do lado esquerdo sai o direito: o pivô troca o x, e o eixo de giro troca y e z. */
function dosDoisLados(osso) {
  const nome = (n) => (n?.endsWith('.E') ? `${n.slice(0, -2)}.D` : n), { eixos, limites } = osso;
  const espelho = (v) => [v[0], v[1] === 0 ? 0 : -v[1], v[2] === 0 ? 0 : -v[2]];
  return [
    { ...osso, par: nome(osso.nome) },
    { nome: nome(osso.nome), pai: nome(osso.pai), pivo: [arruma(-osso.pivo[0]), osso.pivo[1], osso.pivo[2]], par: osso.nome, eixos: Object.fromEntries(Object.entries(eixos).map(([n, v]) => [n, espelho(v)])), limites },
  ];
}
/* No tronco: flexão é cair para a frente, `lado` é cair para a esquerda, e torção é virar para a esquerda. */
const TRONCO = { flexao: X, lado: nega(Z), torcao: Y };

export const HUMANOIDE = {
  formato: 'modelar.esqueleto@1',
  id: 'palito-humanoide',
  ossos: [
    { nome: 'quadril', pai: null, pivo: [0, 0.93, 0], eixos: TRONCO, limites: { flexao: [-30, 100], lado: [-90, 90], torcao: [-90, 90] } },
    { nome: 'lombar', pai: 'quadril', pivo: [0, 1.04, 0], eixos: TRONCO, limites: { flexao: [-25, 50], lado: [-25, 25], torcao: [-20, 20] } },
    { nome: 'torax', pai: 'lombar', pivo: [0, 1.22, 0], eixos: TRONCO, limites: { flexao: [-25, 40], lado: [-25, 25], torcao: [-35, 35] } },
    { nome: 'pescoco', pai: 'torax', pivo: [0, 1.5, 0], eixos: TRONCO, limites: { flexao: [-50, 45], lado: [-35, 35], torcao: [-45, 45] } },
    { nome: 'cabeca', pai: 'pescoco', pivo: [0, 1.6, 0.01], eixos: TRONCO, limites: { flexao: [-40, 35], lado: [-30, 30], torcao: [-45, 45] } },
    ...[
      { nome: 'ombro.E', pai: 'torax', pivo: [0.04, 1.45, 0], eixos: { avanco: nega(Y), elevacao: Z }, limites: { avanco: [-25, 35], elevacao: [-15, 40] } },
      { nome: 'braco.E', pai: 'ombro.E', pivo: [0.19, 1.45, 0], eixos: { flexao: nega(X), abertura: Z, torcao: [K, -K, 0] }, limites: { flexao: [-65, 190], abertura: [-75, 60], torcao: [-90, 90] } },
      { nome: 'antebraco.E', pai: 'braco.E', pivo: [0.395, 1.245, 0], eixos: { flexao: [-K, -K, 0] }, limites: { flexao: [0, 150] } },
      { nome: 'mao.E', pai: 'antebraco.E', pivo: [0.58, 1.06, 0], eixos: { flexao: [-K, -K, 0], lado: Z }, limites: { flexao: [-75, 80], lado: [-35, 35] } },
      { nome: 'coxa.E', pai: 'quadril', pivo: [0.095, 0.93, 0], eixos: { flexao: X, abertura: Z, torcao: Y }, limites: { flexao: [-125, 35], abertura: [-30, 50], torcao: [-45, 50] } },
      { nome: 'canela.E', pai: 'coxa.E', pivo: [0.095, 0.505, 0.004], eixos: { flexao: X }, limites: { flexao: [-3, 150] } },
      { nome: 'pe.E', pai: 'canela.E', pivo: [0.095, 0.08, 0], eixos: { flexao: X, lado: Z, torcao: Y }, limites: { flexao: [-35, 60], lado: [-30, 30], torcao: [-40, 40] } },
    ].map(dosDoisLados).reduce((l, [e, d]) => { l[0].push(e); l[1].push(d); return l; }, [[], []]).flat(),
  ],
  cadeias: {
    ...Object.fromEntries(['E', 'D'].flatMap((n) => {
      return [
        [`perna.${n}`, { ossos: [`coxa.${n}`, `canela.${n}`, `pe.${n}`], dobra: [0, 0, 1] }],
        [`braco-inteiro.${n}`, { ossos: [`braco.${n}`, `antebraco.${n}`, `mao.${n}`], dobra: [0, 0, -1] }],
        [`joelho.${n}`, { ossos: [`canela.${n}`] }],
        [`cotovelo.${n}`, { ossos: [`antebraco.${n}`] }],
      ];
    })),
    peito: { ossos: ['torax'] },
    rosto: { ossos: ['cabeca'] },
    bacia: { ossos: ['quadril'] },
  },
  apoios: {
    'pe.E': { cadeia: 'perna.E', pontos: { calcanhar: [0.095, 0, -0.06], ponta: [0.095, 0, 0.16] } },
    'pe.D': { cadeia: 'perna.D', pontos: { calcanhar: [-0.095, 0, -0.06], ponta: [-0.095, 0, 0.16] } },
    'mao.E': { cadeia: 'braco-inteiro.E', pontos: { ponta: [0.69, 0.95, 0] } },
    'mao.D': { cadeia: 'braco-inteiro.D', pontos: { ponta: [-0.69, 0.95, 0] } },
    'joelho.E': { cadeia: 'joelho.E', pontos: { frente: [0.095, 0.5, 0.066] } },
    'joelho.D': { cadeia: 'joelho.D', pontos: { frente: [-0.095, 0.5, 0.066] } },
    'cotovelo.E': { cadeia: 'cotovelo.E', pontos: { ponta: [0.395, 1.245, -0.03] } },
    'cotovelo.D': { cadeia: 'cotovelo.D', pontos: { ponta: [-0.395, 1.245, -0.03] } },
    peito: { cadeia: 'peito', pontos: { frente: [0, 1.36, 0.12] } },
    rosto: { cadeia: 'rosto', pontos: { frente: [0, 1.68, 0.11] } },
    bacia: { cadeia: 'bacia', pontos: { frente: [0, 0.95, 0.09] } },
  },
};

const PATA = (x, z) => ({ calcanhar: [x, 0, z - 0.03], ponta: [x, 0, z + 0.07] });
export const QUATRO_APOIOS = {
  formato: 'modelar.esqueleto@1',
  id: 'palito-quatro-apoios',
  ossos: [
    { nome: 'quadril', pai: null, pivo: [0, 0.8, -0.42], eixos: TRONCO, limites: { flexao: [-30, 30], lado: [-20, 20], torcao: [-25, 25] } },
    { nome: 'dorso', pai: 'quadril', pivo: [0, 0.82, -0.05], eixos: TRONCO, limites: { flexao: [-25, 25], lado: [-15, 15], torcao: [-25, 25] } },
    { nome: 'peito', pai: 'dorso', pivo: [0, 0.8, 0.3], eixos: TRONCO, limites: { flexao: [-25, 25], lado: [-15, 15], torcao: [-25, 25] } },
    { nome: 'pescoco', pai: 'peito', pivo: [0, 0.86, 0.45], eixos: TRONCO, limites: { flexao: [-50, 70], lado: [-40, 40], torcao: [-50, 50] } },
    { nome: 'cabeca', pai: 'pescoco', pivo: [0, 1.02, 0.7], eixos: TRONCO, limites: { flexao: [-50, 60], lado: [-40, 40], torcao: [-40, 40] } },
    { nome: 'cauda', pai: 'quadril', pivo: [0, 0.82, -0.52], eixos: TRONCO, limites: { flexao: [-60, 60], lado: [-50, 50], torcao: [-50, 50] } },
    ...[
      { nome: 'braco.E', pai: 'peito', pivo: [0.11, 0.72, 0.34], eixos: { flexao: X, abertura: Z, torcao: Y }, limites: { flexao: [-70, 70], abertura: [-20, 30], torcao: [-20, 20] } },
      { nome: 'antebraco.E', pai: 'braco.E', pivo: [0.11, 0.42, 0.28], eixos: { flexao: X }, limites: { flexao: [-120, 12] } },
      { nome: 'pata-da-frente.E', pai: 'antebraco.E', pivo: [0.11, 0.06, 0.32], eixos: { flexao: X, lado: Z, torcao: Y }, limites: { flexao: [-70, 90], lado: [-20, 20], torcao: [-20, 20] } },
      { nome: 'coxa.E', pai: 'quadril', pivo: [0.1, 0.76, -0.44], eixos: { flexao: X, abertura: Z, torcao: Y }, limites: { flexao: [-70, 60], abertura: [-20, 35], torcao: [-20, 20] } },
      { nome: 'canela.E', pai: 'coxa.E', pivo: [0.1, 0.48, -0.34], eixos: { flexao: X }, limites: { flexao: [-45, 100] } },
      { nome: 'jarrete.E', pai: 'canela.E', pivo: [0.1, 0.29, -0.55], eixos: { flexao: X }, limites: { flexao: [-100, 45] } },
      { nome: 'pata-de-tras.E', pai: 'jarrete.E', pivo: [0.1, 0.06, -0.5], eixos: { flexao: X, lado: Z, torcao: Y }, limites: { flexao: [-70, 90], lado: [-20, 20], torcao: [-20, 20] } },
    ].map(dosDoisLados).reduce((l, [e, d]) => { l[0].push(e); l[1].push(d); return l; }, [[], []]).flat(),
  ],
  cadeias: Object.fromEntries(['E', 'D'].flatMap((n) => [
    [`frente.${n}`, { ossos: [`braco.${n}`, `antebraco.${n}`, `pata-da-frente.${n}`], dobra: [0, 0, -1] }],
    [`tras.${n}`, { ossos: [`coxa.${n}`, `canela.${n}`, `jarrete.${n}`, `pata-de-tras.${n}`], dobra: [0, 0, 1] }],
  ])),
  apoios: {
    'tras.E': { cadeia: 'tras.E', pontos: PATA(0.1, -0.5) },
    'tras.D': { cadeia: 'tras.D', pontos: PATA(-0.1, -0.5) },
    'frente.E': { cadeia: 'frente.E', pontos: PATA(0.11, 0.32) },
    'frente.D': { cadeia: 'frente.D', pontos: PATA(-0.11, 0.32) },
  },
};

/* O volume de cada palito: até onde vai, no espaço do modelo em repouso, e o raio. O osso sem `ate` vai ao pivô do primeiro filho. */
const lados = (o) => Object.fromEntries(Object.entries(o).flatMap(([n, v]) => [[`${n}.E`, v], [`${n}.D`, v.map((p) => ({ ...p, de: p.de && [-p.de[0], p.de[1], p.de[2]], ate: [-p.ate[0], p.ate[1], p.ate[2]] }))]]));
export const VOLUMES = {
  'palito-humanoide': {
    quadril: [{ de: [-0.1, 0.94, 0], ate: [0.1, 0.94, 0], raio: 0.075 }, { ate: [0, 1.04, 0], raio: 0.08 }],
    lombar: [{ ate: [0, 1.22, 0], raio: 0.085 }],
    torax: [{ ate: [0, 1.42, 0], raio: 0.12 }],
    pescoco: [{ ate: [0, 1.6, 0.01], raio: 0.045 }],
    cabeca: [{ de: [0, 1.65, 0.02], ate: [0, 1.71, 0.03], raio: 0.09 }, { de: [0, 1.655, 0.09], ate: [0, 1.65, 0.125], raio: 0.022 }],
    ...lados({
      ombro: [{ ate: [0.19, 1.45, 0], raio: 0.05 }],
      braco: [{ ate: [0.395, 1.245, 0], raio: 0.042 }],
      antebraco: [{ ate: [0.58, 1.06, 0], raio: 0.034 }],
      mao: [{ ate: [0.67, 0.97, 0], raio: 0.032 }],
      coxa: [{ ate: [0.095, 0.505, 0.004], raio: 0.062 }],
      canela: [{ ate: [0.095, 0.08, 0], raio: 0.045 }],
      pe: [{ de: [0.095, 0.035, -0.03], ate: [0.095, 0.03, 0.13], raio: 0.032 }],
    }),
  },
  'palito-quatro-apoios': {
    quadril: [{ ate: [0, 0.82, -0.05], raio: 0.12 }],
    dorso: [{ ate: [0, 0.8, 0.3], raio: 0.13 }],
    peito: [{ ate: [0, 0.86, 0.45], raio: 0.13 }],
    pescoco: [{ ate: [0, 1.02, 0.7], raio: 0.07 }],
    cabeca: [{ ate: [0, 0.96, 0.92], raio: 0.07 }],
    cauda: [{ ate: [0, 0.6, -0.8], raio: 0.025 }],
    ...lados({
      braco: [{ ate: [0.11, 0.42, 0.28], raio: 0.05 }],
      antebraco: [{ ate: [0.11, 0.06, 0.32], raio: 0.035 }],
      'pata-da-frente': [{ de: [0.11, 0.03, 0.3], ate: [0.11, 0.03, 0.37], raio: 0.03 }],
      coxa: [{ ate: [0.1, 0.48, -0.34], raio: 0.065 }],
      canela: [{ ate: [0.1, 0.29, -0.55], raio: 0.045 }],
      jarrete: [{ ate: [0.1, 0.06, -0.5], raio: 0.032 }],
      'pata-de-tras': [{ de: [0.1, 0.03, -0.52], ate: [0.1, 0.03, -0.45], raio: 0.03 }],
    }),
  },
};
