/* O chanfro do ombro no capô do carro low poly, a escolha `ombroNaFrente` do contrato, pedida pelo crítico da rodada 7 do carro de base
   (2026-12-21): no `afinando`, o padrão e o carro de antes, o chanfro afina com a descida do capô até o nariz; no `constante`, a linha do
   ombro fica na altura dela e a borda do capô entra na planta para o chanfro guardar a largura da seção até o nariz. A largura é medida
   na malha, nas estações e entre elas, e cada opção, na peça e nos cinco perfis, passa nas guardas da família e da peça (sólidos
   fechados, sem volume comum, sem degrau, faces finas que não sobem, luzes sobre as folhas e com folga do chanfro, sombra contra as
   folhas), com as quatro folhas coerentes entre si.
 * ---
 * defeito: o padrão que deixa de ser o carro de antes, o chanfro constante que afina entre as estações ou no nariz, a linha do ombro que
 *   desce, o farol que encosta no chanfro, a opção que abre a carroceria, põe peça nela, deixa degrau, sobe as faces finas ou passa de
 *   1.700 triângulos, e a folha que não desenha a opção ou diverge das outras
 * escopo: [procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/solido.js, procedural/familias/carro-lowpoly/familia.json, procedural/pecas/carro-lowpoly-base/referencias/esqueleto.mjs, procedural/pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/superior.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs]
 * camada: lento
 * teto: 40
 * origem: o chanfro do ombro no capô do carro de base, duas opções para a pessoa escolher por imagem, 2026-12-21
 * prova: procedural/familias/carro-lowpoly/ombro-na-frente.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { LIMITES, fidelidadeDasVistas } from '../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { conferirCoerencia } from '../../../tools/modelar/prancha/prancha-coerencia.mjs';
import { examinarDesenho, prancha } from '../../../tools/modelar/prancha/prancha.mjs';
import { conferenciaDasLuzes, conferenciaDosDetalhes, degrausDe, facesEstreitas, referenciaDaFamilia, trechosDaFolha } from '../../pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs';
import * as LATERAL from '../../pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs';
import * as FRONTAL from '../../pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs';
import * as TRASEIRA from '../../pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs';
import * as SUPERIOR from '../../pecas/carro-lowpoly-base/referencias/superior.prancha.mjs';
import { TABELA } from '../../pecas/carro-lowpoly-base/receita.js';
import { manifoldCarregada } from '../../nucleo/manifold.js';
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
import { ESCOLHAS } from './contornos.js';
import { CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';
import { carroDeAntes } from './opcoes-de-antes.js';
import { lacosDaFrente, triangulosDaCabine } from './medir-cabine.js';

const OPCOES = ['afinando', 'constante'];
const { perfil: _perfil, ...DA_PECA } = TABELA;
const PERFIS = Object.keys(CONTRATO_LIDO.perfis);
const ALVO_DE_TRIANGULOS = 2000;
/* as faces finas da carroceria da peça (procedural/pecas/carro-lowpoly-base/receita.test.mjs) */
const FINAS_DA_PECA = 0;
const RAZAO_DO_VOLUME_COMUM = 1e-5;
/* a folga das peças da camada de detalhe às bordas da face (FOLGA_DAS_BORDAS de referencias/detalhes.mjs) */
const FOLGA_DO_FAROL = 40;
const FOLHAS = { lateral: [LATERAL, 'lado', false], frontal: [FRONTAL, 'frente', false], traseira: [TRASEIRA, 'frente', false], superior: [SUPERIOR, 'planta', true] };

