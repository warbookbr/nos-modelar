/* index.js — a família `corpo`: o corpo com ossos e pesos, contínuo ou em partes rígidas. A receita que a chama declara `ESQUELETO: ESQUELETO_DO_CORPO`. */
import contrato from './familia.json' with { type: 'json' };
import { definirFamilia } from '../../../src/autoria/chamar-familia.js';
import { COMPOSICOES } from './composicoes.js';
import { derivar } from './derivar.js';
import { EXTENSAO } from './extensao.js';

export { ESQUELETO_DO_CORPO } from './corpo.js';
export const CORPO = definirFamilia({ contrato, composicoes: COMPOSICOES, derivar, extensoes: [EXTENSAO] });
