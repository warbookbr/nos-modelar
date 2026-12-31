/* A carcaça lisa do nível realista: veste os mesmos ossos da de placas, fecha cada peça dentro da cota, não atravessa a vizinha agachada nem pegando a caixa, e deixa o disco do quadril à vista na volta inteira.
 * ---
 * defeito: carcaça que muda osso ou motor comum, peça aberta, do avesso ou fora da cota, coxa que entra na bacia ou nos dedos, disco do quadril afundado na coxa, peça da cintura solta
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a carcaça lisa pedida pela pessoa em 2026-12-31, no plano do robô humanoide; o anel afundado e o cabo solto saíram na primeira montagem e só o desenho os mostrou
 * prova: procedural/familias/corpo-robo/realista-lisa.test.mjs, caso "o anel do disco aparece na volta inteira, e 1,5 mm mais fundo ele some em parte"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ORCAMENTO } from './realista-arranjo.js';
import { pecasSoltas, vaosNasEmendas } from './realista-conferencia.js';
import { PARTES_LISAS } from './realista-lisa.js';
import { mover } from './realista-solidos.js';
import { contatoDoRealista, foraDoVolume, medirRealista, montarRealista } from './realista.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
const robo = montarRealista(ficha, { carcaca: 'lisa' }), placas = montarRealista(ficha);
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
/* as do peito ficam em `realista-lisa-peito.test.mjs`, e as da cabeça, em `realista-lisa-cabeca.test.mjs` */
const DO_PEITO = /^(miolo-do-peito|peito|costas|gola|colar-do-ombro|(painel|tomadas|luzes)-do-flanco|tampas-das-tomadas|saida-de-ar|(vao|tampa|puxador|luz)-da-bateria|moldura-do-sensor|sensor-do-peito)(\.[ED])?$/;
/* as peças que mudaram e as que chegam perto delas; o robô inteiro se mede por `npm run robo -- realista medir --carcaca=lisa` */
const novas = new Set(robo.blocos.map((q) => q.nome)), antigas = new Map(placas.blocos.map((q) => [q.nome, JSON.stringify(q.vertices)]));
const mudou = new Set([...novas].filter((n) => !DO_PEITO.test(n) && antigas.get(n) !== JSON.stringify(robo.blocos.find((q) => q.nome === n).vertices)));
const daRegiao = (pecas) => pecas.filter((q) => (mudou.has(q.nome) && !/^(cabeca|pescoco)$/.test(q.osso)) || /^(canela|bacia|quadril-inclinar|mao|(indicador|medio|anelar|minimo|polegar)-\d)(\.[ED])?$/.test(q.osso));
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
  it('veste os mesmos ossos, com os mesmos eixos de motor, e o nome errado é recusado', () => {
    expect(robo.motores).toEqual(placas.motores);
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

  it('pegar passa nas medidas, e nem nele nem ao agachar uma peça entra noutra, e a coxa 4 mm para dentro bate', () => {
    /* o pegar é o que deixa o peso mais perto da borda dos pés */
    expect(medirRealista(robo, robo.movimentos.find((m) => m.id === 'pegar')).recusas).toEqual([]);
    expect(contatoDoRealista(robo, { quadros: 3, parte: [1, 3], movimentos: ['agachar', 'pegar'], pecas: daRegiao(robo.blocos) })).toEqual([]);
    expect(contatoDoRealista(robo, { quadros: 1, movimentos: ['parado'], pecas: daRegiao(com('quadril.E', [-4, 0, 0])) }).flatMap((x) => [x.a, x.b])).toContain('quadril.E');
  });

  it('o anel do disco aparece na volta inteira, e 1,5 mm mais fundo ele some em parte', () => {
    expect(cobertos(robo.blocos)).toBe(0);
    expect(cobertos(com('aro-da-tampa-do-quadril.E', [0, 0, -1.5]))).toBeGreaterThan(0);
  });

  it('nada fica solto nem deixa ver através, e o travessão da cintura 140 mm fora do lugar é achado', () => {
    expect(vaosNasEmendas(robo).filter((v) => v.vazados)).toEqual([]);
    const doTronco = (pecas) => pecas.filter((q) => q.osso === 'tronco' || q.osso === 'bacia');
    expect(pecasSoltas(doTronco(robo.blocos))).toEqual([]);
    expect(pecasSoltas(doTronco(com('travessao-da-cintura', [0, 0, 140]))).map((x) => x.peca)).toContain('travessao-da-cintura');
  });
});
