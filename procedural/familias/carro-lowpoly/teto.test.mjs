/* O teto do carro low poly, a escolha `teto` do contrato: `tres-faces` é o carro de base, com as rampas do pico às bordas dos vidros e o
   canto cortado pelo plano que passa pelo canto do vidro, e a lataria entre o vidro e o corte afina a zero; `plano` e `plano-sem-chanfro`
   levam o para-brisa e o vidro traseiro ao alto, com o teto numa face, e o vidro sai da face da rampa pela moldura da janela, nos quatro
   lados. A largura da lataria em volta de cada vidro é medida na malha, lado a lado (baixo, lados e cima): de cada ponto amostrado da
   borda de fora do vidro à aresta de dobra mais perto da carroceria (faces que dobram mais de 1 grau, fora do recorte, que não estão na
   borda do vidro); no tres-faces, que encosta o vidro no pé, a borda de baixo e as dobras do pé ficam de fora. Cada opção, no carro de base e nos cinco perfis, passa nas guardas da família e não sobe as faces finas
   do carro de base; as folhas lateral, frontal, traseira e superior desenham cada opção por `especDaFolha({ teto })`, sem alerta, com a
   sombra no gate e o vidro da família sobre o da folha.
 * ---
 * defeito: o teto que deixa a lataria afinar no canto do vidro, como o corte do canto do tres-faces, que passa pelo canto do vidro; a
 *   opção que abre a carroceria, põe vidro ou roda nela, deixa degrau ou sobe as faces finas; o tres-faces que deixa de ser o carro de
 *   base; a folha de uma opção que não desenha a sombra ou o vidro dela; e a restrição do corte que recusa o teto plano, que não tem corte
 * escopo: [procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/camadas.js, procedural/familias/carro-lowpoly/vidros.js, procedural/familias/carro-lowpoly/familia.json, procedural/pecas/carro-lowpoly-base/referencias/esqueleto.mjs, procedural/pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/superior.prancha.mjs]
 * camada: rapido
 * teto: 12
 * origem: o teto como escolha do contrato, pedido pela pessoa ao marcar a lataria fina no canto de cima do para-brisa e a rampa do teto, 2026-12-20
 * prova: procedural/familias/carro-lowpoly/teto.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { LIMITES, amostrar, distanciaALinha, fidelidadeDasVistas, linhaDaCamada } from '../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { examinarDesenho, prancha } from '../../../tools/modelar/prancha/prancha.mjs';
import { conferenciaDosVidros, degrausDe, facesEstreitas, referenciaDaFamilia, trechosDaFolha } from '../../pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs';
import * as LATERAL from '../../pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs';
import * as FRONTAL from '../../pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs';
import * as TRASEIRA from '../../pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs';
import * as SUPERIOR from '../../pecas/carro-lowpoly-base/referencias/superior.prancha.mjs';
import { manifoldCarregada } from '../../nucleo/manifold.js';
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
import { ESCOLHAS } from './contornos.js';
import { CONTRATO, CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';
import { avaliarRestricao, escolhasDaFamilia } from '../../../src/autoria/familia.js';

const TETOS = ['tres-faces', 'plano', 'plano-sem-chanfro'];
const PLANOS = ['plano', 'plano-sem-chanfro'];
const PERFIS = Object.keys(CONTRATO_LIDO.perfis);
const RAZAO_DO_VOLUME_COMUM = 1e-5;
/* as faces finas do carro de base de três faces, com o ombro simples (o da peça) */
const FINAS_DO_BASE = 13;

