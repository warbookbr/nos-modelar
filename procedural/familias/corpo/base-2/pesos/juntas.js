/* juntas.js — os pesos de cada junta da versão alta, na ordem em que valem, por cima dos pesos de partida que vêm nos dados. É o ponto de troca dos pesos da base 2:
 * quem muda uma junta muda `membros.js` ou `tronco.js`, e a forma parada não se mexe. */
import { COTOVELO, JOELHO, pesarJunta } from './membros.js';
import { pesarFlanco, pesarOmbro, pesarQuadril } from './tronco.js';
import { DOBRAS, encostar } from './contato.js';

const doOutroLado = (n) => n.replace(/\.([ED])$/, (_, l) => (l === 'E' ? '.D' : '.E'));

/* para cada ponto, o que é espelho dele, achado pelo lugar; na costura do pescoço as voltas não casam ponto a ponto, e lá vale o mais perto até 4 mm */
function pares(V, folga = 4) {
  const c = (x) => Math.floor(x / 4), caixa = new Map(); V.forEach((p, v) => { const k = `${c(p[0])},${c(p[1])},${c(p[2])}`; if (!caixa.has(k)) caixa.set(k, []); caixa.get(k).push(v); });
  return V.map(([x, y, z], v) => {
    let m = -1, d = folga;
    for (let a = -1; a <= 1; a += 1) for (let b = -1; b <= 1; b += 1) for (let e = -1; e <= 1; e += 1) for (const j of caixa.get(`${c(-x) + a},${c(y) + b},${c(z) + e}`) ?? []) { const q = Math.hypot(V[j][0] + x, V[j][1] - y, V[j][2] - z); if (q < d) { d = q; m = j; } }
    if (m < 0) throw new Error(`base-2: o ponto ${v} não tem espelho`); return m;
  });
}
function espelharPesos(V, W) { const P = pares(V); return W.map((w, v) => (V[v][0] > -1e-3 ? w : new Map([...W[P[v]]].map(([n, x]) => [doOutroLado(n), x])))); }

/* quatro casas, até 4 ossos, soma 1: os mesmos números em qualquer máquina */
const arrumar = (W) => W.map((w) => {
  const l = [...w].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 4), s = l.reduce((t, [, x]) => t + x, 0), q = l.map(([n, x]) => [n, Math.round((x / s) * 1e4) / 1e4]).filter(([, x]) => x > 0);
  q[0][1] = Math.round((q[0][1] + 1 - q.reduce((t, [, x]) => t + x, 0)) * 1e4) / 1e4; return new Map(q);
});

/** Os pesos novos da malha `{ vertices, faces, pesos }`; o lado direito é o espelho do esquerdo. */
export function pesarJuntas({ vertices: V, faces, pesos }) {
  let W = pesarJunta(V, pesos, JOELHO);
  W = pesarJunta(V, W, COTOVELO);
  W = pesarOmbro(V, faces, W);
  W = pesarFlanco(V, W);
  W = pesarQuadril(V, W);
  for (const dobra of Object.values(DOBRAS)) W = encostar(V, faces, W, dobra);
  return arrumar(espelharPesos(V, W));
}
