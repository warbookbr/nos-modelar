/* Os cantos da lataria acima do para-choque do carro low poly, a escolha `cantos` do contrato, pedida pela pessoa em 2026-12-21 ao
   estranhar o encontro do corte do canto com a linha do ombro: `chanfro-inteiro` é o carro de antes, com o corte até o alto;
   `chanfro-ate-o-ombro` para o corte na linha do ombro; `reto`, o padrão, não corta, e a luz dobra o canto em 90 graus pela lateral; e
   `chanfro-nas-luzes` corta só a faixa das luzes, até 20 mm acima da mais alta. Cada opção, na peça e nos cinco perfis, passa nas
   guardas da família e da peça (sólidos fechados, sem volume comum, sem degrau, faces finas que não sobem, luzes sobre as folhas, sombra
   contra as folhas da opção), e a forma de cada uma é medida na malha: até onde sobe a face do corte e se o canto acima dela e abaixo
   dele fica cheio ou cortado.
 * ---
 * defeito: o padrão que deixa de ser o carro de antes, o corte que sobe além ou para aquém do alto da opção, o canto reto com corte ou
 *   o chanfro sem ele, a luz do reto que não chega à meia largura, a opção que abre a carroceria, põe peça nela, deixa degrau, sobe as
 *   faces finas ou passa de 1.700 triângulos, a face vertical oblíqua no canto reto com luz, e a folha que não desenha a opção
 * escopo: [procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/detalhes.js, procedural/familias/carro-lowpoly/familia.json, procedural/pecas/carro-lowpoly-base/referencias/esqueleto.mjs, procedural/pecas/carro-lowpoly-base/referencias/detalhes.mjs, procedural/pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/superior.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs]
 * camada: lento
 * teto: 40
 * origem: os cantos do carro de base, três opções para a pessoa escolher por imagem, 2026-12-21
 * prova: procedural/familias/carro-lowpoly/cantos.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { LIMITES, fidelidadeDasVistas } from '../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { examinarDesenho, prancha } from '../../../tools/modelar/prancha/prancha.mjs';
import { conferenciaDasLuzes, conferenciaDosDetalhes, degrausDe, facesEstreitas, referenciaDaFamilia, trechosDaFolha, trechosDasLuzes } from '../../pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs';
import * as LATERAL from '../../pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs';
import * as FRONTAL from '../../pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs';
import * as TRASEIRA from '../../pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs';
import * as SUPERIOR from '../../pecas/carro-lowpoly-base/referencias/superior.prancha.mjs';
import { TABELA } from '../../pecas/carro-lowpoly-base/receita.js';
import { manifoldCarregada } from '../../nucleo/manifold.js';
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
import { ESCOLHAS, MARGEM_DO_CORTE_NAS_LUZES } from './contornos.js';
import { CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';
import { carroDeAntes } from './opcoes-de-antes.js';
import { lacosDaFrente, triangulosDaCabine } from './medir-cabine.js';

const OPCOES = ['chanfro-inteiro', 'chanfro-ate-o-ombro', 'reto', 'chanfro-nas-luzes'];
const { perfil: _perfil, ...DA_PECA } = TABELA;
const PERFIS = Object.keys(CONTRATO_LIDO.perfis);
const ALVO_DE_TRIANGULOS = 2000;
/* as faces finas da carroceria da peça (procedural/pecas/carro-lowpoly-base/receita.test.mjs) */
const FINAS_DA_PECA = 0;
const RAZAO_DO_VOLUME_COMUM = 1e-5;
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
const PONTA = { frente: 'Frente', traseira: 'Traseira' };
/* o alto da face do corte do canto esquerdo de uma ponta (a face vertical do afunilamento), ou null sem ela */
const altoDoCorte = (s, ponta) => {
  const faces = s.carroceria.faces.filter((f) => f.nomes.includes(`recorte:planta.afunilamentoDa${PONTA[ponta]}EsqReta`));
  if (!faces.length) return null;
  return Math.max(...faces.flatMap((f) => f.triangulos.flatMap((t) => s.carroceria.triangulos[t].map((k) => s.carroceria.vertices[k][1]))));
};
/* os vértices da carroceria no canto esquerdo de uma ponta, para fora da reta do afunilamento do carro de antes (mais de 1 mm), entre as
   alturas dadas: o canto cheio tem vértices ali; o cortado, nenhum */
