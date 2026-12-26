/* O ombro da cintura do carro low poly, a escolha `ombro` do contrato: os vincos que correm o carro no pé das janelas e nas bordas
   do capô e do porta-malas, pela seção de frente do corpo de baixo. `duplo` é o carro da prancha, com três vincos; `simples`,
   o padrão, um chanfro só, dois; `reto`, a lateral reta até o pé da estufa, um. Cada opção, no carro de base e nos cinco perfis, sai com o número
   de vincos dela, medido na malha (as arestas compridas no sentido do comprimento, entre faces que dobram mais de um grau, da quina de
   baixo da lateral à borda lateral do teto, fora do recorte dos vidros), e passa nas guardas da família: carroceria fechada, vidros e
   rodas sem volume comum com ela, nenhuma face estreita fora de trecho declarado e as faces finas do carro de base não acima das 13
   do duplo. As folhas frontal, traseira e superior desenham cada opção por `especDaFolha({ ombro })`, sem alerta, e o padrão é a
   ESPEC aprovada; a sombra de cada opção fica no gate contra a folha dela.
 * ---
 * defeito: o ombro que não muda os vincos que diz, o duplo que deixa de ser o carro de base, a opção que abre a carroceria, põe
 *   vidro ou roda dentro dela ou deixa degrau que nenhuma folha pede, como o fundo da estufa no vinco de baixo do simples, que no
 *   perfil baixo fica abaixo do alto do arco traseiro e aparece nele, e a folha de uma opção que não desenha a sombra dela
 * escopo: [procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/camadas.js, procedural/familias/carro-lowpoly/familia.json, procedural/pecas/carro-lowpoly-base/referencias/esqueleto.mjs, procedural/pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/superior.prancha.mjs]
 * camada: lento
 * teto: 40
 * origem: o ombro da cintura como escolha do contrato, pedido pela pessoa ao ver os vincos do carro de base, 2026-12-20
 * prova: procedural/familias/carro-lowpoly/ombro.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { LIMITES, fidelidadeDasVistas } from '../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { examinarDesenho, prancha } from '../../../tools/modelar/prancha/prancha.mjs';
import { conferenciaDosVidros, degrausDe, facesEstreitas, referenciaDaFamilia, trechosDaFolha } from '../../pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs';
import * as FRONTAL from '../../pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs';
import * as TRASEIRA from '../../pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs';
import * as SUPERIOR from '../../pecas/carro-lowpoly-base/referencias/superior.prancha.mjs';
import { manifoldCarregada } from '../../nucleo/manifold.js';
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
import { camadasDaFamilia } from './camadas.js';
import { ESCOLHAS } from './contornos.js';
import { CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';
import { carroDeAntes, parametrosDeAntes } from './opcoes-de-antes.js';
import { carroceriaDasVistas, solidoDoCarro } from './solido.js';
import { lacosDaFrente, triangulosDaCabine } from './medir-cabine.js';

const OMBROS = ['duplo', 'simples', 'reto'];
const VINCOS = { duplo: 3, simples: 2, reto: 1 };
const PERFIS = Object.keys(CONTRATO_LIDO.perfis);
/* o volume comum que conta, como em vidros.test.mjs: o do arredondamento de float32 entre faces coplanares */
const RAZAO_DO_VOLUME_COMUM = 1e-5;

