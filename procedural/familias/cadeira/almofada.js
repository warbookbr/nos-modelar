/* almofada.js — a almofada solta do assento da cadeira: o gomo da família `estofado`, com os números da almofada do jogo, a partir das medidas em
   metro que a composição passa (`larg`, `alt`, `prof` e `centroDaBase`). Devolve os vértices em milímetro e as faces.
   Função pura, usada pela operação (`extensao.js`) e por quem acha a parte dela por um raio (`composicoes.js`). */
import { gomo } from '../estofado/formas.js';

export const GOMO = Object.freeze({ raio: 30, estufa: 18, lados: 12, quina: 5 });
export const LISO_DA_ALMOFADA = 80;

export function gomoDaAlmofada({ larg, alt, prof, centroDaBase }) {
  const [x, y, z, l, a, p] = [...centroDaBase, larg, alt, prof].map((v) => v * 1000);
  return gomo([x - l / 2, x + l / 2, y, y + a, z - p / 2, z + p / 2], GOMO);
}
