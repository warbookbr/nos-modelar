/* derivar.js — a chamada da composição da mesa: os parâmetros vão em milímetro, como vieram, e a operação da família os converte. Cada
   parte leva o raio que a acha, o mesmo que o estofado usa: sai de meio milímetro acima de uma face livre dela e volta para a face. */
import { raioParaAParte } from '../estofado/derivar.js';
import { idDaMesa } from './composicoes.js';
import { mesa } from './mesa.js';
import contrato from './familia.json' with { type: 'json' };

export function derivar(parametros) {
  const p = Object.fromEntries(Object.keys(contrato.parametros).map((n) => [n, parametros[n]])); const partes = mesa(p);
  return { composicao: idDaMesa(p), argumentos: { ...p, ...Object.fromEntries(partes.flatMap(({ nome }, i) => { const { de, dir } = raioParaAParte(partes, nome); return [[`de${i + 1}`, de], [`dir${i + 1}`, dir]]; })) } };
}