const RETAS = Object.fromEntries(Object.entries(carroLowpoly({ ...DA_PECA, cantos: 'chanfro-inteiro' }).esqueleto.luzes).map(([p, l]) => [p, l.afunilamento]));
const noCanto = (s, ponta, [y0, y1]) => {
  const [[za, xa], [zb, xb]] = RETAS[ponta];
  const xDaReta = (z) => xa + ((xb - xa) * (z - za)) / (zb - za);
  const [zMin, zMax] = [Math.min(za, zb), Math.max(za, zb)];
  return s.carroceria.vertices.filter(([x, y, z]) => y > y0 && y < y1 && z > zMin - 0.5 && z < zMax + 0.5 && x > xDaReta(z) + 1).length;
};
const sombraContraFolha = (espec, s, vista, trocar) => {
  const nomeDaVista = Object.keys(espec.vistas)[0];
  const giro = (anel) => (trocar ? anel.map(([a, b]) => [b, a]) : anel);
  return fidelidadeDasVistas({ [nomeDaVista]: { trechos: trechosDaFolha(espec) } }, { [nomeDaVista]: s.carroceria.projecoes[vista].map(giro) }, { limite: LIMITES.trecho });
};

describe('os cantos da lataria acima do para-choque do carro low poly', () => {
  it('são uma escolha do contrato com as quatro opções, e o reto, o padrão, é o do carro de base', () => {
    expect(CONTRATO_LIDO.parametros.cantos).toMatchObject({ tipo: 'escolha', opcoes: OPCOES, padrao: 'reto' });
    expect([...ESCOLHAS.cantos]).toEqual(OPCOES);
    expect(parametrosDoCarro().cantos).toBe('reto');
    expect(carroLowpoly({ ...DA_PECA, cantos: 'reto' }).impressao).toBe(carroLowpoly({ ...DA_PECA, cantos: undefined }).impressao);
    /* sem luz, o canto é reto em qualquer opção: a escolha não muda o carro */
    for (const cantos of OPCOES) expect(carroDeAntes({ cantos }).impressao, cantos).toBe(carroDeAntes().impressao);
    expect(() => parametrosDoCarro({ cantos: 'redondo' })).toThrow(/cantos/);
    /* defeito plantado: as quatro opções, com luzes, são quatro sólidos */
    expect(new Set(OPCOES.map((cantos) => carroLowpoly({ ...DA_PECA, cantos }).impressao)).size).toBe(4);
  });

  it('a face do corte sobe até o alto da opção, e o canto fica cheio acima dela e cortado abaixo; no reto, sem corte, a luz chega à meia largura', () => {
    for (const cantos of OPCOES) {
      const s = carroLowpoly({ ...DA_PECA, cantos });
      const { A, corpo } = s.esqueleto;
      const yDoOmbro = Math.max(...corpo.filter(([x]) => Math.abs(x - A.meiaLargura) < 1e-6).map(([, y]) => y));
      for (const ponta of ['frente', 'traseira']) {
        const luz = s.esqueleto.luzes[ponta];
        const rotulo = `${cantos} ${ponta}`;
        const altoDaLuz = Math.max(...luz.pecas.map((p) => p.y[1]));
        /* o topo da face da ponta: a borda do capô no nariz ou a da tampa atrás */
        const altoDaFace = luz.yAte;
        const alto = altoDoCorte(s, ponta);
        if (cantos === 'reto') {
          expect(alto, rotulo).toBeNull();
          /* a luz que dobra o canto vai até a meia largura e corre pela lateral */
          const pecas = ponta === 'frente' ? s.farois : s.lanternas;
          const xs = Object.entries(pecas).filter(([n]) => n.endsWith('Esq')).flatMap(([, m]) => m.vertices.map((v) => v[0]));
          expect(Math.max(...xs), rotulo).toBeCloseTo(A.meiaLargura, 0);
          expect(noCanto(s, ponta, [luz.yDe + 1, altoDaFace - 1]), rotulo).toBeGreaterThan(0);
          continue;
        }
        /* no inteiro, o corte sobe acima do carro e a face dele acaba na lataria de cima, acima da linha do ombro */
        if (cantos === 'chanfro-inteiro') {
          expect(alto, rotulo).toBeGreaterThan(Math.max(yDoOmbro, altoDaFace) - 1);
          expect(noCanto(s, ponta, [luz.yDe + 1, A.altura + 1]), rotulo).toBe(0);
          continue;
        }
        const esperado = { 'chanfro-ate-o-ombro': yDoOmbro, 'chanfro-nas-luzes': altoDaLuz + MARGEM_DO_CORTE_NAS_LUZES }[cantos];
        expect(alto, rotulo).toBeCloseTo(esperado, 0);
        /* abaixo do alto do corte, nada da carroceria fica para fora da reta do afunilamento */
        expect(noCanto(s, ponta, [luz.yDe + 1, esperado - 1]), rotulo).toBe(0);
        /* acima, o canto fica cheio */
        if (esperado < altoDaFace - 1) expect(noCanto(s, ponta, [esperado + 1, altoDaFace + 200]), rotulo).toBeGreaterThan(0);
      }
    }
    /* o alto do ombro é a linha do ombro da seção (800), abaixo do alto das duas faces; o das luzes, abaixo dele */
    const s = carroLowpoly({ ...DA_PECA, cantos: 'chanfro-ate-o-ombro' });
    expect(Math.round(altoDoCorte(s, 'frente'))).toBe(800);
    expect(Math.round(altoDoCorte(carroLowpoly({ ...DA_PECA, cantos: 'chanfro-nas-luzes' }), 'frente'))).toBe(765);
  });

  it('no reto com luz, a lataria do canto fecha em ângulo reto do para-choque ao ombro, em cada perfil e nos extremos do comprimento, do balanço e da largura', () => {
    /* as faces verticais da carroceria entre o alto do para-choque de cada ponta e a linha do ombro, com a normal de 5 a 85 graus do eixo */
    const obliquas = (s) => {
      const { corpo, A, paraChoques } = s.esqueleto;
      const yDoOmbro = Math.max(...corpo.filter(([x]) => Math.abs(x - A.meiaLargura) < 1e-6).map(([, y]) => y));
      return s.carroceria.triangulos.filter((t) => {
        const [a, b, c] = t.map((k) => s.carroceria.vertices[k]);
        const n = cruz(sub(a, b), sub(a, c));
        const angulo = (Math.atan2(Math.abs(n[0]), Math.abs(n[2])) * 180) / Math.PI;
        const pc = a[2] > 0 ? paraChoques.dianteiro : paraChoques.traseiro;
        const ys = [a[1], b[1], c[1]];
        return Math.abs(n[1]) < 0.01 * Math.hypot(...n) && angulo > 5 && angulo < 85 && Math.max(...ys) > pc.yAte + 0.5 && Math.min(...ys) < yDoOmbro - 0.5;
      }).length;
    };
    let construidos = 0;
    for (const perfil of PERFIS) {
      const extremos = ['comprimento', 'balancoDianteiro', 'largura'].flatMap((nome) => ['minimo', 'maximo'].map((e) => ({ [nome]: CONTRATO_LIDO.parametros[nome][e] })));
      for (const troca of [{}, ...extremos]) {
        let s;
        try { s = carroLowpoly({ perfil, ...troca }); } catch (e) { expect(e.restricao, `${perfil} ${JSON.stringify(troca)}`).toBeTruthy(); continue; }
        construidos += 1;
        expect(obliquas(s), `${perfil} ${JSON.stringify(troca)}`).toBe(0);
        expect(s.carroceria.fechado, `${perfil} ${JSON.stringify(troca)}`).toBe(true);
      }
    }
    expect(construidos).toBeGreaterThan(25);
    /* o defeito: sem luz o chanfro da planta segue como era, e no hatch ele corta a lataria do canto */
    expect(obliquas(carroLowpoly({ perfil: 'hatch', farois: 'nenhum', lanternas: 'nenhuma' }))).toBeGreaterThan(0);
  });

  it('cada opção, na peça e nos cinco perfis, passa nas guardas da família e da peça, sem subir as faces finas', () => {
    const wasm = manifoldCarregada();
    const manifold = ({ vertices, triangulos }) => new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(vertices.flat()), triVerts: Uint32Array.from(triangulos.flat()) }));
    for (const perfil of PERFIS) for (const cantos of OPCOES) {
      const rotulo = `${perfil} ${cantos}`;
      const s = carroLowpoly({ ...DA_PECA, perfil, cantos });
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
      if (perfil === 'base') {
        expect(triangulosDaCabine(s).carro, rotulo).toBeLessThanOrEqual(ALVO_DE_TRIANGULOS);
        expect(finos(s.carroceria), rotulo).toBeLessThanOrEqual(FINAS_DA_PECA);
        expect(conferenciaDasLuzes(s).ok, rotulo).toBe(true);
        expect(conferenciaDosDetalhes(s).ok, rotulo).toBe(true);
      }
    }
  });

  it('as quatro folhas desenham cada opção sem alerta nem colisão, com a sombra da peça e as luzes no gate, e a folha do inteiro reprova o reto', () => {
    for (const cantos of OPCOES) {
      const s = carroLowpoly({ ...DA_PECA, cantos });
      for (const [folha, [m, vista, trocar]] of Object.entries(FOLHAS)) {
        const espec = m.especDaFolha({ ...DA_PECA, cantos });
        const { relatorio, desenho } = prancha(espec);
        expect(relatorio.alertas, `${folha} ${cantos}`).toEqual([]);
        expect(examinarDesenho(desenho).colisoes, `${folha} ${cantos}`).toEqual([]);
        if (folha !== 'traseira') expect(sombraContraFolha(espec, s, vista, trocar).ok, `${folha} ${cantos}`).toBe(true);
      }
      /* o reto muda a frontal, a traseira e a de cima; os chanfros têm as folhas do inteiro */
      for (const m of [FRONTAL, TRASEIRA, SUPERIOR]) {
        const igual = prancha(m.especDaFolha({ ...DA_PECA, cantos })).svg === prancha(m.especDaFolha({ ...DA_PECA, cantos: 'chanfro-inteiro' })).svg;
        expect(igual, cantos).toBe(cantos !== 'reto');
      }
    }
    expect(() => FRONTAL.especDaFolha({ cantos: 'redondo' })).toThrow(/cantos/);
    /* defeito plantado: as luzes do reto contra as folhas do inteiro, e as do inteiro contra as do reto */
    const reto = carroLowpoly({ ...DA_PECA, cantos: 'reto' });
    const inteiro = carroLowpoly({ ...DA_PECA, cantos: 'chanfro-inteiro' });
    expect(conferenciaDasLuzes(reto, { trechos: trechosDasLuzes(inteiro) }).ok).toBe(false);
    expect(conferenciaDasLuzes(inteiro, { trechos: trechosDasLuzes(reto) }).ok).toBe(false);
    /* e o corte que para no ombro contra a linha de cima do inteiro passa: a planta do corte é a mesma */
    expect(conferenciaDasLuzes(carroLowpoly({ ...DA_PECA, cantos: 'chanfro-ate-o-ombro' }), { trechos: trechosDasLuzes(inteiro) }).ok).toBe(true);
  });
});
