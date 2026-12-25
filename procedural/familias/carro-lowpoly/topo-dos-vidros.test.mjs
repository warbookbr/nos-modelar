/* O alto do para-brisa e o do vidro traseiro do carro low poly, as escolhas `topoDoParaBrisa` e `topoDoVidroTraseiro` do contrato, pedidas
   pela pessoa em 2026-12-20 ("desce o alto do parabrisa, cria tipo uma soleira, digo, aumenta a lataria"): `no-teto` é o carro
   da prancha; `nas-janelas` põe a borda de cima do vidro, na face de fora, na altura do alto das janelas laterais, e a lataria entre ela e o
   teto fica mais larga, com a moldura dos lados e do pé como estava. Cada opção, no carro de base e nos cinco perfis, nos três tetos, passa
   nas guardas da família, e a peça com o para-brisa nas janelas não sobe as faces finas; a lataria é medida na malha, lado a lado; as
   folhas frontal, traseira e superior desenham cada opção sem alerta nem colisão, com o vidro da família sobre o da folha, e a folha do
   no-teto reprova o vidro do nas-janelas. Em 2026-12-21 a pessoa pediu o `no-corte-das-portas`, o padrão desde 2026-12-22: a borda de cima do vidro na altura do alto
   das portas (o corte delas), uma moldura acima do alto das janelas, com as mesmas guardas; a folha do nas-janelas reprova o vidro dele.
 * ---
 * defeito: o vidro nas janelas ou no corte das portas que fica em outra altura, que muda a moldura dos lados ou do pé, que abre a carroceria, põe vidro ou roda
 *   nela, deixa degrau ou sobe as faces finas da peça; o no-teto que deixa de ser o carro de hoje; e a folha que não desenha o vidro da opção
 * escopo: [procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/vidros.js, procedural/familias/carro-lowpoly/derivar.js, procedural/familias/carro-lowpoly/familia.json, procedural/pecas/carro-lowpoly-base/referencias/esqueleto.mjs, procedural/pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/superior.prancha.mjs]
 * camada: lento
 * teto: 40
 * origem: o alto do para-brisa na altura do alto das janelas, pedido pela pessoa no carro de base, 2026-12-20
 * prova: procedural/familias/carro-lowpoly/topo-dos-vidros.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { amostrar, distanciaALinha, linhaDaCamada } from '../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { examinarDesenho, prancha } from '../../../tools/modelar/prancha/prancha.mjs';
import { bordaDoVidroDeRampa, conferenciaDosVidros, degrausDe, facesEstreitas, larguraDaLataria, referenciaDaFamilia } from '../../pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs';
import * as FRONTAL from '../../pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs';
import * as TRASEIRA from '../../pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs';
import * as SUPERIOR from '../../pecas/carro-lowpoly-base/referencias/superior.prancha.mjs';
import { manifoldCarregada } from '../../nucleo/manifold.js';
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
import { ESCOLHAS } from './contornos.js';
import { CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';
import { carroDeAntes, parametrosDeAntes } from './opcoes-de-antes.js';

const OPCOES = ['no-teto', 'nas-janelas', 'no-corte-das-portas'];
/* a altura do esqueleto em que cada alto abaixo do teto põe a borda de cima do vidro */
const ALTURA_DO_ALTO = { 'nas-janelas': 'yTopoDasJanelas', 'no-corte-das-portas': 'yAltoDaPorta' };
/* o conversível não tem teto nem vidro traseiro, e quem o mede é conversivel.test.mjs */
const PERFIS = Object.keys(CONTRATO_LIDO.perfis).filter((perfil) => CONTRATO_LIDO.perfis[perfil].parametros.perfilDaTraseira !== 'conversivel');
const TETOS = ['tres-faces', 'plano', 'plano-sem-chanfro'];
/* o ombro e o teto da peça, e as combinações dos dois altos: o carro de hoje, o da peça e o do grupo vidroTraseiro */
const DA_PECA = { ombro: 'simples', teto: 'plano-sem-chanfro' };
const ALTOS = [
  { topoDoParaBrisa: 'no-teto', topoDoVidroTraseiro: 'no-teto' },
  { topoDoParaBrisa: 'nas-janelas', topoDoVidroTraseiro: 'no-teto' },
  { topoDoParaBrisa: 'nas-janelas', topoDoVidroTraseiro: 'nas-janelas' },
  { topoDoParaBrisa: 'no-corte-das-portas', topoDoVidroTraseiro: 'nas-janelas' },
  { topoDoParaBrisa: 'no-corte-das-portas', topoDoVidroTraseiro: 'no-corte-das-portas' },
];
/* as faces finas da peça antes do para-brisa nas janelas */
const FINAS_DA_PECA = 12;
const RAZAO_DO_VOLUME_COMUM = 1e-5;
const VIDROS = { paraBrisa: 'topoDoParaBrisa', vidroTraseiro: 'topoDoVidroTraseiro' };

