/* As três carcaças do robô: os mesmos motores dos blocos, sólidos fechados, o teto de perto, nada atravessando em repouso, parado e andando, e a medida de entrada com um defeito plantado.
 * ---
 * defeito: peça de um osso que entra noutra em repouso ou no andar, motor fora do lugar, sólido aberto ou do avesso, carcaça acima do teto, nome do robô mudando a malha
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a fatia 3 do plano do robô humanoide, 2026-12-29
 * prova: procedural/familias/corpo-robo/carcaca.test.mjs, caso "a coxa esticada atrás é achada no andar, e a casca com cintura não acusa o que passa por ela"
 * --- */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lerClipe, prepararEsqueleto } from '../../../modulos/movimento/src/cinematica.js';
import { blocosDaCarcaca, contar } from './carcaca.js';
import { entradas, prepararContato } from './carcaca-contato.js';
import { DESENHOS } from './carcaca-desenhos.js';
import { casca, prisma } from './carcaca-solidos.js';
import { montarRobo } from './robo.js';

const ficha = (nome) => JSON.parse(readFileSync(new URL(`./fichas/${nome}.json`, import.meta.url), 'utf8'));
const robo = montarRobo(ficha('primeiro')), prep = prepararEsqueleto(robo.motores);
const vestidas = Object.fromEntries(Object.entries(DESENHOS).map(([d, v]) => [d, blocosDaCarcaca(robo.ficha, robo.motores, v)]));
const sha = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const instantes = (id, n) => { const c = robo.movimentos.find((m) => m.id === id).clipe, leitor = lerClipe(prep, c); return Array.from({ length: n }, (_, i) => leitor.postura((c.duracao * i) / n)); };

/* cada aresta de um sólido fechado e virado para fora aparece uma vez em cada sentido */
function abertas(q) {
  const n = new Map();
  for (const f of q.faces) f.forEach((a, k) => { const b = f[(k + 1) % 3]; n.set(`${a}:${b}`, (n.get(`${a}:${b}`) ?? 0) + 1); });
  return [...n].filter(([id, v]) => v !== 1 || n.get(id.split(':').reverse().join(':')) !== 1).length;
}
const volume = ({ vertices: V, faces }) => faces.reduce((s, [a, b, c]) => s + V[a][0] * (V[b][1] * V[c][2] - V[b][2] * V[c][1]) + V[a][1] * (V[b][2] * V[c][0] - V[b][0] * V[c][2]) + V[a][2] * (V[b][0] * V[c][1] - V[b][1] * V[c][0]), 0) / 6;

describe.each(Object.keys(DESENHOS))('a carcaça %s', (d) => {
  const pecas = vestidas[d];

  it('leva os mesmos 23 motores dos blocos, cada peça num osso do esqueleto, fechada e dentro do teto de perto', () => {
    const motores = (lista) => lista.filter((q) => q.motor).map((q) => [q.motor.osso, q.osso, ...q.motor.centro.map((v) => Math.round(v * 10)), q.motor.diametro, q.motor.espessura]).sort();
    expect(motores(pecas)).toHaveLength(23); expect(motores(pecas)).toEqual(motores(robo.blocos));
    const ossos = new Set(robo.motores.ossos.map((o) => o.nome));
    expect(new Set(pecas.map((q) => q.nome)).size).toBe(pecas.length);
    for (const q of pecas) { expect(ossos.has(q.osso), q.nome).toBe(true); expect(abertas(q), q.nome).toBe(0); expect(volume(q), q.nome).toBeGreaterThan(0); }
    const c = contar(pecas);
    expect(c.triangulos).toBeLessThanOrEqual(4500); expect(c.vertices).toBeLessThanOrEqual(5400);
  });

  it('não atravessa em repouso, parado nem nos dois andares', () => {
    const preparadas = prepararContato(robo, pecas);
    const posturas = [null, ...instantes('parado', 1), ...instantes('andar', 12), ...instantes('andar-lento', 6)];
    expect(posturas.flatMap((p) => entradas(preparadas, robo, prep, p))).toEqual([]);
  });
});

describe('a medida de entrada', () => {
  const bloco = (nome, osso, x0, x1) => ({ nome, osso, ...prisma(2, [[x0, 0], [x1, 0], [x1, 10], [x0, 10]], 0, 10) });

  it('dá a fundura de duas caixas, zero quando só encostam ou estão no mesmo osso', () => {
    const medir = (a, b) => entradas(prepararContato(robo, [a, b]), robo, prep, null).map((x) => Math.round(x.mm * 10) / 10);
    expect(medir(bloco('a', 'bacia', 0, 10), bloco('b', 'tronco', 7, 20))).toEqual([3]);
    expect(medir(bloco('a', 'bacia', 0, 10), bloco('b', 'tronco', 10, 20))).toEqual([]);
    expect(medir(bloco('a', 'bacia', 0, 10), bloco('b', 'bacia', 7, 20))).toEqual([]);
  });

  it('a coxa esticada atrás é achada no andar, e a casca com cintura não acusa o que passa por ela', () => {
    const coxaLonga = vestidas.A.map((q) => (q.nome === 'coxa.E' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x, y, z < 0 ? z - 60 : z]) } : q));
    const preparadas = prepararContato(robo, coxaLonga), achados = instantes('andar', 12).flatMap((p) => entradas(preparadas, robo, prep, p));
    expect(achados.some((x) => x.a === 'coxa.E' || x.b === 'coxa.E')).toBe(true);
    const anel = (y, r) => [[-r, y, -r], [r, y, -r], [r, y, r], [-r, y, r]];
    const ampulheta = { nome: 'ampulheta', osso: 'bacia', ...casca([anel(0, 30), anel(50, 5), anel(100, 30)]) };
    const naCintura = { nome: 'vizinha', osso: 'tronco', ...prisma(1, [[-5, 12], [5, 12], [5, 22], [-5, 22]], 45, 55) };
    expect(entradas(prepararContato(robo, [ampulheta, naCintura]), robo, prep, null)).toEqual([]);
  });
});

describe('o que sai da ficha', () => {
  it('o nome não muda a malha, e nenhum código pergunta qual é o desenho', () => {
    for (const d of Object.keys(DESENHOS)) expect(sha(blocosDaCarcaca({ ...robo.ficha, nome: 'outro' }, robo.motores, DESENHOS[d])), d).toBe(sha(vestidas[d]));
    expect(new Set(Object.values(vestidas).map(sha)).size).toBe(3);
    const codigo = readFileSync(new URL('./carcaca.js', import.meta.url), 'utf8');
    expect(codigo).not.toMatch(/===?\s*['"][ABC]['"]|DESENHOS|d\.nome/);
  });
});
