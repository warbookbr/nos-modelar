/* solidos.mjs — malhas triangulares fechadas e gerais para a prova do corte por plano: um cubo de 1 m e uma cunha (prisma de seção
   triangular retângula) cuja face inclinada x + y = 1 o plano corta fora dos vértices. Sem peça do acervo nem objeto de domínio. */

/** Cubo [0,1]³, faces para fora, cada face quadrada em dois triângulos pela diagonal. */
export function cubo() {
  const vertices = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
  const quads = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]];
  const triangulos = quads.flatMap(([a, b, c, d]) => [[a, b, c], [a, c, d]]);
  return { vertices, triangulos, ancoras: { baixo: [0.5, 0.1, 0.5], cima: [0.5, 0.9, 0.5], noPlano: [0.2, 0.3, 0.2] } };
}

/** Cunha: seção (0,0), (1,0), (0,1) no plano xy, de z = 0 a z = 1; volume 0,5. A face inclinada é x + y = 1. */
export function cunha() {
  const vertices = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1]];
  const triangulos = [[0, 2, 1], [3, 4, 5], [0, 1, 4], [0, 4, 3], [1, 2, 5], [1, 5, 4], [0, 3, 5], [0, 5, 2]];
  return { vertices, triangulos };
}
