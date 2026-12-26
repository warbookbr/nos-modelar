/* pesos-e-clipe.test.mjs — malha com ESQUELETO e pesos: a recusa de vértice sem peso, o peso que acompanha `extruda`,
   `espelha` e `unir`, a recusa de trilha em osso e as matrizes e a deformação de um clipe `modelar.clipe@1`. */
import { describe, expect, it } from 'vitest';
import { nucleo, neutroCanonico } from './nucleo.js';
import { deformarNoInstante, montarAnimar, poseDoClipe, validarClipe } from './animacao.js';

const ESQ = {
  id: 'dois',
  ossos: [{ nome: 'a', pai: null, pivo: [0, 0, 0] }, { nome: 'b.E', pai: 'a', pivo: [0, 1, 0], par: 'b.D' }, { nome: 'b.D', pai: 'a', pivo: [0, 1, 0] }],
};
const roda = (passos, esq = ESQ) => nucleo(passos, {}, {}, {}, esq);
const cubo = ['cubo', { id: 0, lado: 1 }];
const todos = [0, 1, 2, 3, 4, 5, 6, 7];
const pesar = (osso, vs, peso = 1) => ['pesar', { osso, vs, peso }];
const usados = (n) => new Set([...n.F.values()].flatMap((f) => f.vs));
const fracao = (n, v, osso) => { const m = n.pesos.get(v); return (m.get(osso) ?? 0) / [...m.values()].reduce((s, w) => s + w, 0); };

describe('vértice sem peso em malha com ossos', () => {
  it('recusa com o número de vértices e um id; a malha toda pesada passa', () => {
    expect(() => roda([cubo, pesar('a', [0, 1, 2, 3, 4, 5])])).toThrow(/2 de 8 vértices.*vértice 6/);
    expect(() => roda([cubo, pesar('a', todos.slice(0, 7)), pesar('a', [7], 0)])).toThrow(/1 de 8 vértices.*vértice 7/);
    expect(roda([cubo, pesar('a', todos)]).pesos.size).toBe(8);
  });

  it('não confere peça sem esqueleto, nem esqueleto sem nenhum pesar', () => {
    const sem = nucleo([cubo]);
    expect(JSON.stringify(neutroCanonico(roda([cubo])))).toBe(JSON.stringify(neutroCanonico(sem)));
  });

  it('o passo que cria vértice e não leva peso é pego no fim', () => {
    expect(() => roda([cubo, pesar('a', todos), ['cubo', { id: 1000, origemId: 31, lado: 1 }]])).toThrow(/8 de 16 vértices/);
  });
});

