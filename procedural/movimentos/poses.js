/* poses.js — parado, golpe e queda, escritos como poses-chave. O golpe e a queda saem da primeira pose de `parado`. */
const poses = (id, resto) => ({ formato: 'modelar.movimento@1', id, tipo: 'poses', repete: false, ...resto });

const pe = (apoio, ...pontos) => pontos.map((ponto) => ({ apoio, ponto, superficie: 'chao' }));
const DOIS_PES = [...pe('pe.E', 'ponta', 'calcanhar'), ...pe('pe.D', 'ponta', 'calcanhar')];
const PE_E = { alvo: [0.12, 0.08, 0.07], orientacao: [0, 10, 0] };
const PE_D = { alvo: [-0.13, 0.08, -0.09], orientacao: [0, -24, 0] };

export const PARADO = poses('parado', {
  repete: true,
  poses: [
    {
      tempo: 0, contatos: DOIS_PES,
      corpo: { posicao: [0.02, -0.045, -0.01], giro: { flexao: 7, lado: -3, torcao: -4 } },
      cadeias: { 'perna.E': PE_E, 'perna.D': PE_D },
      giros: {
        lombar: { flexao: 11, lado: 3, torcao: 0 }, torax: { flexao: 15, lado: 4, torcao: 3 },
        pescoco: { flexao: 13, lado: -6, torcao: 4 }, cabeca: { flexao: 9, lado: -9, torcao: 2 },
        'ombro.E': { avanco: 10, elevacao: -5 }, 'ombro.D': { avanco: 15, elevacao: -10 },
        'braco.E': { flexao: 30, abertura: -38, torcao: 8 }, 'braco.D': { flexao: 35, abertura: -42, torcao: 18 },
        'antebraco.E': { flexao: 17 }, 'antebraco.D': { flexao: 32 }, 'mao.E': { flexao: -8 }, 'mao.D': { flexao: -26 },
      },
    },
    {
      tempo: 1.2, contatos: DOIS_PES,
      corpo: { posicao: [0.045, -0.052, 0.004], giro: { flexao: 9, lado: -4, torcao: -2 } },
      giros: { lombar: { flexao: 12, lado: 5 }, torax: { flexao: 18, lado: 6, torcao: 5 }, 'braco.E': { flexao: 34 }, 'braco.D': { flexao: 38 } },
    },
    {
      tempo: 1.55, contatos: DOIS_PES,
      giros: { pescoco: { flexao: 17, lado: -9, torcao: 6 }, cabeca: { flexao: 14, lado: -13, torcao: 3 }, 'antebraco.E': { flexao: 21 }, 'antebraco.D': { flexao: 35 }, 'mao.E': { flexao: -2 }, 'mao.D': { flexao: -20 } },
    },
    {
      tempo: 2.7, contatos: DOIS_PES,
      corpo: { posicao: [-0.025, -0.05, -0.02], giro: { flexao: 6, lado: 1, torcao: -6 } },
      giros: { lombar: { flexao: 9, lado: -1 }, torax: { flexao: 12, lado: -2, torcao: 0 }, 'braco.E': { flexao: 26 }, 'braco.D': { flexao: 31 } },
    },
    {
      tempo: 3.05, contatos: DOIS_PES,
      giros: { pescoco: { flexao: 12, lado: 1, torcao: -3 }, cabeca: { flexao: 6, lado: -4, torcao: -4 }, 'antebraco.E': { flexao: 14 }, 'antebraco.D': { flexao: 29 }, 'mao.E': { flexao: -13 }, 'mao.D': { flexao: -31 } },
    },
    { tempo: 4.2 },
  ].map((p) => ({ interpolacao: 'cubica', ...p })),
});

const DO_PARADO = { saiDe: 'parado', voltaA: 'parado' };
const PE_D_NA_PONTA = [...pe('pe.E', 'ponta', 'calcanhar'), ...pe('pe.D', 'ponta')];
const giraD = (x) => ({ 'perna.D': { orientacao: [x, -24, 0] } });

