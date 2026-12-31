/* O tronco do nível principal, com a cintura, o pescoço e a cabeça: cabe em 5.200 triângulos e 1,1 vértice por triângulo, cada peça tem o osso, o material e as medidas da peça de mesmo nome do realista, sai fechada e virada para fora, e nenhuma casca fica solta.
 * ---
 * defeito: tronco do nível principal acima do teto, peça aberta ou do avesso, fora das medidas do realista, ou casca solta
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o nível principal do robô humanoide, aprovado pela pessoa em 2026-12-30
 * prova: procedural/familias/corpo-robo/realista-nivel-principal-tronco.test.mjs, casos "uma peça um décimo maior é achada" e "uma saída de ar levantada 4 mm é achada solta"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { arranjoDoRealista } from './realista-arranjo.js';
import { pecasSoltas } from './realista-conferencia.js';
import { ORCAMENTO_DO_PRINCIPAL } from './realista-nivel-principal.js';
import { tronco } from './realista-nivel-principal-tronco.js';
import { tronco as doRealista } from './realista-tronco.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
const arranjo = arranjoDoRealista(ficha), pecas = tronco(ficha, arranjo), realista = new Map(doRealista(ficha, arranjo).map((q) => [q.nome, q]));

const abertas = (q) => {
  const n = new Map();
  for (const f of q.faces) f.forEach((a, k) => { const id = `${a}:${f[(k + 1) % 3]}`; n.set(id, (n.get(id) ?? 0) + 1); });
  return [...n].filter(([id, v]) => v !== 1 || n.get(id.split(':').reverse().join(':')) !== 1).length;
};
const volume = ({ vertices: V, faces }) => faces.reduce((s, [a, b, c]) => {
  const [p, q, r] = [V[a], V[b], V[c]];
  return s + (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
}, 0);
const caixa = (q) => [Math.min, Math.max].flatMap((f) => [0, 1, 2].map((e) => f(...q.vertices.map((v) => v[e]))));
const desvio = (q) => Math.max(...caixa(q).map((x, i) => Math.abs(x - caixa(realista.get(q.nome))[i])));
/* os dois miolos são o enchimento escuro por dentro das cascas: ficam recuados de propósito */
const foraDaMedida = (lista, mm = 5) => lista.filter((q) => !q.nome.startsWith('miolo-') && desvio(q) > mm).map((q) => q.nome);
const mover = (q, f) => ({ ...q, vertices: q.vertices.map(f) });

describe('o tronco do nível principal', () => {
  it('cabe no teto da região', () => {
    const triangulos = pecas.reduce((s, q) => s + q.faces.length, 0);
    expect(triangulos).toBeLessThanOrEqual(ORCAMENTO_DO_PRINCIPAL.tronco);
    expect(pecas.reduce((s, q) => s + new Set(q.faces.flatMap((f, i) => f.map((v, k) => `${v}:${q.normais[i][k].map((x) => x.toFixed(4))}`))).size, 0)).toBeLessThanOrEqual(1.1 * triangulos);
  });

  it('tem cada peça no osso e no material do realista, fechada e virada para fora', () => {
    expect(pecas.filter((q) => realista.get(q.nome)?.osso !== q.osso || realista.get(q.nome)?.material !== q.material).map((q) => q.nome)).toEqual([]);
    expect(pecas.filter((q) => abertas(q) || volume(q) <= 0).map((q) => q.nome)).toEqual([]);
  });

  it('fica nas medidas do realista', () => {
    expect(foraDaMedida(pecas)).toEqual([]);
  });

  it('uma peça um décimo maior é achada', () => {
    const calota = pecas.find((q) => q.nome === 'calota'), [x0, y0, z0, x1, y1, z1] = caixa(calota), m = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
    expect(foraDaMedida([mover(calota, (v) => v.map((x, e) => m[e] + 1.1 * (x - m[e])))])).toEqual(['calota']);
  });

  it('não tem casca solta', () => {
    expect(pecasSoltas(pecas)).toEqual([]);
  });

  it('uma saída de ar levantada 4 mm é achada solta', () => {
    const erradas = pecas.map((q) => (q.nome === 'saida-de-ar.E' ? mover(q, ([x, y, z]) => [x, y, z - 4]) : q));
    expect(pecasSoltas(erradas).map((s) => s.peca)).toEqual(['saida-de-ar.E']);
  });
});
