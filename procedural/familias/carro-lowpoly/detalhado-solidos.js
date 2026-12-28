/* detalhado-solidos.js — os sólidos simples de que as peças do carro detalhado são feitas, no formato do ajudante das vistas
   (`{ vertices, triangulos, faces, faceDoTriangulo }`), em mm: o prisma da planta, o do lado, a caixa, o tubo e o espelho do lado direito.
   Referencial: [x lateral, y altura, z comprimento], frente em +z. Função pura e determinística. */
import { barraDeSecoes } from './interior.js';

export { barraDeSecoes };
/** O valor da reta de `[a, b]` em `[c, d]`, no ponto `t`. */
export const entre = ([a, b], [c, d], t) => a + ((b - a) * (t - c)) / (d - c);
/** O prisma de um contorno na planta, em [x, z], entre duas alturas. */
export const naPlanta = (nome, pts, ys) => barraDeSecoes(nome, ys.map((y) => pts.map(([x, z]) => [x, y, z])));
/** O prisma de um contorno do lado, em [z, y], entre dois x. */
export const noLado = (nome, pts, xs) => barraDeSecoes(nome, xs.map((x) => pts.map(([z, y]) => [x, y, z])));
export const caixa = (nome, xs, [y0, y1], [z0, z1]) => noLado(nome, [[z0, y0], [z1, y0], [z1, y1], [z0, y1]], xs);
/** O tubo de oito lados ao longo de z, com o raio nos lados, entre dois z. */
export const tubo = (nome, [x, y], raio, zs) => barraDeSecoes(nome, zs.map((z) => Array.from({ length: 8 }, (_, i) => { const a = (Math.PI * (i + 0.5)) / 4; const R = raio / Math.cos(Math.PI / 8); return [x + R * Math.cos(a), y + R * Math.sin(a), z]; })));
/** O tubo que corre para a frente em z, de `z0`, e sobe por uma dobra até a face deitada na altura `teto`, onde acaba cortado rente: `avanco` é
    quanto ele anda para a frente por mm que sobe, e a dobra fica em `zDobra`, no eixo. */
export function tuboQueSobe(nome, [x, y], raio, z0, zDobra, teto, avanco) {
  const naDobra = Math.tan(Math.atan2(1, avanco) / 2);
  const volta = tubo(nome, [0, 0], raio, [0, 1]).vertices.slice(0, 8);
  const dobra = ([, dy]) => zDobra - dy * naDobra;
  return barraDeSecoes(nome, [
    volta.map(([dx, dy]) => [x + dx, y + dy, z0]),
    volta.map((v) => [x + v[0], y + v[1], dobra(v)]),
    volta.map((v) => [x + v[0], teto, dobra(v) + (teto - y - v[1]) * avanco]),
  ]);
}
/** O sólido espelhado em x, com as faces para fora. */
export const espelhado = (s) => ({ ...s, vertices: s.vertices.map(([x, y, z]) => [-x, y, z]), triangulos: s.triangulos.map(([a, b, c]) => [a, c, b]) });
/** O corpo de uma peça, o que se soma, o que se tira e onde ela encosta: `em` é a peça vizinha e `para`, o lado dela. */
export const corpo = (parte, nome, solidos, { menos = [], apoios = [] } = {}) => ({ parte, nome, solidos, menos, apoios });
/** O mesmo corpo dos dois lados: o esquerdo, como veio, e o direito, espelhado. O `*` no nome da vizinha vira o lado. */
export const dosDoisLados = (parte, nome, solidos, { menos = [], apoios = [] } = {}) => [
  corpo(parte, `${nome}Esq`, solidos, { menos, apoios: apoios.map(({ em, para }) => ({ em: em.replace('*', 'Esq'), para })) }),
  corpo(parte, `${nome}Dir`, solidos.map(espelhado), { menos: menos.map(espelhado), apoios: apoios.map(({ em, para: [x, y, z] }) => ({ em: em.replace('*', 'Dir'), para: [-x, y, z] })) }),
];
/** Um recorte da lataria dos dois lados, em pares [nome, sólido]. */
export const recorteDosDois = (nome, solido) => [[`${nome}Esq`, solido], [`${nome}Dir`, espelhado(solido)]];
/** Quanto um recorte passa da lataria para fora, em mm. */
export const FORA = 30;
/** A moldura das janelas do carro de base, em mm: a distância das linhas novas às bordas e entre as peças vizinhas. */
export const MARGEM = 40;
