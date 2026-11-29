/* volume-da-booleana.test.mjs — a medida de volume da booleana nos dois sentidos: acerta onde o volume é conhecido e acusa o defeito
   plantado (malha de volume errado, sólido virado do avesso, operando que a Manifold recusa). */
import { describe, expect, it } from 'vitest';
import { nucleo } from './entrada.js';
import {
  diferencaDeVolume, volumeDaBooleana, volumeDaMalha, volumeDeTriangulos, volumeEsperadoPelaManifold,
} from './volume-da-booleana.js';

/* caixa fechada e orientada para fora, em triângulos */
function caixa([x0, y0, z0], [x1, y1, z1]) {
  const vertices = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  const triangulos = [[0, 3, 2], [0, 2, 1], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [3, 7, 6], [3, 6, 2], [0, 4, 7], [0, 7, 3], [1, 2, 6], [1, 6, 5]];
  return { vertices, triangulos };
}
/* a mesma caixa como malha neutra do núcleo (faces quadradas) */
function malhaDaCaixa(min, max) {
  const { vertices } = caixa(min, max);
  const V = new Map(vertices.map((p, k) => [k + 1, p]));
  const quadras = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [0, 4, 7, 3], [1, 2, 6, 5]];
  const F = new Map(quadras.map((q, k) => [k + 1, { vs: q.map((v) => v + 1) }]));
  return { V, F };
}

const DOIS_CUBOS = [['cubo', { origemId: 1, lado: 1 }], ['cubo', { origemId: 2, lado: 1, em: [0.5, 0.5, 0.5] }]];
const A = { op: 'cubo', id: 1 }, B = { op: 'cubo', id: 2 };
const operandosDosCubos = [caixa([-0.5, 0, -0.5], [0.5, 1, 0.5]), caixa([0, 0.5, 0], [1, 1.5, 1])];

describe('volume com sinal de uma malha', () => {
  it('o cubo de aresta 2 tem volume 8, em triângulos e em faces do núcleo, longe da origem também', () => {
    const { vertices, triangulos } = caixa([0, 0, 0], [2, 2, 2]);
    expect(volumeDeTriangulos(vertices, triangulos)).toBeCloseTo(8, 12);
    expect(volumeDaMalha(malhaDaCaixa([0, 0, 0], [2, 2, 2]))).toBeCloseTo(8, 12);
    expect(volumeDaMalha(malhaDaCaixa([5000, -300, 70], [5002, -298, 72]))).toBeCloseTo(8, 8);
  });
  it('o sólido virado do avesso tem volume negativo', () => {
    const { vertices, triangulos } = caixa([0, 0, 0], [1, 1, 1]);
    expect(volumeDeTriangulos(vertices, triangulos.map(([a, b, c]) => [a, c, b]))).toBeCloseTo(-1, 12);
  });
  it('mede só as faces pedidas e recusa face que não existe', () => {
    const m = malhaDaCaixa([0, 0, 0], [1, 1, 1]);
    expect(Math.abs(volumeDaMalha(m, [1]))).toBeLessThan(1);
    expect(() => volumeDaMalha(m, [99])).toThrow(/face 99/);
  });
});

describe('volume esperado pela Manifold direta', () => {
  it('cubo menos cubo: 8 menos o canto de 1 dá 7', () => {
    const grande = caixa([0, 0, 0], [2, 2, 2]);
    const canto = caixa([1, 1, 1], [3, 3, 3]);
    expect(volumeEsperadoPelaManifold('subtrair', [grande, canto])).toBeCloseTo(7, 5);
  });
  it('unir e intersectar de dois cubos que se cruzam num cubo de 0,5', () => {
    expect(volumeEsperadoPelaManifold('unir', operandosDosCubos)).toBeCloseTo(1.875, 5);
    expect(volumeEsperadoPelaManifold('intersectar', operandosDosCubos)).toBeCloseTo(0.125, 5);
  });
  it('recusa operação que não é booleana, operando só e operando aberto', () => {
    expect(() => volumeEsperadoPelaManifold('furo', operandosDosCubos)).toThrow(/não é de booleana/);
    expect(() => volumeEsperadoPelaManifold('unir', [operandosDosCubos[0]])).toThrow(/dois ou mais/);
    const aberto = { vertices: operandosDosCubos[0].vertices, triangulos: operandosDosCubos[0].triangulos.slice(2) };
    expect(() => volumeEsperadoPelaManifold('unir', [aberto, operandosDosCubos[1]])).toThrow(/recusou o operando 0/);
  });
});

describe('o que o núcleo entrega contra a Manifold direta', () => {
  for (const [op, volume] of [['unir', 1.875], ['subtrair', 0.875], ['intersectar', 0.125]]) {
    it(`${op}: o volume entregue bate com o esperado (${volume}) abaixo de 1e-6 relativo`, () => {
      const n = nucleo([...DOIS_CUBOS, [op, { origemId: 9, solidos: [{ origem: A }, { origem: B }] }]]);
      const r = volumeDaBooleana({ op, operandos: operandosDosCubos, malha: n });
      expect(r.esperado).toBeCloseTo(volume, 5);
      expect(r.entregue).toBeCloseTo(volume, 5);
      expect(r.diferencaRelativa).toBeLessThan(1e-6);
    });
  }

  it('defeito plantado: a pirâmide com um terço do volume do cubo é acusada', () => {
    /* o `subtrair` que deixa parede fina devolveu uma pirâmide de base do cubo e altura do cubo: um terço do volume */
    const V = new Map([[1, [0, 0, 0]], [2, [1, 0, 0]], [3, [1, 0, 1]], [4, [0, 0, 1]], [5, [0.5, 1, 0.5]]]);
    const F = new Map([[1, { vs: [1, 2, 3, 4] }], [2, { vs: [1, 5, 2] }], [3, { vs: [2, 5, 3] }], [4, { vs: [3, 5, 4] }], [5, { vs: [4, 5, 1] }]]);
    const cubo = caixa([0, 0, 0], [1, 1, 1]);
    const longe = caixa([5, 5, 5], [6, 6, 6]);
    const r = volumeDaBooleana({ op: 'unir', operandos: [cubo, longe], malha: { V, F } });
    expect(r.esperado).toBeCloseTo(2, 5);
    expect(r.entregue).toBeCloseTo(1 / 3, 12);
    expect(r.diferencaRelativa).toBeGreaterThan(0.8);
  });

  it('defeito plantado fora dos pontos que a operação fixa: um canto cortado a mais, de 1% do volume, passa de 1e-6', () => {
    const inteiro = volumeDaMalha(malhaDaCaixa([0, 0, 0], [1, 1, 1]));
    const r = diferencaDeVolume(inteiro - 0.01, inteiro);
    expect(r.diferencaRelativa).toBeCloseTo(0.01, 12);
    expect(r.diferencaRelativa).toBeGreaterThan(1e-6);
  });

  it('controle: a mesma medida sobre a forma certa dá diferença nula e sobre a virada do avesso dá 200%', () => {
    expect(diferencaDeVolume(1, 1).diferencaRelativa).toBe(0);
    expect(diferencaDeVolume(-1, 1).diferencaRelativa).toBe(2);
    expect(diferencaDeVolume(0.5, 0).diferencaRelativa).toBe(Infinity);
  });
});
