/* pose-de-montagem.test.js — a conta de pose única: a rotação de Rodrigues, a junta de revolução e a prismática, as juntas em cadeia e as de centro coincidente e eixos diferentes. */
import { describe, expect, it } from 'vitest';
import { poseNoValor, posarMontagem, rotacaoEmTorno } from './pose-de-montagem.js';

const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const instancia = (id, deslocamento) => ({ id, definicao: {}, poseMundo: { escala: 1, rotacao: I, deslocamento } });
const montagem = (...instancias) => ({ instancias });
const em = (r, id) => r.instancias.find((i) => i.id === id).poseMundo.deslocamento;
const quase = (a, b) => { expect(a).toHaveLength(3); a.forEach((v, k) => expect(v).toBeCloseTo(b[k], 9)); };
const graus = (g) => (g * Math.PI) / 180;
const vezes = (R, v) => R.map((l) => l[0] * v[0] + l[1] * v[1] + l[2] * v[2]);

describe('rotacaoEmTorno', () => {
  it('gira pela regra da mão direita e é ortonormal', () => {
    quase(vezes(rotacaoEmTorno([0, 0, 1], graus(90)), [1, 0, 0]), [0, 1, 0]);
    quase(vezes(rotacaoEmTorno([1, 0, 0], graus(90)), [0, 1, 0]), [0, 0, 1]);
    for (const k of [[1, 0, 0], [0, 1, 0], [0.6, 0, 0.8]]) {
      const M = rotacaoEmTorno(k, 0.7);
      for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) expect(M[i].reduce((s, v, c) => s + v * M[j][c], 0)).toBeCloseTo(i === j ? 1 : 0, 12);
    }
  });
});

describe('poseNoValor', () => {
  it('gira em torno do eixo por um centro fora da origem e mantém a escala', () => {
    const p = poseNoValor({ escala: 1, rotacao: I, deslocamento: [0, -1, 0] }, { tipo: 'revolucao', eixo: [1, 0, 0], centro: [0, -1, 0] }, graus(90));
    quase(p.deslocamento, [0, -1, 0]);
    expect(p.escala).toBe(1);
    const q = poseNoValor({ rotacao: I, deslocamento: [0, -2, 0] }, { tipo: 'revolucao', eixo: [1, 0, 0], centro: [0, -1, 0] }, graus(90));
    quase(q.deslocamento, [0, -1, -1]);
  });
  it('a prismática desliza ao longo do eixo e não gira', () => {
    const p = poseNoValor({ rotacao: I, deslocamento: [0, 0, 1] }, { tipo: 'prismatica', eixo: [0, 1, 0], centro: [0, 0, 0] }, 0.25);
    quase(p.deslocamento, [0, 0.25, 1]);
    expect(p.rotacao).toEqual(I);
  });
});

