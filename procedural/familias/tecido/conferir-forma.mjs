/* conferir-forma.mjs — a conferência de um pano pronto, usada pelos testes da família: malha fechada, para fora, sem cruzar, fora do móvel,
   dentro do teto e, quando há impressão, os mesmos bits. A impressão foi tirada no Windows e o CI a confere no Linux. */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { facesQueSeAtravessam } from './queda.js';
import { NIVEIS, vestir } from './vestir.js';

const pronto = (nome) => JSON.parse(readFileSync(new URL(`../../../tools/fixtures/tecido/${nome}.json`, import.meta.url), 'utf8'));

/* cada aresta orientada tem a oposta: a malha é fechada e as faces olham para o mesmo lado */
function fechada({ faces }) {
  const arestas = new Map(); for (const f of faces) for (let i = 0; i < 3; i += 1) { const k = `${f[i]},${f[(i + 1) % 3]}`; arestas.set(k, (arestas.get(k) ?? 0) + 1); }
  return [...arestas].every(([k, n]) => n === 1 && arestas.get(k.split(',').reverse().join(',')) === 1);
}
const volume = ({ vertices: V, faces }) => faces.reduce((s, [a, b, c]) => s + (V[a][0] * (V[b][1] * V[c][2] - V[b][2] * V[c][1]) - V[a][1] * (V[b][0] * V[c][2] - V[b][2] * V[c][0]) + V[a][2] * (V[b][0] * V[c][1] - V[b][1] * V[c][0])) / 6, 0);

/** A conferência que vale para todo modo: fechada, para fora, sem se cruzar e dentro do teto. */
export function conferirMalha(r, teto) {
  expect(fechada(r)).toBe(true); expect(volume(r)).toBeGreaterThan(0); expect(facesQueSeAtravessam(r)).toEqual([]); expect(r.faces.length).toBeLessThanOrEqual(teto);
}

export function conferirForma(nome, impressao = null) {
  it(`${nome}: fechado, para fora, sem cruzar, fora do móvel${impressao ? ' e com os mesmos bits em qualquer máquina' : ''}`, () => {
    const pedido = pronto(nome); const r = vestir(pedido);
    conferirMalha(r, pedido.triangulos ?? NIVEIS.medio.triangulos); expect(r.medidas.dentroMm).toBeLessThanOrEqual(1);
    if (pedido.movel.parede) expect(Math.max(...r.vertices.map((v) => Math.abs(v[0])))).toBeLessThanOrEqual(pedido.movel.parede + 0.5);
    if (impressao) expect(createHash('sha256').update(JSON.stringify({ vertices: r.vertices, faces: r.faces })).digest('hex')).toBe(impressao);
  });
}
