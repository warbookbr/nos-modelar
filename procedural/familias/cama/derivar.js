/* derivar.js — a chamada da composição da cama: os parâmetros vão em milímetro, como vieram, e a operação da família os converte. Cada parte
   leva o raio que a acha, o mesmo do estofado. */
import { raioParaAParte } from '../estofado/derivar.js';
import { cama } from './cama.js';
import { idDaCama } from './composicoes.js';
import contrato from './familia.json' with { type: 'json' };

export function derivar(parametros) {
  const p = Object.fromEntries(Object.keys(contrato.parametros).map((n) => [n, parametros[n]])); const partes = cama(p);
  const combo = { ...p, paineis: p.cabeceira === 'estofada' ? p.paineis : 1, faixa: p.coberta === 'cama' ? p.faixa : 'nenhuma' };
  return { composicao: idDaCama(combo), argumentos: { ...p, ...Object.fromEntries(partes.flatMap(({ nome }, i) => { const { de, dir } = raioParaAParte(partes, nome); return [[`de${i + 1}`, de], [`dir${i + 1}`, dir]]; })) } };
}