describe('posarMontagem', () => {
  const quadril = { id: 'quadril', tipo: 'revolucao', eixo: [1, 0, 0], centro: [0, 0, 0], moveis: ['coxa', 'joelho', 'canela'] };
  const joelho = { id: 'joelho', tipo: 'revolucao', eixo: [1, 0, 0], centro: [0, -0.4, 0], moveis: ['canela'] };
  const perna = montagem(instancia('base', [0, 0, 0]), instancia('coxa', [0, -0.2, 0]), instancia('joelho', [0, -0.4, 0]), instancia('canela', [0, -0.6, 0]));

  it('compõe juntas em cadeia: a de fora move o eixo da de dentro junto', () => {
    const r = posarMontagem(perna, [quadril, joelho], { quadril: graus(90), joelho: graus(90) });
    quase(em(r, 'joelho'), [0, 0, -0.4]);
    /* a canela, a 0,2 m abaixo do joelho, dobra 90° no joelho (o que pende dele vai a -z) e o quadril leva tudo outros 90° */
    quase(em(r, 'canela'), [0, 0.2, -0.4]);
    quase(em(r, 'base'), [0, 0, 0]);
  });
  it('não muda a entrada e devolve a mesma instância quando nada a move', () => {
    const r = posarMontagem(perna, [quadril, joelho], { quadril: graus(30) });
    quase(em(perna, 'canela'), [0, -0.6, 0]);
    expect(r.instancias[0]).toBe(perna.instancias[0]);
    expect(r.instancias[1]).not.toBe(perna.instancias[1]);
  });
  it('a junta sem valor fica parada', () => {
    const r = posarMontagem(perna, [quadril, joelho], { joelho: graus(90) });
    quase(em(r, 'coxa'), [0, -0.2, 0]);
    quase(em(r, 'canela'), [0, -0.4, -0.2]);
  });

  it('duas juntas de centro coincidente e eixos diferentes (ombro de dois eixos) compõem pela ordem declarada, e a ordem importa', () => {
    const ombroZ = { id: 'ombroZ', tipo: 'revolucao', eixo: [0, 0, 1], centro: [0, 0, 0], moveis: ['braco', 'antebraco'] };
    const ombroX = { id: 'ombroX', tipo: 'revolucao', eixo: [1, 0, 0], centro: [0, 0, 0], moveis: ['braco', 'antebraco'] };
    const braco = montagem(instancia('braco', [0, -0.15, 0]), instancia('antebraco', [0, -0.3, 0]));
    const valores = { ombroZ: graus(90), ombroX: graus(90) };
    /* a junta filha (ombroX) gira primeiro, a pai (ombroZ) depois: Rz(90°)·Rx(90°). */
    const [a, b] = [posarMontagem(braco, [ombroZ, ombroX], valores), posarMontagem(braco, [ombroX, ombroZ], valores)];
    const Rz = rotacaoEmTorno([0, 0, 1], graus(90)); const Rx = rotacaoEmTorno([1, 0, 0], graus(90));
    quase(em(a, 'antebraco'), vezes(Rz, vezes(Rx, [0, -0.3, 0])));
    quase(em(b, 'antebraco'), vezes(Rx, vezes(Rz, [0, -0.3, 0])));
    /* e as duas ordens dão pontos diferentes: a conta não supõe um eixo por ponto */
    expect(Math.hypot(...em(a, 'antebraco').map((v, k) => v - em(b, 'antebraco')[k]))).toBeGreaterThan(0.3);
    /* uma junta só de cada vez dá os dois giros que a composição mistura */
    quase(em(posarMontagem(braco, [ombroZ, ombroX], { ombroZ: graus(90) }), 'antebraco'), vezes(Rz, [0, -0.3, 0]));
    quase(em(posarMontagem(braco, [ombroZ, ombroX], { ombroX: graus(90) }), 'antebraco'), vezes(Rx, [0, -0.3, 0]));
    /* a rotação da instância é o produto das duas, na mesma ordem */
    const esperado = Rz.map((l) => [0, 1, 2].map((j) => l[0] * Rx[0][j] + l[1] * Rx[1][j] + l[2] * Rx[2][j]));
    a.instancias[0].poseMundo.rotacao.forEach((l, i) => l.forEach((v, j) => expect(v).toBeCloseTo(esperado[i][j], 12)));
  });

  it('recusa junta repetida, instância ausente e valor de junta não declarada, dizendo o que recebeu', () => {
    expect(() => posarMontagem(perna, [quadril, quadril], {})).toThrow(/'quadril' aparece duas vezes/);
    expect(() => posarMontagem(perna, [{ ...quadril, moveis: ['fantasma'] }], {})).toThrow(/move 'fantasma'.*instâncias: base, coxa/);
    expect(() => posarMontagem(perna, [quadril], { punho: 1 })).toThrow(/'punho'.*juntas: quadril/);
  });

  it('recusa a lista fora da ordem raiz-para-ponta, a sobreposição parcial e a instância repetida em moveis, dizendo qual junta vai antes', () => {
    expect(() => posarMontagem(perna, [joelho, quadril], { quadril: 1 })).toThrow(/'quadril'.*vem depois de 'joelho'.*ponha 'quadril' antes/);
    const lateral = { ...joelho, id: 'lateral', moveis: ['canela', 'base'] };
    expect(() => posarMontagem(perna, [joelho, lateral], {})).toThrow(/'lateral'.*nem separada/);
    expect(() => posarMontagem(perna, [{ ...joelho, moveis: ['canela', 'canela'] }], { joelho: 1 })).toThrow(/mais de uma vez em moveis \(canela, canela\)/);
    /* ramos irmãos (nada em comum) e conjuntos iguais seguem aceitos */
    const irma = { ...joelho, id: 'irma', moveis: ['base'] };
    expect(() => posarMontagem(perna, [quadril, joelho, irma], {})).not.toThrow();
  });

  it('valida o valor de cada junta: só número finito, e só de junta declarada, sem ler o protótipo', () => {
    for (const v of [NaN, Infinity, -Infinity, null, undefined, '0.5', true]) expect(() => posarMontagem(perna, [quadril], { quadril: v }), String(v)).toThrow(/valor da junta 'quadril'.*número finito/);
    expect(() => posarMontagem(perna, [quadril], { constructor: 1 })).toThrow(/'constructor', que não foi declarada/);
    const construtor = { ...quadril, id: 'constructor' };
    quase(em(posarMontagem(perna, [construtor], {}), 'coxa'), [0, -0.2, 0]);
  });

  it('recusa tipo fora de revolucao e prismatica e eixo que não é unitário', () => {
    expect(() => posarMontagem(perna, [{ ...joelho, tipo: 'prismática' }], {})).toThrow(/tipo "prismática".*'revolucao' ou 'prismatica'/);
    expect(() => posarMontagem(perna, [{ ...joelho, eixo: [0, 0, 2] }], {})).toThrow(/eixo da junta 'joelho' é \[0,0,2\].*norma 1/);
    expect(() => posarMontagem(perna, [{ ...joelho, eixo: [1, 0] }], {})).toThrow(/eixo da junta 'joelho'/);
    expect(() => poseNoValor({ rotacao: I, deslocamento: [0, 0, 0] }, { id: 'x', tipo: 'giro', eixo: [1, 0, 0], centro: [0, 0, 0] }, 1)).toThrow(/tipo "giro"/);
  });
});

