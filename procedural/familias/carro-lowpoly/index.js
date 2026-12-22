/* index.js — a família carro-lowpoly carregada: o contrato `familia.json`, a composição, o `derivar` e a operação própria
   `carroLowpoly` (`extensao.js`), que gera o sólido pelas camadas (`solido.js`). O registro do produto
   (`procedural/familias/index.js`) importa `CARRO_LOWPOLY` daqui.

   `parametrosDoCarro` completa os parâmetros com os padrões e recusa o desconhecido, o que sai da faixa, a opção que o contrato não
   lista (só as que têm forma construída) e a restrição violada, com as mensagens de `conferirParametros`
   (src/autoria/chamar-familia.js), as mesmas do `chamar`. `carroLowpoly` devolve o sólido, fora de uma receita, e
   `bolsoesDaCarroceria`, a seleção das faces dos bolsões das rodas, a que a receita dá material. */
import { conferirParametros, definirFamilia } from '../../../src/autoria/chamar-familia.js';
import { CONTRATO } from './contrato.js';
import { COMPOSICOES } from './composicoes.js';
import { derivar } from './derivar.js';
import { EXTENSAO } from './extensao.js';
import { solidoDoCarro } from './solido.js';
import { bolsoesDasRodas } from './camadas.js';
import { esqueletoDaFamilia } from './contornos.js';

export { CONTRATO };
export const CARRO_LOWPOLY = definirFamilia({ contrato: CONTRATO, composicoes: COMPOSICOES, derivar, extensoes: [EXTENSAO] });
export const CONTRATO_LIDO = CARRO_LOWPOLY.contrato;

/** Os parâmetros completos e conferidos de uma chamada; recusa com `ErroChamadaDeFamilia`. */
export function parametrosDoCarro(parametros = {}) {
  return conferirParametros(CONTRATO_LIDO, parametros);
}

/** O carro low poly pelos parâmetros (o que não vier sai do padrão do contrato, o carro de base). */
export function carroLowpoly(parametros = {}) {
  return solidoDoCarro(parametrosDoCarro(parametros));
}

/** A seleção das faces de cada bolsão de roda na carroceria (`bolsoesDasRodas`, em camadas.js), em metro, para a receita dar a elas
    um material: `[{ nome, sel }]`. Recebe os parâmetros da chamada (os argumentos de `derivar`, com as sementes, que ficam de fora). */
export function bolsoesDaCarroceria(parametros = {}) {
  const daFamilia = Object.fromEntries(Object.entries(parametros).filter(([nome]) => nome === 'perfil' || Object.hasOwn(CONTRATO_LIDO.parametros, nome)));
  const { A } = esqueletoDaFamilia(parametrosDoCarro(daFamilia));
  const m = (mm) => mm / 1000;
  return bolsoesDasRodas(A).map(({ nome, por, raio }) => ({ nome, sel: { grupo: 'carroceria', onde: { radial: { eixo: 'x', por: por.map(m), max: m(raio) } } } }));
}
