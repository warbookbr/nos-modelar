/* index.js — a família `porta-e-vao`: folha de porta de correr ou de abrir e marco do vão, de baixa contagem, com cada parte nomeada para a receita dar
   o material. */
import contrato from './familia.json' with { type: 'json' };
import { definirFamilia } from '../../../src/autoria/chamar-familia.js';
import { COMPOSICOES } from './composicoes.js';
import { derivar } from './derivar.js';
import { EXTENSAO } from './extensao.js';

export const PORTA_E_VAO = definirFamilia({ contrato, composicoes: COMPOSICOES, derivar, extensoes: [EXTENSAO] });