const sub = (p, q) => [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
const cruz = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const finos = ({ vertices, triangulos }) => triangulos.filter((t) => {
  const [a, b, c] = t.map((k) => vertices[k]);
  const L = Math.max(Math.hypot(...sub(a, b)), Math.hypot(...sub(b, c)), Math.hypot(...sub(c, a)));
  return Math.hypot(...cruz(sub(a, b), sub(a, c))) / 2 / (L * L) < LIMITE_DE_FACE_FINA;
}).length;
const volume = ({ vertices, triangulos }) => Math.abs(triangulos.reduce((s, [a, b, c]) => {
  const [p, q, r] = [vertices[a], vertices[b], vertices[c]];
  return s + (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
}, 0));
/* o maior x da malha na reta em x de altura y e comprimento z: o lado de fora da seção ali */
const xMaximo = ({ vertices, triangulos }, y, z) => {
  let melhor = -Infinity;
  for (const t of triangulos) {
    const [a, b, c] = t.map((k) => vertices[k]);
    const det = (b[1] - a[1]) * (c[2] - a[2]) - (c[1] - a[1]) * (b[2] - a[2]);
    if (Math.abs(det) < 1e-12) continue;
    const u = ((y - a[1]) * (c[2] - a[2]) - (c[1] - a[1]) * (z - a[2])) / det;
    const v = ((b[1] - a[1]) * (z - a[2]) - (y - a[1]) * (b[2] - a[2])) / det;
    if (u < -1e-9 || v < -1e-9 || u + v > 1 + 1e-9) continue;
    melhor = Math.max(melhor, a[0] + u * (b[0] - a[0]) + v * (c[0] - a[0]));
  }
  return melhor;
};
/* a altura do capô em z, pelo perfil de cima do esqueleto (o pé do para-brisa, a quebra e o nariz) */
const alturaDoCapo = (E, z) => {
  const capo = [E.basePB, ...E.linhaFrente.slice(E.linhaFrente.findIndex(([zz, yy]) => zz === E.daFrente.nariz[0] && yy === E.daFrente.nariz[1])).reverse()];
  for (let k = 1; k < capo.length; k += 1) {
    const [[za, ya], [zb, yb]] = [capo[k - 1], capo[k]];
    if (z >= za && z <= zb) return ya + ((yb - ya) * (z - za)) / (zb - za);
  }
  return null;
};
/* a largura do chanfro do ombro em z: da linha do ombro (a meia largura, na altura dela) à borda do capô, medida na malha meio mm abaixo
   do capô */
const larguraDoChanfro = (s, z) => {
  const { E, xO, yO } = ombroDe(s);
  const y = alturaDoCapo(E, z) - 0.5;
  return Math.hypot(xO - xMaximo(s.carroceria, y, z), y - yO);
};
const ombroDe = (s) => {
  const E = s.esqueleto;
  const k = E.corpo.findLastIndex(([x]) => Math.abs(x - E.A.meiaLargura) < 1e-6);
  const [xO, yO] = E.corpo[k];
  return { E, xO, yO, largura: Math.hypot(xO - E.corpo.at(-1)[0], E.corpo.at(-1)[1] - yO) };
};
/* onze z do ponto em que o capô desce abaixo do pé (ao milímetro) até 1 mm antes do nariz */
const amostras = (s) => {
  const { E } = ombroDe(s);
  const pe = E.corpo.at(-1)[1];
  const zs = [];
  const zNariz = E.daFrente.nariz[0];
  let zPe = null;
  for (let z = E.basePB[0]; z <= zNariz; z += 1) if (zPe === null && alturaDoCapo(E, z) < pe) zPe = z;
  for (let k = 0; k <= 10; k += 1) zs.push(zPe + ((zNariz - 1 - zPe) * k) / 10);
  return { zs, zPe, zNariz };
};
const sombraContraFolha = (espec, s, vista, trocar) => {
  const nomeDaVista = Object.keys(espec.vistas)[0];
  const giro = (anel) => (trocar ? anel.map(([a, b]) => [b, a]) : anel);
  return fidelidadeDasVistas({ [nomeDaVista]: { trechos: trechosDaFolha(espec) } }, { [nomeDaVista]: s.carroceria.projecoes[vista].map(giro) }, { limite: LIMITES.trecho });
};
const distanciaAoSegmento = ([px, py], [[ax, ay], [bx, by]]) => {
  const [dx, dy] = [bx - ax, by - ay];
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
};

describe('o chanfro do ombro no capô do carro low poly', () => {
  it('é uma escolha do contrato com as duas opções, e o afinando, o padrão, é o carro de antes', () => {
    expect(CONTRATO_LIDO.parametros.ombroNaFrente).toMatchObject({ tipo: 'escolha', opcoes: OPCOES, padrao: 'afinando' });
    expect([...ESCOLHAS.ombroNaFrente]).toEqual(OPCOES);
    expect(parametrosDoCarro().ombroNaFrente).toBe('afinando');
    expect(carroLowpoly({ ...DA_PECA, ombroNaFrente: 'afinando' }).impressao).toBe(carroLowpoly({ ...DA_PECA, ombroNaFrente: undefined }).impressao);
    /* sem chanfro no ombro, a escolha não muda o carro */
    expect(carroLowpoly({ ...DA_PECA, ombro: 'reto', ombroNaFrente: 'constante' }).impressao).toBe(carroLowpoly({ ...DA_PECA, ombro: 'reto' }).impressao);
    expect(() => parametrosDoCarro({ ombroNaFrente: 'largo' })).toThrow(/ombroNaFrente/);
    /* defeito plantado: as duas opções, com o ombro simples ou o duplo, são dois sólidos */
    for (const ombro of ['simples', 'duplo']) expect(new Set(OPCOES.map((ombroNaFrente) => carroLowpoly({ ...DA_PECA, ombro, ombroNaFrente }).impressao)).size, ombro).toBe(2);
  });

  it('no constante, o chanfro guarda a largura da seção até o nariz, nas estações e entre elas, e a linha do ombro não desce; no afinando, afina', () => {
    const medidas = Object.fromEntries(OPCOES.map((ombroNaFrente) => {
      const s = carroLowpoly({ ...DA_PECA, ombroNaFrente });
      const { xO, yO, largura } = ombroDe(s);
      const { zs } = amostras(s);
      /* a linha do ombro: a lateral chega à meia largura 1 mm abaixo dela em cada z */
      for (const z of zs) expect(xMaximo(s.carroceria, yO - 1, z), `${ombroNaFrente} z ${z}`).toBeCloseTo(xO, 1);
      return [ombroNaFrente, { largura, larguras: zs.map((z) => larguraDoChanfro(s, z)) }];
    }));
    const { largura, larguras } = medidas.constante;
    /* entre as estações o chanfro é a corda das bordas, um pouco mais estreito: o arco da quebra ao nariz gira a seção 37 graus, e a corda
       fica 5% mais curta que o raio no meio do trecho; medido, 6,5% no pior z, com a borda do capô em reta na planta */
    for (const l of larguras) expect(l / largura).toBeGreaterThan(0.92);
    expect(larguras.at(-1) / largura).toBeGreaterThan(0.97);
    /* nas estações, a borda do capô na malha é a do esqueleto (medida 0,1 mm abaixo do capô: no nariz o chanfro deita, 4,4 mm de x por mm de y) */
    const s = carroLowpoly({ ...DA_PECA, ombroNaFrente: 'constante' });
    for (const e of s.esqueleto.chanfroNoCapo.estacoes.slice(1)) {
      const z = Math.min(e.z, s.esqueleto.daFrente.nariz[0] - 0.01);
      expect(xMaximo(s.carroceria, e.y - 0.1, z), `z ${e.z}`).toBeCloseTo(e.x, -0.3);
    }
    /* o carro de antes (o controle): o chanfro afina a menos de um terço no nariz */
    expect(medidas.afinando.larguras.at(-1) / largura).toBeLessThan(1 / 3);
    expect(medidas.afinando.larguras[0] / largura).toBeGreaterThan(0.98);
  });

  it('cada opção, na peça e nos cinco perfis, passa nas guardas da família e da peça, sem subir as faces finas, e o farol fica com folga do chanfro', () => {
    const wasm = manifoldCarregada();
    const manifold = ({ vertices, triangulos }) => new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(vertices.flat()), triVerts: Uint32Array.from(triangulos.flat()) }));
    for (const perfil of PERFIS) for (const ombroNaFrente of OPCOES) {
      const rotulo = `${perfil} ${ombroNaFrente}`;
      const s = carroLowpoly({ ...DA_PECA, perfil, ombroNaFrente });
      expect(s.carroceria.fechado, rotulo).toBe(true);
      expect(s.carroceria.projecoes.frente, rotulo).toHaveLength(lacosDaFrente(s));
      const outras = { ...s.vidros, ...s.paraChoques, ...s.frestas, ...s.farois, ...s.grade, ...s.lanternas };
      expect(degrausDe(facesEstreitas(s.carroceria, { referencia: referenciaDaFamilia(s), vidros: outras })), rotulo).toEqual([]);
      const carroceria = manifold(s.carroceria);
      for (const [nome, d] of Object.entries({ ...outras, ...s.rodas })) {
        expect(d.fechado ?? true, `${rotulo} ${nome}`).toBe(true);
        const m = manifold(d);
        const comum = wasm.Manifold.intersection(carroceria, m);
        expect(comum.volume(), `${rotulo} ${nome}`).toBeLessThanOrEqual(RAZAO_DO_VOLUME_COMUM * volume(d));
        comum.delete(); m.delete();
      }
      carroceria.delete();
      /* o farol que dobra o canto fica abaixo da linha do ombro com a folga das bordas */
      const { yO } = ombroDe(s);
      const yFarol = Math.max(...Object.values(s.farois).flatMap((m) => m.vertices.map((v) => v[1])));
      expect(yO - yFarol, rotulo).toBeGreaterThanOrEqual(FOLGA_DO_FAROL);
      if (perfil === 'base') {
        expect(triangulosDaCabine(s).carro, rotulo).toBeLessThanOrEqual(ALVO_DE_TRIANGULOS);
        expect(finos(s.carroceria), rotulo).toBeLessThanOrEqual(FINAS_DA_PECA);
        expect(conferenciaDasLuzes(s).ok, rotulo).toBe(true);
        expect(conferenciaDosDetalhes(s).ok, rotulo).toBe(true);
      }
    }
    /* o duplo gira os dois chanfros juntos e fecha nos cinco perfis */
    for (const perfil of PERFIS) expect(carroDeAntes({ perfil, ombroNaFrente: 'constante' }).carroceria.fechado, perfil).toBe(true);
  });

  it('as quatro folhas desenham cada opção sem alerta nem colisão, com a sombra da peça, coerentes entre si e com o farol longe do chanfro', () => {
    const especs = (ombroNaFrente) => Object.fromEntries(Object.entries(FOLHAS).map(([folha, [m]]) => [folha, m.especDaFolha({ ...DA_PECA, ombroNaFrente })]));
    const coerencia = (e) => conferirCoerencia(Object.entries(e).map(([arquivo, spec]) => ({ arquivo, spec }))).divergencias;
    for (const ombroNaFrente of OPCOES) {
      const s = carroLowpoly({ ...DA_PECA, ombroNaFrente });
      const e = especs(ombroNaFrente);
      for (const [folha, [, vista, trocar]] of Object.entries(FOLHAS)) {
        const { relatorio, desenho } = prancha(e[folha]);
        expect(relatorio.alertas, `${folha} ${ombroNaFrente}`).toEqual([]);
        expect(examinarDesenho(desenho).colisoes, `${folha} ${ombroNaFrente}`).toEqual([]);
        if (folha !== 'traseira') expect(sombraContraFolha(e[folha], s, vista, trocar).ok, `${folha} ${ombroNaFrente}`).toBe(true);
      }
      expect(coerencia(e), ombroNaFrente).toEqual([]);
    }
    /* a lateral e a traseira não mudam; a frontal e a de cima desenham a borda do capô no constante */
    const [a, b] = OPCOES.map(especs);
    for (const folha of Object.keys(FOLHAS)) expect(prancha(a[folha]).svg === prancha(b[folha]).svg, folha).toBe(folha === 'lateral' || folha === 'traseira');
    expect(a.frontal).toEqual(FRONTAL.especDaFolha(DA_PECA));
    const chanfro = b.frontal.camadas.find((c) => c.nome === 'chanfroDoNarizEsq').pts;
    const farol = b.frontal.camadas.find((c) => c.nome === 'farolEsq').pts;
    const folga = Math.min(...farol.flatMap((p) => chanfro.slice(1).map((q, i) => distanciaAoSegmento(p, [chanfro[i], q]))));
    expect(folga).toBeGreaterThanOrEqual(FOLGA_DO_FAROL);
    /* defeito plantado: a borda do capô da de cima de volta à meia largura diverge da frontal */
    const larga = { ...b.superior, camadas: b.superior.camadas.map((c) => (c.nome === 'bordaDoNariz' ? { ...c, pts: c.pts.map(([z, x]) => [z, Math.sign(x) * 824]) } : c)) };
    expect(coerencia({ ...b, superior: larga }).join('\n')).toMatch(/bordaDoNariz/);
    for (const m of [FRONTAL, LATERAL, SUPERIOR, TRASEIRA]) expect(() => m.especDaFolha({ ombroNaFrente: 'largo' })).toThrow(/ombroNaFrente/);
  });
});
