/* triangulo-invertido.test.mjs — a régua acusa o leque do canto 0 de uma face côncava e deixa passar a face que a triangulação do núcleo parte certo. */
import { describe, expect, it } from 'vitest';
import { triangularFace } from '../../../procedural/nucleo/triangulacao-face.js';
import { medirTrianguloInvertido } from './triangulo-invertido.mjs';

const neutroDe = (faces) => {
  const V = new Map(); const F = new Map();
  faces.forEach((pts, n) => { const vs = pts.map((p, i) => { const id = n * 100 + i; V.set(id, p); return id; }); F.set(n, { id: n, vs, parte: 'p' }); });
  return { V, F };
};
/* o leque do canto 0 como era: o defeito plantado */
const leque0 = (pts) => pts.slice(2).map((_, k) => [0, k + 1, k + 2]);

/* ponta de seta côncava: o canto 1 entra no polígono e o leque do canto 0 desenha o triângulo (0,1,2) para fora dele */
const SETA = [[-2, -1, 0], [0, 0, 0], [2, -1, 0], [0, 3, 0]];
const QUADRADO = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]];
const L = [[0, 0, 0], [3, 0, 0], [3, 1, 0], [1, 1, 0], [1, 3, 0], [0, 3, 0]];

describe('régua de triângulo invertido', () => {
  it('o leque do canto 0 de uma face côncava é acusado, com a área posta fora da face', () => {
    const m = medirTrianguloInvertido(neutroDe([SETA]), { triangular: leque0 });
    expect(m.total).toBe(1);
    expect(m.faces[0]).toMatchObject({ id: 0, cantos: 4, invertidos: 1 });
    expect(m.areaForaM2).toBeGreaterThan(0);
  });

  it('a triangulação do núcleo parte a mesma face certa, e a face convexa e a em L não são acusadas', () => {
    const neutro = neutroDe([SETA, QUADRADO, L]);
    expect(medirTrianguloInvertido(neutro)).toMatchObject({ total: 0, areaForaM2: 0 });
    expect(medirTrianguloInvertido(neutro, { triangular: leque0 }).faces.map((f) => f.id)).toContain(0);
    expect(medirTrianguloInvertido(neutroDe([QUADRADO]), { triangular: leque0 }).total).toBe(0);
    expect(triangularFace(QUADRADO)).toEqual([[0, 1, 2], [0, 2, 3]]);
  });

  it('a face côncava transladada e com os cantos em outra ordem também é acusada no leque antigo e passa na do núcleo', () => {
    const girada = [...SETA.slice(1), SETA[0]].map(([x, y, z]) => [x + 5, y - 3, z + 2]);
    expect(medirTrianguloInvertido(neutroDe([girada])).total).toBe(0);
    const todas = [0, 1, 2, 3].map((r) => [...girada.slice(r), ...girada.slice(0, r)]);
    expect(todas.some((pts) => medirTrianguloInvertido(neutroDe([pts]), { triangular: leque0 }).total === 1)).toBe(true);
    for (const pts of todas) expect(medirTrianguloInvertido(neutroDe([pts])).total).toBe(0);
  });

  it('a face de volta cruzada (a gravata) não tem triangulação certa: sai em `cruzadas`, fora do total', () => {
    const GRAVATA = [[0, 0, 0], [3, 2, 0], [3, 0, 0], [0, 1, 0]];
    const m = medirTrianguloInvertido(neutroDe([GRAVATA]));
    expect(m.total).toBe(0);
    expect(m.cruzadas.map((f) => f.id)).toEqual([0]);
    expect(medirTrianguloInvertido(neutroDe([SETA]), { triangular: leque0 }).cruzadas).toEqual([]);
  });
});
