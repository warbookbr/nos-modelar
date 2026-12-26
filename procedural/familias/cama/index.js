/* index.js — a família `cama`: cama de casal, de solteiro e de cela, com a estrutura, o colchão, a coberta e os travesseiros nomeados para a
   receita dar o material. */
import contrato from './familia.json' with { type: 'json' };
import { definirFamilia } from '../../../src/autoria/chamar-familia.js';
import { COMPOSICOES } from './composicoes.js';
import { derivar } from './derivar.js';
import { EXTENSAO } from './extensao.js';

export const CAMA = definirFamilia({ contrato, composicoes: COMPOSICOES, derivar, extensoes: [EXTENSAO] });
