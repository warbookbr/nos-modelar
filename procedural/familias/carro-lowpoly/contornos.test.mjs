/* A prova 2D da família carro-lowpoly: os contornos que ela tira dos parâmetros do carro de base ficam nos limites do
   gate da ficha do motor contra as folhas lateral, frontal e superior da prancha aprovada, e mudar um parâmetro reprova,
   pelo nome, o trecho que ele governa e não os outros. As medidas nomeadas que mais de uma folha desenha (o pé da estufa,
   a borda do teto, a meia largura) dão o mesmo número em todas e o número do esqueleto da família.
 * ---
 * defeito: contorno da família afastado da prancha aprovada, ou parâmetro que muda trecho que não governa
 * escopo: [procedural/familias/carro-lowpoly/contornos.js, procedural/pecas/carro-lowpoly-base/referencias/contornos-da-familia.mjs, tools/modelar/prancha/prancha-coerencia.mjs]
 * camada: rapido
 * teto: 5
 * origem: prova 2D do plano 2 do carro low poly, 2026-12-19
 * prova: procedural/familias/carro-lowpoly/contornos.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { conferirContornos } from '../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { conferirCoerencia, lerMedidasDoDesenho } from '../../../tools/modelar/prancha/prancha-coerencia.mjs';
import { ESPEC as TRASEIRA } from '../../pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs';
import { ESPEC as LATERAL } from '../../pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs';
import { ESPEC as FRONTAL } from '../../pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs';
import { ESPEC as SUPERIOR } from '../../pecas/carro-lowpoly-base/referencias/superior.prancha.mjs';
import { parametrosDoCarroDeBase } from '../../pecas/carro-lowpoly-base/referencias/contornos-da-familia.mjs';
import { ESCOLHAS, ESCOLHAS_DO_REALISTA, PARAMETROS, contornosDaFamilia, esqueletoDaFamilia } from './contornos.js';

const FOLHAS = { lateral: LATERAL, frontal: FRONTAL, superior: SUPERIOR };
const conferir = (parametros) => Object.fromEntries(Object.entries(FOLHAS).map(([nome, espec]) => [nome, conferirContornos(espec, contornosDaFamilia(parametros))]));
const reprovados = (r) => r.vistas[0].trechos.filter((t) => !t.ok).map((t) => t.nome).sort();

describe('contornos da família contra a prancha aprovada', () => {
  it('lê os 27 parâmetros da ficha e as duas escolhas do carro de base', () => {
    expect(PARAMETROS).toHaveLength(27);
    /* o nível de detalhe, com as escolhas que só ele usa, não muda contorno que a prancha desenhe, e a ficha não o traz */
    expect(Object.keys(parametrosDoCarroDeBase()).sort()).toEqual([...PARAMETROS, ...Object.keys(ESCOLHAS)].filter((nome) => nome !== 'detalhe' && !ESCOLHAS_DO_REALISTA.includes(nome)).sort());
  });

  it('passa nos limites do gate nas três folhas, com o carro de base', () => {
    const r = conferir(parametrosDoCarroDeBase());
    for (const [folha, c] of Object.entries(r)) {
      expect(c.falhas, folha).toEqual([]);
      const v = c.vistas[0];
      expect(v.trechos.length, folha).toBeGreaterThan(0);
      expect(Math.max(...v.trechos.map((t) => t.desvio)), folha).toBeLessThanOrEqual(5);
      expect(Math.max(...v.pontos.map((p) => p.desvio)), folha).toBeLessThanOrEqual(5);
      expect(v.silhueta.sobreposicao, folha).toBeGreaterThanOrEqual(0.98);
      expect(v.silhueta.desvio, folha).toBeLessThanOrEqual(15);
    }
    /* todo ponto declarado pela prancha tem par */
    expect(r.lateral.vistas[0].pontos).toHaveLength(LATERAL.landmarks.length);
    expect(r.superior.vistas[0].pontos).toHaveLength(SUPERIOR.landmarks.length);
  });

  it('é determinística: os mesmos parâmetros dão os mesmos contornos', () => {
    expect(contornosDaFamilia(parametrosDoCarroDeBase())).toEqual(contornosDaFamilia(parametrosDoCarroDeBase()));
  });

  it('com o arco em 6 lados, reprova só os dois arcos da lateral', () => {
    const r = conferir({ ...parametrosDoCarroDeBase(), ladosDoArco: 6 });
    expect(reprovados(r.lateral)).toEqual(['arcoDianteiro', 'arcoTraseiro']);
    expect(r.frontal.ok).toBe(true);
    expect(r.superior.ok).toBe(true);
  });

  it('com o para-brisa mais em pé, reprova o paraBrisa e deixa a frente, os arcos e a soleira', () => {
    const r = conferir({ ...parametrosDoCarroDeBase(), inclinacaoDoParaBrisa: 45 });
    const fora = reprovados(r.lateral);
    expect(fora).toContain('paraBrisa');
    for (const nome of ['frente', 'arcoDianteiro', 'arcoTraseiro', 'soleira']) expect(fora).not.toContain(nome);
    expect(r.lateral.falhas.some((f) => f.startsWith('lateral.bordaDoTetoDianteira: ponto'))).toBe(true);
    expect(r.frontal.ok).toBe(true);
  });

  it('com outro entre-eixos, reprova os arcos e a soleira na lateral e deixa a frontal', () => {
    const r = conferir({ ...parametrosDoCarroDeBase(), entreEixos: 0.65 });
    expect(reprovados(r.lateral)).toEqual(expect.arrayContaining(['arcoDianteiro', 'arcoTraseiro', 'soleira']));
    expect(r.lateral.falhas.some((f) => f.startsWith('lateral.centroDaRodaDianteira: ponto'))).toBe(true);
    expect(r.frontal.ok).toBe(true);
  });

  it('com a face central do teto 15% mais longa, reprova os dois cantos dela, que a lateral declara como pontos', () => {
    const base = parametrosDoCarroDeBase();
    const r = conferir({ ...base, faceCentralDoTeto: base.faceCentralDoTeto * 1.15 });
    expect(r.lateral.falhas.filter((f) => /ponto/.test(f)).map((f) => f.split(':')[0]).sort()).toEqual(['lateral.frenteDaFaceCentral', 'lateral.trasDaFaceCentral']);
    expect(reprovados(r.lateral)).toEqual([]);
  });

  it('com a estufa menos afunilada, reprova só a estufa da frontal', () => {
    const r = conferir({ ...parametrosDoCarroDeBase(), afunilamentoDaEstufa: 120 });
    expect(reprovados(r.frontal)).toEqual(['estufa']);
    expect(r.lateral.ok).toBe(true);
    expect(r.superior.ok).toBe(true);
  });

  it('estica a forma da frente com o balanço: a ponta acompanha e o nariz fica na mesma fração', () => {
    const base = contornosDaFamilia(parametrosDoCarroDeBase()).lateral.pontos;
    const longo = contornosDaFamilia({ ...parametrosDoCarroDeBase(), balancoDianteiro: 0.2 }).lateral.pontos;
    const fracao = (p) => (p.nariz[0] - p.centroDaRodaDianteira[0]) / (p.pontaDianteira[0] - p.centroDaRodaDianteira[0]);
    expect(longo.pontaDianteira[0] - base.pontaDianteira[0]).toBeCloseTo((0.2 - 0.177) * 4120, 6);
    expect(fracao(longo)).toBeCloseTo(fracao(base), 9);
  });

  it('recusa o parâmetro que falta, o que sobra e a opção sem forma colhida, dizendo o que serve', () => {
    const { altura, ...semAltura } = parametrosDoCarroDeBase();
    expect(altura).toBe(1420);
    expect(() => contornosDaFamilia(semAltura)).toThrow(/parametros\.altura: recebido undefined; esperado um número finito/);
    expect(() => contornosDaFamilia({ ...parametrosDoCarroDeBase(), raioDoArco: 360 })).toThrow(/raioDoArco não são parâmetros da ficha/);
    expect(() => contornosDaFamilia({ ...parametrosDoCarroDeBase(), perfilDaTraseira: 'fastback' })).toThrow(/a opção "fastback" não tem forma colhida; as que têm são tres-volumes/);
    expect(() => contornosDaFamilia({ ...parametrosDoCarroDeBase(), ladosDoArco: 7.5 })).toThrow(/contagem inteira/);
  });
});