const sub = (p, q) => [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
const cruz = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const esc = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
const unit = (u) => { const L = Math.hypot(...u); return u.map((v) => v / L); };
const aoSegmento = (p, a, b) => {
  const ab = sub(a, b);
  const t = Math.max(0, Math.min(1, esc(sub(a, p), ab) / esc(ab, ab)));
  return Math.hypot(...sub([a[0] + t * ab[0], a[1] + t * ab[1], a[2] + t * ab[2]], p));
};
const volume = ({ vertices, triangulos }) => Math.abs(triangulos.reduce((s, [a, b, c]) => {
  const [p, q, r] = [vertices[a], vertices[b], vertices[c]];
  return s + (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
}, 0));
const finos = ({ vertices, triangulos }) => triangulos.filter((t) => {
  const [a, b, c] = t.map((k) => vertices[k]);
  const L = Math.max(Math.hypot(...sub(a, b)), Math.hypot(...sub(b, c)), Math.hypot(...sub(c, a)));
  return Math.hypot(...cruz(sub(a, b), sub(a, c))) / 2 / (L * L) < LIMITE_DE_FACE_FINA;
}).length;

/** A borda de fora de um vidro de rampa (a face dele no plano da rampa), em segmentos [p, q] de [x, y, z]. */
function bordaDoVidro(s, nome) {
  const v = s.vidros[nome];
  const E = s.esqueleto;
  const [pe, alto] = nome === 'paraBrisa' ? [E.basePB, E.topoD] : [E.baseTampa, E.topoT];
  let n = unit(cruz([1, 0, 0], unit([0, alto[1] - pe[1], alto[0] - pe[0]])));
  if (n[1] < 0) n = n.map((c) => -c);
  const d = esc(n, [0, pe[1], pe[0]]);
  const conta = new Map();
  for (const t of v.triangulos) {
    const [a, b, c] = t.map((k) => v.vertices[k]);
    if (esc(unit(cruz(sub(a, b), sub(a, c))), n) < 0.9999 || Math.abs(esc(n, a) - d) > 0.05) continue;
    for (let k = 0; k < 3; k += 1) {
      const chave = [t[k], t[(k + 1) % 3]].sort((x, y) => x - y).join(',');
      conta.set(chave, (conta.get(chave) ?? 0) + 1);
    }
  }
  return { yPe: pe[1], segmentos: [...conta].filter(([, c]) => c === 1).map(([k]) => k.split(',').map((i) => v.vertices[Number(i)])) };
}

/** O para-brisa com a borda de baixo descida pela rampa até o pé, como era até a rodada 4: os vértices de baixo do vidro (a borda de
    baixo da face de fora e da de dentro) vão uma moldura rampa abaixo. Só para o defeito plantado. */
function encostadoNoPe(s, v) {
  const { basePB: pe, topoD: alto, p } = s.esqueleto;
  const u = unit([0, alto[1] - pe[1], alto[0] - pe[0]]);
  const yBaixo = pe[1] + p.molduraDaJanela * u[1];
  return { ...v, vertices: v.vertices.map((q) => (q[1] < yBaixo + 0.5 ? q.map((c, e) => c - p.molduraDaJanela * u[e]) : q)) };
}

/** A largura da lataria em volta de um vidro de rampa, em mm: a menor e a maior, sobre os pontos amostrados da borda de fora dele (do
    lado esquerdo), da distância à aresta de dobra mais perto da carroceria, no todo e em cada lado (`lados.baixo`, `lados.lado` e
    `lados.cima`). Com `semOPe`, a borda de baixo e as dobras na altura do pé ficam de fora (o vidro do tres-faces encosta no pé). */
export function larguraDaLataria(s, nome, { semOPe = s.esqueleto.teto === 'tres-faces' } = {}) {
  const { yPe, segmentos } = bordaDoVidro(s, nome);
  const ys = segmentos.flat().map((p) => p[1]);
  const [yBaixo, yCima] = [Math.min(...ys), Math.max(...ys)];
  const naBorda = (p) => segmentos.some(([a, b]) => aoSegmento(p, a, b) < 0.05);
  const { vertices: V, triangulos: T, faces, faceDoTriangulo } = s.carroceria;
  const daAresta = new Map();
  T.forEach((t, i) => t.forEach((k, j) => daAresta.set(`${k},${t[(j + 1) % 3]}`, i)));
  const normal = (t) => unit(cruz(sub(V[t[0]], V[t[1]]), sub(V[t[0]], V[t[2]])));
  const doRecorte = (i) => faces[faceDoTriangulo[i]].nomes.some((x) => x.startsWith('recorte:'));
  const dobras = [];
  T.forEach((t, i) => t.forEach((a, j) => {
    const b = t[(j + 1) % 3];
    const o = daAresta.get(`${b},${a}`);
    if (o === undefined || o < i || doRecorte(i) || doRecorte(o)) return;
    if (esc(normal(t), normal(T[o])) > Math.cos(Math.PI / 180)) return;
    const [p, q] = [V[a], V[b]];
    if ((semOPe && Math.max(p[1], q[1]) < yPe + 1) || (naBorda(p) && naBorda(q))) return;
    dobras.push([p, q]);
  }));
  let [menor, maior] = [Infinity, -Infinity];
  const lados = {};
  const em = (a, b, y) => Math.abs(a[1] - y) < 0.5 && Math.abs(b[1] - y) < 0.5;
  for (const [a, b] of segmentos) {
    if (semOPe && em(a, b, yPe)) continue;
    const lado = em(a, b, yBaixo) ? 'baixo' : em(a, b, yCima) ? 'cima' : 'lado';
    for (let i = 0; i <= 40; i += 1) {
      const p = a.map((c, e) => c + ((b[e] - c) * i) / 40);
      if (p[0] < 0) continue;
      const d = Math.min(...dobras.map(([u, w]) => aoSegmento(p, u, w)));
      [menor, maior] = [Math.min(menor, d), Math.max(maior, d)];
      lados[lado] = { menor: Math.min(lados[lado]?.menor ?? Infinity, d), maior: Math.max(lados[lado]?.maior ?? -Infinity, d) };
    }
  }
  return { menor, maior, lados };
}

describe('o teto do carro low poly', () => {
  it('é uma escolha do contrato com as três opções, e o tres-faces, o padrão, é o carro de base', () => {
    expect(CONTRATO_LIDO.parametros.teto).toMatchObject({ tipo: 'escolha', opcoes: TETOS, padrao: 'tres-faces' });
    expect([...ESCOLHAS.teto]).toEqual(TETOS);
    expect(parametrosDoCarro().teto).toBe('tres-faces');
    expect(carroLowpoly({ teto: 'tres-faces' }).impressao).toBe(carroLowpoly().impressao);
    expect(carroLowpoly({ ombro: 'simples', teto: 'tres-faces' }).impressao).toBe(carroLowpoly({ ombro: 'simples' }).impressao);
    expect(() => parametrosDoCarro({ teto: 'rampas-curtas' })).toThrow(/teto/);
  });

  it('nos tetos planos a lataria tem a moldura da janela nos quatro lados do para-brisa e do vidro traseiro, no base e nos cinco perfis; no tres-faces afina a zero no canto', () => {
    for (const perfil of PERFIS) for (const teto of PLANOS) {
      const s = carroLowpoly({ perfil, ombro: 'simples', teto });
      const moldura = s.esqueleto.p.molduraDaJanela;
      for (const nome of ['paraBrisa', 'vidroTraseiro']) {
        const { menor, maior, lados } = larguraDaLataria(s, nome);
        expect(Object.keys(lados).sort(), `${perfil} ${teto} ${nome}`).toEqual(['baixo', 'cima', 'lado']);
        expect(menor, `${perfil} ${teto} ${nome}`).toBeGreaterThan(moldura - 0.5);
        expect(maior, `${perfil} ${teto} ${nome}`).toBeLessThan(moldura + 0.5);
      }
    }
    /* defeito plantado, a forma errada da rodada 4: o vidro que encosta no pé, medido com o pé, tem lataria zero embaixo */
    const semMolduraEmbaixo = carroLowpoly({ ombro: 'simples', teto: 'plano-sem-chanfro' });
    const vidros = Object.fromEntries(Object.entries(semMolduraEmbaixo.vidros).map(([nome, v]) => [nome, nome === 'paraBrisa' ? encostadoNoPe(semMolduraEmbaixo, v) : v]));
    expect(larguraDaLataria({ ...semMolduraEmbaixo, vidros }, 'paraBrisa').lados.baixo.menor).toBeLessThan(0.5);
    /* defeito plantado, a forma errada: no tres-faces o corte do canto passa pelo canto do vidro, e a lataria vai a zero; nos lados, o
       pilar tem de 59 a 77 mm */
    const tres = carroLowpoly({ ombro: 'simples' });
    for (const nome of ['paraBrisa', 'vidroTraseiro']) expect(larguraDaLataria(tres, nome).menor, nome).toBeLessThan(0.5);
  });

  it('cada opção, no carro de base e nos cinco perfis, passa nas guardas, e as faces finas do base não passam das do tres-faces', () => {
    const wasm = manifoldCarregada();
    const manifold = ({ vertices, triangulos }) => new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(vertices.flat()), triVerts: Uint32Array.from(triangulos.flat()) }));
    expect(finos(carroLowpoly({ ombro: 'simples' }).carroceria)).toBe(FINAS_DO_BASE);
    for (const perfil of PERFIS) for (const teto of TETOS) {
      const rotulo = `${perfil} ${teto}`;
      const s = carroLowpoly({ perfil, ombro: 'simples', teto });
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
      if (perfil === 'base') expect(finos(s.carroceria), rotulo).toBeLessThanOrEqual(FINAS_DO_BASE);
    }
  });

  it('as restrições do corte do canto valem só no tres-faces, e o teto plano curto demais é recusado', () => {
    /* o pico de 5 mm faz o plano do corte comer o chanfro; o teto plano não tem corte e se constrói */
    expect(() => parametrosDoCarro({ picoDoTeto: 5 })).toThrow(/canto-do-teto-nao-come-o-chanfro/);
    const s = carroLowpoly({ picoDoTeto: 5, teto: 'plano' });
    expect(s.carroceria.fechado).toBe(true);
    expect(larguraDaLataria(s, 'paraBrisa').menor).toBeGreaterThan(s.esqueleto.p.molduraDaJanela - 0.5);
    /* a restrição do teto plano é a conta do comprimento dele no sólido, do alto do para-brisa ao do vidro traseiro, menos 150 mm, vezes
       a altura do vidro traseiro; com o teto curto demais, fora da faixa, ela recusa, e no tres-faces é dispensada */
    const restricao = CONTRATO.restricoes.find((r) => r.id === 'teto-plano-de-ao-menos-150');
    const escolhas = escolhasDaFamilia(CONTRATO_LIDO);
    for (const perfil of PERFIS) {
      const valores = parametrosDoCarro({ perfil, teto: 'plano' });
      const { A, topoD, topoT } = carroLowpoly({ perfil, teto: 'plano' }).esqueleto;
      const r = avaliarRestricao(restricao, valores, { escolhas });
      expect(r.esquerda / (A.yBordaDoTeto - A.yBaseTampa) + 150, perfil).toBeCloseTo(topoD[0] - topoT[0], 1);
    }
    expect(avaliarRestricao(restricao, { ...parametrosDoCarro({ teto: 'plano' }), comprimentoDoTeto: 0.04 }, { escolhas }).satisfeita).toBe(false);
    expect(avaliarRestricao(restricao, { ...parametrosDoCarro(), comprimentoDoTeto: 0.04 }, { escolhas }).dispensada).toBe(true);
  });

  it('as folhas desenham cada opção sem alerta, com a sombra no gate e o vidro da família sobre o da folha, e o padrão é a ESPEC aprovada', () => {
    const folhas = {
      lateral: [LATERAL, 'lado', false, []],
      frontal: [FRONTAL, 'frente', false, [['paraBrisa', 'paraBrisa']]],
      traseira: [TRASEIRA, 'frente', false, [['vidroTraseiro', 'vidroTraseiro']]],
      superior: [SUPERIOR, 'planta', true, [['paraBrisa', 'paraBrisa'], ['vidroTraseiro', 'vidroTraseiro']]],
    };
    for (const [folha, [modulo, vista, trocar, vidros]] of Object.entries(folhas)) {
      expect(modulo.especDaFolha(), folha).toBe(modulo.ESPEC);
      expect(() => modulo.especDaFolha({ teto: 'rampas-curtas' }), folha).toThrow(/teto/);
      for (const teto of TETOS) {
        const espec = folha === 'lateral' ? modulo.especDaFolha({ teto }) : modulo.especDaFolha({ ombro: 'simples', teto });
        const { relatorio, desenho } = prancha(espec);
        expect(relatorio.alertas, `${folha} ${teto}`).toEqual([]);
        expect(examinarDesenho(desenho).colisoes, `${folha} ${teto}`).toEqual([]);
        const s = carroLowpoly({ ombro: 'simples', teto });
        const nomeDaVista = Object.keys(espec.vistas)[0];
        const giro = (anel) => (trocar ? anel.map(([a, b]) => [b, a]) : anel);
        const r = fidelidadeDasVistas({ [nomeDaVista]: { trechos: trechosDaFolha(espec) } }, { [nomeDaVista]: s.carroceria.projecoes[vista].map(giro) }, { limite: LIMITES.trecho });
        expect(r.ok, `${folha} ${teto}`).toBe(true);
        if (teto === 'tres-faces') continue;
        /* o vidro de rampa da família, pela borda da face de fora, na vista da folha, contra a camada de vidro dela */
        for (const [vidro, camada] of vidros) {
          const eixos = { frente: [0, 1], planta: [0, 2] }[vista];
          const borda = bordaDoVidro(s, vidro).segmentos.map((seg) => giro(seg.map((p) => [p[eixos[0]], p[eixos[1]]])));
          const linha = linhaDaCamada(espec.camadas.find((c) => c.nome === camada));
          const desvio = Math.max(...borda.flatMap((seg) => amostrar(seg).map((p) => distanciaALinha(p, linha))));
          expect(desvio, `${folha} ${teto} ${vidro}`).toBeLessThan(1);
        }
      }
    }
    /* defeito plantado: a sombra do plano contra a folha lateral do tres-faces fura no teto, e a do sem chanfro contra a frontal, na estufa */
    const contra = (modulo, nomeDaVista, vista, teto) => fidelidadeDasVistas({ [nomeDaVista]: { trechos: trechosDaFolha(modulo.ESPEC) } }, { [nomeDaVista]: carroLowpoly({ teto }).carroceria.projecoes[vista] }, { limite: LIMITES.trecho })
      .vistas[0].trechos.filter((t) => !t.ok).map((t) => t.nome);
    expect(contra(LATERAL, 'lateral', 'lado', 'plano')).toEqual(['teto']);
    expect(contra(FRONTAL, 'frontal', 'frente', 'plano-sem-chanfro')).toEqual(['estufa']);
  });
});
