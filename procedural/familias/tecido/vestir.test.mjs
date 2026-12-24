/* O pano que cai: as formas certas passam nos limites medidos por fora, e cada limite recusa a forma errada dele.
 * ---
 * defeito: pano que entra no móvel ou cruza com ele mesmo sem recusa, malha aberta, resultado que muda ao repetir, teto de triângulos
 *   ultrapassado, ou ajuste feito sem ser dito
 * escopo: [procedural/familias/tecido/queda.js, procedural/familias/tecido/vestir.js]
 * camada: rapido
 * teto: 12
 * origem: fatia 2 do plano de tecido, 2026-12-24
 * prova: procedural/familias/tecido/vestir.test.mjs
 * --- */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { distanciaAoApoio, facesQueSeAtravessam, panoQueCai, prepararApoio } from './queda.js';
import { NIVEIS, vestir } from './vestir.js';

const pronto = (nome) => JSON.parse(readFileSync(new URL(`../../../tools/fixtures/tecido/${nome}.json`, import.meta.url), 'utf8'));
const mesa = pronto('mesa');

/* cada aresta orientada tem a oposta: a malha é fechada e as faces olham para o mesmo lado */
function fechada({ faces }) {
  const arestas = new Map(); for (const f of faces) for (let i = 0; i < 3; i += 1) { const k = `${f[i]},${f[(i + 1) % 3]}`; arestas.set(k, (arestas.get(k) ?? 0) + 1); }
  return [...arestas].every(([k, n]) => n === 1 && arestas.get(k.split(',').reverse().join(',')) === 1);
}
const volume = ({ vertices: V, faces }) => faces.reduce((s, [a, b, c]) => s + (V[a][0] * (V[b][1] * V[c][2] - V[b][2] * V[c][1]) - V[a][1] * (V[b][0] * V[c][2] - V[b][2] * V[c][0]) + V[a][2] * (V[b][0] * V[c][1] - V[b][1] * V[c][0])) / 6, 0);

describe('vestir', () => {
  for (const nome of ['mesa', 'banco', 'lencol-na-dobra', 'cobertor-do-leito']) it(`${nome}: fechado, para fora, sem cruzar e fora do móvel`, () => {
    const pedido = pronto(nome); const r = vestir(pedido);
    expect(fechada(r)).toBe(true); expect(volume(r)).toBeGreaterThan(0); expect(facesQueSeAtravessam(r)).toEqual([]);
    expect(r.faces.length).toBeLessThanOrEqual(pedido.triangulos ?? NIVEIS.medio.triangulos); expect(r.medidas.dentroMm).toBeLessThanOrEqual(1);
    if (pedido.movel.parede) expect(Math.max(...r.vertices.map((v) => Math.abs(v[0])))).toBeLessThanOrEqual(pedido.movel.parede + 0.5);
  });

  it('a mesma entrada dá os mesmos bits, e o pano pende abaixo do tampo', () => {
    const [a, b] = [vestir(mesa), vestir(mesa)]; expect(JSON.stringify(a)).toBe(JSON.stringify(b)); expect(Math.min(...a.vertices.map((v) => v[1]))).toBeLessThan(600);
  });

  /* a impressão foi tirada no Windows e o CI a confere no Linux; muda só quando a queda muda de propósito */
  for (const [nome, impressao] of [['mesa', '128ca199de4fd4e9b755b373b97761595eacf798255851403eb1effc4bdbd381'], ['cobertor-do-leito', '45629cd903c013ea88f8ef72a65e9d8216ccada33d7bf8730b57a37e8506a739']]) it(`${nome}: os mesmos bits em qualquer máquina`, () => {
    const { vertices, faces } = vestir(pronto(nome)); expect(createHash('sha256').update(JSON.stringify({ vertices, faces })).digest('hex')).toBe(impressao);
  });

  it('o nível muda a quantidade de triângulos, e o número pedido manda no nível', () => {
    const n = (p) => vestir({ ...mesa, ...p }).faces.length; const simples = n({ nivel: 'simples' });
    expect(simples).toBeLessThanOrEqual(300); expect(n({ nivel: 'medio' })).toBeGreaterThan(simples); expect(n({ triangulos: 340 })).toBeLessThanOrEqual(340);
  });

  it('as dobras que não cabem descem, e o ajuste é dito', () => {
    const r = vestir({ ...mesa, pano: { ...mesa.pano, dobras: 9 } }); expect(r.ajustes[0]).toMatch(/dobras desceram de 9 para \d/); expect(vestir(mesa).ajustes).toEqual([]);
  });

  it('recusa dizendo o que recebeu: campo, nível, teto e parede', () => {
    expect(() => vestir({ ...mesa, cor: 1 })).toThrow(/não tem o campo 'cor'/); expect(() => vestir({ ...mesa, nivel: 'alto' })).toThrow(/'alto' não existe/);
    expect(() => vestir({ ...mesa, triangulos: 40 })).toThrow(/teto de 40/); expect(() => vestir({ ...mesa, movel: { ...mesa.movel, parede: 503 } })).toThrow(/há 3 mm/);
    expect(() => vestir({ ...mesa, movel: { ...mesa.movel, largura: -1 } })).toThrow(/movel.largura recebeu -1/);
  });
});

describe('as réguas acusam o defeito plantado', () => {
  const apoio = { perfil: [[-400, 750], [400, 750]], grosso: 30, meiaLargura: 500 };
  it('a distância tem sinal: dentro, fora e na quina', () => {
    const d = (p) => distanciaAoApoio(prepararApoio(apoio), p).d; expect(d([0, 740, 0])).toBeCloseTo(-10); expect(d([0, 760, 0])).toBeCloseTo(10); expect(d([503, 754, 0])).toBeCloseTo(5);
  });
  it('duas faces cruzadas contam, e duas separadas não', () => {
    const vertices = [[0, 0, 0], [10, 0, 0], [0, 10, 0], [2, 2, -5], [2, 2, 5], [3, 9, 5]]; const faces = [[0, 1, 2], [3, 4, 5]];
    expect(facesQueSeAtravessam({ vertices, faces })).toHaveLength(1); expect(facesQueSeAtravessam({ vertices: vertices.map((v, i) => (i > 2 ? [v[0], v[1], v[2] + 20] : v)), faces })).toEqual([]);
  });
  it('o pano quase todo fora do apoio escorrega e é recusado pelo repouso', () => {
    expect(() => panoQueCai({ apoio, inicio: 700, fim: 2600, queda: 200, sobra: 0.05, dobras: 2 })).toThrow(/ainda anda/);
  });
});
