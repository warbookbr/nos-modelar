/* triangulacao-giro.test.mjs — a face côncava não sai com triângulo invertido (fatia 4 do plano "gaiola rala na origem").
   O leque do canto 0 era aceito sem conferir o giro: na face côncava em que a diagonal 0-2 cai fora do polígono, um triângulo cobria área que não
   era da face. Nos dois sentidos: a face que o leque do canto 0 partia invertida agora sai certa, e a face que ele já partia certo (convexa, côncava
   com o canto 0 que enxerga todos) sai igual. */
import { describe, expect, it } from 'vitest';
import { triangularFace, triangularSemDegenerado } from './triangulacao-face.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const leque0 = (pts) => pts.slice(2).map((_, k) => [0, k + 1, k + 2]);
const newell = (pts) => pts.reduce((n, p, i) => { const c = cruz(p, pts[(i + 1) % pts.length]); return [n[0] + c[0], n[1] + c[1], n[2] + c[2]]; }, [0, 0, 0]);
/* áreas assinadas dos triângulos sobre a normal da face (positivas: giram com a face) */
const areas = (pts, tri) => { const N = newell(pts); const d = Math.hypot(...N); return tri.map(([i, j, k]) => dot(cruz(sub(pts[j], pts[i]), sub(pts[k], pts[i])), N) / d / 2); };
const areaDaFace = (pts) => Math.hypot(...newell(pts)) / 2;

/* quadrilátero côncavo em ponta de seta: o canto 1 é o reentrante, e o leque do canto 0 desenha o triângulo (0,1,2) fora da face */
const SETA = [[-2, -1, 0], [0, 0, 0], [2, -1, 0], [0, 3, 0]];
/* a mesma seta no plano z = 7 e girada, para a normal não ser o eixo z */
const noutroPlano = (pts) => pts.map(([x, y, z]) => [z + 7, x, y]);
const L = [[0, 0, 0], [3, 0, 0], [3, 1, 0], [1, 1, 0], [1, 3, 0], [0, 3, 0]];
const QUADRADO = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]];
const OCTOGONO = Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4), 0]);

describe('triangulação com o giro da face', () => {
  it('a face côncava que o leque do canto 0 partia invertida sai certa: todo triângulo gira com a face e a soma é a área dela', () => {
    for (const pts of [SETA, noutroPlano(SETA)]) {
      expect(Math.min(...areas(pts, leque0(pts)))).toBeLessThan(0);   // o defeito de antes
      for (const t of [triangularFace(pts), triangularSemDegenerado(pts)]) {
        expect(t).toHaveLength(2);
        const a = areas(pts, t);
        expect(Math.min(...a)).toBeGreaterThan(0);
        expect(a.reduce((x, y) => x + y, 0)).toBeCloseTo(areaDaFace(pts), 12);
      }
    }
  });

  it('a face côncava em que o leque do canto 0 já era certo sai igual, e a convexa também', () => {
    expect(Math.min(...areas(L, leque0(L)))).toBeGreaterThan(0);
    expect(triangularFace(L)).toEqual(leque0(L));
    expect(triangularSemDegenerado(L)).toEqual(leque0(L));
    expect(triangularFace(QUADRADO)).toEqual([[0, 1, 2], [0, 2, 3]]);
    expect(triangularSemDegenerado(QUADRADO)).toEqual([[0, 1, 2], [0, 2, 3]]);
    expect(triangularFace(OCTOGONO)).toEqual(triangularFace(OCTOGONO.map((p) => [...p])));
    expect(Math.min(...areas(OCTOGONO, triangularFace(OCTOGONO)))).toBeGreaterThan(0);
  });

  it('o leque do canto 0 de cada rotação do L e da seta: quando o de antes era certo a saída é a mesma, quando era invertido a saída gira com a face', () => {
    for (const base of [L, SETA]) {
      for (let r = 0; r < base.length; r++) {
        const pts = [...base.slice(r), ...base.slice(0, r)];
        const antes = leque0(pts); const agora = triangularSemDegenerado(pts);
        if (Math.min(...areas(pts, antes)) > 0) expect(agora).toEqual(antes);
        else expect(Math.min(...areas(pts, agora))).toBeGreaterThan(0);
      }
    }
  });

  it('a face de volta cruzada, que nenhuma triangulação serve, sai igual ao leque do canto 0 de antes, com a mesma área fora', () => {
    const gravata = [[0, 0, 0], [3, 2, 0], [3, 0, 0], [0, 1, 0]];
    const pentagono = [[0, 0, 0], [4, 3, 0], [4, 0, 0], [0, 2, 0], [-1, 1, 0]];
    for (const base of [gravata, pentagono]) {
      for (let r = 0; r < base.length; r++) {
        const pts = [...base.slice(r), ...base.slice(0, r)];
        const antes = leque0(pts);
        if (Math.min(...areas(pts, antes)) >= 0) continue;
        expect(Math.min(...areas(pts, triangularSemDegenerado(pts)))).toBeLessThan(0);   // sem solução
        expect(triangularSemDegenerado(pts)).toEqual(antes);
        expect(triangularFace(pts)).toEqual(antes);
      }
    }
  });
});
