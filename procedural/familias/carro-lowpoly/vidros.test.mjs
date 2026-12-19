/* Os vidros do carro low poly (camada 4): as janelas laterais saem do vão das portas da família deslocado `molduraDaJanela` para
   dentro, com a coluna B entre elas, e ficam a até 5 mm das janelas da folha lateral; o para-brisa e o vidro traseiro ficam a até
   5 mm das camadas de vidro das folhas frontal, traseira e superior; a moldura entre a sombra de cada janela e o vão fica em
   `molduraDaJanela` ± 2 mm; cada vidro é um sólido fechado sem volume comum com a carroceria e dentro da face lateral da estufa,
   nos cinco perfis; a técnica escolhida, a placa, passa onde o rebaixado reprova o para-brisa e o vidro traseiro e custa menos
   triângulos; e a moldura só muda os vidros (a carroceria e as rodas guardam a impressão).
 * ---
 * defeito: janela fora do contorno da prancha, moldura desigual ou de largura errada, vidro com volume dentro da carroceria, vidro
 *   fora da face lateral da estufa, vidro aberto, técnica rebaixada que afasta o vidro da prancha, ou a moldura mexendo na
 *   carroceria
 * escopo: [procedural/familias/carro-lowpoly/vidros.js, procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/solido.js, procedural/pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs]
 * camada: rapido
 * teto: 10
 * origem: camada de vidros do plano 2 do carro low poly, 2026-12-19
 * prova: procedural/familias/carro-lowpoly/vidros.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { LIMITES, desvioEntreLinhas, linhaDaCamada } from '../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { TOLERANCIA_DA_MOLDURA, conferenciaDosVidros, molduraEntre } from '../../pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs';
import { ESPEC as LATERAL } from '../../pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs';
import { CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';
import { esqueletoDaFamilia, janelaDoVao } from './contornos.js';
import { solidoDoCarro } from './solido.js';
import { TECNICA_DO_VIDRO, VIDROS } from './vidros.js';

const fechar = (anel) => [...anel, anel[0]];
const piorContraAsFolhas = (v) => Math.max(...v.contraAsFolhas.map((c) => c.desvio));
const dentro = ([px, py], anel) => {
  let d = false;
  for (let i = 0, j = anel.length - 1; i < anel.length; j = i, i += 1) {
    const [[xi, yi], [xj, yj]] = [anel[i], anel[j]];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) d = !d;
  }
  return d;
};
/* o volume de um vidro, pelo divergente sobre os triângulos */
const volume = ({ vertices, triangulos }) => Math.abs(triangulos.reduce((s, [a, b, c]) => {
  const [p, q, r] = [vertices[a], vertices[b], vertices[c]];
  return s + (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
}, 0));
/* o volume comum que conta: o do arredondamento de float32 entre faces coplanares fica abaixo de um centésimo de milésimo do
   vidro (de 10 mm de espessura, uma camada de 0,0001 mm); o vidro 2 mm para dentro dá um quinto do volume dele */
const RAZAO_DO_VOLUME_COMUM = 1e-5;

describe('os vidros do carro low poly', () => {
  const s = carroLowpoly();
  const r = conferenciaDosVidros(s);

  it('a técnica escolhida é a placa, e os seis vidros saem com o carro de base', () => {
    expect(TECNICA_DO_VIDRO).toBe('placa');
    expect(s.tecnicaDoVidro).toBe('placa');
    expect(Object.keys(s.vidros)).toEqual(VIDROS);
  });

  it('as janelas do vão das portas da família ficam a até 5 mm das janelas da folha lateral, com a coluna B entre elas', () => {
    const E = esqueletoDaFamilia(parametrosDoCarro());
    for (const [janela, camada] of [['dianteira', 'janelaDianteira'], ['traseira', 'janelaTraseira']]) {
      const daFolha = linhaDaCamada(LATERAL.camadas.find((c) => c.nome === camada));
      expect(desvioEntreLinhas(daFolha, fechar(E.janelas[janela])).desvio, janela).toBeLessThanOrEqual(LIMITES.trecho);
    }
    /* a coluna B: entre a janela dianteira e a traseira, duas molduras, com a emenda das portas no meio */
    const zs = (pts) => pts.map(([z]) => z);
    const largura = Math.min(...zs(E.janelas.dianteira)) - Math.max(...zs(E.janelas.traseira));
    expect(largura).toBeCloseTo(2 * E.p.molduraDaJanela, 6);
  });

  it('cada vidro fica a até 5 mm das folhas, fechado e sem volume comum com a carroceria, e cada janela com a moldura no vão', () => {
    for (const [nome, v] of Object.entries(r)) {
      expect(v.fechado, nome).toBe(true);
      expect(piorContraAsFolhas(v), nome).toBeLessThanOrEqual(LIMITES.trecho);
      for (const c of v.contraAsFolhas) expect(c.aneis, `${nome} ${c.folha}`).toBe(1);
      expect(v.volumeComum, nome).toBeLessThanOrEqual(RAZAO_DO_VOLUME_COMUM * volume(s.vidros[nome]));
      if (nome.startsWith('janela')) {
        expect(v.moldura.ok, nome).toBe(true);
        expect(v.moldura.menor, nome).toBeGreaterThanOrEqual(40 - TOLERANCIA_DA_MOLDURA);
        expect(v.moldura.maior, nome).toBeLessThanOrEqual(40 + TOLERANCIA_DA_MOLDURA);
      }
    }
  });

  it('acusa o defeito plantado: a moldura de 45 contra o vão reprova a faixa, e a de 50 tira a janela da folha', () => {
    const E = esqueletoDaFamilia(parametrosDoCarro());
    /* a janela de moldura 45 medida contra a faixa de 40 ± 2: fura em todo lado, e não só nos cantos */
    const larga = molduraEntre(janelaDoVao(E.vaos.dianteira, 45, E.A.yCintura), E.vaos.dianteira, E.A.yCintura);
    expect(larga.menor).toBeGreaterThan(40 + TOLERANCIA_DA_MOLDURA);
    /* a moldura desigual: um canto da janela puxado 6 mm para fora, no meio do lado de cima */
    const torta = E.janelas.dianteira.map(([z, y], k) => (k === 3 ? [z, y + 6] : [z, y]));
    const m = molduraEntre(torta, E.vaos.dianteira, E.A.yCintura);
    expect(m.menor).toBeLessThan(40 - TOLERANCIA_DA_MOLDURA);
    /* a moldura de 50 pelos parâmetros: a sombra do vidro sai 10 mm da janela da folha */
    const s50 = carroLowpoly({ molduraDaJanela: 50 });
    const r50 = conferenciaDosVidros(s50);
    expect(piorContraAsFolhas(r50.janelaDianteiraEsq)).toBeGreaterThan(LIMITES.trecho);
    expect(r50.janelaDianteiraEsq.moldura.ok).toBe(true);
    /* o vidro empurrado 2 mm para dentro da estufa: volume comum com a carroceria */
    const v = s.vidros.janelaDianteiraEsq;
    const dentroDaEstufa = { ...v, vertices: v.vertices.map(([x, y, z]) => [x - 2, y, z]) };
    const rd = conferenciaDosVidros({ ...s, vidros: { janelaDianteiraEsq: dentroDaEstufa } });
    expect(rd.janelaDianteiraEsq.volumeComum).toBeGreaterThan(10000 * RAZAO_DO_VOLUME_COMUM * volume(v));
  });

  it('o rebaixado reprova o para-brisa e o vidro traseiro contra as folhas, onde a placa passa, e custa mais triângulos', () => {
    const rebaixado = solidoDoCarro(parametrosDoCarro(), { vidro: 'rebaixado' });
    const rr = conferenciaDosVidros(rebaixado);
    expect(piorContraAsFolhas(rr.paraBrisa)).toBeGreaterThan(LIMITES.trecho);
    expect(piorContraAsFolhas(rr.vidroTraseiro)).toBeGreaterThan(LIMITES.trecho);
    expect(rebaixado.carroceria.fechado).toBe(true);
    expect(rebaixado.numeroDeTriangulos).toBeGreaterThan(s.numeroDeTriangulos);
    expect(s.numeroDeTriangulos).toBeLessThanOrEqual(1500);
  });

  it('a moldura só muda os vidros: a carroceria e as rodas guardam a malha', () => {
    const outra = carroLowpoly({ molduraDaJanela: 60 });
    const malha = (c) => JSON.stringify([c.vertices, c.triangulos]);
    expect(malha(outra.carroceria)).toBe(malha(s.carroceria));
    for (const roda of Object.keys(s.rodas)) expect(malha(outra.rodas[roda]), roda).toBe(malha(s.rodas[roda]));
    expect(malha(outra.vidros.janelaDianteiraEsq)).not.toBe(malha(s.vidros.janelaDianteiraEsq));
    expect(outra.impressao).not.toBe(s.impressao);
    expect(carroLowpoly().impressao).toBe(s.impressao);
  });

  /* a borda da frente e a de trás do vão vão pela fração do caminho entre a coluna da face lateral da estufa e a coluna B: com o
     entre-eixos curto, o teto longo no perfil alto, o para-brisa deitado ou recuado, a janela traseira segue na face e com a
     moldura; o canto de cima da borda de trás, que passa para trás do de baixo, sai do vão convexo */
  it('com a estufa curta, longa, deitada ou recuada, cada janela segue dentro da face e com a moldura no vão', () => {
    for (const pedido of [{ entreEixos: 0.5 }, { perfil: 'alto', comprimentoDoTeto: 0.44 }, { inclinacaoDoParaBrisa: 15 }, { baseDoParaBrisa: -0.15 }, { perfil: 'grande', fimDaEstufa: -0.3 }]) {
      const sp = carroLowpoly(pedido);
      const rp = conferenciaDosVidros(sp);
      const ladoDaPlaca = Object.values(sp.vistas['estufa.placa'].lado.trechos).flatMap((pts) => pts.slice(0, -1));
      for (const nome of VIDROS.filter((v) => v.startsWith('janela'))) {
        expect(rp[nome].moldura.ok, `${JSON.stringify(pedido)} ${nome}`).toBe(true);
        for (const p of sp.vidros[nome].projecoes.lado[0]) expect(dentro(p, ladoDaPlaca), `${JSON.stringify(pedido)} ${nome} em ${p}`).toBe(true);
      }
    }
    /* defeito plantado: o vão com o canto de baixo da borda de trás que a envoltória tira; a janela sai com a moldura furada */
    const E = esqueletoDaFamilia(parametrosDoCarro({ entreEixos: 0.5 }));
    const [b0, b1, c1, c3] = E.vaos.traseira;
    const concavo = [b0, b1, c1, [c3[0] - 0.5, E.A.yCintura + 25], c3];
    const m = molduraEntre(janelaDoVao(concavo, 40, E.A.yCintura), concavo, E.A.yCintura);
    expect(m.maior).toBeGreaterThan(40 + TOLERANCIA_DA_MOLDURA);
  });

  for (const perfil of Object.keys(CONTRATO_LIDO.perfis)) {
    it(`no perfil ${perfil}, cada vidro fica fechado, sem volume na carroceria, e cada janela com a moldura no vão e dentro da face lateral da estufa`, () => {
      const sp = carroLowpoly({ perfil });
      const rp = conferenciaDosVidros(sp);
      const ladoDaPlaca = Object.values(sp.vistas['estufa.placa'].lado.trechos).flatMap((pts) => pts.slice(0, -1));
      for (const [nome, v] of Object.entries(rp)) {
        expect(v.fechado, `${perfil} ${nome}`).toBe(true);
        expect(v.volumeComum, `${perfil} ${nome}`).toBeLessThanOrEqual(RAZAO_DO_VOLUME_COMUM * volume(sp.vidros[nome]));
        if (!nome.startsWith('janela')) continue;
        expect(v.moldura.ok, `${perfil} ${nome}`).toBe(true);
        for (const p of sp.vidros[nome].projecoes.lado[0]) expect(dentro(p, ladoDaPlaca), `${perfil} ${nome} em ${p}`).toBe(true);
      }
    });
  }
});
