/* realista-nivel-principal-pernas-formas.js — as formas de que as pernas do nível principal são feitas: o torno de poucos lados, o anel oval de um loft, a varredura de uma seção num arco e o
   contorno octogonal. Todas fechadas, com a normal por quadrilátero de `realista-nivel-perto-formas.js`; a tampa escondida reaproveita a normal que o ponto já tem. Milímetro. */
import { soma } from '../../../modulos/movimento/src/vetor.js';
import { aneis, no3 } from './realista-nivel-perto-formas.js';
import { oval } from './realista-pernas-loft.js';

const RAD = Math.PI / 180;

/** O sólido de revolução no eixo `e` em torno de `c`: `perfil` é `[[raio, posição no eixo a partir de c]]`, com `n` lados. */
export function torno(c, e, perfil, n, { tampas = [true, true], vinco = Math.max(50, 366 / n) } = {}) {
  return aneis(perfil.map(([r, ao]) => Array.from({ length: n }, (_, i) => soma(c, no3(e, ao, r * Math.cos((2 * Math.PI * i) / n), r * Math.sin((2 * Math.PI * i) / n))))), { tampas, vinco });
}

/** O anel de uma volta oval: no eixo y a volta é (x, z) na altura `h`; no eixo z é (x, y) na posição `h`. */
export const anelDeAltura = (h, q, n) => oval(q, n).map(([x, z]) => [x, h, z]);
export const anelDeFundo = (z, q, n) => oval(q, n).map(([x, y]) => [x, y, z]);

/** A seção `[[raio, b]]` varrida num arco de `de` a `ate` graus em `passos` trechos; `ponto(angulo em radiano, raio, b)` dá o lugar. */
export function varrida(secao, de, ate, passos, ponto, { vinco = 40, tampas = [true, true] } = {}) {
  return aneis(Array.from({ length: passos + 1 }, (_, i) => secao.map(([r, b]) => ponto((de + ((ate - de) * i) / passos) * RAD, r, b))), { vinco, tampas });
}

/** O retângulo de cantos cortados: (a, b) do centro, meias medidas e o corte. */
export const oitavado = (a, b, ma, mb, c) => [[a - ma, b - mb + c], [a - ma + c, b - mb], [a + ma - c, b - mb], [a + ma, b - mb + c], [a + ma, b + mb - c], [a + ma - c, b + mb], [a - ma + c, b + mb], [a - ma, b + mb - c]];