/* O preparo vai de 0 a 0,40 s; o braço sai aí, e o contato é em 0,50 s. */
const GOLPE_COMUM = { ...DO_PARADO, eventos: [{ nome: 'fim-do-preparo', tempo: 0.4 }, { nome: 'contato', tempo: 0.5 }] };
export const GOLPE = [
  poses('golpe-a', {
    ...GOLPE_COMUM,
    poses: [
      { tempo: 0, contatos: DOIS_PES },
      {
        tempo: 0.22, contatos: DOIS_PES,
        corpo: { posicao: [-0.02, -0.07, -0.05], giro: { flexao: 2, lado: 0, torcao: -14 } },
        giros: { lombar: { flexao: 2, torcao: -6 }, torax: { flexao: 3, lado: -3, torcao: -12 }, 'braco.D': { flexao: 85, abertura: -20, torcao: 0 }, 'antebraco.D': { flexao: 80 }, 'ombro.D': { avanco: 0, elevacao: 12 } },
      },
      {
        tempo: 0.4, contatos: PE_D_NA_PONTA,
        corpo: { posicao: [-0.035, -0.075, -0.07], giro: { flexao: -4, lado: 2, torcao: -20 } },
        cadeias: giraD(0),
        giros: {
          lombar: { flexao: -6, lado: -2, torcao: -10 }, torax: { flexao: -8, lado: -6, torcao: -20 },
          pescoco: { flexao: 12, lado: 4, torcao: 26 }, cabeca: { flexao: -2, lado: 2, torcao: 16 },
          'ombro.D': { avanco: -10, elevacao: 28 }, 'braco.D': { flexao: 158, abertura: -18, torcao: 0 }, 'antebraco.D': { flexao: 92 }, 'mao.D': { flexao: -40 },
          'ombro.E': { avanco: 18 }, 'braco.E': { flexao: 52, abertura: -34 }, 'antebraco.E': { flexao: 34 },
        },
      },
      {
        tempo: 0.5, contatos: PE_D_NA_PONTA,
        corpo: { posicao: [0.03, -0.1, 0.11], giro: { flexao: 14, lado: 0, torcao: 10 } },
        cadeias: giraD(20),
        giros: {
          lombar: { flexao: 14, lado: 2, torcao: 8 }, torax: { flexao: 16, lado: 5, torcao: 20 },
          'ombro.D': { avanco: 26, elevacao: 10 }, 'braco.D': { flexao: 118, abertura: -40 }, 'antebraco.D': { flexao: 26 }, 'mao.D': { flexao: -20 },
          'braco.E': { flexao: 26, abertura: -28 },
        },
      },
      {
        tempo: 0.64, contatos: PE_D_NA_PONTA,
        corpo: { posicao: [0.05, -0.13, 0.15], giro: { flexao: 18, lado: -3, torcao: 16 } },
        cadeias: giraD(30),
        giros: {
          lombar: { flexao: 19, lado: 4, torcao: 12 }, torax: { flexao: 22, lado: 6, torcao: 24 }, pescoco: { flexao: 18, lado: -8, torcao: -14 }, cabeca: { flexao: 16, lado: -8, torcao: -8 },
          'ombro.D': { avanco: 30, elevacao: -10 }, 'braco.D': { flexao: 62, abertura: -46 }, 'antebraco.D': { flexao: 12 }, 'mao.D': { flexao: 22 },
          'braco.E': { flexao: 12, abertura: -26 }, 'antebraco.E': { flexao: 18 },
        },
      },
      {
        tempo: 0.9, contatos: PE_D_NA_PONTA,
        corpo: { posicao: [0.045, -0.125, 0.1], giro: { flexao: 15, lado: -3, torcao: 6 } },
        cadeias: giraD(18),
        giros: {
          lombar: { flexao: 18, torcao: 6 }, torax: { flexao: 23, lado: 6, torcao: 16 }, pescoco: { flexao: 24, lado: -8, torcao: -4 }, cabeca: { flexao: 20, torcao: 0 },
          'braco.D': { flexao: 50, abertura: -48 }, 'antebraco.D': { flexao: 26 }, 'mao.D': { flexao: -10 }, 'braco.E': { flexao: 34, abertura: -34 },
        },
      },
      { tempo: 1.25, contatos: DOIS_PES, cadeias: giraD(0), giros: { torax: { flexao: 17 }, pescoco: { flexao: 16 }, cabeca: { flexao: 13 } } },
      { tempo: 1.55 },
    ].map((p) => ({ interpolacao: 'cubica', ...p })),
  }),
  poses('golpe-b', {
    ...GOLPE_COMUM,
    poses: [
      { tempo: 0, contatos: DOIS_PES },
      {
        tempo: 0.24, contatos: DOIS_PES,
        corpo: { posicao: [0.05, -0.08, -0.02], giro: { flexao: 6, lado: 2, torcao: 14 } },
        giros: { torax: { flexao: 12, lado: 6, torcao: 14 }, 'braco.E': { flexao: 34, abertura: -5, torcao: 0 }, 'antebraco.E': { flexao: 40 } },
      },
      {
        tempo: 0.4, contatos: PE_D_NA_PONTA,
        corpo: { posicao: [0.06, -0.1, -0.03], giro: { flexao: 6, lado: 4, torcao: 15 } },
        cadeias: giraD(0),
        giros: {
          lombar: { flexao: 6, lado: 6, torcao: 12 }, torax: { flexao: 8, lado: 10, torcao: 32 }, pescoco: { flexao: 8, lado: -8, torcao: -30 }, cabeca: { flexao: 0, lado: -6, torcao: -20 },
          'ombro.E': { avanco: -16, elevacao: 14 }, 'braco.E': { flexao: 30, abertura: 22, torcao: 0 }, 'antebraco.E': { flexao: 52 }, 'mao.E': { flexao: -45 },
          'braco.D': { flexao: 52, abertura: -46 },
        },
      },
      {
        tempo: 0.5, contatos: PE_D_NA_PONTA,
        corpo: { posicao: [0.02, -0.105, 0.08], giro: { flexao: 13, lado: 0, torcao: -4 } },
        cadeias: giraD(18),
        giros: {
          lombar: { flexao: 12, lado: 0, torcao: -4 }, torax: { flexao: 18, lado: 0, torcao: -10 },
          'ombro.E': { avanco: 24, elevacao: 8 }, 'braco.E': { flexao: 98, abertura: -32 }, 'antebraco.E': { flexao: 14 }, 'mao.E': { flexao: -10 },
          'braco.D': { flexao: 24, abertura: -34 },
        },
      },
      {
        tempo: 0.64, contatos: PE_D_NA_PONTA,
        corpo: { posicao: [-0.01, -0.12, 0.1], giro: { flexao: 17, lado: -4, torcao: -22 } },
        cadeias: giraD(24),
        giros: {
          lombar: { flexao: 18, lado: -6, torcao: -13 }, torax: { flexao: 26, lado: -8, torcao: -30 }, pescoco: { flexao: 16, lado: 8, torcao: 14 }, cabeca: { flexao: 12, lado: 6, torcao: 8 },
          'ombro.E': { avanco: 32, elevacao: -4 }, 'braco.E': { flexao: 84, abertura: -70 }, 'antebraco.E': { flexao: 30 }, 'mao.E': { flexao: 30 },
          'braco.D': { flexao: 2, abertura: -26 }, 'antebraco.D': { flexao: 22 },
        },
      },
      {
        tempo: 0.92, contatos: PE_D_NA_PONTA,
        corpo: { posicao: [0, -0.1, 0.05], giro: { flexao: 13, lado: -3, torcao: -14 } },
        cadeias: giraD(12),
        giros: {
          lombar: { flexao: 16, lado: -2, torcao: -6 }, torax: { flexao: 22, lado: -2, torcao: -14 }, pescoco: { flexao: 20, lado: 2, torcao: 2 }, cabeca: { flexao: 16, torcao: 0 },
          'braco.E': { flexao: 50, abertura: -52 }, 'antebraco.E': { flexao: 34 }, 'mao.E': { flexao: 0 }, 'braco.D': { flexao: 30, abertura: -38 },
        },
      },
      { tempo: 1.25, contatos: DOIS_PES, cadeias: giraD(0), giros: { torax: { flexao: 17 }, pescoco: { flexao: 16 }, cabeca: { flexao: 13 } } },
      { tempo: 1.55 },
    ].map((p) => ({ interpolacao: 'cubica', ...p })),
  }),
  poses('golpe-c', {
    ...GOLPE_COMUM,
    poses: [
      { tempo: 0, contatos: DOIS_PES },
      {
        tempo: 0.24, contatos: DOIS_PES,
        corpo: { posicao: [0, -0.12, -0.07], giro: { flexao: 14, lado: -2, torcao: -2 } },
        giros: { lombar: { flexao: 16 }, torax: { flexao: 18, lado: 2, torcao: 0 }, 'braco.E': { flexao: 14, abertura: -34 }, 'braco.D': { flexao: 16, abertura: -36 }, 'antebraco.E': { flexao: 62 }, 'antebraco.D': { flexao: 66 } },
      },
      {
        tempo: 0.4, contatos: PE_D_NA_PONTA,
        corpo: { posicao: [0, -0.15, -0.08], giro: { flexao: 14, lado: 0, torcao: 0 } },
        cadeias: giraD(0),
        giros: {
          lombar: { flexao: 14, lado: 0 }, torax: { flexao: 10, lado: 0, torcao: 0 }, pescoco: { flexao: 0, lado: -8, torcao: 0 }, cabeca: { flexao: -16, lado: -12, torcao: 0 },
          'ombro.E': { avanco: -8, elevacao: 14 }, 'ombro.D': { avanco: -6, elevacao: 10 },
          'braco.E': { flexao: 24, abertura: -16, torcao: 0 }, 'braco.D': { flexao: 20, abertura: -20, torcao: 0 }, 'antebraco.E': { flexao: 98 }, 'antebraco.D': { flexao: 92 }, 'mao.E': { flexao: -40 }, 'mao.D': { flexao: -45 },
        },
      },
      {
        tempo: 0.5, contatos: PE_D_NA_PONTA,
        corpo: { posicao: [0.02, -0.09, 0.14], giro: { flexao: 20, lado: 0, torcao: 6 } },
        cadeias: giraD(26),
        giros: {
          lombar: { flexao: 14 }, torax: { flexao: 16, lado: 2, torcao: 4 },
          'ombro.E': { avanco: 26, elevacao: 8 }, 'ombro.D': { avanco: 30, elevacao: 6 },
          'braco.E': { flexao: 126, abertura: -34 }, 'braco.D': { flexao: 134, abertura: -36 }, 'antebraco.E': { flexao: 14 }, 'antebraco.D': { flexao: 10 }, 'mao.E': { flexao: -20 }, 'mao.D': { flexao: -20 },
        },
      },
      {
        tempo: 0.66, contatos: PE_D_NA_PONTA,
        corpo: { posicao: [0.03, -0.13, 0.17], giro: { flexao: 25, lado: 0, torcao: 8 } },
        cadeias: giraD(32),
        giros: {
          lombar: { flexao: 20 }, torax: { flexao: 24, lado: 3, torcao: 6 }, pescoco: { flexao: 10, lado: 6, torcao: -4 }, cabeca: { flexao: -26, lado: 10, torcao: -6 },
          'braco.E': { flexao: 104, abertura: -46 }, 'braco.D': { flexao: 112, abertura: -48 }, 'antebraco.E': { flexao: 58 }, 'antebraco.D': { flexao: 62 }, 'mao.E': { flexao: 30 }, 'mao.D': { flexao: 32 },
        },
      },
      {
        tempo: 0.95, contatos: PE_D_NA_PONTA,
        corpo: { posicao: [0.03, -0.12, 0.09], giro: { flexao: 18, lado: -2, torcao: 2 } },
        cadeias: giraD(16),
        giros: {
          lombar: { flexao: 20 }, torax: { flexao: 25, lado: 5, torcao: 4 }, pescoco: { flexao: 20, lado: -2, torcao: 2 }, cabeca: { flexao: 12, lado: -4, torcao: 0 },
          'braco.E': { flexao: 60, abertura: -42 }, 'braco.D': { flexao: 66, abertura: -44 }, 'antebraco.E': { flexao: 36 }, 'antebraco.D': { flexao: 46 }, 'mao.E': { flexao: 0 }, 'mao.D': { flexao: -8 },
        },
      },
      { tempo: 1.28, contatos: DOIS_PES, cadeias: giraD(0), giros: { torax: { flexao: 17 }, pescoco: { flexao: 16 }, cabeca: { flexao: 13 } } },
      { tempo: 1.6 },
    ].map((p) => ({ interpolacao: 'cubica', ...p })),
  }),
];

