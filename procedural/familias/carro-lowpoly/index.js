/* index.js — a família carro-lowpoly carregada: o contrato `familia.json`, a composição, o `derivar` e a operação própria
   `carroLowpoly` (`extensao.js`), que gera o sólido pelas camadas (`solido.js`). O registro do produto
   (`procedural/familias/index.js`) importa `CARRO_LOWPOLY` daqui.

   `parametrosDoCarro` completa os parâmetros com os padrões e recusa o desconhecido, o que sai da faixa, a opção que o contrato não
   lista (só as que têm forma construída) e a restrição violada, com as mensagens de `conferirParametros`
   (src/autoria/chamar-familia.js), as mesmas do `chamar`. `carroLowpoly` devolve o sólido, fora de uma receita. */
import { conferirParametros, definirFamilia } from '../../../src/autoria/chamar-familia.js';
import { CONTRATO } from './contrato.js';
import { COMPOSICOES } from './composicoes.js';
import { derivar } from './derivar.js';
import { EXTENSAO } from './extensao.js';
import { solidoDoCarro } from './solido.js';

export { CONTRATO };
export const CARRO_LOWPOLY = definirFamilia({ contrato: CONTRATO, composicoes: COMPOSICOES, derivar, extensoes: [EXTENSAO] });
export const CONTRATO_LIDO = CARRO_LOWPOLY.contrato;

/** Os parâmetros completos e conferidos de uma chamada; recusa com `ErroChamadaDeFamilia`. */
export function parametrosDoCarro(parametros = {}) {
  return conferirParametros(CONTRATO_LIDO, parametros);
}

/** O carro low poly pelos parâmetros (o que não vier sai do carro de base). */
export function carroLowpoly(parametros = {}) {
  return solidoDoCarro(parametrosDoCarro(parametros));
}