const sub = (p, q) => [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
const cruz = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const volume = ({ vertices, triangulos }) => Math.abs(triangulos.reduce((s, [a, b, c]) => {
  const [p, q, r] = [vertices[a], vertices[b], vertices[c]];
  return s + (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
}, 0));
const finos = ({ vertices, triangulos }) => triangulos.filter((t) => {
  const [a, b, c] = t.map((k) => vertices[k]);
  const L = Math.max(Math.hypot(...sub(a, b)), Math.hypot(...sub(b, c)), Math.hypot(...sub(c, a)));
  return Math.hypot(...cruz(sub(a, b), sub(a, c))) / 2 / (L * L) < LIMITE_DE_FACE_FINA;
}).length;
/* o alto da face de fora do vidro de rampa (a borda dele no plano da rampa), em y */
const altoDoVidro = (s, nome) => Math.max(...bordaDoVidroDeRampa(s, nome).segmentos.flat().map((p) => p[1]));
/* a lataria entre o alto do vidro e o alto da rampa, no plano dela, no meio do carro: a reta da rampa sobe de y a y do alto */
const latariaNoMeio = (s, nome) => {
  const E = s.esqueleto;
  const [pe, alto] = nome === 'paraBrisa' ? [E.basePB, E.topoD] : [E.baseTampa, E.topoT];
  const seno = (alto[1] - pe[1]) / Math.hypot(alto[0] - pe[0], alto[1] - pe[1]);
  return (alto[1] - altoDoVidro(s, nome)) / seno;
};

describe('o alto do para-brisa e do vidro traseiro do carro low poly', () => {
  it('são escolhas do contrato com as três opções, e o no-corte-das-portas, o padrão, é o do carro de base', () => {
    for (const nome of Object.values(VIDROS)) {
      expect(CONTRATO_LIDO.parametros[nome]).toMatchObject({ tipo: 'escolha', opcoes: OPCOES, padrao: 'no-corte-das-portas' });
      expect([...ESCOLHAS[nome]]).toEqual(OPCOES);
      expect(parametrosDoCarro()[nome]).toBe('no-corte-das-portas');
      expect(carroLowpoly({ [nome]: 'no-corte-das-portas' }).impressao).toBe(carroLowpoly().impressao);
      expect(carroLowpoly({ ...DA_PECA, [nome]: 'no-corte-das-portas' }).impressao).toBe(carroLowpoly(DA_PECA).impressao);
      expect(() => parametrosDeAntes({ [nome]: 'no-pe' })).toThrow(new RegExp(nome));
    }
  });

  it('no nas-janelas e no no-corte-das-portas, o alto do vidro fica na altura do alto das janelas ou das portas e a lataria acima dele vai até o alto da rampa; os lados e o pé seguem com a moldura', () => {
    for (const perfil of PERFIS) for (const teto of ['plano', 'plano-sem-chanfro']) for (const [topo, altura] of Object.entries(ALTURA_DO_ALTO)) {
      const hoje = carroDeAntes({ perfil, ombro: 'simples', teto });
      const nasJanelas = carroDeAntes({ perfil, ombro: 'simples', teto, topoDoParaBrisa: topo, topoDoVidroTraseiro: topo });
      const { yTopoDasJanelas, p } = nasJanelas.esqueleto;
      /* o corte das portas fica uma moldura acima do alto das janelas */
      expect(nasJanelas.esqueleto.yAltoDaPorta - yTopoDasJanelas, `${perfil} ${teto}`).toBeCloseTo(p.molduraDaJanela, 3);
      for (const nome of Object.keys(VIDROS)) {
        const rotulo = `${perfil} ${teto} ${topo} ${nome}`;
        expect(altoDoVidro(nasJanelas, nome), rotulo).toBeCloseTo(nasJanelas.esqueleto[altura], 3);
        /* defeito plantado: no carro de hoje o vidro sobe acima do alto das janelas, a uma moldura do alto */
        expect(altoDoVidro(hoje, nome) - yTopoDasJanelas, rotulo).toBeGreaterThan(50);
        const { lados } = larguraDaLataria(nasJanelas, nome);
        expect(lados.lado.menor, rotulo).toBeGreaterThan(p.molduraDaJanela - 0.5);
        expect(lados.lado.maior, rotulo).toBeLessThan(p.molduraDaJanela + 0.5);
        expect(lados.baixo.menor, rotulo).toBeGreaterThan(p.molduraDaJanela - 0.5);
        expect(lados.baixo.maior, rotulo).toBeLessThan(p.molduraDaJanela + 0.5);
        /* em cima, a lataria vai do vidro ao alto da rampa no meio, e nos cantos não afina abaixo da moldura */
        expect(lados.cima.maior, rotulo).toBeCloseTo(latariaNoMeio(nasJanelas, nome), 0);
        expect(lados.cima.menor, rotulo).toBeGreaterThan(p.molduraDaJanela - 0.5);
        expect(larguraDaLataria(hoje, nome).lados.cima.maior, rotulo).toBeLessThan(p.molduraDaJanela + 0.5);
      }
    }
  });

  it('cada combinação, no carro de base e nos cinco perfis, nos três tetos, passa nas guardas, e as faces finas da peça não sobem', () => {
    const wasm = manifoldCarregada();
    const manifold = ({ vertices, triangulos }) => new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(vertices.flat()), triVerts: Uint32Array.from(triangulos.flat()) }));
    expect(finos(carroDeAntes(DA_PECA).carroceria)).toBe(FINAS_DA_PECA);
    for (const perfil of PERFIS) for (const teto of TETOS) for (const altos of ALTOS) {
      const rotulo = `${perfil} ${teto} ${JSON.stringify(altos)}`;
      const s = carroDeAntes({ perfil, ombro: 'simples', teto, ...altos });
      expect(s.carroceria.fechado, rotulo).toBe(true);
      expect(s.carroceria.projecoes.frente, rotulo).toHaveLength(1);
      expect(s.numeroDeTriangulos, rotulo).toBeLessThanOrEqual(1500);
      expect(degrausDe(facesEstreitas(s.carroceria, { referencia: referenciaDaFamilia(s), vidros: s.vidros })), rotulo).toEqual([]);
      for (const [nome, v] of Object.entries(conferenciaDosVidros(s))) expect(v.volumeComum, `${rotulo} ${nome}`).toBeLessThanOrEqual(RAZAO_DO_VOLUME_COMUM * volume(s.vidros[nome]));
      const carroceria = manifold(s.carroceria);
      for (const [nome, r] of Object.entries(s.rodas)) {
        const roda = manifold(r);
        const comum = wasm.Manifold.intersection(carroceria, roda);
        expect(comum.volume(), `${rotulo} ${nome}`).toBe(0);
        comum.delete(); roda.delete();
      }
      carroceria.delete();
      if (perfil === 'base' && teto === DA_PECA.teto) expect(finos(s.carroceria), rotulo).toBeLessThanOrEqual(FINAS_DA_PECA);
    }
  });

  it('as folhas desenham cada combinação sem alerta nem colisão, com o vidro da família sobre o da folha, e a folha do no-teto reprova o vidro do nas-janelas', () => {
    const folhas = { frontal: [FRONTAL, 'frente', false, ['paraBrisa']], traseira: [TRASEIRA, 'frente', false, ['vidroTraseiro']], superior: [SUPERIOR, 'planta', true, ['paraBrisa', 'vidroTraseiro']] };
    const desvio = (espec, s, nome, vista, trocar) => {
      const eixos = { frente: [0, 1], planta: [0, 2] }[vista];
      const giro = (seg) => (trocar ? seg.map(([a, b]) => [b, a]) : seg);
      const borda = bordaDoVidroDeRampa(s, nome).segmentos.map((seg) => giro(seg.map((q) => [q[eixos[0]], q[eixos[1]]])));
      const linha = linhaDaCamada(espec.camadas.find((c) => c.nome === nome));
      return Math.max(...borda.flatMap((seg) => amostrar(seg).map((q) => distanciaALinha(q, linha))));
    };
    for (const [folha, [modulo, vista, trocar, vidros]] of Object.entries(folhas)) {
      expect(modulo.especDaFolha({ topoDoParaBrisa: 'no-teto', topoDoVidroTraseiro: 'no-teto' }), folha).toBe(modulo.ESPEC);
      expect(() => modulo.especDaFolha({ topoDoParaBrisa: 'no-pe' }), folha).toThrow(/alto do vidro/);
      for (const teto of TETOS) for (const altos of ALTOS) {
        const rotulo = `${folha} ${teto} ${JSON.stringify(altos)}`;
        const escolhas = { ombro: 'simples', teto, ...altos };
        const espec = modulo.especDaFolha(escolhas);
        const { relatorio, desenho } = prancha(espec);
        expect(relatorio.alertas, rotulo).toEqual([]);
        expect(examinarDesenho(desenho).colisoes, rotulo).toEqual([]);
        /* o vidro de rampa da família, pela borda da face de fora, contra a camada de vidro da folha; o do tres-faces vai de coluna a
           coluna e não é o trapézio da folha, e só o alto dele é medido (o da folha, na mesma altura) */
        const s = carroDeAntes(escolhas);
        for (const nome of vidros) {
          if (teto === 'tres-faces') {
            const pts = espec.camadas.find((c) => c.nome === nome).pts;
            if (vista === 'frente') expect(Math.max(...pts.map((q) => q[1])), `${rotulo} ${nome}`).toBeCloseTo(altoDoVidro(s, nome), 0);
            continue;
          }
          expect(desvio(espec, s, nome, vista, trocar), `${rotulo} ${nome}`).toBeLessThan(1);
        }
      }
    }
    /* defeito plantado: o vidro de cada alto nas janelas contra a folha do no-teto passa longe dela */
    const daPeca = carroDeAntes({ ...DA_PECA, topoDoParaBrisa: 'nas-janelas', topoDoVidroTraseiro: 'nas-janelas' });
    expect(desvio(FRONTAL.especDaFolha(DA_PECA), daPeca, 'paraBrisa', 'frente', false)).toBeGreaterThan(50);
    expect(desvio(TRASEIRA.especDaFolha(DA_PECA), daPeca, 'vidroTraseiro', 'frente', false)).toBeGreaterThan(50);
    expect(desvio(SUPERIOR.especDaFolha(DA_PECA), daPeca, 'paraBrisa', 'planta', true)).toBeGreaterThan(50);
    /* e o para-brisa no corte das portas contra a folha do nas-janelas: 40 mm acima, na rampa */
    const noCorte = carroDeAntes({ ...DA_PECA, topoDoParaBrisa: 'no-corte-das-portas' });
    expect(desvio(FRONTAL.especDaFolha({ ...DA_PECA, topoDoParaBrisa: 'nas-janelas' }), noCorte, 'paraBrisa', 'frente', false)).toBeGreaterThan(20);
    expect(desvio(FRONTAL.especDaFolha({ ...DA_PECA, topoDoParaBrisa: 'no-corte-das-portas' }), noCorte, 'paraBrisa', 'frente', false)).toBeLessThan(1);
  });
});
