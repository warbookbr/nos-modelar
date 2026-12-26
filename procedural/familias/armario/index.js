/* index.js — a família `armario`: móvel leve de guardar, com a frente repartida em até três faixas e cada porta e gaveta como parte nomeada. */
import contrato from './familia.json' with { type: 'json' };
import { definirFamilia } from '../../../src/autoria/chamar-familia.js';
import { COMPOSICOES } from './composicoes.js';
import { derivar } from './derivar.js';
import { EXTENSAO } from './extensao.js';

export const ARMARIO = definirFamilia({ contrato, composicoes: COMPOSICOES, derivar, extensoes: [EXTENSAO] });