/* Conta independente: o elo k tem a pose zero (identidade, p_k); cada junta gira em torno do eixo e do centro como estão DEPOIS das juntas de fora (T aplicada à pose zero), e
   T acumula os giros da raiz para a ponta. O giro usa Rodrigues por I + sen·K + (1 − cos)·K², outra forma que a do módulo. */
describe('posarMontagem contra uma conta independente', () => {
  const mm = (a, b) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j]));
  const soma3 = (a, b) => a.map((x, i) => x + b[i]);
  const unit = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
  const rodrigues = (k, t) => { const K = [[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]; const K2 = mm(K, K); return [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 1 : 0) + Math.sin(t) * K[i][j] + (1 - Math.cos(t)) * K2[i][j])); };
  const compor = (A, B) => ({ R: mm(A.R, B.R), p: soma3(vezes(A.R, B.p), A.p) });
  const eixos = [unit([0, 0, 1]), unit([1, 0.3, 0]), unit([0.2, 1, 0.5])];
  const centros = [[0.1, 0, 0], [0.1, -0.3, 0.05], [0.15, -0.6, 0.1]];
  const elos = [['e1', [0.1, -0.15, 0]], ['e2', [0.12, -0.45, 0.07]], ['e3', [0.2, -0.8, 0.12]]];
  const juntas = eixos.map((eixo, i) => ({ id: `j${i + 1}`, tipo: 'revolucao', eixo, centro: centros[i], moveis: elos.slice(i).map(([id]) => id) }));
  const resolvida = montagem(...elos.map(([id, d]) => instancia(id, d)));

  it('três juntas não paralelas, de centros distintos, em cadeia, batem com a composição local (deslocamento e rotação, 1e-12)', () => {
    const t = { j1: 1.1, j2: -2.3, j3: 2.9 };
    const r = posarMontagem(resolvida, juntas, t);
    let T = { R: I, p: [0, 0, 0] };
    elos.forEach(([id, d], i) => {
      const a = vezes(T.R, eixos[i]); const c = soma3(vezes(T.R, centros[i]), T.p);
      const G = rodrigues(a, t[`j${i + 1}`]);
      T = compor({ R: G, p: c.map((x, k) => x - vezes(G, c)[k]) }, T);
      const dado = r.instancias.find((x) => x.id === id).poseMundo;
      const esperado = soma3(vezes(T.R, d), T.p);
      dado.deslocamento.forEach((v, k) => expect(Math.abs(v - esperado[k]), `${id} ${k}`).toBeLessThan(1e-12));
      dado.rotacao.flat().forEach((v, k) => expect(Math.abs(v - T.R.flat()[k]), `${id} R${k}`).toBeLessThan(1e-12));
    });
  });

  it('a lista invertida é recusada, em vez de dar outro ponto sem aviso', () => {
    expect(() => posarMontagem(resolvida, [...juntas].reverse(), { j1: 1.1, j2: -2.3, j3: 2.9 })).toThrow(/vem depois de/);
  });

  it('uma prismática na cadeia desliza ao longo do eixo da pose zero e gira junto com a revolução de fora', () => {
    const giro = { id: 'r', tipo: 'revolucao', eixo: [0, 0, 1], centro: [0, 0, 0], moveis: ['e1', 'e2', 'e3'] };
    const desliza = { id: 'p', tipo: 'prismatica', eixo: [0, -1, 0], centro: [0, 0, 0], moveis: ['e2', 'e3'] };
    const r = posarMontagem(resolvida, [giro, desliza], { r: Math.PI / 2, p: 0.1 });
    /* e2: desliza 0,1 em -y de (0.12,-0.45,0.07) a (0.12,-0.55,0.07) e gira 90° em z, (x,y) -> (-y,x) */
    quase(em(r, 'e2'), [0.55, 0.12, 0.07]);
    quase(em(r, 'e1'), [0.15, 0.1, 0]);
  });
});

