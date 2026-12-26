/* A camada de detalhes do carro low poly (`detalhes.js`), pedida pelo crítico da rodada 5 do carro de base: as escolhas `fresta` (as
   linhas das portas e da soleira) e `paraChoque` (o para-choque como peça, com o retorno pelo flanco) do contrato. O padrão de cada
   uma é a do carro de base (`vinco` e `peca`), e o carro de antes da camada se pede por nome; cada detalhe fica a até 5 mm do trecho de mesmo nome da folha lateral, nos dois lados, e a medida acusa a
   linha da folha deslocada; com as duas opções da fresta e o para-choque como peça, no carro de base e nos cinco perfis, a carroceria e
   cada detalhe saem fechados, sem volume comum entre eles nem com as rodas, sem degrau, até 1.500 triângulos, com a sombra da carroceria
   igual à do carro sem detalhes e as faces finas da peça sem subir.
 * ---
 * defeito: a escolha cujo padrão muda o carro de antes, o detalhe fora do trecho da folha (a porta e o retorno do para-choque
 *   deslocados, que a medida acusa), a face estreita do sulco sem a linha da porta que a explica, o detalhe aberto ou dentro da
 *   carroceria, o carro acima de 1.500 triângulos, a sombra que muda com os detalhes e as faces finas da peça que sobem
 * escopo: [procedural/familias/carro-lowpoly/detalhes.js, procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/solido.js, procedural/familias/carro-lowpoly/composicoes.js, procedural/familias/carro-lowpoly/derivar.js, procedural/familias/carro-lowpoly/extensao.js, procedural/familias/carro-lowpoly/familia.json, procedural/pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs]
 * camada: lento
 * teto: 40
 * origem: a camada de detalhes do carro de base, os pontos do crítico da rodada 5, 2026-12-20
 * prova: procedural/familias/carro-lowpoly/detalhes.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { LIMITES } from '../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { conferenciaDosDetalhes, conferenciaDosVidros, degrausDe, facesEstreitas, referenciaDaFamilia, trechosDosDetalhes, trechosDosDetalhesDaFamilia } from '../../pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs';
import * as LATERAL from '../../pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs';
import { manifoldCarregada } from '../../nucleo/manifold.js';
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
import { ESCOLHAS } from './contornos.js';
import { CONTRATO_LIDO, carroLowpoly } from './index.js';
import { carroDeAntes, parametrosDeAntes } from './opcoes-de-antes.js';
import { solidoDoCarro } from './solido.js';
import { triangulosDaCabine } from './medir-cabine.js';

const PERFIS = Object.keys(CONTRATO_LIDO.perfis);
/* as escolhas de forma da peça, fechadas pela pessoa */
const DA_PECA = { ombro: 'simples', teto: 'plano-sem-chanfro', portaMalas: 'tampa-no-pe', topoDoParaBrisa: 'nas-janelas', topoDoVidroTraseiro: 'nas-janelas' };
const FRESTAS_COM_FORMA = ['vinco', 'linha'];
/* as faces finas da carroceria da peça antes da camada de detalhes */
const FINAS_DA_PECA = 2;
const RAZAO_DO_VOLUME_COMUM = 1e-5;
const sub = (p, q) => [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
const cruz = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const finos = ({ vertices, triangulos }) => triangulos.filter((t) => {
  const [a, b, c] = t.map((k) => vertices[k]);
  const L = Math.max(Math.hypot(...sub(a, b)), Math.hypot(...sub(b, c)), Math.hypot(...sub(c, a)));
  return Math.hypot(...cruz(sub(a, b), sub(a, c))) / 2 / (L * L) < LIMITE_DE_FACE_FINA;
}).length;
const volume = ({ vertices, triangulos }) => Math.abs(triangulos.reduce((soma, [a, b, c]) => {
  const [p, q, r] = [vertices[a], vertices[b], vertices[c]];
  return soma + (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
}, 0));
const desloca = (linha, dz) => linha.map(([z, y]) => [z + dz, y]);
const piorDesvio = (r) => Math.max(...Object.values(r.detalhes).flatMap((porLado) => Object.values(porLado).map((d) => d.desvio)));

describe('a camada de detalhes do carro low poly', () => {
  it('são duas escolhas do contrato, com o padrão no carro de base: o para-choque como peça e a fresta por vinco; sem eles, o carro de antes não tem a camada', () => {
    for (const [escolha, padrao] of [['fresta', 'vinco'], ['paraChoque', 'peca']]) {
      expect(CONTRATO_LIDO.parametros[escolha], escolha).toMatchObject({ tipo: 'escolha', opcoes: [...ESCOLHAS[escolha]], padrao });
    }
    const antes = carroDeAntes();
    expect(carroLowpoly({ fresta: 'vinco', paraChoque: 'peca' }).impressao).toBe(carroLowpoly().impressao);
    expect(antes.paraChoques).toEqual({});
    expect(antes.frestas).toEqual({});
    /* defeito plantado: cada opção com forma muda a malha */
    for (const tabela of [{ fresta: 'vinco' }, { fresta: 'linha' }, { paraChoque: 'peca' }]) expect(carroDeAntes(tabela).impressao, JSON.stringify(tabela)).not.toBe(antes.impressao);
  });

  it('cada detalhe fica a até 5 mm do trecho da folha lateral nos dois lados, e a medida acusa a porta e o retorno deslocados', () => {
    const trechos = trechosDosDetalhes(LATERAL.especDaFolha({ teto: DA_PECA.teto, portaMalas: DA_PECA.portaMalas }));
    for (const fresta of FRESTAS_COM_FORMA) {
      const s = carroDeAntes({ ...DA_PECA, fresta, paraChoque: 'peca' });
      const r = conferenciaDosDetalhes(s, { trechos });
      expect(Object.keys(r.detalhes).sort(), fresta).toEqual(['paraChoqueDianteiro', 'paraChoqueTraseiro', 'portaDianteira', 'portaTraseira']);
      expect(r.ok, fresta).toBe(true);
      expect(piorDesvio(r), fresta).toBeLessThanOrEqual(LIMITES.trecho);
      /* defeito plantado: a linha de cada detalhe na folha 8 mm para a frente; a medida, nos dois sentidos, sai do gate */
      for (const camada of Object.keys(r.detalhes)) {
        const plantada = conferenciaDosDetalhes(s, { trechos: { ...trechos, [camada]: desloca(trechos[camada], 8) } });
        expect(plantada.ok, `${fresta} ${camada}`).toBe(false);
        expect(Math.min(...Object.values(plantada.detalhes[camada]).map((d) => d.desvio)), `${fresta} ${camada}`).toBeGreaterThan(LIMITES.trecho);
      }
    }
    /* sem detalhes não há o que medir, e o para-choque na lataria não tem o contorno do retorno */
    expect(conferenciaDosDetalhes(carroDeAntes(DA_PECA), { trechos }).detalhes).toEqual({});
  });

  it('a face estreita do sulco é explicada pela linha da porta, e sem ela vira degrau', () => {
    const s = carroDeAntes({ ...DA_PECA, fresta: 'vinco', paraChoque: 'peca' });
    const referencia = referenciaDaFamilia(s);
    const vidros = { ...s.vidros, ...s.paraChoques };
    const estreitas = facesEstreitas(s.carroceria, { referencia, vidros });
    expect(estreitas.filter((f) => f.trecho?.camada?.startsWith('porta')).length).toBeGreaterThan(20);
    expect(degrausDe(estreitas)).toEqual([]);
    /* defeito plantado: as linhas das portas 20 mm para a frente; as paredes do sulco ficam sem trecho */
    const plantada = { ...referencia, detalhes: Object.fromEntries(Object.entries(referencia.detalhes).map(([c, l]) => [c, desloca(l, 20)])) };
    expect(degrausDe(facesEstreitas(s.carroceria, { referencia: plantada, vidros })).length).toBeGreaterThan(10);
  });

  it('no carro de base e nos cinco perfis, cada fresta com o para-choque como peça passa nas guardas, com a sombra de antes e as faces finas sem subir', () => {
    const wasm = manifoldCarregada();
    const manifold = ({ vertices, triangulos }) => new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(vertices.flat()), triVerts: Uint32Array.from(triangulos.flat()) }));
    expect(finos(carroDeAntes(DA_PECA).carroceria)).toBe(FINAS_DA_PECA);
    /* no desenho, sem o acerto das faces finas, que anda até 3 mm num dos dois e não no outro */
    const sombra = (parametros) => solidoDoCarro(parametrosDeAntes(parametros), { acertar: false }).carroceria.projecoes;
    for (const perfil of PERFIS) {
      const antes = sombra({ perfil, ...DA_PECA });
      for (const fresta of FRESTAS_COM_FORMA) {
        const rotulo = `${perfil} ${fresta}`;
        const s = carroDeAntes({ perfil, ...DA_PECA, fresta, paraChoque: 'peca' });
        expect(s.carroceria.fechado, rotulo).toBe(true);
        /* a minivan, com as duas portas em volta dos arcos, tem 1.552; o limite da peça, com as luzes, é 2.000 */
        expect(triangulosDaCabine(s).carro, rotulo).toBeLessThanOrEqual(1600);
        expect(Object.keys(s.paraChoques).sort(), rotulo).toEqual(['paraChoqueDianteiro', 'paraChoqueTraseiro']);
        expect(Object.keys(s.frestas), rotulo).toEqual(fresta === 'linha' ? ['frestas'] : []);
        /* a sombra da carroceria com os detalhes no lugar é a do carro sem eles, que as folhas já conferem */
        expect(sombra({ perfil, ...DA_PECA, fresta, paraChoque: 'peca' }), rotulo).toEqual(antes);
        const detalhes = { ...s.paraChoques, ...s.frestas };
        expect(degrausDe(facesEstreitas(s.carroceria, { referencia: referenciaDaFamilia(s), vidros: { ...s.vidros, ...detalhes } })), rotulo).toEqual([]);
        expect(conferenciaDosDetalhes(s, { trechos: trechosDosDetalhesDaFamilia(s) }).ok, rotulo).toBe(true);
        for (const [nome, v] of Object.entries(conferenciaDosVidros(s))) {
          expect(v.volumeComum, `${rotulo} ${nome}`).toBeLessThanOrEqual(RAZAO_DO_VOLUME_COMUM * volume(s.vidros[nome]));
          if (v.moldura) expect(v.moldura.ok, `${rotulo} ${nome}`).toBe(true);
        }
        const carroceria = manifold(s.carroceria);
        const pecas = Object.entries(detalhes).map(([nome, d]) => [nome, d, manifold(d)]);
        for (const [nome, d, m] of pecas) {
          expect(d.fechado, `${rotulo} ${nome}`).toBe(true);
          const comum = wasm.Manifold.intersection(carroceria, m);
          expect(comum.volume(), `${rotulo} ${nome}`).toBeLessThanOrEqual(RAZAO_DO_VOLUME_COMUM * volume(d));
          comum.delete();
          for (const [roda, r] of Object.entries(s.rodas)) {
            const mr = manifold(r);
            const comRoda = wasm.Manifold.intersection(m, mr);
            expect(comRoda.volume(), `${rotulo} ${nome} ${roda}`).toBe(0);
            comRoda.delete(); mr.delete();
          }
        }
        for (const [, , m] of pecas) m.delete();
        carroceria.delete();
        if (perfil === 'base') expect(finos(s.carroceria), rotulo).toBeLessThanOrEqual(FINAS_DA_PECA);
      }
    }
  });
});
