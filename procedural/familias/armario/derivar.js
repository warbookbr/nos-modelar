/* derivar.js — a chamada da composição do armário: os parâmetros vão em milímetro, como vieram, e a operação da família os converte. Cada parte leva o nome
   e o raio que a acha, o mesmo da família `estofado`, que prova vários pontos por face porque puxador e fresta cobrem o centro dela. */
import { raioParaAParte } from '../estofado/derivar.js';
import { armario } from './armario.js';
import { idDoArmario } from './composicoes.js';
import contrato from './familia.json' with { type: 'json' };

export function derivar(parametros) {
  const p = Object.fromEntries(Object.keys(contrato.parametros).map((n) => [n, parametros[n]])); const partes = armario(p);
  return { composicao: idDoArmario(partes.length), argumentos: { ...p, ...Object.fromEntries(partes.flatMap(({ nome }, i) => { const { de, dir } = raioParaAParte(partes, nome); return [[`nome${i + 1}`, nome], [`de${i + 1}`, de], [`dir${i + 1}`, dir]]; })) } };
}