const normal = (V, t) => {
  const [a, b, c] = t.map((k) => V[k]);
  const u = b.map((v, i) => v - a[i]);
  const w = c.map((v, i) => v - a[i]);
  const m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const L = Math.hypot(...m);
  return m.map((v) => v / L);
};
const volume = ({ vertices, triangulos }) => Math.abs(triangulos.reduce((s, [a, b, c]) => {
  const [p, q, r] = [vertices[a], vertices[b], vertices[c]];
  return s + (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
}, 0));
const finos = ({ vertices, triangulos }) => triangulos.filter((t) => {
  const [a, b, c] = t.map((k) => vertices[k]);
  const s = (p, q) => q.map((v, e) => v - p[e]);
  const [u, w] = [s(a, b), s(a, c)];
  const area = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2;
  const L = Math.max(Math.hypot(...s(a, b)), Math.hypot(...s(b, c)), Math.hypot(...s(c, a)));
  return area / (L * L) < LIMITE_DE_FACE_FINA;
}).length;

/** Os vincos do lado esquerdo da carroceria, em [x, y] (mm): as arestas no sentido do comprimento (x e y iguais nas pontas, a menos
    de 0,5 mm) entre duas faces que dobram mais de 1 grau, somadas por posição (as vizinhas de 1 mm são uma só, porque o acerto das faces finas
    pode dobrar a linha décimos de milímetro), com mais de 500 mm de comprimento, acima da quina de
    baixo da lateral e abaixo da borda lateral do teto, sem as do recorte dos vidros, que o vidro rente cobre. */
function vincosDoLado(s) {
  const { vertices: V, triangulos: T, faceDoTriangulo, faces } = s.carroceria;
  const [, quina] = s.esqueleto.corpo;
  const borda = s.esqueleto.estufa[1];
  const doRecorte = (t) => faces[faceDoTriangulo[t]].nomes.some((n) => n.startsWith('recorte:'));
  const deAresta = new Map();
  T.forEach((t, i) => t.forEach((k, j) => deAresta.set(`${k},${t[(j + 1) % 3]}`, i)));
  const linhas = new Map();
  T.forEach((t, i) => t.forEach((a, j) => {
    const b = t[(j + 1) % 3];
    const o = deAresta.get(`${b},${a}`);
    if (o === undefined || o < i || doRecorte(i) || doRecorte(o)) return;
    const [p, q] = [V[a], V[b]];
    if (p[0] <= 0 || Math.abs(p[0] - q[0]) > 0.5 || Math.abs(p[1] - q[1]) > 0.5) return;
    if (p[1] <= quina[1] + 1 || p[1] >= borda[1] - 1) return;
    const [n1, n2] = [normal(V, t), normal(V, T[o])];
    if (n1[0] * n2[0] + n1[1] * n2[1] + n1[2] * n2[2] > Math.cos(Math.PI / 180)) return;
    const chave = `${p[0].toFixed(0)},${p[1].toFixed(0)}`;
    linhas.set(chave, (linhas.get(chave) ?? 0) + Math.abs(p[2] - q[2]));
  }));
  const posicoes = [...linhas].filter(([, L]) => L > 500).sort((a, b) => b[1] - a[1]).map(([chave]) => chave.split(',').map(Number));
  return posicoes.filter((p, i) => !posicoes.slice(0, i).some((q) => q.every((v, e) => Math.abs(v - p[e]) <= 1))).sort((a, b) => a[1] - b[1]);
}

describe('o ombro da cintura do carro low poly', () => {
  it('é uma escolha do contrato com as três opções, e o simples, o padrão, é o do carro de base', () => {
    expect(CONTRATO_LIDO.parametros.ombro).toMatchObject({ tipo: 'escolha', opcoes: OMBROS, padrao: 'simples' });
    expect([...ESCOLHAS.ombro]).toEqual(OMBROS);
    expect(parametrosDoCarro().ombro).toBe('simples');
    expect(carroLowpoly({ ombro: 'simples' }).impressao).toBe(carroLowpoly().impressao);
    expect(() => parametrosDeAntes({ ombro: 'triplo' })).toThrow(/ombro/);
  });

  it('cada opção dá os vincos dela na malha, no carro de base e nos cinco perfis, e a medida separa as três', () => {
    for (const perfil of PERFIS) {
      const contagem = Object.fromEntries(OMBROS.map((ombro) => [ombro, vincosDoLado(carroDeAntes({ perfil, ombro })).length]));
      expect(contagem, perfil).toEqual(VINCOS);
    }
    /* no desenho do carro de base, sem o acerto das faces finas, nas alturas da seção: 800, 880 e 905 no duplo; 800 e 905 no simples; 905, na meia largura, no reto */
    const alturas = (ombro) => vincosDoLado(solidoDoCarro(parametrosDeAntes({ ombro }), { acertar: false })).map(([x, y]) => [x, y]);
    expect(alturas('duplo')).toEqual([[825, 800], [800, 880], [775, 905]]);
    expect(alturas('simples')).toEqual([[825, 800], [775, 905]]);
    expect(alturas('reto')).toEqual([[825, 905]]);
  });

  it('cada opção, no carro de base e nos cinco perfis, passa nas guardas: fechada, vidros e rodas fora dela, sem degrau, e as faces finas do base não passam das do duplo', () => {
    const wasm = manifoldCarregada();
    const manifold = ({ vertices, triangulos }) => new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(vertices.flat()), triVerts: Uint32Array.from(triangulos.flat()) }));
    const finasDoDuplo = finos(carroDeAntes().carroceria);
    expect(finasDoDuplo).toBe(2);
    for (const perfil of PERFIS) for (const ombro of OMBROS) {
      const rotulo = `${perfil} ${ombro}`;
      const s = carroDeAntes({ perfil, ombro });
      expect(s.carroceria.fechado, rotulo).toBe(true);
      expect(s.carroceria.projecoes.frente, rotulo).toHaveLength(lacosDaFrente(s));
      expect(triangulosDaCabine(s).carro, rotulo).toBeLessThanOrEqual(1500);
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
      if (perfil === 'base') expect(finos(s.carroceria), rotulo).toBeLessThanOrEqual(finasDoDuplo);
    }
  });

  it('acusa o defeito plantado: no simples, o fundo da estufa no vinco de baixo aparece no arco traseiro do perfil baixo, e o fundo declarado não', () => {
    const P = parametrosDeAntes({ perfil: 'baixo', ombro: 'simples' });
    const { esqueleto: E, camadas, internas } = camadasDaFamilia(P);
    const s = carroDeAntes({ perfil: 'baixo', ombro: 'simples' });
    /* a estufa fechada embaixo na altura y, como em camadas.js */
    const comFundo = (y) => {
      const [pe0, borda] = E.estufa;
      const pe = [pe0[0] + ((borda[0] - pe0[0]) * (y - pe0[1])) / (borda[1] - pe0[1]), y];
      const { lado, frente } = camadas.estufa;
      const trechos = { ...frente.trechos, vidroLateralEsq: [pe, borda], vidroLateralDir: [[-borda[0], borda[1]], [-pe[0], pe[1]]], fundo: [[-pe[0], pe[1]], pe] };
      const [baseTampa, , , basePB] = lado.trechos.fundo;
      return { ...camadas, estufa: { ...camadas.estufa, lado: { trechos: { ...lado.trechos, fundo: [baseTampa, [baseTampa[0], y], [basePB[0], y], basePB] } }, frente: { trechos } } };
    };
    const degraus = (y) => degrausDe(facesEstreitas(carroceriaDasVistas(comFundo(y), internas), { referencia: referenciaDaFamilia(s) }));
    expect(degraus(E.yFundoDaEstufa)).toEqual([]);
    const achados = degraus(E.corpo[2][1]);
    expect(new Set(achados.flatMap((f) => f.nomes))).toContain('estufa:frente.fundo');
  });

  it('as folhas frontal, traseira e superior desenham cada opção sem alerta, a sombra dela fica no gate da folha, e o duplo é a ESPEC aprovada', () => {
    const folhas = { frontal: [FRONTAL, 'frente', false], traseira: [TRASEIRA, 'frente', false], superior: [SUPERIOR, 'planta', true] };
    for (const [folha, [modulo, vista, trocar]] of Object.entries(folhas)) {
      expect(modulo.especDaFolha(), folha).toBe(modulo.ESPEC);
      expect(() => modulo.especDaFolha({ ombro: 'triplo' }), folha).toThrow(/ombro/);
      for (const ombro of OMBROS) {
        const espec = modulo.especDaFolha({ ombro });
        const { relatorio, desenho } = prancha(espec);
        expect(relatorio.alertas, `${folha} ${ombro}`).toEqual([]);
        expect(examinarDesenho(desenho).colisoes, `${folha} ${ombro}`).toEqual([]);
        const s = carroDeAntes({ ombro });
        const nomeDaVista = Object.keys(espec.vistas)[0];
        const sombra = s.carroceria.projecoes[vista].map((anel) => (trocar ? anel.map(([a, b]) => [b, a]) : anel));
        const r = fidelidadeDasVistas({ [nomeDaVista]: { trechos: trechosDaFolha(espec) } }, { [nomeDaVista]: sombra }, { limite: LIMITES.trecho });
        expect(r.ok, `${folha} ${ombro}`).toBe(true);
      }
    }
    /* defeito plantado: a sombra do reto contra a folha frontal do duplo fura o gate no corpo de baixo e na estufa */
    const reto = carroDeAntes({ ombro: 'reto' });
    const r = fidelidadeDasVistas({ frontal: { trechos: trechosDaFolha(FRONTAL.ESPEC) } }, { frontal: reto.carroceria.projecoes.frente }, { limite: LIMITES.trecho });
    expect(r.vistas[0].trechos.filter((t) => !t.ok).map((t) => t.nome).sort()).toEqual(['corpoDeBaixoDir', 'corpoDeBaixoEsq', 'estufa']);
  });
});
