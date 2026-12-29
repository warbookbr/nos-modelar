/* realista-partes.js — o que as três partes do nível realista têm em comum: o lado direito é o espelho do esquerdo, no osso do outro lado. */
import { espelhar } from './carcaca-solidos.js';

/** As peças do lado esquerdo (nome sem lado, osso "x.E") e o espelho delas, com o nome terminado em `.E` e `.D`. */
export const doisLados = (esquerdo) => [
  ...esquerdo.map((q) => ({ ...q, nome: `${q.nome}.E` })),
  ...esquerdo.map((q) => ({ ...q, ...espelhar(q), nome: `${q.nome}.D`, osso: q.osso.replace(/\.E$/, '.D') })),
];
