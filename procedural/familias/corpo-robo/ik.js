/* ik.js — a conta do braço no plano do ombro: os ângulos que levam o punho a um ponto, e o quanto o ombro abre para as palmas ficarem a uma distância do meio do corpo. */
import { GRAU } from '../../../modulos/movimento/src/vetor.js';
import { alturaDoQuadril } from './ficha.js';

/* a mão dos blocos: a folga abaixo do punho e o comprimento, em milímetro */
export const MAO = { folga: (f) => f.folgaDeGiro, comprimento: (f) => f.altura * 0.075 };
/** O meio da face da palma, abaixo do punho, em milímetro. */
export const centroDaPalma = (f) => MAO.folga(f) + MAO.comprimento(f) / 2;

/** `{ inclinar, dobrar, abrir }` em graus para o punho em `punho` (`y` alto e `z` à frente, mm), com a bacia deslocada e inclinada; as palmas ficam a `meia` mm do meio. */
export function bracoAte(f, { bacia, frente }, punho, meia) {
  const Q = alturaDoQuadril(f), c = Math.cos(frente * GRAU), s = Math.sin(frente * GRAU), alto = f.alturaDoOmbro - Q;
  const ombro = { y: Q + bacia[1] + alto * c, z: bacia[2] + alto * s };
  /* o alvo visto do tronco inclinado */
  const dy = punho.y - ombro.y, dz = punho.z - ombro.z, y = dy * c + dz * s, z = -dy * s + dz * c;
  const a = f.bracoAcimaDoCotovelo, b = f.ombroAoPunho - a, r = Math.min(a + b, Math.hypot(y, z));
  const dobrar = -Math.acos(Math.max(-1, Math.min(1, (r * r - a * a - b * b) / (2 * a * b))));
  const beta = Math.atan2(b * Math.sin(dobrar), a + b * Math.cos(dobrar)), inclinar = Math.atan2(-z, -y) - beta;
  return { inclinar: inclinar / GRAU, dobrar: dobrar / GRAU, abrir: abrirAte(f, dobrar / GRAU, meia), extensao: Math.hypot(y, z) / (a + b) };
}

/** O alto do disco do joelho (mm) com o pé no lugar e a bacia descida e recuada de `bacia` em relação ao repouso. */
export function altoDoJoelho(f, bacia) {
  const y = alturaDoQuadril(f) + bacia[1] - f.alturaDoTornozelo, z = bacia[2], d = Math.hypot(y, z);
  const noQuadril = Math.acos(Math.max(-1, Math.min(1, (f.canela ** 2 + d * d - f.coxa ** 2) / (2 * f.canela * d))));
  return f.alturaDoTornozelo + f.canela * Math.cos(noQuadril - Math.atan2(-z, y)) + f.motorGrande.diametro / 2;
}

/** Quanto o ombro abre (graus) para as palmas ficarem a `meia` mm do meio, com o cotovelo em `dobrar`. */
export function abrirAte(f, dobrar, meia) {
  const a = f.bracoAcimaDoCotovelo, b = f.ombroAoPunho - a;
  const alcance = a + (b + centroDaPalma(f)) * Math.cos(dobrar * GRAU), falta = meia - f.meiaLarguraEntreOmbros;
  return (Math.asin(falta / Math.hypot(alcance, f.palmaAoEixo)) + Math.atan2(f.palmaAoEixo, alcance)) / GRAU;
}
