/* derivar.js — a chamada da composição do balcão: os parâmetros vão em milímetro, como vieram, e a operação da família os converte. Cada parte leva o raio
   que a acha, o mesmo da família `estofado`. */
import { raioParaAParte } from '../estofado/derivar.js';
import { balcao, chavesDasPartes } from './balcao.js';
import { idDoBalcao } from './composicoes.js';
import contrato from './familia.json' with { type: 'json' };

export function derivar(parametros) {
  const p = Object.fromEntries(Object.keys(contrato.parametros).map((n) => [n, parametros[n]])); const partes = balcao(p);
  return { composicao: idDoBalcao(chavesDasPartes(p)), argumentos: { ...p, ...Object.fromEntries(partes.flatMap(({ nome }, i) => { const { de, dir } = raioParaAParte(partes, nome); return [[`de${i + 1}`, de], [`dir${i + 1}`, dir]]; })) } };
}