describe('o peso acompanha o vértice', () => {
  it('extruda: o vértice novo herda o do vértice de onde saiu', () => {
    const n = roda([cubo, pesar('a', [0, 1, 4, 5]), pesar('b.E', [2, 3, 6, 7]), ['extruda', { face: 1, dist: 0.5 }]]);
    expect(n.orfaos).toHaveLength(0);
    const novos = [...n.V.keys()].filter((v) => v >= 3000).sort((x, y) => x - y);
    expect(novos).toHaveLength(4);
    for (const v of novos) {
      const origem = [...n.F.values()].find((f) => f.id >= 3000 && f.vs[3] === v).vs[0];
      expect([...n.pesos.get(v)]).toEqual([...n.pesos.get(origem)]);
    }
    expect(new Set(novos.map((v) => [...n.pesos.get(v).keys()][0]))).toEqual(new Set(['a', 'b.E']));
  });

  const meio = [cubo, ['transladar', { d: [1, 0, 0] }]];
  const pesados = () => { const n = nucleo(meio); return [...n.V.keys()].map((v) => pesar(n.V.get(v)[1] > 0 ? 'b.E' : 'a', [v])); };

  it('espelha em x troca o osso pelo par, nas duas direções, e mantém o que não tem par', () => {
    const n = roda([...meio, ...pesados(), ['espelha', { eixo: 'x' }]]);
    expect(n.pesos.size).toBe(16);
    for (const [v, p] of n.V) expect([...n.pesos.get(v).keys()]).toEqual([p[1] > 0 ? (p[0] < 0 ? 'b.D' : 'b.E') : 'a']);
    /* o par declarado só em b.E vale também de b.D para b.E */
    const volta = roda([...meio, ...pesados().map(([op, a]) => [op, { ...a, osso: a.osso === 'b.E' ? 'b.D' : a.osso }]), ['espelha', { eixo: 'x' }]]);
    for (const [v, p] of volta.V) if (p[1] > 0) expect([...volta.pesos.get(v).keys()]).toEqual([p[0] < 0 ? 'b.E' : 'b.D']);
  });

  it('espelha em outro eixo mantém o osso, e sem par também', () => {
    const emZ = roda([...meio, ['transladar', { d: [0, 0, 2] }], ...pesados(), ['espelha', { eixo: 'z' }]]);
    for (const [v, p] of emZ.V) expect([...emZ.pesos.get(v).keys()]).toEqual([p[1] > 0 ? 'b.E' : 'a']);
    const semPar = roda([...meio, ...pesados(), ['espelha', { eixo: 'x' }]], { ossos: ESQ.ossos.map(({ par, ...o }) => o) });
    for (const [v, p] of semPar.V) expect([...semPar.pesos.get(v).keys()]).toEqual([p[1] > 0 ? 'b.E' : 'a']);
  });

  it('recusa par que não existe ou contraditório', () => {
    expect(() => roda([cubo], { ossos: [{ nome: 'a', par: 'z' }] })).toThrow(/par 'z'/);
    expect(() => roda([cubo], { ossos: [{ nome: 'a', par: 'b' }, { nome: 'b', par: 'c' }, { nome: 'c' }] })).toThrow(/dois pares/);
  });

  const dois = [['cubo', { id: 0, origemId: 30, lado: 1 }], ['cubo', { id: 1000, origemId: 31, lado: 1 }], ['transladar', { d: [0.5, 0.3, 0.2], sel: { origem: { op: 'cubo', id: 31 } } }]];
  const unir = ['unir', { origemId: 9, solidos: [{ origem: { op: 'cubo', id: 30 } }, { origem: { op: 'cubo', id: 31 } }] }];
  /* um campo linear no espaço: a interpolação certa o reproduz no vértice novo; copiar o vizinho mais perto, não */
  const campo = (p) => 0.5 + 0.2 * p[0] + 0.15 * p[1] + 0.1 * p[2];
  const emCampo = (ids) => ids.flatMap((v) => { const f = campo(nucleo(dois).V.get(v)); return [pesar('b.E', [v], f), pesar('a', [v], 1 - f)]; });

  it('unir: o vértice novo da linha de corte recebe a interpolação dos pesos da face', () => {
    const n = roda([...dois, ...emCampo([...nucleo(dois).V.keys()]), unir]);
    expect(n.orfaos).toHaveLength(0);
    const novos = [...usados(n)].filter((v) => !nucleo(dois).V.has(v));
    expect(novos.length).toBeGreaterThan(3);
    for (const v of usados(n)) expect(fracao(n, v, 'b.E')).toBeCloseTo(campo(n.V.get(v)), 9);
  });

  it('unir com um sólido sem peso é recusado', () => {
    expect(() => roda([...dois, ...emCampo(todos), unir])).toThrow(/sem peso/);
  });
});

const quarto = [0, 0, Math.SQRT1_2, Math.SQRT1_2].map((v) => Math.round(v * 1e6) / 1e6);
const clipe = (extra = {}) => ({
  formato: 'modelar.clipe@1', id: 'c', esqueleto: 'dois', duracao: 2, repete: false,
  canais: [
    { osso: 'b.E', caminho: 'rotacao', interpolacao: 'linear', tempos: [0, 2], valores: [[0, 0, 0, 1], quarto] },
    { osso: 'a', caminho: 'translacao', interpolacao: 'degrau', tempos: [0, 2], valores: [[0, 0, 0], [3, 0, 0]] },
  ],
  ...extra,
});
const perto = (a, b) => a.forEach((v, k) => expect(v).toBeCloseTo(b[k], 5));
const esq = () => roda([cubo]).esqueleto;

