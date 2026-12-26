/* index.js — a família `cadeira-giratoria`: cadeira de escritório, de diretor e banqueta de balcão, de coluna única e de baixa contagem,
   com cada parte nomeada para a receita dar o material. */
import contrato from './familia.json' with { type: 'json' };
import { definirFamilia } from '../../../src/autoria/chamar-familia.js';
import { COMPOSICOES } from './composicoes.js';
import { derivar } from './derivar.js';
import { EXTENSAO } from './extensao.js';

export const CADEIRA_GIRATORIA = definirFamilia({ contrato, composicoes: COMPOSICOES, derivar, extensoes: [EXTENSAO] });
