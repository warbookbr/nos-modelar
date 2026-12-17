/* cortar-por-plano.test.ts — prova da fatia 2 do plano de vistas e corte: volumes, fechamento, tampas iguais, âncoras, parte
   vazia, determinismo, face inclinada cortada fora dos vértices, sentido invertido da normal e as medidas com defeito plantado. */
import { describe, expect, it } from 'vitest';
import { cortarPorPlano, malhaFechada, volumeDaMalha } from './cortar-por-plano.js';
import { cubo, cunha } from '../../../tools/fixtures/corte-por-plano/solidos.mjs';
import { doisLados, semCorte, umLado } from '../../../tools/fixtures/corte-por-plano/receitas.mjs';
import { neutroCanonico, nucleo, REGISTRO_OPERACOES } from '../nucleo.js';
import { usoDaOperacao } from '../uso-operacoes.js';

const nomes = { acima: 'superior', abaixo: 'inferior' };

describe('cortarPorPlano', () => {
  it('cubo de 1 m por y = 0,3: duas partes fechadas de 0,3 e 0,7 m³ e tampas com a mesma contagem', () => {
    const r = cortarPorPlano(cubo(), { ponto: [0, 0.3, 0], normal: [0, 1, 0], nomes });
    const [sup, inf] = r.partes;
    expect([sup.nome, inf.nome]).toEqual(['superior', 'inferior']);
    expect(malhaFechada(sup.triangulos)).toBe(true);
    expect(malhaFechada(inf.triangulos)).toBe(true);
    expect(Math.abs(volumeDaMalha(sup.vertices, sup.triangulos) - 0.7)).toBeLessThan(1e-9);
    expect(Math.abs(volumeDaMalha(inf.vertices, inf.triangulos) - 0.3)).toBeLessThan(1e-9);
    expect(sup.triangulosDaTampa).toBeGreaterThan(0);
    expect(sup.triangulosDaTampa).toBe(inf.triangulosDaTampa);
    for (const parte of [sup, inf]) for (const t of parte.triangulos.slice(-parte.triangulosDaTampa)) for (const i of t) expect(parte.vertices[i][1]).toBe(0.3);
  });

  it('a normal invertida troca os lados e dá os mesmos volumes', () => {
    const [a, b] = cortarPorPlano(cubo(), { ponto: [0, 0.3, 0], normal: [0, -1, 0], nomes }).partes;
    expect(Math.abs(volumeDaMalha(a.vertices, a.triangulos) - 0.3)).toBeLessThan(1e-9);
    expect(Math.abs(volumeDaMalha(b.vertices, b.triangulos) - 0.7)).toBeLessThan(1e-9);
    expect(malhaFechada(a.triangulos) && malhaFechada(b.triangulos)).toBe(true);
  });

  it('as âncoras ficam na parte em que estão, e a que está sobre o plano fica nas duas', () => {
    const [sup, inf] = cortarPorPlano(cubo(), { ponto: [0, 0.3, 0], normal: [0, 1, 0], nomes }).partes;
    expect(Object.keys(sup.ancoras)).toEqual(['cima', 'noPlano']);
    expect(Object.keys(inf.ancoras)).toEqual(['baixo', 'noPlano']);
  });

  it('o plano que não cruza devolve a peça inteira e uma parte vazia declarada', () => {
    const [sup, inf] = cortarPorPlano(cubo(), { ponto: [0, 2, 0], normal: [0, 1, 0], nomes }).partes;
    expect(sup.vazia).toBe(true);
    expect(sup.triangulos).toEqual([]);
    expect(inf.vazia).toBe(false);
    expect(inf.triangulos.length).toBe(12);
    expect(Math.abs(volumeDaMalha(inf.vertices, inf.triangulos) - 1)).toBeLessThan(1e-12);
  });

  it('duas execuções dão a mesma malha bit a bit', () => {
    const plano = { ponto: [0.1, 0.37, 0.2], normal: [0.3, 1, -0.2], nomes };
    const a = JSON.stringify(cortarPorPlano(cubo(), plano));
    const b = JSON.stringify(cortarPorPlano(cubo(), plano));
    expect(a).toBe(b);
    const f64 = (r) => Buffer.from(new Float64Array(r.partes.flatMap((p) => p.vertices.flat())).buffer).toString('hex');
    expect(f64(cortarPorPlano(cubo(), plano))).toBe(f64(cortarPorPlano(cubo(), plano)));
  });

  it('cunha: a face inclinada cortada fora dos vértices fica no plano dela e no do corte, com volumes exatos', () => {
    const [sup, inf] = cortarPorPlano(cunha(), { ponto: [0, 0.3, 0], normal: [0, 1, 0], nomes }).partes;
    expect(malhaFechada(sup.triangulos) && malhaFechada(inf.triangulos)).toBe(true);
    expect(Math.abs(volumeDaMalha(sup.vertices, sup.triangulos) - 0.245)).toBeLessThan(1e-9);
    expect(Math.abs(volumeDaMalha(inf.vertices, inf.triangulos) - 0.255)).toBeLessThan(1e-9);
    const novos = inf.vertices.filter((v) => v[1] === 0.3 && v[0] > 0);
    expect(novos.length).toBe(3); // as duas arestas verticais e a diagonal que divide a face inclinada
    for (const v of novos) { expect(Math.abs(v[0] + v[1] - 1)).toBeLessThan(1e-12); expect(v[0]).toBeCloseTo(0.7, 12); }
    expect(sup.triangulosDaTampa).toBe(inf.triangulosDaTampa);
  });

  it('cubo por plano inclinado: soma dos volumes 1 e as duas partes fechadas', () => {
    const [a, b] = cortarPorPlano(cubo(), { ponto: [0.5, 0.5, 0.5], normal: [1, 2, 3], nomes }).partes;
    expect(malhaFechada(a.triangulos) && malhaFechada(b.triangulos)).toBe(true);
    expect(Math.abs(volumeDaMalha(a.vertices, a.triangulos) + volumeDaMalha(b.vertices, b.triangulos) - 1)).toBeLessThan(1e-12);
    expect(Math.abs(volumeDaMalha(a.vertices, a.triangulos) - 0.5)).toBeLessThan(1e-12); // plano pelo centro: simetria
  });

  it('as medidas reprovam o defeito plantado: tampa tirada abre a malha, ponto deslocado muda o volume', () => {
    const [sup] = cortarPorPlano(cubo(), { ponto: [0, 0.3, 0], normal: [0, 1, 0], nomes }).partes;
    const semTampa = sup.triangulos.slice(0, -sup.triangulosDaTampa);
    expect(malhaFechada(semTampa)).toBe(false);
    const torto = sup.vertices.map((v) => (v[1] === 0.3 ? [v[0], 0.31, v[2]] : v));
    expect(Math.abs(volumeDaMalha(torto, sup.triangulos) - 0.7)).toBeGreaterThan(1e-3);
  });

  it('recusa malha aberta, normal nula e nomes iguais, dizendo a causa', () => {
    const aberta = cubo(); aberta.triangulos.pop();
    expect(() => cortarPorPlano(aberta, { ponto: [0, 0.3, 0], normal: [0, 1, 0] })).toThrow(/não é fechada/);
    expect(() => cortarPorPlano(cubo(), { ponto: [0, 0.3, 0], normal: [0, 0, 0] })).toThrow(/normal é nula/);
    expect(() => cortarPorPlano(cubo(), { ponto: [0, 0.3, 0], normal: [0, 1, 0], nomes: { acima: 'x', abaixo: 'x' } })).toThrow(/mesmo nome/);
  });
});

