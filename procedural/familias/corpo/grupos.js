/* grupos.js — as zonas de aparência, os ângulos de sombreado e os ossos com peça de cada corpo, por nível (0 em partes, 1 contínuo) e detalhe. É declarado, e não
   lido da malha, para importar a família não gerar corpo nenhum; `corpo.test.mjs` recusa a declaração que não bate com a malha e escreve a certa. */
const TUBOS = ['cabelo', 'calca', 'camisa', 'pele', 'sapato'];
const ROSTO = [...TUBOS, 'boca', 'iris', 'labio', 'olho', 'orbita'];
const DE_PERTO = [...ROSTO, 'mecha', 'orelha', 'palpebra'];
const DO_ZUMBI = ['dente', 'ferida'];
const NO_MEIO = ['cabeca', 'lombar', 'pescoco', 'quadril', 'torax'], DOS_LADOS = ['antebraco', 'braco', 'canela', 'coxa', 'mao', 'ombro', 'pe'];
const OSSOS = [...NO_MEIO, ...DOS_LADOS.flatMap((o) => [`${o}.D`, `${o}.E`])];
const grupo = (zonas, vincos, ossos = []) => Object.freeze({ zonas: [...zonas].sort(), vincos, ossos: [...ossos].sort() });

export const GRUPOS = Object.freeze({
  neutro: [
    { perto: grupo(ROSTO, [28, 60, 62], OSSOS), longe: grupo(TUBOS, [62], OSSOS) },
    { perto: grupo(DE_PERTO, [28, 60, 62, 80]), longe: grupo(ROSTO, [28, 60, 62]) },
  ],
  zumbi: [
    { perto: grupo([...ROSTO, ...DO_ZUMBI], [28, 48, 62], OSSOS), longe: grupo(TUBOS, [62], OSSOS) },
    { perto: grupo([...DE_PERTO, ...DO_ZUMBI, 'osso'], [28, 48, 62, 80]), longe: grupo([...ROSTO, ...DO_ZUMBI], [28, 48, 62]) },
  ],
});
