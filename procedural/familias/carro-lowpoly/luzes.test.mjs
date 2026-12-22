/* As luzes e o aro do carro low poly (`detalhes.js`, `contornos.js`), pedidos pelo crítico da rodada 6 do carro de base: as escolhas
   `farois`, `lanternas` e `aro` do contrato, com o padrão no carro de antes. Com elas, a lataria acima do para-choque afunila no canto
   como a folha de cima desenha, e cada farol, a grade, cada lanterna e cada calota enchem um recorte rente; cada peça fica a até 5 mm da
   camada de mesmo nome das folhas frontal, traseira, lateral e superior, e a medida acusa a camada deslocada. No carro de base e nos
   cinco perfis, com o para-choque como peça e o vinco, a carroceria e cada peça saem fechadas, sem volume comum entre elas nem com as
   rodas, sem degrau, abaixo do teto de triângulos, com a sombra da carroceria igual à do carro sem luzes e as faces finas sem subir. O
   corte oblíquo do afunilamento deixa vértices na reta do corte, que `tirarColineares` tira.
 * ---
 * defeito: a escolha cujo padrão muda o carro de antes, a luz fora da camada da folha (a camada deslocada 8 mm, que a medida acusa), a
 *   luz aberta, dentro da carroceria ou do pneu (o farol 5 mm para dentro, que o volume comum acusa), a sombra que muda com as luzes, o
 *   degrau no afunilamento, o carro acima do teto de triângulos, as faces finas que sobem e o vértice colinear que fica na aresta entre
 *   duas faces planas
 * escopo: [procedural/familias/carro-lowpoly/detalhes.js, procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/solido.js, procedural/familias/carro-lowpoly/composicoes.js, procedural/familias/carro-lowpoly/derivar.js, procedural/familias/carro-lowpoly/extensao.js, procedural/familias/carro-lowpoly/familia.json, procedural/pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs]
 * camada: rapido
 * teto: 12
 * origem: as luzes e o aro do carro de base, os pontos do crítico da rodada 6 e a escolha da pessoa (opção A), 2026-12-20
 * prova: procedural/familias/carro-lowpoly/luzes.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { LIMITES } from '../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { conferenciaDasLuzes, conferenciaDosVidros, degrausDe, facesEstreitas, referenciaDaFamilia, trechosDasLuzes, trechosDasLuzesDaFamilia } from '../../pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs';
import { manifoldCarregada } from '../../nucleo/manifold.js';
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
import { ESCOLHAS } from './contornos.js';
import { CONTRATO_LIDO, carroLowpoly } from './index.js';
import { carroDeAntes } from './opcoes-de-antes.js';
import { tirarColineares } from './solido.js';

const PERFIS = Object.keys(CONTRATO_LIDO.perfis);
/* as escolhas da peça, fechadas pela pessoa, com a camada de detalhes dela */
const DA_PECA = { ombro: 'simples', teto: 'plano-sem-chanfro', portaMalas: 'tampa-no-pe', topoDoParaBrisa: 'nas-janelas', topoDoVidroTraseiro: 'nas-janelas', paraChoque: 'peca', fresta: 'vinco' };
const LUZES = { farois: 'dois-retangulares', lanternas: 'nos-cantos', aro: 'calota' };
/* as faces finas da carroceria da peça sem as luzes, e o teto de triângulos do pior canto da matriz (plano 2) */
const FINAS_DA_PECA = 2;
const TETO_DE_TRIANGULOS = 2000;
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
/* a linha com a segunda coordenada (y nas vistas de frente e de lado, x na de cima) deslocada */
const desloca = (linha, d) => linha.map(([u, v]) => [u, v + d]);
const desvios = (r) => Object.values(r.luzes).flatMap((porCamada) => Object.values(porCamada).flatMap((porPeca) => Object.values(porPeca)));

/* Um cubo de 10 mm com um vértice no meio da aresta entre a face de cima e a da frente, que as duas usam; triângulos virados para fora. */
function cuboComVertice(meio) {
  const vertices = [[0, 0, 0], [10, 0, 0], [10, 10, 0], [0, 10, 0], [0, 0, 10], [10, 0, 10], [10, 10, 10], [0, 10, 10], meio];
  const porFace = [
    [[0, 1, 5], [0, 5, 4]], [[0, 1, 2], [0, 2, 3]], [[0, 3, 7], [0, 7, 4]], [[1, 2, 6], [1, 6, 5]],
    [[4, 5, 6], [4, 6, 8], [4, 8, 7]], [[3, 2, 6], [3, 6, 8], [3, 8, 7]],
  ];
  const triangulos = [];
  const faceDoTriangulo = [];
  porFace.forEach((tris, f) => tris.forEach((t) => {
    const [a, b, c] = t.map((k) => vertices[k]);
    const n = cruz(sub(a, b), sub(a, c));
    const fora = [0, 1, 2].reduce((soma, e) => soma + n[e] * ((a[e] + b[e] + c[e]) / 3 - 5), 0);
    triangulos.push(fora >= 0 ? t : [t[0], t[2], t[1]]);
    faceDoTriangulo.push(f);
  }));
  return { vertices, triangulos, faceDoTriangulo };
}
const arestasAbertas = (triangulos) => {
  const conta = new Map();
  for (const t of triangulos) t.forEach((a, j) => { const b = t[(j + 1) % 3]; conta.set(`${a},${b}`, (conta.get(`${a},${b}`) ?? 0) + 1); });
  return [...conta.keys()].filter((k) => { const [a, b] = k.split(','); return conta.get(k) !== 1 || conta.get(`${b},${a}`) !== 1; }).length;
};

