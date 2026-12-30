/* A picape de cabine simples realista inteira: os três faróis passam nas conferências da chapa e da caçamba, e a receita diz a verdade. Aqui estão os
   defeitos plantados da caçamba, para as três cabines.
 * ---
 * defeito: caçamba tampada, furada, com o fundo à vista, de borda sem espessura ou de canto vivo, tampa de trás amassada ou sem linha, chapa ondulada, peça solta ou
 *   cruzada, carro fora da medida, ou contato e forma declarados que a malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-cacamba.js, procedural/familias/carro-lowpoly/realista-campo.js, procedural/familias/carro-lowpoly/conferencia-da-cacamba.js, procedural/familias/carro-lowpoly/conferencia-do-realista.js, procedural/familias/carro-lowpoly/provas-do-realista.mjs]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-30 a picape passou a sair realista, depois dos SUVs
 * prova: procedural/familias/carro-lowpoly/realista-picape.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { conferirCacamba } from './conferencia-da-cacamba.js';
import { carroRealistaDe } from './index.js';
import { carroDesmentido, comPecas, receitaDesmentida } from './provas-do-realista.mjs';

const TEMPO = 600_000;
const PEDIDO = { perfil: 'picape', farol: 'regua' };

describe('a picape de cabine simples realista', () => {
  it.each(['projetores', 'refletor', 'regua'])('o farol %s passa nas conferências da chapa e da caçamba, e a receita diz a verdade', (farol) => {
    expect(carroDesmentido({ perfil: 'picape', farol })).toEqual([]);
    if (farol === 'regua') expect(receitaDesmentida({ perfil: 'picape', farol })).toEqual([]);
  }, TEMPO);

  it('defeito plantado: a caçamba tampada, a furada, a de borda fina, a de canto vivo e a de tampa sem linha reprovam', () => {
    const carro = carroRealistaDe(PEDIDO);
    const { x, piso, borda, zTras, zFrente, volume } = carro.esqueleto.cacamba;
    const comLataria = (mudar) => conferirCacamba(comPecas(carro, { carroceria: mudar })).defeitos;
    const chapa = { material: 'lataria', liso: 30 };
    /* uma chapa deitada por cima do vão inteiro */
    const tampa = (y) => (c) => { const n = c.vertices.length; return { ...c, vertices: [...c.vertices, [-x, y, zTras], [x, y, zTras], [x, y, zFrente], [-x, y, zFrente]], triangulos: [...c.triangulos, [n, n + 2, n + 1], [n, n + 3, n + 2]], etiquetas: [...c.etiquetas, chapa, chapa] }; };
    expect(comLataria(tampa(borda)).join()).toMatch(/caçamba tampada/);
    /* só as faces que passam em `fica` */
    const so = (fica) => (c) => { const k = c.triangulos.flatMap((t, i) => (fica(t.map((v) => c.vertices[v]), c.etiquetas[i]) ? [i] : [])); return { ...c, triangulos: k.map((i) => c.triangulos[i]), etiquetas: k.map((i) => c.etiquetas[i]) }; };
    expect(comLataria(so((p) => !p.every(([, y]) => Math.abs(y - piso) < 8))).join()).toMatch(/caçamba furada/);
    const deDentro = (p) => p.every(([a, y, z]) => Math.abs(a) > volume.x + 60 && Math.abs(a) < x + 25 && y > piso && z > zTras && z < zFrente);
    expect(comLataria(so((p) => !deDentro(p))).join()).toMatch(/caçamba furada/);
    /* a parede de dentro empurrada até quase a chapa de fora, e a borda sem a quina */
    const mexer = (mudar) => (c) => ({ ...c, vertices: c.vertices.map((p) => mudar(p)) });
    const naParede = ([a, y, z]) => Math.abs(a) > x - 60 && Math.abs(a) < x + 34 && y > piso + 2 && y < borda + 20 && z > zTras - 40 && z < zFrente + 5;
    expect(comLataria(mexer((p) => (naParede(p) ? [p[0] + Math.sign(p[0]) * 45, p[1], p[2]] : p))).join()).toMatch(/caçamba fina/);
    expect(comLataria(mexer((p) => (p[1] > borda - 8 && p[1] < borda + 3 && p[2] < zFrente ? [p[0], borda + 6, p[2]] : p))).join()).toMatch(/caçamba quina/);
    /* a fresta pintada da cor da chapa: a linha some */
    expect(comLataria((c) => ({ ...c, etiquetas: c.etiquetas.map((e) => (e.material === 'bolsao' ? chapa : e)) })).join()).toMatch(/caçamba linha: falta a linha, em 8 lugares/);
  }, TEMPO);
});
