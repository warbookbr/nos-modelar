/* realista-tronco-facetas.js — a placa de planos do tronco realista: uma grade de cantos em 3D vira uma chapa fechada com espessura, em que cada quina entre dois planos e cada beirada
   ganham um chanfro estreito, que pega luz sem arredondar o plano. Milímetro. */
import { cruz, menos, soma, unitario, vezes, escalar } from '../../../modulos/movimento/src/vetor.js';
import { solido } from './carcaca-solidos.js';

const rumo = (a, b, mm) => soma(a, vezes(menos(b, a), Math.min(0.4, mm / (Math.hypot(...menos(b, a)) || 1))));
/* cada quina da linha vira dois pontos a `r` mm dela, e cada ponta ganha um a `r` para dentro */
const chanfrar = (l, r) => l.flatMap((p, k) => [...(k ? [rumo(p, l[k - 1], r)] : [p]), ...(k + 1 < l.length ? [rumo(p, l[k + 1], r)] : [p])]);
const transpor = (g) => g[0].map((_, j) => g.map((l) => l[j]));

/** O ponto e a normal da grade em `(i, j)` fracionários; `fora` diz para que lado é o lado de fora. */
export function naGrade(grade, i, j, fora) {
  const a = Math.max(0, Math.min(grade.length - 2, Math.floor(i))), b = Math.max(0, Math.min(grade[0].length - 2, Math.floor(j))), s = i - a, t = j - b;
  const [p, q, r, w] = [grade[a][b], grade[a + 1][b], grade[a + 1][b + 1], grade[a][b + 1]];
  const misto = (x, y, k) => soma(x, vezes(menos(y, x), k));
  const centro = misto(misto(p, q, s), misto(w, r, s), t);
  let n = unitario(cruz(menos(misto(q, r, t), misto(p, w, t)), menos(misto(w, r, s), misto(p, q, s))));
  if (escalar(n, fora) < 0) n = vezes(n, -1);
  return { centro, eixo: n };
}

/**
 * `grade[i][j]` são os cantos da face de fora: `i` anda de lado e `j` de baixo para cima. `fora` é a direção do lado de fora, `grossura` a da chapa e `raio` o chanfro, em mm.
 */
export function facetada(grade, { fora, grossura = 8, raio = 2.6 }) {
  const fina = transpor(transpor(grade.map((l) => chanfrar(l, raio))).map((l) => chanfrar(l, raio)));
  const I = fina.length, J = fina[0].length, F = [];
  const normais = fina.map((l, i) => l.map((_, j) => {
    const de = (a, b) => fina[Math.max(0, Math.min(I - 1, a))][Math.max(0, Math.min(J - 1, b))];
    let n = unitario(cruz(menos(de(i + 1, j), de(i - 1, j)), menos(de(i, j + 1), de(i, j - 1))));
    if (escalar(n, fora) < 0) n = vezes(n, -1);
    return n;
  }));
  const V = [];
  for (const dentro of [false, true]) for (let i = 0; i < I; i += 1) for (let j = 0; j < J; j += 1) {
    const borda = i === 0 || j === 0 || i === I - 1 || j === J - 1;
    V.push(soma(fina[i][j], vezes(normais[i][j], dentro ? -grossura : borda ? -raio * 0.75 : 0)));
  }
  const id = (d, i, j) => d * I * J + i * J + j, quadra = (a, b, c, d) => F.push([a, b, c], [a, c, d]);
  for (let i = 0; i + 1 < I; i += 1) {
    for (let j = 0; j + 1 < J; j += 1) {
      quadra(id(0, i, j), id(0, i + 1, j), id(0, i + 1, j + 1), id(0, i, j + 1));
      quadra(id(1, i + 1, j), id(1, i, j), id(1, i, j + 1), id(1, i + 1, j + 1));
    }
    quadra(id(1, i, 0), id(1, i + 1, 0), id(0, i + 1, 0), id(0, i, 0));
    quadra(id(0, i, J - 1), id(0, i + 1, J - 1), id(1, i + 1, J - 1), id(1, i, J - 1));
  }
  for (let j = 0; j + 1 < J; j += 1) {
    quadra(id(1, 0, j), id(0, 0, j), id(0, 0, j + 1), id(1, 0, j + 1));
    quadra(id(0, I - 1, j), id(1, I - 1, j), id(1, I - 1, j + 1), id(0, I - 1, j + 1));
  }
  return solido(V, F, 40);
}