describe('clipe: matrizes dos ossos e deformação', () => {
  it('repouso, meio do caminho e fim: giro em torno do pivô, translação somada e degrau', () => {
    const n = roda([cubo, ['transladar', { d: [0, 1, 0] }], pesar('b.E', todos)]);
    const topo = [...n.V].find(([, p]) => p[0] > 0 && p[1] > 1.5 && p[2] > 0)[0];
    perto(deformarNoInstante(n, clipe(), 0).V.get(topo), [0.5, 2, 0.5]);
    /* 45 graus em t=1 (esférica), e o degrau ainda no primeiro valor */
    const s = Math.SQRT1_2;
    perto(deformarNoInstante(n, clipe(), 1).V.get(topo), [0.5 * s - 1 * s, 1 + 0.5 * s + 1 * s, 0.5]);
    const fim = deformarNoInstante(n, clipe(), 2);
    perto(fim.V.get(topo), [3 - 1, 1.5, 0.5]);
    perto(fim.ossos.get('b.E'), [3, 1, 0]);
  });

  it('peso dividido dá a média das duas matrizes', () => {
    const n = roda([cubo, pesar('a', todos), pesar('b.E', todos)]);
    const d = deformarNoInstante(n, clipe({ canais: [{ osso: 'b.E', caminho: 'translacao', interpolacao: 'linear', tempos: [0, 2], valores: [[0, 0, 0], [0, 4, 0]] }] }), 2);
    for (const [v, p] of d.V) perto(p, [n.V.get(v)[0], n.V.get(v)[1] + 2, n.V.get(v)[2]]);
  });

  it('o que repete dá a volta, o que não repete fica na ponta', () => {
    const volta = clipe({ repete: true, canais: [{ osso: 'a', caminho: 'translacao', interpolacao: 'linear', tempos: [0, 1, 2], valores: [[0, 0, 0], [1, 0, 0], [0, 0, 0]] }] });
    perto(poseDoClipe(esq(), volta, 2.5).posicoes.get('a'), [0.5, 0, 0]);
    perto(poseDoClipe(esq(), clipe(), 9).posicoes.get('a'), [3, 0, 0]);
  });

  it('recusa o clipe fora do contrato, com o nome do que está errado', () => {
    const e = esq();
    expect(() => validarClipe(clipe(), e)).not.toThrow();
    const canal = (c) => clipe({ canais: [{ ...clipe().canais[0], ...c }] });
    expect(() => validarClipe(clipe({ ritmo: 1 }), e)).toThrow(/'ritmo'/);
    expect(() => validarClipe(canal({ osso: 'x' }), e)).toThrow(/'x'/);
    expect(() => validarClipe(canal({ interpolacao: 'suave' }), e)).toThrow(/interpolacao/);
    expect(() => validarClipe(canal({ tempos: [2, 0] }), e)).toThrow(/tempos sobem/);
    expect(() => validarClipe(canal({ valores: [[0, 0, 0, 1], [0, 0, 1, 1]] }), e)).toThrow(/norma 1/);
    expect(() => validarClipe(clipe({ repete: true }), e)).toThrow(/diferente do primeiro/);
    expect(() => validarClipe(clipe({ esqueleto: 'outro' }), e)).toThrow(/'outro'/);
  });
});

describe('ANIMACOES move só parte rígida', () => {
  const anim = (trilha) => montarAnimar({ x: { trilhas: [{ canal: 'rotZ', chaves: [[0, 0]], ...trilha }] } }, [null], {}, esq());

  it('recusa a trilha que aponta um osso, por `parte` ou por `osso`, e indica o clipe', () => {
    expect(() => anim({ parte: 'b.E' })).toThrow(/osso 'b\.E'.*modelar\.clipe@1/);
    expect(() => anim({ osso: 'a' })).toThrow(/osso 'a'/);
    expect(anim({ parte: 'tampa' })).toBeTypeOf('function');
  });
});
