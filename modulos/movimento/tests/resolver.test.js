/* resolver.test.js — determinismo, ciclo fechado, velocidade do pé, herança de poses e contato preso.
 * ---
 * defeito: clipe que muda entre duas execuções, ciclo que não fecha, pé preso que sai do lugar, contato declarado e ignorado
 * escopo: [modulos/movimento/]
 * camada: rapido
 * teto: 12
 * origem: plano de corpo com ossos e movimento, fatia 2, 2026-12-26
 * prova: modulos/movimento/tests/resolver.test.js, caso "recusa o ponto preso de uma cadeia que nenhuma pose leva a lugar algum"
 * --- */
import { describe, expect, it } from 'vitest';
import { lerClipe, medirClipe, pontoDoApoio, prepararEsqueleto, resolverMovimento } from '../src/index.js';
import { hashDoClipe } from '../src/hash.js';
import { AGACHAR, ANDAR, CORPO } from './corpo-de-prova.js';

const resolver = (m, outros = []) => resolverMovimento(CORPO, m, { movimentos: outros }).clipe;
const lugar = (clipe, t, apoio, ponto) => pontoDoApoio(prepararEsqueleto(CORPO), lerClipe(prepararEsqueleto(CORPO), clipe).corpo(t), apoio, ponto);

describe('resolvedor', () => {
  for (const m of [ANDAR, AGACHAR]) {
    it(`${m.id}: dá os mesmos bytes, arredonda a 6 casas e fecha o ciclo`, () => {
      const a = resolver(m);
      expect(JSON.stringify(resolver(structuredClone(m)))).toBe(JSON.stringify(a));
      expect(hashDoClipe(a)).toMatch(/^[0-9a-f]{64}$/);
      for (const c of a.canais) {
        for (const x of [...c.tempos, ...c.valores.flat()]) expect(Number(x.toFixed(6))).toBe(x);
        expect(c.valores.at(-1)).toEqual(c.valores[0]);
      }
    });
  }

  it('o hash não depende da ordem das chaves e muda com o valor', () => {
    const a = resolver(ANDAR), virado = Object.fromEntries(Object.entries(a).reverse());
    expect(hashDoClipe(virado)).toBe(hashDoClipe(a));
    expect(hashDoClipe({ ...a, duracao: a.duracao + 1 })).not.toBe(hashDoClipe(a));
  });

  it('a marcha dura dois passos, começa no toque do primeiro apoio e o pé recua na velocidade', () => {
    const c = resolver(ANDAR);
    expect(c.duracao).toBeCloseTo(120 / 110, 6);
    expect(lugar(c, 0, 'pe.E', 'calcanhar')[1]).toBeCloseTo(0, 4);
    expect(lugar(c, 0.1, 'pe.E', 'calcanhar')[2] - lugar(c, 0.3, 'pe.E', 'calcanhar')[2]).toBeCloseTo(0.2, 2);
    expect(lugar(c, 0, 'pe.E', 'ponta')[1]).toBeGreaterThan(0.02);
  });

  it('saiDe e voltaA trazem a primeira pose do outro movimento', () => {
    const golpe = { formato: ANDAR.formato, id: 'golpe', tipo: 'poses', repete: false, saiDe: 'agachar', voltaA: 'agachar', poses: [{ tempo: 0 }, { tempo: 0.2, giros: { tronco: { flexao: 40 } } }, { tempo: 0.6 }] };
    const c = resolver(golpe, [AGACHAR]), base = resolver(AGACHAR);
    for (const t of [0, 0.6]) for (const [i, p] of lerClipe(prepararEsqueleto(CORPO), c).corpo(t).posicoes.entries()) {
      lerClipe(prepararEsqueleto(CORPO), base).corpo(0).posicoes[i].forEach((x, k) => expect(p[k]).toBeCloseTo(x, 5));
    }
    expect(() => resolver(golpe)).toThrow('agachar');
  });

  it('recusa o alvo que briga com o ponto preso', () => {
    const m = structuredClone(AGACHAR);
    m.poses[1].cadeias = { 'perna.E': { alvo: [0.1, 0.08, 0.2] } };
    expect(() => resolver(m)).toThrow('perna.E');
  });

  it('recusa o ponto preso de uma cadeia que nenhuma pose leva a lugar algum', () => {
    const m = structuredClone(AGACHAR);
    delete m.poses[0].cadeias;
    expect(() => resolver(m)).toThrow('perna.E');
  });

  it('o ponto preso não sai do lugar enquanto o corpo desce', () => {
    const { medidas, recusas } = medirClipe(CORPO, resolver(AGACHAR));
    expect(recusas).toEqual([]);
    expect(medidas.desvioDoApoio.valor).toBeLessThan(1);
  });

  it('comanda deixa no clipe só os ossos citados', () => {
    expect(resolver({ ...ANDAR, comanda: ['tronco'] }).canais.map((c) => c.osso)).toEqual(['tronco']);
  });
});
