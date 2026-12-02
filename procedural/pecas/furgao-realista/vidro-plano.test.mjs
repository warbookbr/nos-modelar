/* O cristal plano do furgão como um polígono só (receita/vidro-plano.js): passa a gaiola plana e o bojo dentro de PLANICIDADE_MAXIMA_MM; recusa o bojo de 0,5 mm e a borda levantada 3 mm. */
import { describe, expect, it } from 'vitest';
import { cristalDeUmaFace, PLANICIDADE_MAXIMA_MM } from './receita/vidro-plano.js';

/* uma grade de 4 x 4 quadriláteros de 100 mm no plano z = 0; `levantar` sobe pontos pelo nome */
function grade(levantar = {}) {
  const n = 5; const posicoes = new Map(); const nome = (i, j) => `p${i}_${j}`;
  for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) posicoes.set(nome(i, j), [i * 100, j * 100, levantar[nome(i, j)] ?? 0]);
  const faces = [];
  for (let i = 0; i + 1 < n; i += 1) for (let j = 0; j + 1 < n; j += 1) faces.push([nome(i, j), nome(i + 1, j), nome(i + 1, j + 1), nome(i, j + 1)]);
  return { nome: 'teste', vertices: [...posicoes.keys()].sort(), faces, posicoes };
}

describe('cristalDeUmaFace', () => {
  it('a gaiola plana vira uma face só, com a volta refinada, e a superfície continua no plano', () => {
    const c = cristalDeUmaFace(grade());
    expect(c.faces).toHaveLength(1);
    expect(c.faces[0].length).toBe(c.vertices.length);
    expect(c.planificada.facesAntes).toBe(16);
    expect(c.planificada.voltaFinal).toBeLessThan(c.planificada.voltaRefinada);
    for (const p of c.posicoes.values()) expect(Math.abs(p[2])).toBeLessThan(1e-9);
  });
  it('o bojo de 0,05 mm passa', () => {
    expect(0.05).toBeLessThan(PLANICIDADE_MAXIMA_MM);
    expect(() => cristalDeUmaFace(grade({ p2_2: 0.05 }))).not.toThrow();
  });
  it('o bojo de 0,5 mm é recusado', () => {
    expect(() => cristalDeUmaFace(grade({ p2_2: 0.5 }))).toThrow(/não é plano/);
  });
  it('a borda levantada 3 mm é recusada', () => {
    expect(() => cristalDeUmaFace(grade({ p0_2: 3 }))).toThrow(/não é plano/);
  });
});