/* O passo de receita: as faces do estado viram triângulos em leque (as faces da fixture são convexas) para medir. */
function malhaDaParte(neutro, parte = null) {
  const ids = new Map(); const vertices = []; const triangulos = [];
  const id = (v) => { if (!ids.has(v)) { ids.set(v, vertices.length); vertices.push(neutro.V.get(v)); } return ids.get(v); };
  for (const f of [...neutro.F.values()].sort((a, b) => a.id - b.id)) {
    if (parte !== null && f.parte !== parte) continue;
    for (let k = 1; k + 1 < f.vs.length; k++) triangulos.push([id(f.vs[0]), id(f.vs[k]), id(f.vs[k + 1])]);
  }
  return { vertices, triangulos };
}

describe('passo cortarPorPlano', () => {
  it('está no registro com schema, e o exemplo do contrato roda sem grito', () => {
    expect(REGISTRO_OPERACOES.resolver('cortarPorPlano')?.uso?.schemaArgumentos?.required.slice().sort()).toEqual(['ficar', 'normal', 'ponto']);
    const neutro = nucleo(usoDaOperacao('cortarPorPlano').exemplo.PASSOS);
    expect(neutro.orfaos).toEqual([]);
    expect(Object.keys(neutro.partes).sort()).toEqual(['inferior', 'superior']);
  });

  it('fica com um lado: o cilindro cortado pelo plano inclinado pelo centro dá metade fechada do volume', () => {
    const inteiro = malhaDaParte(nucleo(semCorte));
    const neutro = nucleo(umLado);
    expect(neutro.orfaos).toEqual([]);
    const base = malhaDaParte(neutro, 'base');
    expect(base.triangulos.length).toBe(malhaDaParte(neutro).triangulos.length);
    expect(malhaFechada(base.triangulos)).toBe(true);
    expect(Math.abs(volumeDaMalha(base.vertices, base.triangulos) - volumeDaMalha(inteiro.vertices, inteiro.triangulos) / 2)).toBeLessThan(1e-12);
    expect(base.vertices.every((v) => 0.3 * v[0] + (v[1] - 0.5) + 0.2 * v[2] <= 1e-12)).toBe(true);
  });

  it('fica com os dois lados: duas partes nomeadas, cascas fechadas e separadas, de 0,6 e 0,4 m³', () => {
    const neutro = nucleo(doisLados);
    expect(neutro.orfaos).toEqual([]);
    const sup = malhaDaParte(neutro, 'superior'), inf = malhaDaParte(neutro, 'inferior');
    expect(sup.triangulos.length + inf.triangulos.length).toBe(malhaDaParte(neutro).triangulos.length);
    expect(malhaFechada(sup.triangulos) && malhaFechada(inf.triangulos)).toBe(true);
    expect(Math.abs(volumeDaMalha(sup.vertices, sup.triangulos) - 0.6)).toBeLessThan(1e-9);
    expect(Math.abs(volumeDaMalha(inf.vertices, inf.triangulos) - 0.4)).toBeLessThan(1e-9);
    const idsSup = new Set([...neutro.F.values()].filter((f) => f.parte === 'superior').flatMap((f) => f.vs));
    expect([...neutro.F.values()].filter((f) => f.parte === 'inferior').some((f) => f.vs.some((v) => idsSup.has(v)))).toBe(false);
  });

  it('duas execuções dão o mesmo neutro canônico', () => {
    for (const passos of [umLado, doisLados]) expect(JSON.stringify(neutroCanonico(nucleo(passos)))).toBe(JSON.stringify(neutroCanonico(nucleo(passos))));
  });

  it('grita sem mexer na malha: ficar inválido, nomes faltando com ambos, plano que não deixa nada', () => {
    const base = [['cubo', { origemId: 1, larg: 1, alt: 1, prof: 1 }]];
    const antes = JSON.stringify(neutroCanonico(nucleo(base)));
    for (const [args, campo] of [
      [{ ponto: [0, 0, 0], normal: [0, 1, 0], ficar: 'meio' }, 'ficar'],
      [{ ponto: [0, 0, 0], normal: [0, 1, 0], ficar: 'ambos', nomes: { acima: 'a' } }, 'nomes.abaixo'],
      [{ ponto: [0, 2, 0], normal: [0, 1, 0], ficar: 'acima' }, 'plano'],
      [{ ponto: [0, 0, 0], normal: [0, 0, 0], ficar: 'acima' }, 'normal'],
    ]) {
      const neutro = nucleo([...base, ['cortarPorPlano', args]]);
      expect(neutro.orfaos.map((o) => o.ref)).toEqual([campo]);
      expect(JSON.stringify(neutroCanonico({ ...neutro, orfaos: [] }))).toBe(JSON.stringify(neutroCanonico({ ...nucleo(base), orfaos: [] })));
    }
    expect(antes).toBe(JSON.stringify(neutroCanonico(nucleo(base))));
  });
});
