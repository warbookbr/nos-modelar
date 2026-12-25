/* O porta-malas do carro low poly, a escolha `portaMalas` do contrato, pedida para a pessoa comparar na rodada 4: `com-quebra` é o carro
   da prancha, com a faceta curta entre o vidro traseiro e a tampa e a tampa acima do pé da estufa, onde a lateral do porta-malas tem a
   inclinação da cabine; `sem-quebra` leva a tampa reta do pé do vidro traseiro à cauda; `tampa-no-pe`, o padrão, desce o vidro traseiro pela reta
   dele ao pé da estufa e deixa a tampa nessa altura, sem nada do porta-malas acima do pé. Cada opção, no carro de base e nos cinco
   perfis, com o teto e o ombro da peça e com as opções de antes, passa nas guardas da família e não sobe as faces finas da peça; a forma de cada
   uma é medida na malha (a altura da tampa na quebra e no meio, a meia largura do porta-malas acima do pé), e a moldura do vidro traseiro
   do tampa-no-pe nos quatro lados; as folhas lateral, frontal, traseira e superior desenham cada opção por `especDaFolha({ portaMalas })`,
   sem alerta, com a sombra no gate e o vidro traseiro da família sobre o da folha, e a folha do com-quebra reprova a sombra das outras.
 * ---
 * defeito: a opção que abre a carroceria, põe vidro ou roda nela, deixa degrau ou sobe as faces finas; o com-quebra que deixa de ser o
 *   carro de base; a opção que não muda a forma que promete; e a folha de uma opção que não desenha a sombra dela
 * escopo: [procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/camadas.js, procedural/familias/carro-lowpoly/familia.json, procedural/pecas/carro-lowpoly-base/referencias/esqueleto.mjs, procedural/pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/superior.prancha.mjs]
 * camada: lento
 * teto: 40
 * origem: a quebra da tampa e a cunha da estufa sobre o porta-malas da rodada 4 do carro de base, como opções para a pessoa, 2026-12-20
 * prova: procedural/familias/carro-lowpoly/porta-malas.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { LIMITES, amostrar, distanciaALinha, fidelidadeDasVistas, linhaDaCamada } from '../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { examinarDesenho, prancha } from '../../../tools/modelar/prancha/prancha.mjs';
import { bordaDoVidroDeRampa, conferenciaDosVidros, degrausDe, facesEstreitas, larguraDaLataria, referenciaDaFamilia, trechosDaFolha } from '../../pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs';
import * as LATERAL from '../../pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs';
import * as FRONTAL from '../../pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs';
import * as TRASEIRA from '../../pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs';
import * as SUPERIOR from '../../pecas/carro-lowpoly-base/referencias/superior.prancha.mjs';
import { manifoldCarregada } from '../../nucleo/manifold.js';
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
import { ESCOLHAS } from './contornos.js';
import { CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';
import { carroDeAntes, parametrosDeAntes } from './opcoes-de-antes.js';

const OPCOES = ['com-quebra', 'sem-quebra', 'tampa-no-pe'];
/* o conversível não tem teto nem vidro traseiro, e quem o mede é conversivel.test.mjs */
const PERFIS = Object.keys(CONTRATO_LIDO.perfis).filter((perfil) => CONTRATO_LIDO.perfis[perfil].parametros.perfilDaTraseira !== 'conversivel');
/* o ombro e o teto da peça (a TABELA do carro de base) */
const DA_PECA = { ombro: 'simples', teto: 'plano-sem-chanfro' };
/* as faces finas da peça com o porta-malas de hoje */
const FINAS_DA_PECA = 12;
const RAZAO_DO_VOLUME_COMUM = 1e-5;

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

/* os segmentos do corte da carroceria pelo plano z, em [x, y]: um por triângulo que o plano corta */
function corte({ vertices, triangulos }, z) {
  const segmentos = [];
  for (const t of triangulos) {
    const pts = t.map((k) => vertices[k]);
    const seg = [];
    for (let i = 0; i < 3; i += 1) {
      const [a, b] = [pts[i], pts[(i + 1) % 3]];
      if ((a[2] - z) * (b[2] - z) > 0 || a[2] === b[2]) continue;
      const u = (z - a[2]) / (b[2] - a[2]);
      seg.push([a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]);
    }
    if (seg.length >= 2) segmentos.push(seg.slice(0, 2));
  }
  return segmentos;
}
/* o maior valor do eixo `fora` nos segmentos que cruzam `valor` no eixo `em` */
const maiorNoCorte = (segmentos, em, valor, fora) => Math.max(-Infinity, ...segmentos
  .filter(([p, q]) => (p[em] - valor) * (q[em] - valor) <= 0 && p[em] !== q[em])
  .map(([p, q]) => p[fora] + ((q[fora] - p[fora]) * (valor - p[em])) / (q[em] - p[em])));

