/* A carcaça lisa do nível realista: veste os mesmos ossos da de placas, fecha cada peça dentro da cota e deixa o disco do quadril à vista na volta inteira.
 * ---
 * defeito: carcaça que muda osso ou motor comum, peça aberta, do avesso ou fora da cota, disco do quadril afundado na coxa, friso de tampa coberto em parte, beirada da cava facetada, miolo por cima da gola, peça da cintura solta
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a carcaça lisa pedida pela pessoa em 2026-12-31, no plano do robô humanoide; o anel afundado e o cabo solto saíram na primeira montagem e só o desenho os mostrou
 * prova: procedural/familias/corpo-robo/realista-lisa.test.mjs, caso "o anel do disco aparece na volta inteira, e 1,5 mm mais fundo ele some em parte"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ORCAMENTO } from './realista-arranjo.js';
import { beiradasFacetadas, frisosCobertos, mioloPelaGola, pecasSoltas, quebraDaAresta, vaosNasEmendas } from './realista-conferencia.js';
import { PARTES_LISAS } from './realista-lisa.js';
import { mover } from './realista-solidos.js';
import { foraDoVolume, montarRealista } from './realista.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
const robo = montarRealista(ficha, { carcaca: 'lisa' }), placas = montarRealista(ficha, { carcaca: 'placas' });
const com = (nome, d) => robo.blocos.map((q) => (q.nome === nome ? { ...q, ...mover(q, d) } : q));
const abertas = (q) => {
  const n = new Map();
  for (const f of q.faces) f.forEach((a, k) => { const b = f[(k + 1) % 3]; n.set(`${a}:${b}`, (n.get(`${a}:${b}`) ?? 0) + 1); });
  return [...n].filter(([id, v]) => v !== 1 || n.get(id.split(':').reverse().join(':')) !== 1).length;
};
const volume = ({ vertices: V, faces }) => faces.reduce((s, [a, b, c]) => {
  const [p, q, r] = [V[a], V[b], V[c]];
  return s + (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
}, 0);
/* o z mais à frente da peça na reta (x, y) */
const frenteEm = (q, x, y) => q.faces.reduce((z, f) => {
  const [a, b, c] = f.map((i) => q.vertices[i]), d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
  if (Math.abs(d) < 1e-9) return z;
  const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d;
  return u < 0 || v < 0 || u + v > 1 ? z : Math.max(z, u * a[2] + v * b[2] + (1 - u - v) * c[2]);
}, -Infinity);
/* em quantos dos vértices da frente do anel a coxa o cobre */
const cobertos = (pecas) => {
  const anel = pecas.find((q) => q.nome === 'aro-da-tampa-do-quadril.E'), coxa = pecas.find((q) => q.nome === 'quadril.E'), z = Math.max(...anel.vertices.map((v) => v[2]));
  const daFrente = anel.vertices.filter((v) => v[2] > z - 1e-6);
  expect(daFrente.length).toBeGreaterThan(20);
  return daFrente.filter(([x, y]) => frenteEm(coxa, x, y) > z).length;
};

describe('a carcaça lisa', () => {
  it('veste os mesmos ossos, com os mesmos eixos de motor; só os quatro dedos têm direção própria, e o nome errado é recusado', () => {
    /* dos quatro dedos muda só para onde apontam: nome, pai e limite são os mesmos, na mesma ordem */
    const deDedo = (o) => /^(indicador|medio|anelar|minimo)-/.test(o.nome), contrato = (r) => ({ ...r.motores, ossos: r.motores.ossos.map((o) => (deDedo(o) ? { nome: o.nome, pai: o.pai, limites: o.limites } : o)) });
    expect(contrato(robo)).toEqual(contrato(placas));
    const eixos = (r) => r.blocos.filter((q) => q.motor).map((q) => [q.nome, q.osso, q.motor.eixo, q.motor.centro]);
    expect(eixos(robo)).toEqual(eixos(placas));
    expect(() => montarRealista(ficha, { carcaca: 'liza' })).toThrow(/carcaça desconhecida "liza"/);
  });

  it('tem peças fechadas e para fora, cada parte na cota e na caixa do osso dela', () => {
    expect(new Set(robo.blocos.map((q) => q.nome)).size).toBe(robo.blocos.length);
    expect(robo.blocos.filter((q) => abertas(q) || volume(q) <= 0).map((q) => q.nome)).toEqual([]);
    for (const [nome, parte] of Object.entries(PARTES_LISAS)) {
      const pecas = parte(ficha, robo.arranjo);
      expect(pecas.reduce((s, q) => s + q.faces.length, 0), nome).toBeLessThanOrEqual(ORCAMENTO[nome]);
      expect(foraDoVolume(ficha, robo.arranjo, nome, pecas), nome).toEqual([]);
    }
  });

  it('o anel do disco aparece na volta inteira, e 1,5 mm mais fundo ele some em parte', () => {
    expect(cobertos(robo.blocos)).toBe(0);
    expect(cobertos(com('aro-da-tampa-do-quadril.E', [0, 0, -1.5]))).toBeGreaterThan(0);
  });

  it('o friso de cada tampa redonda aparece na volta inteira, e o do ombro 0,6 mm mais fundo é coberto', () => {
    expect(frisosCobertos(robo.blocos)).toEqual([]);
    expect(frisosCobertos(com('aro-da-tampa-do-ombro-frente.E', [0, 0, -0.6])).map((x) => x.peca)).toEqual(['aro-da-tampa-do-ombro-frente.E']);
  });

  it('a beirada do peito e das costas corre sem quebra e a gola cobre o miolo; um ponto da cava 4 mm para fora e o miolo 25 mm mais alto são achados', () => {
    expect(beiradasFacetadas(robo)).toEqual([]);
    expect(mioloPelaGola(robo.blocos)).toBe(0);
    const o = robo.arranjo.p.ombro, costas = robo.blocos.find((q) => q.nome === 'costas'), { em } = quebraDaAresta(costas, { onde: (v) => Math.abs(v[1] - o) < 40 && Math.abs(v[2]) > 10 });
    const torta = { ...costas, vertices: costas.vertices.map((v) => (Math.hypot(...v.map((x, e) => x - em[e])) < 1e-3 ? [v[0] + 4 * Math.sign(v[0]), v[1], v[2]] : v)) };
    expect(beiradasFacetadas({ ...robo, blocos: [torta] }).map((x) => x.peca)).toEqual(['costas']);
    expect(mioloPelaGola(com('miolo-do-peito', [0, 25, 0]))).toBeGreaterThan(0.5);
  });

  it('nada fica solto nem deixa ver através, e o travessão da cintura 140 mm fora do lugar é achado', () => {
    expect(vaosNasEmendas(robo).filter((v) => v.vazados)).toEqual([]);
    const doTronco = (pecas) => pecas.filter((q) => q.osso === 'tronco' || q.osso === 'bacia');
    expect(pecasSoltas(doTronco(robo.blocos))).toEqual([]);
    expect(pecasSoltas(doTronco(com('travessao-da-cintura', [0, 0, 140]))).map((x) => x.peca)).toContain('travessao-da-cintura');
  });
});
