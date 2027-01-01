/* Os ombros e os braços da carcaça lisa: o ombro abre e o cotovelo dobra pelo menos até onde a medida achou livre, a tampa do ombro fica à vista na volta inteira e nada fica solto.
 * ---
 * defeito: capa do ombro que bate no motor ou no flange antes, braço que trava o antebraço, tampa do ombro encoberta pela capa, peça do braço solta
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a quarta região da carcaça lisa, em 2027-01-01; a capa cobria metade da tampa do ombro, e os movimentos prontos não mostravam até onde a junta vai
 * prova: procedural/familias/corpo-robo/realista-lisa-bracos.test.mjs, caso "a tampa do ombro aparece na volta inteira, e 1,5 mm mais funda ela some em parte"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cursoLivre, pecasSoltas } from './realista-conferencia.js';
import { mover } from './realista-solidos.js';
import { montarRealista } from './realista.js';

const robo = montarRealista(JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8')), { carcaca: 'lisa' });
const so = (re, nome = '', d = [0, 0, 0]) => robo.blocos.filter((q) => re.test(q.nome)).map((q) => (q.nome === nome ? { ...q, ...mover(q, d) } : q));
/* o z mais à frente da peça na reta (x, y) */
const frenteEm = (q, x, y) => q.faces.reduce((z, f) => {
  const [a, b, c] = f.map((i) => q.vertices[i]), d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
  if (Math.abs(d) < 1e-9) return z;
  const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d;
  return u < 0 || v < 0 || u + v > 1 ? z : Math.max(z, u * a[2] + v * b[2] + (1 - u - v) * c[2]);
}, -Infinity);

describe('os ombros e os braços da carcaça lisa', () => {
  it('o ombro abre 30 graus e o cotovelo dobra 120 sem nada bater, e a capa 6 mm para dentro bate antes', () => {
    const OMBRO = /^(capa-do-ombro|flange-do-ombro|motor-ombro-(inclinar|abrir)|colar-do-ombro|motor-braco)\.E$/, COTOVELO = /^(braco|motor-antebraco|tampa-do-cotovelo|berco-do-cotovelo|anel-do-antebraco|antebraco|face-do-cotovelo)\.E$/;
    expect(cursoLivre(robo, 'ombro-abrir.E', { passo: 10, pecas: so(OMBRO) }).ate.graus).toBeGreaterThanOrEqual(30);
    expect(cursoLivre(robo, 'antebraco.E', { passo: 20, pecas: so(COTOVELO) }).de.graus).toBeLessThanOrEqual(-120);
    expect(cursoLivre(robo, 'ombro-abrir.E', { passo: 10, pecas: so(OMBRO, 'capa-do-ombro.E', [-6, 0, 0]) }).ate.graus).toBeLessThan(30);
  });

  it('a tampa do ombro aparece na volta inteira, e 1,5 mm mais funda ela some em parte', () => {
    const [capa] = so(/^capa-do-ombro\.E$/), nome = 'aro-da-tampa-do-ombro-frente.E';
    const cobertos = (aro) => { const z = Math.max(...aro.vertices.map((v) => v[2])), daFrente = aro.vertices.filter((v) => v[2] > z - 1e-6); expect(daFrente.length).toBeGreaterThan(20); return daFrente.filter(([x, y]) => frenteEm(capa, x, y) > z).length; };
    expect(cobertos(so(/^aro-da-tampa-do-ombro-frente\.E$/)[0])).toBe(0);
    expect(cobertos(so(/^aro-da-tampa-do-ombro-frente\.E$/, nome, [0, 0, -1.5])[0])).toBeGreaterThan(0);
  });

  it('nada fica solto no ombro, no braço nem no antebraço, e a tampa do cotovelo 20 mm para fora é achada', () => {
    const doBraco = (pecas) => pecas.filter((q) => /^(ombro-inclinar|ombro-abrir|braco|antebraco)\.E$/.test(q.osso));
    expect(pecasSoltas(doBraco(robo.blocos))).toEqual([]);
    expect(pecasSoltas(doBraco(so(/./, 'tampa-do-cotovelo.E', [-20, 0, 0]))).map((x) => x.peca)).toContain('tampa-do-cotovelo.E');
  });
});
