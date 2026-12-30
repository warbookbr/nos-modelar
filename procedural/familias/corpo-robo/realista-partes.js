/* realista-partes.js — o que as três partes do nível realista têm em comum: a gola sob um motor de giro e o lado direito, que é o espelho do esquerdo no osso do outro lado. */
import { espelhar } from './carcaca-solidos.js';
import { revolucao } from './realista-solidos.js';

/** A gola do membro que gira sob um motor: sobe `sobe` mm do topo dele (`y`) por fora do motor de raio `motor`, a 1,6 mm, e tapa a fresta por onde se via através. */
export const gola = (x, y, motor, { sobe = 4.5, parede = 1.4, n = 20 } = {}) => revolucao([[motor - 3, -2.5], [motor + 1.6 + parede, 0.4], [motor + 1.6 + parede, sobe - 0.5], [motor + 1.6, sobe], [motor + 1.6, 0.5]], { centro: [x, y, 0], eixo: [0, 1, 0], n });

/** As peças do lado esquerdo (nome sem lado, osso "x.E") e o espelho delas, com o nome terminado em `.E` e `.D`. */
export const doisLados = (esquerdo) => [
  ...esquerdo.map((q) => ({ ...q, nome: `${q.nome}.E` })),
  ...esquerdo.map((q) => ({ ...q, ...espelhar(q), nome: `${q.nome}.D`, osso: q.osso.replace(/\.E$/, '.D') })),
];
