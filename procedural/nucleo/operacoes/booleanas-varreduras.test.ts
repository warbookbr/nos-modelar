/* booleanas-varreduras.test.ts — as varreduras que a booleana deixou de repetir (plano das operações repartidas entre núcleos, fatia 3):
   os vértices soltos achados pelas faces que ela escreveu, as chaves numéricas por aresta e a conferência coplanar por faces de mesma normal.
   A medida de cada uma é a malha que sai: nenhum vértice solto fica no estado, nenhuma face cita vértice que sumiu, e a política de face coplanar
   continua dando a face do primeiro operando. A própria medida é provada com defeito plantado. */
import { afterEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error — núcleo herdado em JavaScript.
import { nucleo } from '../entrada.js';

/* a booleana do núcleo com uma face de prova fora dos operandos: `foraDosOperandos.vs`, quando posto, vira uma face solta (fora de todo
   sólido) que usa vértices de um operando, posta antes do `subtrair`, que o seleciona só por inteiro: nenhuma operação do acervo cria essa
   face, e o estado de entrada é o único jeito de ter vértice de operando usado só por face de fora */
const foraDosOperandos: { vs: number[] | null } = { vs: null };
vi.mock('./booleanas.js', async (original) => {
  const modulo: any = await original();
  return {
    ...modulo,
    criarOperacoesBooleanas(servicos: any) {
      const ops = modulo.criarOperacoesBooleanas(servicos);
      return { ...ops, subtrair(st: any, a: any, i: number) {
        if (foraDosOperandos.vs) st.F.set(555555, { ...st.F.get(0), id: 555555, vs: foraDosOperandos.vs });
        return ops.subtrair(st, a, i);
      } };
    },
  };
});
afterEach(() => { foraDosOperandos.vs = null; });

const A = { op: 'cubo', id: 1 }, B = { op: 'cubo', id: 2 };
const com = (op: string, base: any[], solidos: any[] = [{ origem: A }, { origem: B }]) => [...base, [op, { origemId: 9, solidos }]];
const cubos = (em: number[], lado = 1) => [['cubo', { origemId: 1, lado }], ['cubo', { origemId: 2, lado, em }]];

/** O que a varredura da peça inteira dava: vértices em `V` que nenhuma face usa e faces que citam vértice ausente. */
function soltosEPendurados(n: any) {
  const usados = new Set<number>();
  const pendurados: number[] = [];
  for (const [fid, f] of n.F) for (const v of f.vs) { usados.add(v); if (!n.V.has(v)) pendurados.push(fid); }
  const soltos = [...n.V.keys()].filter((v: number) => !usados.has(v));
  return { soltos, pendurados };
}

describe('vértices soltos depois da booleana', () => {
  const cenas: [string, any[]][] = [
    ['subtrair com furo passante', com('subtrair', [['cubo', { origemId: 1, lado: 1 }], ['cubo', { origemId: 2, larg: 0.4, alt: 2, prof: 0.4, em: [0, -0.5, 0] }]])],
    ['subtrair no canto', com('subtrair', cubos([0.5, 0.5, 0.5]))],
    ['intersectar', com('intersectar', cubos([0.5, 0.5, 0.5]))],
    ['unir com faces coplanares', com('unir', cubos([0.5, 0, 0.5]))],
    ['unir de dois cubos separados', com('unir', cubos([3, 0, 0]))],
  ];
  for (const [nome, passos] of cenas) it(`${nome}: nenhum vértice solto e nenhuma face com vértice ausente`, () => {
    const n = nucleo(passos);
    expect(n.orfaos).toEqual([]);
    const { soltos, pendurados } = soltosEPendurados(n);
    expect(soltos).toEqual([]);
    expect(pendurados).toEqual([]);
  });

  it('a medida acusa o defeito plantado: um vértice solto e uma face com vértice apagado', () => {
    const n = nucleo(com('subtrair', cubos([0.5, 0.5, 0.5])));
    const alguma = [...n.F.values()][0];
    const apagado = alguma.vs[0];
    const copia = { V: new Map(n.V), F: new Map(n.F) };
    copia.V.set(123456, [9, 9, 9]);
    expect(soltosEPendurados(copia).soltos).toEqual([123456]);
    copia.V.delete(apagado);
    expect(soltosEPendurados(copia).pendurados.length).toBeGreaterThan(0);
  });
});

describe('política de face coplanar com a conferência por faces de mesma normal', () => {
  it('dois cubos iguais unidos voltam a ser o primeiro: 6 faces e 8 cantos, com os ids dele', () => {
    const n = nucleo(com('unir', [['cubo', { origemId: 1, lado: 1 }], ['cubo', { origemId: 2, lado: 1 }]]));
    expect(n.F.size).toBe(6);
    expect(n.V.size).toBe(8);
    const doPrimeiro = nucleo([['cubo', { origemId: 1, lado: 1 }]]);
    for (const [fid, f] of doPrimeiro.F) expect(n.F.get(fid)?.vs).toEqual(f.vs);
  });

  it('a face coplanar do segundo, só em parte sobre a do primeiro, deixa a malha fechada e sem solto', () => {
    const n = nucleo(com('unir', cubos([0.5, 0, 0.5])));
    expect(n.orfaos).toEqual([]);
    const { soltos, pendurados } = soltosEPendurados(n);
    expect(soltos).toEqual([]);
    expect(pendurados).toEqual([]);
  });

  it('o resultado é o mesmo em duas execuções (ordem de ids e de faces)', () => {
    const passos = com('unir', cubos([0.5, 0, 0.5]));
    const f = (n: any) => JSON.stringify([[...n.F.entries()], [...n.V.entries()]]);
    expect(f(nucleo(passos))).toBe(f(nucleo(passos)));
  });
});

describe('as arestas da costura (chave numérica por aresta)', () => {
  /* oráculo geométrico, que não passa pelas chaves: uma aresta da costura tem as duas pontas e o meio sobre a superfície dos dois cubos
     (A: x e z em [-0,5; 0,5], y em [0, 1]; B: o cubo de lado 1 deslocado em [0,5; 0,5; 0,5]) e cada canto da costura tem grau par (a costura é laço fechado) */
  const sobre = (p: number[], lo: number[], hi: number[]) => p.every((c, k) => c >= lo[k] - 1e-6 && c <= hi[k] + 1e-6) && p.some((c, k) => Math.abs(c - lo[k]) < 1e-6 || Math.abs(c - hi[k]) < 1e-6);
  for (const op of ['unir', 'subtrair', 'intersectar']) it(`${op}: toda aresta da costura está nas duas superfícies e a costura fecha laços`, () => {
    const n = nucleo(com(op, cubos([0.5, 0.5, 0.5])));
    const arestas: number[][] = n.origens.get(9)[0].arestas;
    expect(arestas.length).toBeGreaterThan(0);
    const grau = new Map<number, number>();
    for (const [a, b] of arestas) {
      const pa = n.V.get(a), pb = n.V.get(b), pm = pa.map((c: number, k: number) => (c + pb[k]) / 2);
      for (const p of [pa, pb, pm]) { expect(sobre(p, [-0.5, 0, -0.5], [0.5, 1, 0.5])).toBe(true); expect(sobre(p, [0, 0.5, 0], [1, 1.5, 1])).toBe(true); }
      grau.set(a, (grau.get(a) ?? 0) + 1); grau.set(b, (grau.get(b) ?? 0) + 1);
    }
    for (const g of grau.values()) expect(g % 2).toBe(0);
  });
});

describe('o vértice de operando usado só por face de fora dos operandos', () => {
  /* o canto 6 do cubo A (0,5; 1; 0,5) cai dentro da ferramenta e some do sólido; uma face de fora dele ainda o cita */
  const cena = () => nucleo(com('subtrair', cubos([0.5, 0.5, 0.5])));
  it('fica no estado, com a mesma malha do código de antes (a varredura de reserva acha o uso)', () => {
    foraDosOperandos.vs = [6, 5, 2];
    const n = cena();
    expect(n.F.get(555555).vs).toEqual([6, 5, 2]);
    expect(n.V.has(6)).toBe(true);
    expect(soltosEPendurados(n).pendurados).toEqual([]);
    /* os vértices que a ferramenta cortou e nenhuma face de fora cita saem, como sempre: só o 6 foi guardado */
    const sem = (() => { foraDosOperandos.vs = null; return cena(); })();
    expect(sem.V.has(6)).toBe(false);
    expect([...n.V.keys()].filter((v: number) => !sem.V.has(v))).toEqual([6]);
    expect(JSON.stringify([...n.F.entries()].filter(([k]: any) => k !== 555555))).toBe(JSON.stringify([...sem.F.entries()]));
    foraDosOperandos.vs = [6, 5, 2];
    expect(JSON.stringify([[...cena().F.entries()], [...cena().V.entries()]])).toBe(JSON.stringify([[...n.F.entries()], [...n.V.entries()]]));
  });
});
