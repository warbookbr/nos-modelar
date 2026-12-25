/* derivar.js — a chamada da composição do pano: os parâmetros vão como vieram, em milímetro, e a operação da família os converte. A semente é
   o ponto a meio milímetro da maior face do pano, por fora, e a direção volta para ela: é o raio que acha a parte. */
import { ID_DO_PANO } from './composicoes.js';
import contrato from './familia.json' with { type: 'json' };
import { tecido } from './pedido.js';

function raioParaOPano({ vertices, faces }) {
  let maior = null;
  for (const f of faces) {
    const [a, b, c] = f.map((k) => vertices[k]); const u = b.map((v, e) => v - a[e]); const w = c.map((v, e) => v - a[e]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const area = Math.sqrt(n[0] ** 2 + n[1] ** 2 + n[2] ** 2);
    if (n[1] > 0 && area > (maior?.area ?? 0)) maior = { area, n: n.map((v) => v / area), meio: a.map((v, e) => (v + b[e] + c[e]) / 3) };
  }
  return { semente: maior.meio.map((v, e) => (v + maior.n[e] / 2) / 1000), direcao: maior.n.map((v) => -v) };
}

export function derivar(parametros) {
  const p = Object.fromEntries(Object.keys(contrato.parametros).map((n) => [n, parametros[n]]));
  return { composicao: ID_DO_PANO, argumentos: { ...p, ...raioParaOPano(tecido(p)) } };
}
