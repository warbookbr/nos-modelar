/* A redução de malha dos níveis leves: peça fechada e para fora, os vértices de partida a até a flecha da superfície nova, a peça do meio do corpo igual dos dois lados e a mesma saída duas vezes.
 * ---
 * defeito: peça aberta depois da redução, sobretudo na emenda do meio do corpo; vértice que se afasta mais que a flecha; lado direito diferente do esquerdo; sólido que envolve as peças deixando ponto de fora
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: os níveis leves tirados da carcaça lisa em 2027-01-01; a saia da cintura e a câmera saíam abertas no meio na primeira versão
 * prova: procedural/familias/corpo-robo/realista-reducao.test.mjs, casos "a flecha de 8 mm afasta a canela mais de 2 mm e é achada" e "uma face a menos é achada"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { escalar, menos } from '../../../modulos/movimento/src/vetor.js';
import { arvore, perto, voltas } from './realista-contato.js';
import { envolver, reduzir } from './realista-reducao.js';
import { montarRealista } from './realista.js';

const robo = montarRealista(JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8')));
const peca = (nome) => robo.blocos.find((q) => q.nome === nome), ALGUMAS = ['saia-da-cintura', 'camera', 'canela.E', 'peito', 'medio-1.E'];
const abertas = (q) => {
  const n = new Map();
  for (const f of q.faces) f.forEach((a, k) => { const b = f[(k + 1) % 3]; n.set(`${a}:${b}`, (n.get(`${a}:${b}`) ?? 0) + 1); });
  return [...n].filter(([id, v]) => v !== 1 || n.get(id.split(':').reverse().join(':')) !== 1).length;
};
const no = (q) => arvore(q.faces.map((f) => f.map((i) => q.vertices[i])));
/* o maior afastamento dos vértices de `de` até a superfície de `ate` */
const afastamento = (de, ate) => { const a = no(ate); return Math.max(...de.vertices.map((p) => Math.sqrt(perto(a, p, 1e12)))); };

describe('a redução de malha', () => {
  it('deixa cada peça fechada, com muito menos triângulos, e a mesma saída duas vezes', () => {
    for (const nome of ALGUMAS) {
      const q = peca(nome), r = reduzir(q, 2);
      expect(abertas(r), nome).toBe(0);
      expect(r.faces.length, nome).toBeLessThan(q.faces.length * 0.5);
      expect(r.normais.flat().every((n) => Math.abs(Math.hypot(...n) - 1) < 1e-6), nome).toBe(true);
      expect(reduzir(q, 2), nome).toEqual(r);
    }
  });

  it('uma face a menos é achada', () => {
    const r = reduzir(peca('camera'), 2);
    expect(abertas({ ...r, faces: r.faces.slice(1) })).toBeGreaterThan(0);
  });

  it('os vértices de antes ficam a até a flecha da superfície nova', () => {
    for (const nome of ALGUMAS) expect(afastamento(peca(nome), reduzir(peca(nome), 0.8)), nome).toBeLessThanOrEqual(0.8 + 1e-6);
  });

  it('a flecha de 8 mm afasta a canela mais de 2 mm e é achada', () => {
    expect(afastamento(peca('canela.E'), reduzir(peca('canela.E'), 8))).toBeGreaterThan(2);
  });

  it('a peça do meio do corpo sai igual dos dois lados', () => {
    const chave = ([x, y, z]) => [x, y, z].map((v) => (Math.round(v * 1000) + 0) / 1000).join();
    const { vertices } = reduzir(peca('peito'), 2.7), ha = new Set(vertices.map(chave));
    expect(vertices.filter(([x, y, z]) => !ha.has(chave([-x, y, z])))).toEqual([]);
  });

  it('o sólido que envolve um dedo é fechado, convexo e tem todos os pontos dentro', () => {
    const dedo = ['medio-1.E', 'medio-2.E', 'medio-2-ponta.E'].map(peca), s = envolver(dedo), a = no(s);
    expect(abertas(s)).toBe(0);
    const fora = dedo.flatMap((q) => q.vertices).filter((v) => voltas(a, v) === 0 && Math.sqrt(perto(a, v, 1e12)) > 0.1);
    expect(fora).toEqual([]);
    expect(s.faces.every((f, i) => s.vertices.every((v) => escalar(menos(v, s.vertices[f[0]]), s.normais[i][0]) < 0.1))).toBe(true);
  });
});