const CAI = { saiDe: 'parado' };
const PE_E_NA_PONTA = pe('pe.E', 'ponta');
const D_ARRASTA = [{ apoio: 'pe.D', ponto: 'ponta', superficie: 'chao', arrasta: true }];
const JOELHO_E = [{ apoio: 'joelho.E', ponto: 'frente', superficie: 'chao', arrasta: true }];
// os joelhos escorregam alguns centímetros ao bater, e por isso o contato deles é dos que arrastam
const JOELHOS = [...JOELHO_E, { apoio: 'joelho.D', ponto: 'frente', superficie: 'chao', arrasta: true }];
const NO_CHAO = [...pe('peito', 'frente')];
const viraE = (x) => ({ orientacao: [x, 10, 0] });

export const QUEDA = [
  // Os joelhos dobram, batem no chão perto de 0,7 s, o corpo para um instante e tomba para a frente.
  poses('queda-a', {
    ...CAI,
    eventos: [{ nome: 'joelhos-no-chao', tempo: 0.68 }, { nome: 'peito-no-chao', tempo: 1.38 }],
    poses: [
      { tempo: 0, contatos: DOIS_PES },
      {
        tempo: 0.22, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [0.02, -0.12, 0.04], giro: { flexao: 6, lado: -3, torcao: -4 } },
        cadeias: { 'perna.E': viraE(0), 'perna.D': { alvo: [-0.13, 0.08, -0.09], orientacao: [0, -24, 0] } },
        giros: { lombar: { flexao: 14 }, torax: { flexao: 18 }, pescoco: { flexao: 18 }, cabeca: { flexao: 18 }, 'braco.E': { flexao: 26 }, 'braco.D': { flexao: 30 } },
      },
      {
        tempo: 0.48, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [0, -0.28, 0.25], giro: { flexao: -4, lado: -2, torcao: -4 } },
        cadeias: { 'perna.E': viraE(36), 'perna.D': { alvo: [-0.14, 0.164, -0.01], orientacao: [40, -20, 0] } },
        giros: { lombar: { flexao: 6 }, torax: { flexao: 8 }, pescoco: { flexao: 6 }, cabeca: { flexao: 2 }, 'braco.E': { flexao: 6, abertura: -24 }, 'braco.D': { flexao: 8, abertura: -28 }, 'antebraco.E': { flexao: 26 }, 'antebraco.D': { flexao: 34 } },
      },
      {
        tempo: 0.68, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA, ...JOELHOS],
        corpo: { posicao: [-0.01, -0.468, 0.49], giro: { flexao: 0, lado: 0.5, torcao: -4 } },
        cadeias: { 'perna.E': viraE(66), 'perna.D': { alvo: [-0.15, 0.1787, 0.04], orientacao: [66, -14, 0] } },
        giros: { lombar: { flexao: 12, lado: 2 }, torax: { flexao: 14, lado: 2 }, 'braco.E': { flexao: 28, abertura: -36 }, 'braco.D': { flexao: 30, abertura: -38 } },
      },
      {
        tempo: 0.78, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA, ...JOELHOS],
        corpo: { posicao: [-0.01, -0.466, 0.505] },
      },
      {
        tempo: 0.88, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA, ...JOELHO_E],
        corpo: { posicao: [-0.01, -0.461, 0.53], giro: { flexao: 8, lado: 0, torcao: -4 } },
        cadeias: { 'perna.D': { alvo: [-0.15, 0.1787, 0.04] } },
        giros: { lombar: { flexao: 24 }, torax: { flexao: 28 }, pescoco: { flexao: 28, torcao: 6 }, cabeca: { flexao: 26, torcao: 4 }, 'braco.E': { flexao: 40 }, 'braco.D': { flexao: 70 }, 'antebraco.E': { flexao: 14 }, 'antebraco.D': { flexao: 24 } },
      },
      {
        tempo: 1.01, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA, ...JOELHO_E],
        corpo: { posicao: [-0.01, -0.4443, 0.6284] },
      },
      {
        tempo: 1.14, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [-0.01, -0.461, 0.78], giro: { flexao: 42, lado: 2, torcao: -4 } },
        cadeias: { 'perna.E': viraE(66), 'perna.D': { alvo: [-0.17, 0.1787, 0.15], orientacao: [66, -10, 0] } },
        giros: { lombar: { flexao: 16 }, torax: { flexao: 16 }, 'braco.E': { flexao: 8 }, 'braco.D': { flexao: 125, abertura: -40 }, 'antebraco.D': { flexao: 30 } },
      },
      {
        tempo: 1.21, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [-0.01, -0.5039, 0.8773] },
      },
      {
        tempo: 1.28, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [-0.01, -0.594, 0.97], giro: { flexao: 70, lado: 2, torcao: 0 } },
        cadeias: { 'perna.E': viraE(66), 'perna.D': { alvo: [-0.16, 0.1786, 0.225], orientacao: [70, -8, 0] } },
        giros: { lombar: { flexao: 6 }, torax: { flexao: 6 }, 'braco.E': { flexao: 0, abertura: -38 }, 'braco.D': { flexao: 152, abertura: -34 }, 'antebraco.D': { flexao: 30 }, 'antebraco.E': { flexao: 6 }, 'mao.E': { flexao: -5 } },
      },
      {
        tempo: 1.33, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [-0.01, -0.6966, 1.0327] },
      },
      {
        tempo: 1.38, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [-0.01, -0.823, 1.066], giro: { flexao: 88, lado: 1, torcao: 0 } },
        cadeias: { 'perna.E': viraE(66), 'perna.D': { alvo: [-0.15, 0.1777, 0.2364], orientacao: [70, -6, 0] } },
        giros: { lombar: { flexao: 0, lado: 0 }, torax: { flexao: 0, lado: 0 }, pescoco: { flexao: -14, torcao: 16 }, cabeca: { flexao: -10, torcao: 20 }, 'braco.E': { flexao: -3, abertura: -34 }, 'braco.D': { flexao: 178, abertura: -30 }, 'antebraco.D': { flexao: 16 }, 'mao.D': { flexao: 0 } },
      },
      {
        tempo: 1.52, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [-0.01, -0.822, 1.066], giro: { flexao: 88, lado: 1, torcao: 0 } },
        giros: { pescoco: { flexao: 2, torcao: 24 }, cabeca: { flexao: 4, torcao: 34 }, 'braco.D': { flexao: 179, abertura: -30 }, 'antebraco.D': { flexao: 10 } },
      },
      {
        tempo: 1.75, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA, ...NO_CHAO],
        corpo: { posicao: [-0.01, -0.823, 1.066], giro: { flexao: 88, lado: 1, torcao: 0 } },
        giros: { pescoco: { flexao: 0, torcao: 26 }, cabeca: { flexao: 2, torcao: 38 } },
      },
      { tempo: 2.1, corpo: { posicao: [-0.01, -0.823, 1.066] } },
    ].map((p) => ({ interpolacao: 'cubica', ...p })),
  }),
  // O corpo passa por cima da ponta do pé esquerdo sem dobrar nada, devagar no começo e depressa no fim; os braços nem reagem.
  poses('queda-b', {
    ...CAI,
    eventos: [{ nome: 'peito-no-chao', tempo: 1.42 }],
    poses: [
      { tempo: 0, contatos: PE_D_NA_PONTA },
      {
        tempo: 0.4, contatos: PE_D_NA_PONTA,
        corpo: { posicao: [0.03, -0.045, 0.1], giro: { flexao: 9, lado: -2, torcao: -3 } },
        giros: { lombar: { flexao: 9 }, torax: { flexao: 12 }, pescoco: { flexao: 14 }, cabeca: { flexao: 12 } },
      },
      {
        tempo: 0.72, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [0.04, -0.066, 0.35], giro: { flexao: 21, lado: -1, torcao: -2 } },
        cadeias: { 'perna.E': viraE(0), 'perna.D': { orientacao: [24, -20, 0] } },
        giros: { lombar: { flexao: 6 }, torax: { flexao: 9 }, pescoco: { flexao: 12 }, cabeca: { flexao: 8 }, 'braco.E': { flexao: 34 }, 'braco.D': { flexao: 38 } },
      },
      {
        tempo: 1.0, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [0.04, -0.16, 0.555], giro: { flexao: 36, lado: 0, torcao: 0 } },
        cadeias: { 'perna.E': viraE(4), 'perna.D': { alvo: [-0.17, 0.165, 0.02], orientacao: [40, -14, 0] } },
        giros: { lombar: { flexao: 4, lado: 0 }, torax: { flexao: 7, lado: 0 }, pescoco: { flexao: 6 }, cabeca: { flexao: 2 }, 'braco.E': { flexao: 34 }, 'braco.D': { flexao: 40 } },
      },
      {
        tempo: 1.18, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [0.03, -0.277, 0.774], giro: { flexao: 52, lado: 0, torcao: 0 } },
        cadeias: { 'perna.E': viraE(24), 'perna.D': { alvo: [-0.16, 0.176, 0.1], orientacao: [54, -10, 0] } },
        giros: { lombar: { flexao: 2 }, torax: { flexao: 5 }, pescoco: { flexao: 0 }, cabeca: { flexao: -6 }, 'braco.E': { flexao: 28 }, 'braco.D': { flexao: 34 } },
      },
      {
        tempo: 1.32, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [0.02, -0.48, 0.98], giro: { flexao: 71, lado: 0, torcao: 0 } },
        cadeias: { 'perna.E': viraE(52), 'perna.D': { alvo: [-0.15, 0.176, 0.22], orientacao: [66, -8, 0] } },
        giros: { lombar: { flexao: 0 }, torax: { flexao: 2 }, pescoco: { flexao: -6, torcao: 0 }, cabeca: { flexao: -12, torcao: 0 }, 'braco.E': { flexao: 18, abertura: -36 }, 'braco.D': { flexao: 20, abertura: -36 }, 'antebraco.D': { flexao: 24 } },
      },
      {
        tempo: 1.37, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [0.02, -0.66, 1.055] },
        giros: { 'braco.D': { flexao: 3, abertura: -33 }, 'braco.E': { flexao: 10, abertura: -34 } },
      },
      {
        tempo: 1.4, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [0.02, -0.771, 1.0801] },
      },
      {
        tempo: 1.42, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [0.02, -0.824, 1.095], giro: { flexao: 88, lado: 0, torcao: 0 } },
        cadeias: { 'perna.E': viraE(75), 'perna.D': { alvo: [-0.15, 0.175, 0.265], orientacao: [75, -6, 0] } },
        giros: { lombar: { flexao: 0 }, torax: { flexao: 0 }, 'braco.E': { flexao: -4, abertura: -32 }, 'braco.D': { flexao: -6, abertura: -30 }, 'antebraco.E': { flexao: 8 }, 'antebraco.D': { flexao: 10 }, 'mao.E': { flexao: 0 }, 'mao.D': { flexao: 0 } },
      },
      {
        tempo: 1.48, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [0.02, -0.8235, 1.095] },
        giros: { 'braco.D': { flexao: -7, abertura: -27 }, 'braco.E': { flexao: -4, abertura: -29 } },
      },
      {
        tempo: 1.54, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [0.02, -0.815, 1.095], giro: { flexao: 85, lado: 0, torcao: 0 } },
        giros: { pescoco: { flexao: 4, torcao: -14 }, cabeca: { flexao: 4, torcao: -22 }, 'braco.E': { flexao: -2, abertura: -28 }, 'braco.D': { flexao: -7, abertura: -26 } },
      },
      {
        tempo: 1.68, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA, ...NO_CHAO],
        corpo: { posicao: [0.02, -0.824, 1.095], giro: { flexao: 88, lado: 0, torcao: 0 } },
        giros: { pescoco: { flexao: 0, torcao: -22 }, cabeca: { flexao: 2, torcao: -36 }, 'braco.E': { flexao: -4, abertura: -28 }, 'braco.D': { flexao: -8, abertura: -26 } },
      },
      { tempo: 2.1, corpo: { posicao: [0.02, -0.824, 1.095] } },
    ].map((p) => ({ interpolacao: 'cubica', ...p })),
  }),
  // A perna direita falha primeiro: o joelho direito bate, o corpo vira para esse lado e cai de ombro.
  poses('queda-c', {
    ...CAI,
    eventos: [{ nome: 'joelho-no-chao', tempo: 0.56 }, { nome: 'ombro-no-chao', tempo: 1.12 }],
    poses: [
      { tempo: 0, contatos: PE_D_NA_PONTA },
      {
        tempo: 0.2, contatos: [...PE_E_NA_PONTA, ...pe('pe.D', 'ponta')],
        corpo: { posicao: [-0.04, -0.1, 0.03], giro: { flexao: 10, lado: -9, torcao: 0 } },
        cadeias: { 'perna.E': viraE(0), 'perna.D': { orientacao: [10, -24, 0] } },
        giros: { lombar: { flexao: 10, lado: -4 }, torax: { flexao: 12, lado: -6 }, pescoco: { lado: 6 }, cabeca: { lado: 4 }, 'braco.E': { flexao: 30, abertura: -20 }, 'braco.D': { flexao: 28 } },
      },
      {
        tempo: 0.56, contatos: [...PE_E_NA_PONTA, ...pe('pe.D', 'ponta')],
        corpo: { posicao: [-0.09, -0.436, 0.36], giro: { flexao: 22, lado: -10, torcao: 14 } },
        cadeias: { 'perna.E': viraE(48), 'perna.D': { orientacao: [64, -14, 0] } },
        giros: { lombar: { flexao: 16, lado: -8, torcao: 8 }, torax: { flexao: 18, lado: -10, torcao: 14 }, pescoco: { flexao: 22, lado: 12, torcao: -8 }, cabeca: { flexao: 16, lado: 10 }, 'braco.E': { flexao: 44, abertura: 0 }, 'braco.D': { flexao: 60, abertura: -30 }, 'antebraco.E': { flexao: 30 }, 'antebraco.D': { flexao: 30 } },
      },
      {
        tempo: 0.66, contatos: [...PE_E_NA_PONTA, ...pe('pe.D', 'ponta')],
        corpo: { posicao: [-0.1072, -0.4321, 0.4574] },
      },
      {
        tempo: 0.76, contatos: [...PE_E_NA_PONTA, ...pe('pe.D', 'ponta')],
        corpo: { posicao: [-0.1247, -0.4598, 0.5574] },
      },
      {
        tempo: 0.86, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [-0.14, -0.516, 0.66], giro: { flexao: 46, lado: -12, torcao: 30 } },
        cadeias: { 'perna.E': viraE(62), 'perna.D': { orientacao: [64, -14, 0] } },
        giros: { lombar: { flexao: 14, lado: -8, torcao: 10 }, torax: { flexao: 14, lado: -10, torcao: 16 }, 'braco.E': { flexao: 60, abertura: -10 }, 'braco.D': { flexao: 74, abertura: -44 }, 'antebraco.D': { flexao: 40 } },
      },
      {
        tempo: 0.99, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [-0.1543, -0.6118, 0.8152] },
      },
      {
        tempo: 1.12, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [-0.15, -0.722, 0.96], giro: { flexao: 80, lado: -6, torcao: 42 } },
        cadeias: { 'perna.E': viraE(70), 'perna.D': { alvo: [-0.18, 0.176, 0.16], orientacao: [72, -8, 0] } },
        giros: { lombar: { flexao: -2, lado: 0, torcao: 6 }, torax: { flexao: -3, lado: 2, torcao: 8 }, pescoco: { flexao: 10, lado: 14, torcao: -4 }, cabeca: { flexao: 6, lado: 10, torcao: 0 }, 'braco.E': { flexao: 50, abertura: -30 }, 'braco.D': { flexao: 70, abertura: -70 }, 'antebraco.D': { flexao: 60 } },
      },
      {
        tempo: 1.21, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [-0.145, -0.764, 0.995] },
        giros: { 'braco.E': { flexao: 53, abertura: -23 } },
      },
      {
        tempo: 1.3, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [-0.14, -0.751, 1], giro: { flexao: 86, lado: -4, torcao: 36 } },
        cadeias: { 'perna.D': { alvo: [-0.18, 0.176, 0.18] } },
        giros: { pescoco: { lado: -4 }, cabeca: { lado: -6 }, 'braco.E': { flexao: 52, abertura: -20 }, 'antebraco.E': { flexao: 40 } },
      },
      {
        tempo: 1.6, contatos: [...PE_E_NA_PONTA, ...D_ARRASTA],
        corpo: { posicao: [-0.135, -0.758, 1.005], giro: { flexao: 87, lado: -4, torcao: 32 } },
        giros: { pescoco: { lado: 0 }, cabeca: { lado: -4 }, 'braco.E': { flexao: 54, abertura: -12 }, 'antebraco.E': { flexao: 46 } },
      },
      { tempo: 2, corpo: { posicao: [-0.135, -0.758, 1.005] } },
    ].map((p) => ({ interpolacao: 'cubica', ...p })),
  }),
];
