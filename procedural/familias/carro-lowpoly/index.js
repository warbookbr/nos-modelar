/* index.js — a família carro-lowpoly: o contrato lido (`contrato.js`), a chamada que confere os parâmetros como o `chamar`
   das famílias e o sólido do carro pelas camadas (`solido.js`).

   `parametrosDoCarro` completa os parâmetros com os padrões do contrato, recusa o desconhecido, o que sai da faixa e a
   restrição violada (as mensagens de `conferirParametros`, src/autoria/chamar-familia.js) e recusa a opção de escolha que
   a ficha declara e que ainda não tem forma construída, dizendo a que tem. `carroLowpoly` devolve o sólido. */
import { lerFamilia } from '../../../src/autoria/familia.js';
import { ErroChamadaDeFamilia, conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { CONTRATO } from './contrato.js';
import { ESCOLHAS } from './contornos.js';
import { solidoDoCarro } from './solido.js';

export { CONTRATO };
export const CONTRATO_LIDO = lerFamilia(CONTRATO);

/** Os parâmetros completos e conferidos de uma chamada; recusa com `ErroChamadaDeFamilia`. */
export function parametrosDoCarro(parametros = {}) {
  const completos = conferirParametros(CONTRATO_LIDO, parametros);
  for (const [nome, construidas] of Object.entries(ESCOLHAS)) {
    if (construidas.includes(completos[nome])) continue;
    throw new ErroChamadaDeFamilia({
      familia: CONTRATO_LIDO.id,
      campo: `parametros.${nome}`,
      valor: completos[nome],
      aceito: `${construidas.map((o) => `'${o}'`).join(', ')}: a opção '${completos[nome]}' está na ficha do motor e ainda não tem forma construída nem aprovada pela pessoa`,
    });
  }
  return completos;
}

/** O carro low poly pelos parâmetros (o que não vier sai do carro de base). */
export function carroLowpoly(parametros = {}) {
  return solidoDoCarro(parametrosDoCarro(parametros));
}
