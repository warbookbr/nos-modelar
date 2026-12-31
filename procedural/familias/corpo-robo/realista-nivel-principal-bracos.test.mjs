/* Os braços e as mãos do nível principal: cabem em 6.100 triângulos e 1,1 vértice por triângulo, cada peça é fechada e virada para fora, nenhuma casca fica solta no osso dela e cada falange tem peça.
 * ---
 * defeito: braço ou mão acima do teto, peça aberta ou do avesso, junta de dedo ou ponta solta, falange sem peça
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o nível principal do robô humanoide, aprovado pela pessoa em 2026-12-30
 * prova: procedural/familias/corpo-robo/realista-nivel-principal-bracos.test.mjs, caso "a ponta de um dedo afastada 4 mm é achada como solta"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { arranjoDoRealista } from './realista-arranjo.js';
import { pecasSoltas } from './realista-conferencia.js';
import { bracos } from './realista-nivel-principal-bracos.js';
import { ORCAMENTO_DO_PRINCIPAL, montarNivelPrincipal } from './realista-nivel-principal.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
const arranjo = arranjoDoRealista(ficha), pecas = bracos(ficha, arranjo), motores = montarNivelPrincipal(ficha).blocos.filter((q) => q.motor);

const abertas = (q) => {
  const n = new Map();
  for (const f of q.faces) f.forEach((a, k) => { const b = f[(k + 1) % 3]; n.set(`${a}:${b}`, (n.get(`${a}:${b}`) ?? 0) + 1); });
  return [...n].filter(([id, v]) => v !== 1 || n.get(id.split(':').reverse().join(':')) !== 1).length;
};
const volume = ({ vertices: V, faces }) => faces.reduce((s, [a, b, c]) => {
  const [p, q, r] = [V[a], V[b], V[c]];
  return s + (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
}, 0);
/* um vértice por canto de normal diferente, como o arquivo conta */
const vertices = (q) => new Set(q.faces.flatMap((f, i) => f.map((v, k) => `${v}:${q.normais[i][k].map((x) => x.toFixed(3))}`))).size;
/* as peças dos braços que ficam soltas, com os motores para prender o que se apoia neles */
const soltas = (lista) => { const meus = new Set(lista.map((q) => q.nome)); return pecasSoltas([...motores, ...lista]).filter((s) => meus.has(s.peca)).map((s) => s.peca); };

describe('os braços e as mãos do nível principal', () => {
  it('cabem no teto de triângulos e de vértices, fechados e virados para fora', () => {
    const triangulos = pecas.reduce((s, q) => s + q.faces.length, 0);
    expect(triangulos).toBeLessThanOrEqual(ORCAMENTO_DO_PRINCIPAL.bracos);
    expect(pecas.reduce((s, q) => s + vertices(q), 0)).toBeLessThanOrEqual(1.1 * triangulos);
    expect(pecas.filter((q) => abertas(q) || volume(q) <= 0).map((q) => q.nome)).toEqual([]);
  });

  it('têm a palma e uma peça em cada falange, e nenhuma casca solta', () => {
    for (const lado of ['E', 'D']) {
      expect(pecas.find((q) => q.nome === `mao.${lado}`)?.osso).toBe(`mao.${lado}`);
      for (const dedo of ['indicador', 'medio', 'anelar', 'minimo', 'polegar']) for (const n of [1, 2, 3]) expect(pecas.some((q) => q.osso === `${dedo}-${n}.${lado}`)).toBe(true);
    }
    expect(soltas(pecas)).toEqual([]);
  });

  it('a ponta de um dedo afastada 4 mm é achada como solta', () => {
    const plantado = pecas.map((q) => (q.nome === 'medio-3-ponta.E' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x, y - 4, z]) } : q));
    /* solta a ponta ou o tambor, o que tiver menos triângulos dos dois */
    expect(soltas(plantado).filter((n) => n.startsWith('medio-3'))).not.toEqual([]);
  });
});