describe('as medidas do desenho das folhas do carro de base', () => {
  const entradas = (superior = SUPERIOR) =>
    [['frontal', FRONTAL], ['traseira', TRASEIRA], ['superior', superior]].map(([nome, spec]) => ({ arquivo: `${nome}.prancha.mjs`, medidas: null, spec }));
  const daMedida = (res, nome) => res.verificacoes.find((v) => v.tipo === 'medidaDoDesenho' && v.nome === nome);

  it('dão o mesmo número nas três folhas que as desenham e o do esqueleto da família', () => {
    const res = conferirCoerencia(entradas());
    for (const nome of ['peDaEstufa', 'bordaDoTeto', 'meiaLargura']) expect(daMedida(res, nome), nome).toMatchObject({ ok: true, desvioMm: 0 });
    const E = esqueletoDaFamilia(parametrosDoCarroDeBase());
    const daFamilia = { peDaEstufa: E.estufa[0][0], bordaDoTeto: E.estufa[1][0], meiaLargura: E.A.meiaLargura };
    for (const spec of [FRONTAL, TRASEIRA, SUPERIOR]) {
      for (const m of lerMedidasDoDesenho(spec)) expect(Math.abs(m.valor - daFamilia[m.nome]), `${spec.titulo} ${m.nome}`).toBeLessThanOrEqual(0.5);
    }
  });

  it('acusam o pé da estufa a 760 na folha de cima contra 775 na frente e na traseira', () => {
    const superior = structuredClone(SUPERIOR);
    const cintura = superior.camadas.find((c) => c.vista === 'planta' && c.nome === 'cintura');
    cintura.pts = cintura.pts.map(([z, x]) => [z, Math.sign(x) * 760]);
    const res = conferirCoerencia(entradas(superior));
    expect(daMedida(res, 'peDaEstufa')).toMatchObject({ ok: false, desvioMm: 15 });
    expect(res.divergencias.some((d) => d.startsWith('medida do desenho "peDaEstufa"'))).toBe(true);
  });
});