describe('as luzes e o aro do carro low poly', () => {
  it('são três escolhas do contrato, com o padrão no carro de base: com as luzes e a calota, a mesma malha; sem elas, o carro de antes', () => {
    for (const [escolha, padrao] of [['farois', 'dois-retangulares'], ['lanternas', 'nos-cantos'], ['aro', 'calota']]) {
      expect(CONTRATO_LIDO.parametros[escolha], escolha).toMatchObject({ tipo: 'escolha', opcoes: [...ESCOLHAS[escolha]], padrao });
    }
    const hoje = carroDeAntes(DA_PECA);
    expect(carroLowpoly({ ...DA_PECA, ...LUZES }).impressao).toBe(carroLowpoly(DA_PECA).impressao);
    for (const parte of ['farois', 'grade', 'lanternas', 'calotas']) expect(hoje[parte], parte).toEqual({});
    /* defeito plantado: cada opção com forma muda a malha */
    for (const tabela of [{ farois: 'dois-retangulares' }, { lanternas: 'nos-cantos' }, { aro: 'calota' }]) {
      expect(carroDeAntes({ ...DA_PECA, ...tabela }).impressao, JSON.stringify(tabela)).not.toBe(hoje.impressao);
    }
  });

  it('cada luz e cada calota ficam a até 5 mm da camada das folhas da peça, e a medida acusa a camada deslocada 8 mm', () => {
    const s = carroDeAntes({ ...DA_PECA, ...LUZES });
    const trechos = trechosDasLuzes(s);
    expect(Object.keys(trechos.frontal).sort()).toEqual(['farolDir', 'farolEsq', 'grade']);
    expect(Object.keys(trechos.traseira).sort()).toEqual(['lanternaDir', 'lanternaEsq']);
    expect(Object.keys(trechos.lateral).sort()).toEqual(['calotaDianteira', 'calotaTraseira', 'farolEsq', 'lanternaEsq']);
    expect(Object.keys(trechos.superior).length).toBe(4);
    const r = conferenciaDasLuzes(s, { trechos });
    expect(r.ok).toBe(true);
    expect(Math.max(...desvios(r))).toBeLessThanOrEqual(LIMITES.trecho);
    /* as mesmas linhas pelo esqueleto da família coincidem com o sólido */
    expect(conferenciaDasLuzes(s, { trechos: trechosDasLuzesDaFamilia(s) }).ok).toBe(true);
    /* defeito plantado: cada camada de cada folha 8 mm deslocada; a medida dela sai do gate */
    for (const [folha, camadas] of Object.entries(trechos)) {
      for (const [camada, linha] of Object.entries(camadas)) {
        const plantada = conferenciaDasLuzes(s, { trechos: { ...trechos, [folha]: { ...camadas, [camada]: desloca(linha, 8) } } });
        expect(plantada.ok, `${folha} ${camada}`).toBe(false);
        expect(Math.min(...Object.values(plantada.luzes[folha][camada])), `${folha} ${camada}`).toBeGreaterThan(LIMITES.trecho);
      }
    }
    /* sem luzes não há o que medir */
    expect(conferenciaDasLuzes(carroDeAntes(DA_PECA)).luzes).toEqual({});
  });

  it('no carro de base e nos cinco perfis, as luzes e a calota passam nas guardas, com a sombra de antes e as faces finas sem subir', () => {
    const wasm = manifoldCarregada();
    const manifold = ({ vertices, triangulos }) => new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(vertices.flat()), triVerts: Uint32Array.from(triangulos.flat()) }));
    const comum = (a, b) => { const c = wasm.Manifold.intersection(a, b); const v = c.volume(); c.delete(); return v; };
    expect(finos(carroDeAntes(DA_PECA).carroceria)).toBe(FINAS_DA_PECA);
    for (const perfil of PERFIS) {
      const antes = carroDeAntes({ perfil, ...DA_PECA });
      const s = carroDeAntes({ perfil, ...DA_PECA, ...LUZES });
      expect(s.carroceria.fechado, perfil).toBe(true);
      expect(s.numeroDeTriangulos, perfil).toBeLessThanOrEqual(TETO_DE_TRIANGULOS);
      expect(Object.keys(s.farois).sort(), perfil).toEqual(['farolDir', 'farolEsq']);
      expect(Object.keys(s.grade), perfil).toEqual(['grade']);
      expect(Object.keys(s.lanternas).sort(), perfil).toEqual(['lanternaDir', 'lanternaEsq']);
      expect(Object.keys(s.calotas).length, perfil).toBe(4);
      /* a sombra da carroceria com as luzes no lugar é a do carro sem elas, que as folhas já conferem */
      expect(s.carroceria.projecoes, perfil).toEqual(antes.carroceria.projecoes);
      const luzes = { ...s.farois, ...s.grade, ...s.lanternas };
      const detalhes = { ...s.paraChoques, ...s.frestas, ...luzes };
      expect(degrausDe(facesEstreitas(s.carroceria, { referencia: referenciaDaFamilia(s), vidros: { ...s.vidros, ...detalhes } })), perfil).toEqual([]);
      expect(conferenciaDasLuzes(s, { trechos: trechosDasLuzesDaFamilia(s) }).ok, perfil).toBe(true);
      for (const [nome, v] of Object.entries(conferenciaDosVidros(s))) {
        expect(v.volumeComum, `${perfil} ${nome}`).toBeLessThanOrEqual(RAZAO_DO_VOLUME_COMUM * volume(s.vidros[nome]));
      }
      const carroceria = manifold(s.carroceria);
      const rodas = Object.values(s.rodas).map(manifold);
      for (const [nome, d] of Object.entries({ ...luzes, ...s.calotas })) {
        expect(d.fechado, `${perfil} ${nome}`).toBe(true);
        const m = manifold(d);
        expect(comum(carroceria, m), `${perfil} ${nome}`).toBeLessThanOrEqual(RAZAO_DO_VOLUME_COMUM * volume(d));
        for (const r of rodas) expect(comum(r, m), `${perfil} ${nome}`).toBeLessThanOrEqual(RAZAO_DO_VOLUME_COMUM * volume(d));
        m.delete();
      }
      for (const [nome, d] of Object.entries(s.paraChoques)) {
        const m = manifold(d);
        for (const outro of Object.values({ ...luzes, ...s.calotas })) {
          const mo = manifold(outro);
          expect(comum(m, mo), `${perfil} ${nome}`).toBeLessThanOrEqual(RAZAO_DO_VOLUME_COMUM * volume(outro));
          mo.delete();
        }
        m.delete();
      }
      if (perfil === 'base') {
        expect(finos(s.carroceria)).toBeLessThanOrEqual(FINAS_DA_PECA);
        /* defeito plantado: o farol 5 mm para dentro da face tem volume comum com a carroceria */
        const farol = s.farois.farolEsq;
        const dentro = manifold({ ...farol, vertices: farol.vertices.map(([x, y, z]) => [x, y, z - 5]) });
        expect(comum(carroceria, dentro)).toBeGreaterThan(100 * RAZAO_DO_VOLUME_COMUM * volume(farol));
        dentro.delete();
      }
      for (const r of rodas) r.delete();
      carroceria.delete();
    }
  });

  it('tirarColineares tira o vértice no meio da aresta entre duas faces planas, e deixa o que não está na reta ou não toca face marcada', () => {
    const cubo = cuboComVertice([5, 10, 10]);
    expect(cubo.triangulos).toHaveLength(14);
    expect(arestasAbertas(cubo.triangulos)).toBe(0);
    const limpo = tirarColineares(cubo.vertices, cubo.triangulos, cubo.faceDoTriangulo, (f) => f === 4);
    expect(limpo.vertices).toHaveLength(8);
    expect(limpo.triangulos).toHaveLength(12);
    expect(limpo.faceDoTriangulo).toHaveLength(12);
    expect(arestasAbertas(limpo.triangulos)).toBe(0);
    expect(volume(limpo)).toBeCloseTo(1000, 6);
    /* defeitos plantados: sem face marcada, e com o vértice fora da reta (a face de cima e a da frente deixam de ser planas), fica */
    expect(tirarColineares(cubo.vertices, cubo.triangulos, cubo.faceDoTriangulo, () => false).triangulos).toHaveLength(14);
    const torto = cuboComVertice([5, 10.5, 10.5]);
    expect(tirarColineares(torto.vertices, torto.triangulos, torto.faceDoTriangulo, () => true).triangulos).toHaveLength(14);
  });
});
