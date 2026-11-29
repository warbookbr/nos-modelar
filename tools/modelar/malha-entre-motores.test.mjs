/* Teste da malha-entre-motores: o sha256 confere com o do Node, a mesma entrada dá a mesma saída, e uma malha com um vértice mudado no último bit é acusada. */
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { compararImpressoes, formatarComparacao, impressaoDaMalha, imprimirPecas, lerArgumentos, sha256 } from './malha-entre-motores.mjs';
import { neutroCanonico } from '../../procedural/nucleo/nucleo.js';

/* um neutro mínimo: um quadrado na parte "a" e um triângulo na parte "b" */
function neutroDeProva(x = 0.1) {
  const V = new Map([[1, [0, 0, 0]], [2, [x, 0, 0]], [3, [x, 1, 0]], [4, [0, 1, 0]], [5, [0, 0, 1]], [6, [1, 0, 1]], [7, [1, 1, 1]]]);
  const F = new Map([
    [1, { id: 1, vs: [1, 2, 3, 4], cor: null, material: null, liso: false, solido: true, parte: 'a' }],
    [2, { id: 2, vs: [5, 6, 7], cor: null, material: null, liso: false, solido: true, parte: 'b' }],
  ]);
  return { V, F, orfaos: [], merges: [] };
}
const imprimir = (n) => impressaoDaMalha(n, neutroCanonico, { posicoes: true });
const proximoDouble = (x) => { const b = new Float64Array([x]); new BigUint64Array(b.buffer)[0] += 1n; return b[0]; };
const arquivo = (pecas) => ({ formato: 'x', pecas });

describe('malha-entre-motores', () => {
  it('o sha256 é o do Node', () => {
    for (const t of ['', 'abc', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'áé∑'.repeat(40)]) {
      expect(sha256(t)).toBe(createHash('sha256').update(t).digest('hex'));
    }
  });

  it('a mesma entrada dá a mesma saída em duas execuções', async () => {
    expect(JSON.stringify(imprimir(neutroDeProva()))).toBe(JSON.stringify(imprimir(neutroDeProva())));
    const entradas = [{ nome: 'abajur-de-mesa', carregar: () => import('../../procedural/pecas/abajur-de-mesa/receita.js') }];
    const a = await imprimirPecas(entradas);
    const b = await imprimirPecas(entradas);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(a['abajur-de-mesa'].erro).toBeUndefined();
    expect(compararImpressoes(arquivo(a), arquivo(b)).resumo.divergem).toBe(0);
  });

  it('um vértice mudado no último bit é acusado, com a parte e o desvio', () => {
    const a = imprimir(neutroDeProva(0.1));
    const b = imprimir(neutroDeProva(proximoDouble(0.1)));
    const r = compararImpressoes(arquivo({ p: a }), arquivo({ p: b }));
    expect(r.resumo).toMatchObject({ comparadas: 1, iguais: 0, divergem: 1 });
    expect(r.pecas[0].partes.map((p) => p.parte)).toEqual(['a']);
    expect(r.pecas[0].desvio).toBe(proximoDouble(0.1) - 0.1);
    expect(r.pecas[0].desvio).toBeGreaterThan(0);
    expect(formatarComparacao(r)).toContain('parte a: diverge');
  });

  it('a malha igual é reconhecida, e o zero negativo conta como diferença', () => {
    const a = imprimir(neutroDeProva(0.1));
    expect(compararImpressoes(arquivo({ p: a }), arquivo({ p: imprimir(neutroDeProva(0.1)) })).resumo.iguais).toBe(1);
    const n = neutroDeProva(0.1);
    n.V.set(1, [-0, 0, 0]);
    expect(imprimir(n).total).not.toBe(a.total);
  });

  it('sem posições o desvio fica n/d, e peça só de um lado é dita', () => {
    const a = impressaoDaMalha(neutroDeProva(0.1), neutroCanonico);
    const b = impressaoDaMalha(neutroDeProva(0.2), neutroCanonico);
    const r = compararImpressoes(arquivo({ p: a, so: a }), arquivo({ p: b }));
    expect(r.pecas.find((p) => p.nome === 'p').desvio).toBeNull();
    expect(r.resumo.soEmUm).toBe(1);
  });

  it('opção desconhecida é recusada com a lista das aceitas', () => {
    expect(() => lerArgumentos(['gerar', '--posicao'])).toThrow(/desconhecida --posicao/);
    expect(() => lerArgumentos(['gerar', '--motor=firefox'])).toThrow(/node ou chromium/);
  });
});
