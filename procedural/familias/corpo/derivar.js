/* derivar.js — a chamada da composição do corpo: os parâmetros vão como vieram, e a operação da família faz a malha. */
import { idDoCorpo } from './composicoes.js';
import contrato from './familia.json' with { type: 'json' };

export function derivar(parametros) {
  return { composicao: idDoCorpo(parametros), argumentos: Object.fromEntries(Object.keys(contrato.parametros).map((n) => [n, parametros[n]])) };
}