/** A altura mais alta da carroceria na linha de centro (x = 0), no plano z dado: o alto da tampa naquela estação, em mm. */
const altoNaEstacao = (carroceria, z) => maiorNoCorte(corte(carroceria, z), 0, 0, 1);
/** A meia largura da carroceria na altura y, no plano z dado, em mm (-Infinity quando a carroceria não chega a y ali). */
const meiaLarguraNaEstacao = (s, z, y) => maiorNoCorte(corte(s.carroceria, z), 1, y, 0);

const sombraContraFolha = (espec, s, vista, trocar = false) => {
  const nomeDaVista = Object.keys(espec.vistas)[0];
  const giro = (anel) => (trocar ? anel.map(([a, b]) => [b, a]) : anel);
  return fidelidadeDasVistas({ [nomeDaVista]: { trechos: trechosDaFolha(espec) } }, { [nomeDaVista]: s.carroceria.projecoes[vista].map(giro) }, { limite: LIMITES.trecho });
};

describe('o porta-malas do carro low poly', () => {
  it('é uma escolha do contrato com as três opções, e o tampa-no-pe, o padrão, é o do carro de base', () => {
    expect(CONTRATO_LIDO.parametros.portaMalas).toMatchObject({ tipo: 'escolha', opcoes: OPCOES, padrao: 'tampa-no-pe' });
    expect([...ESCOLHAS.portaMalas]).toEqual(OPCOES);
    expect(parametrosDoCarro().portaMalas).toBe('tampa-no-pe');
    expect(carroLowpoly({ portaMalas: 'tampa-no-pe' }).impressao).toBe(carroLowpoly().impressao);
    expect(carroLowpoly({ ...DA_PECA, portaMalas: 'tampa-no-pe' }).impressao).toBe(carroLowpoly(DA_PECA).impressao);
    expect(() => parametrosDeAntes({ portaMalas: 'lateral-a-prumo' })).toThrow(/portaMalas/);
  });

  it('cada opção muda a forma que promete: sem a quebra, a tampa sobe à reta do vidro à cauda; no pé, nada do porta-malas passa do pé da estufa, e a cunha some', () => {
    const [atual, semQuebra, noPe] = OPCOES.map((portaMalas) => carroDeAntes({ ...DA_PECA, portaMalas }));
    const E = atual.esqueleto;
    const [zQ, yQ] = E.deTras.quebraDaTampa;
    const cauda = E.deTras.cauda;
    const [pe, alto] = E.estufa;
    const naReta = E.baseTampa[1] + ((cauda[1] - E.baseTampa[1]) * (zQ - E.baseTampa[0])) / (cauda[0] - E.baseTampa[0]);
    expect(altoNaEstacao(atual.carroceria, zQ)).toBeCloseTo(yQ, 1);
    expect(altoNaEstacao(semQuebra.carroceria, zQ)).toBeCloseTo(naReta, 1);
    expect(naReta - yQ).toBeGreaterThan(15);
    /* no pé: o vidro traseiro desce pela mesma reta até o pé da estufa, e a tampa fica nele até a cauda */
    const [zPe, yPe] = noPe.esqueleto.baseTampa;
    expect(yPe).toBeCloseTo(pe[1], 6);
    const reta = (z) => E.baseTampa[1] + ((E.topoT[1] - E.baseTampa[1]) * (z - E.baseTampa[0])) / (E.topoT[0] - E.baseTampa[0]);
    expect(reta(zPe)).toBeCloseTo(yPe, 6);
    for (let k = 1; k < 10; k += 1) {
      const z = zPe + ((cauda[0] - zPe) * k) / 10;
      expect(altoNaEstacao(noPe.carroceria, z), `z ${z}`).toBeLessThanOrEqual(pe[1] + 0.01);
      expect(altoNaEstacao(atual.carroceria, z), `z ${z}`).toBeGreaterThan(pe[1]);
    }
    /* a cunha: a 100 mm atrás do pé do vidro traseiro de hoje, 40 mm acima do pé, a lateral do porta-malas está na reta da estufa, mais
       para dentro que o pé; no tampa-no-pe, ali só há o vidro e a estufa, que vai a prumo da reta dela */
    const zC = E.baseTampa[0] - 100;
    const y = pe[1] + 40;
    const naEstufa = pe[0] + ((alto[0] - pe[0]) * (y - pe[1])) / (alto[1] - pe[1]);
    expect(meiaLarguraNaEstacao(atual, zC, y)).toBeCloseTo(naEstufa, 1);
    expect(meiaLarguraNaEstacao(semQuebra, zC, y)).toBeCloseTo(naEstufa, 1);
    expect(pe[0] - naEstufa).toBeGreaterThan(5);
    /* no meio da tampa do tampa-no-pe, 10 mm acima do pé, só a carroceria de hoje chega, e na reta da estufa */
    const zAtras = (zPe + cauda[0]) / 2;
    const y10 = pe[1] + 10;
    expect(meiaLarguraNaEstacao(noPe, zAtras, y10)).toBe(-Infinity);
    expect(meiaLarguraNaEstacao(atual, zAtras, y10)).toBeCloseTo(pe[0] + ((alto[0] - pe[0]) * 10) / (alto[1] - pe[1]), 1);
  });

  it('no tampa-no-pe o vidro traseiro tem a moldura nos quatro lados, no base e nos cinco perfis, com os dois tetos planos', () => {
    for (const perfil of PERFIS) for (const teto of ['plano', 'plano-sem-chanfro']) {
      const s = carroDeAntes({ perfil, ombro: 'simples', teto, portaMalas: 'tampa-no-pe' });
      const moldura = s.esqueleto.p.molduraDaJanela;
      const { menor, maior, lados } = larguraDaLataria(s, 'vidroTraseiro');
      expect(Object.keys(lados).sort(), `${perfil} ${teto}`).toEqual(['baixo', 'cima', 'lado']);
      expect(menor, `${perfil} ${teto}`).toBeGreaterThan(moldura - 0.5);
      expect(maior, `${perfil} ${teto}`).toBeLessThan(moldura + 0.5);
    }
  });

  it('cada opção, no carro de base e nos cinco perfis, com o ombro e o teto da peça, passa nas guardas, e as faces finas da peça não sobem', () => {
    const wasm = manifoldCarregada();
    const manifold = ({ vertices, triangulos }) => new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(vertices.flat()), triVerts: Uint32Array.from(triangulos.flat()) }));
    expect(finos(carroDeAntes(DA_PECA).carroceria)).toBe(FINAS_DA_PECA);
    for (const perfil of PERFIS) for (const portaMalas of OPCOES) for (const escolhas of [DA_PECA, {}]) {
      const rotulo = `${perfil} ${portaMalas} ${JSON.stringify(escolhas)}`;
      const s = carroDeAntes({ perfil, ...escolhas, portaMalas });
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
      if (perfil === 'base' && escolhas === DA_PECA) expect(finos(s.carroceria), rotulo).toBeLessThanOrEqual(FINAS_DA_PECA);
    }
  });

  it('as folhas desenham cada opção sem alerta, com a sombra no gate e o vidro traseiro da família sobre o da folha, e a do com-quebra reprova a sombra das outras', () => {
    const folhas = { lateral: [LATERAL, 'lado', false], frontal: [FRONTAL, 'frente', false], traseira: [TRASEIRA, 'frente', false], superior: [SUPERIOR, 'planta', true] };
    for (const [folha, [modulo, vista, trocar]] of Object.entries(folhas)) {
      expect(modulo.especDaFolha({ portaMalas: 'com-quebra' }), folha).toBe(modulo.ESPEC);
      expect(() => modulo.especDaFolha({ portaMalas: 'lateral-a-prumo' }), folha).toThrow(/portaMalas/);
      for (const portaMalas of OPCOES) for (const escolhas of [DA_PECA, {}]) {
        const rotulo = `${folha} ${portaMalas} ${JSON.stringify(escolhas)}`;
        const daFolha = folha === 'lateral' ? { teto: escolhas.teto } : escolhas;
        const espec = modulo.especDaFolha({ ...daFolha, portaMalas });
        const { relatorio, desenho } = prancha(espec);
        expect(relatorio.alertas, rotulo).toEqual([]);
        expect(examinarDesenho(desenho).colisoes, rotulo).toEqual([]);
        const s = carroDeAntes({ ...escolhas, portaMalas });
        expect(sombraContraFolha(espec, s, vista, trocar).ok, rotulo).toBe(true);
        /* o vidro traseiro de rampa da família, pela borda da face de fora, contra a camada de vidro da folha, nos tetos planos */
        if (!escolhas.teto || folha === 'lateral' || folha === 'frontal') continue;
        const eixos = { frente: [0, 1], planta: [0, 2] }[vista];
        const giro = (seg) => (trocar ? seg.map(([a, b]) => [b, a]) : seg);
        const borda = bordaDoVidroDeRampa(s, 'vidroTraseiro').segmentos.map((seg) => giro(seg.map((p) => [p[eixos[0]], p[eixos[1]]])));
        const linha = linhaDaCamada(espec.camadas.find((c) => c.nome === 'vidroTraseiro'));
        expect(Math.max(...borda.flatMap((seg) => amostrar(seg).map((p) => distanciaALinha(p, linha)))), rotulo).toBeLessThan(1);
      }
    }
    /* defeito plantado: a sombra de cada opção contra a folha lateral do com-quebra fura o gate na traseira, e só nela */
    const reprovados = (portaMalas) => sombraContraFolha(LATERAL.especDaFolha({ teto: DA_PECA.teto }), carroDeAntes({ ...DA_PECA, portaMalas }), 'lado')
      .vistas[0].trechos.filter((t) => !t.ok).map((t) => t.nome);
    expect(reprovados('com-quebra')).toEqual([]);
    expect(reprovados('sem-quebra')).toEqual(['traseira']);
    expect(reprovados('tampa-no-pe')).toEqual(['traseira']);
  });
});
