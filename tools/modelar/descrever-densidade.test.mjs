/* descrever-densidade.test.mjs — o aviso de densidade do `descrever` (plano "reduzir polígonos", fatia 2): a parte densa é avisada, a normal não, e o aviso não
   reprova nem muda o resto da descrição. As malhas são feitas aqui, em milímetro, e o limiar vem de `descrever-peca.mjs`. */
import { describe, expect, it } from 'vitest';
import {
  FACES_MINIMAS_DENSA, FACES_POR_DM2_DENSA, avisosDeDensidade, descreverPecaReutilizavel, densidadePorParte,
} from './descrever-peca.mjs';
import limpa from '../fixtures/acervo/peca-de-prova/receita.js';

/* uma chapa de n x n quadriláteros, de lado `ladoMm`; `altura(x, y)` em mm dá o relevo (plana por padrão) */
function chapa(parte, n, ladoMm, altura = () => 0, { V = new Map(), F = new Map() } = {}) {
  const id = (i, j) => `${parte}:${i}_${j}`;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
    const x = (i * ladoMm) / n, y = (j * ladoMm) / n;
    V.set(id(i, j), [x / 1000, y / 1000, altura(x, y) / 1000]);
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) F.set(`${parte}:f${i}_${j}`, { vs: [id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)], parte, material: 'aco' });
  return { V, F };
}
const dobrada = (x) => 20 * Math.sin(x / 20); /* ondulada: normais que variam muito mais de 1 grau entre faces vizinhas */

describe('a densidade por parte', () => {
  it('mede faces, área em dm² e fração plana de cada parte', () => {
    const m = chapa('plana', 10, 100); /* 100 faces em 1 dm² */
    const [p] = densidadePorParte(m);
    expect(p.faces).toBe(100);
    expect(p.areaDm2).toBeCloseTo(1, 9);
    expect(p.facesPorDm2).toBeCloseTo(100, 6);
    expect(p.fracaoPlana).toBeCloseTo(1, 9);
    const onda = densidadePorParte(chapa('onda', 10, 100, dobrada))[0];
    expect(onda.fracaoPlana).toBeLessThan(0.2);
  });

  it('avisa a parte pequena densa e não avisa a parte normal, nem a pequena com poucas faces', () => {
    const m = chapa('densa', 30, 20, dobrada); /* 900 faces em 20 x 20 mm: uns 17 mil faces/dm² */
    chapa('normal', 30, 600, dobrada, m); /* 900 faces em 36 dm²: 25 faces/dm² */
    chapa('pequenaPoucas', 8, 5, dobrada, m); /* 64 faces em 5 x 5 mm: densa, mas abaixo do mínimo de faces */
    const r = avisosDeDensidade(m);
    expect(FACES_MINIMAS_DENSA).toBeGreaterThan(64);
    expect(r.densas).toEqual(['densa']);
    expect(r.linhasDensas).toHaveLength(1);
    expect(r.linhasDensas[0]).toMatch(/^densa: 900 faces em 0,0\d+ dm² \(\d+ faces\/dm²\), \d+% da área plana$/);
    const normal = densidadePorParte(m).find((p) => p.parte === 'normal');
    expect(normal.facesPorDm2).toBeLessThan(FACES_POR_DM2_DENSA);
    expect(normal.densa).toBe(false);
    expect(r.planasSubdivididas).toEqual([]);
  });

  it('a chapa grande plana e subdividida sai como plano subdividido, e a curva da mesma contagem não', () => {
    const m = chapa('chapaPlana', 75, 1000); /* 5625 faces, toda plana, 56 faces/dm² */
    chapa('chapaOnda', 75, 1000, dobrada, m);
    const r = avisosDeDensidade(m);
    expect(r.planasSubdivididas).toEqual(['chapaPlana']);
    expect(r.densas).toEqual([]);
    expect(r.linhasPlanas[0]).toMatch(/^chapaPlana: 5625 faces/);
  });

  it('o limiar separa pela densidade: a mesma parte passa de aviso a sem aviso quando a área cresce', () => {
    const densa = chapa('p', 30, 20, dobrada);
    const larga = chapa('p', 30, 200, dobrada);
    expect(avisosDeDensidade(densa).densas).toEqual(['p']);
    expect(avisosDeDensidade(larga).densas).toEqual([]);
  });
});

describe('o aviso no descrever', () => {
  it('a peça limpa do acervo sai sem a seção, e o campo traz a medida de cada parte', async () => {
    const r = await descreverPecaReutilizavel({ peca: 'tools/fixtures/acervo/peca-de-prova/receita', modulo: limpa, semVeredito: true });
    expect(r.ok).toBe(true);
    expect(r.stdout).not.toMatch(/PARTE\(S\) DENSA\(S\)|PLANO SUBDIVIDIDO/);
    expect(r.resultado.densidade.densas).toEqual([]);
    expect(r.resultado.densidade.partes.length).toBeGreaterThan(0);
    expect(r.resultado.densidade.partes.every((p) => p.faces > 0 && p.areaDm2 > 0)).toBe(true);
  });
});
