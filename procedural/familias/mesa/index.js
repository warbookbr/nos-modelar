/* index.js — a família `mesa`: mesa de jantar, de centro, de reunião, de trabalho e escrivaninha de baixa contagem, com cada parte nomeada para a receita dar o material. */
import contrato from './familia.json' with { type: 'json' };
import { definirFamilia } from '../../../src/autoria/chamar-familia.js';
import { COMPOSICOES } from './composicoes.js';
import { derivar } from './derivar.js';
import { EXTENSAO } from './extensao.js';

export const MESA = definirFamilia({ contrato, composicoes: COMPOSICOES, derivar, extensoes: [EXTENSAO] });
