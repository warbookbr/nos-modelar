/* A bacia, as pernas e os pés do nível principal: até 5.700 triângulos e 1,1 vértice por triângulo, peças fechadas e viradas para fora, dentro da caixa do osso, sem casca solta, com a sola no chão e sem vão no quadril nem sob o motor de girar a coxa; o contato nos oito movimentos fica com o teste do nível inteiro.
 * ---
 * defeito: região acima do teto, peça aberta ou do avesso, casca solta, sola fora do chão, vão que deixa ver através do quadril, contorno que fura a tampa
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o nível principal do robô humanoide, aprovado pela pessoa em 2026-12-30
 * prova: procedural/familias/corpo-robo/realista-nivel-principal-pernas.test.mjs, caso "sem os aros da bacia o vão do quadril é achado"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contornosQueFuram, pecasSoltas, vaosNasEmendas } from './realista-conferencia.js';
import { ORCAMENTO_DO_PRINCIPAL, montarNivelPrincipal } from './realista-nivel-principal.js';
import { pernas } from './realista-nivel-principal-pernas.js';
import { foraDoVolume, verticesDoExportado } from './realista.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
const robo = montarNivelPrincipal(ficha), pecas = pernas(ficha, robo.arranjo), nomes = new Set(pecas.map((q) => q.nome));
const triangulos = pecas.reduce((s, q) => s + q.faces.length, 0);
/* as arestas sem a par no sentido contrário */
const abertas = (q) => {
  const n = new Map();
  for (const f of q.faces) f.forEach((a, k) => { const b = f[(k + 1) % 3]; n.set(`${a}:${b}`, (n.get(`${a}:${b}`) ?? 0) + 1); });
  return [...n].filter(([id, v]) => v !== 1 || n.get(id.split(':').reverse().join(':')) !== 1).length;
};
const volume = ({ vertices: V, faces }) => faces.reduce((s, [a, b, c]) => { const [p, q, r] = [V[a], V[b], V[c]]; return s + (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6; }, 0);
const vazados = (lista) => vaosNasEmendas(robo, { pecas: lista }).filter((v) => /^(quadril|coxa)/.test(v.nome)).reduce((s, v) => s + v.vazados, 0);

describe('as pernas do nível principal', () => {
  it('cabem no teto da região', () => {
    expect(triangulos).toBeLessThanOrEqual(ORCAMENTO_DO_PRINCIPAL.pernas);
    expect(verticesDoExportado(pecas)).toBeLessThanOrEqual(1.1 * triangulos);
  });
  it('têm peças fechadas, viradas para fora e dentro da caixa do osso', () => {
    expect(pecas.filter((q) => abertas(q) || volume(q) <= 0).map((q) => q.nome)).toEqual([]);
    expect(foraDoVolume(ficha, robo.arranjo, 'pernas', pecas)).toEqual([]);
  });
  it('não têm casca solta e apoiam a sola no chão', () => {
    expect(pecasSoltas(robo.blocos).filter((s) => nomes.has(s.peca))).toEqual([]);
    for (const lado of ['E', 'D']) expect(Math.min(...pecas.find((q) => q.nome === `sola.${lado}`).vertices.map((v) => v[1]))).toBeCloseTo(0, 6);
  });
  it('não têm contorno que fura a tampa que emoldura', () => {
    expect(contornosQueFuram(robo.blocos)).toEqual([]);
  });
  it('o contorno da tampa da coxa 1,3 mm para fora é achado', () => {
    const blocos = robo.blocos.map((q) => (q.nome === 'contorno-da-tampa-da-coxa.E' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x + 1.3, y, z]) } : q));
    expect(contornosQueFuram(blocos).map((q) => q.peca)).toEqual(['contorno-da-tampa-da-coxa.E']);
  });
  it('não deixam ver através do quadril', () => {
    expect(vazados(robo.blocos)).toBe(0);
  });
  it('sem os aros da bacia o vão do quadril é achado', () => {
    expect(vazados(robo.blocos.filter((q) => !/^(aros-dos-motores|flange-do-quadril)/.test(q.nome)))).toBeGreaterThan(0);
  });
});
