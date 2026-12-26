/* derivar.js — a chamada da composição da porta: os parâmetros vão em milímetro, como vieram, e a operação da família os converte. Cada parte leva o
   nome, o sombreado e o raio que a acha. O raio sai de meio milímetro acima de um ponto livre de uma face da parte: a ripa cobre o meio das faces do
   enchimento, e por isso cada face é provada em vários pontos, e não só no centro. */
import { raioParaAParte } from '../estofado/derivar.js';
import { idDaPorta } from './composicoes.js';
import { porta } from './porta.js';
import contrato from './familia.json' with { type: 'json' };

export function derivar(parametros) {
  const p = Object.fromEntries(Object.keys(contrato.parametros).map((n) => [n, parametros[n]])); const partes = porta(p);
  return {
    composicao: idDaPorta(partes.length),
    argumentos: { ...p, ...Object.fromEntries(partes.flatMap(({ nome, liso }, i) => { const { de, dir } = raioParaAParte(partes, nome); return [[`nome${i + 1}`, nome], [`de${i + 1}`, de], [`dir${i + 1}`, dir], [`liso${i + 1}`, liso]]; })) },
  };
}
