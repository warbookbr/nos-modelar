/* index.js — a família `tecido`: o pano solto sobre um móvel, que sai já caído numa peça só, a parte `pano`. */
import contrato from './familia.json' with { type: 'json' };
import { definirFamilia } from '../../../src/autoria/chamar-familia.js';
import { COMPOSICOES } from './composicoes.js';
import { derivar } from './derivar.js';
import { EXTENSAO } from './extensao.js';

export const TECIDO = definirFamilia({ contrato, composicoes: COMPOSICOES, derivar, extensoes: [EXTENSAO] });
