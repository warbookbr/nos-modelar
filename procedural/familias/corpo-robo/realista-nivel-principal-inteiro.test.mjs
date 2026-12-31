/* O nível principal inteiro: sem casca solta nem vão nas emendas, sem quina na diagonal de um quadrilátero, com a face de motor à vista iluminada pela própria normal, e sem peça dentro de outra com as juntas 3 graus fora nas poses em que já houve entrada.
 * ---
 * defeito: casca solta, vão que deixa ver através do robô, quina em diagonal, face de motor com a normal da face do lado, peça que entra em outra com a junta um pouco fora da pose
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o nível principal do robô humanoide, aprovado pela pessoa em 2026-12-30
 * prova: procedural/familias/corpo-robo/realista-nivel-principal-inteiro.test.mjs, casos "o motor sem as faces chapadas é achado", "o aro do joelho alargado é achado dentro da canela" e "o flange do ombro sem o chanfro é achado 3 graus fora"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cruz, escalar, menos, unitario } from '../../../modulos/movimento/src/vetor.js';
import { contatoComFolga, pecasSoltas, vaosNasEmendas } from './realista-conferencia.js';
import { arvore, voltas } from './realista-contato.js';
import { cilindro } from './realista-nivel-perto-formas.js';
import { montarNivelPrincipal } from './realista-nivel-principal.js';
import { contatoDoRealista } from './realista.js';

const robo = montarNivelPrincipal(JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8')));
const graus = (a, b) => (Math.acos(Math.max(-1, Math.min(1, escalar(a, b) / (Math.hypot(...a) * Math.hypot(...b) || 1)))) * 180) / Math.PI;
const daFace = (q, f) => unitario(cruz(menos(q.vertices[f[1]], q.vertices[f[0]]), menos(q.vertices[f[2]], q.vertices[f[0]])));
const arvoreDe = (q) => arvore(q.faces.map((f) => f.map((i) => q.vertices[i])));

/* dois triângulos seguidos com um lado comum, a menos de 45 graus um do outro, que têm normal diferente nos dois lados da diagonal */
function quinas(q) {
  let n = 0;
  for (let i = 0; i + 1 < q.faces.length; i += 1) {
    const a = q.faces[i], b = q.faces[i + 1], comum = a.filter((v) => b.includes(v));
    if (comum.length !== 2 || graus(daFace(q, a), daFace(q, b)) > 45 || [i, i + 1].some((j) => q.normais[j].some((m) => graus(m, daFace(q, q.faces[j])) > 55))) continue;
    if (comum.some((v) => graus(q.normais[i][a.indexOf(v)], q.normais[i + 1][b.indexOf(v)]) > 1)) n += 1;
    i += 1;
  }
  return n;
}

/* a face de motor sem nada um passo à frente dela, com um canto a mais de 55 graus da própria face */
function motoresTortos(blocos) {
  const arvores = blocos.map(arvoreDe);
  return blocos.filter((q, n) => q.motor && q.faces.some((f, i) => {
    if (!q.normais[i].some((m) => graus(m, daFace(q, f)) > 55)) return false;
    const normal = daFace(q, f), meio = [0, 1, 2].map((e) => f.reduce((s, v) => s + q.vertices[v][e] / 3, 0) + normal[e] * 0.2);
    return !arvores.some((a, k) => k !== n && voltas(a, meio) !== 0);
  })).map((q) => q.nome);
}

/* o 3 graus fora só nas juntas e poses em que o nível já teve entrada; a volta inteira fica com a medida à mão */
const tresGraus = (pecas) => contatoComFolga(robo, { pecas, poses: [['pegar', 0.62]], juntas: ['ombro-abrir.E', 'quadril-abrir.E'] });

describe('o nível principal inteiro', () => {
  it('não tem casca solta nem vão nas emendas', () => {
    expect(pecasSoltas(robo.blocos)).toEqual([]);
    expect(vaosNasEmendas(robo).filter((v) => v.vazados)).toEqual([]);
  });

  it('não tem quina na diagonal de um quadrilátero nem face de motor iluminada como a do lado', () => {
    expect(robo.blocos.filter((q) => quinas(q)).map((q) => q.nome)).toEqual([]);
    expect(motoresTortos(robo.blocos)).toEqual([]);
  });

  it('o motor sem as faces chapadas é achado', () => {
    const solto = { nome: 'motor-solto', motor: {}, ...cilindro([0, 0, 0], 0, 40, -10, 10, 8, { tampas: [false, false] }) };
    expect(motoresTortos([solto])).toEqual(['motor-solto']);
  });

  it('o aro do joelho alargado é achado dentro da canela', () => {
    const joelho = robo.motores.ossos.find((o) => o.nome === 'canela.E').pivo.map((v) => v * 1000);
    const largo = robo.blocos.map((q) => (q.nome === 'aros-do-joelho.E' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x, joelho[1] + (y - joelho[1]) * 1.15, z * 1.15]) } : q));
    expect(contatoDoRealista(robo, { quadros: 1, movimentos: ['agachar'], pecas: largo }).some((x) => [x.a, x.b].includes('aros-do-joelho.E'))).toBe(true);
  });

  it('nas poses em que já houve entrada, 3 graus fora não há peça dentro de outra', () => {
    expect(tresGraus(robo.blocos)).toEqual([]);
  });

  it('o flange do ombro sem o chanfro é achado 3 graus fora', () => {
    const flange = robo.blocos.find((q) => q.nome === 'flange-do-ombro.E'), topo = Math.max(...flange.vertices.map((v) => v[0])), baixo = Math.min(...flange.vertices.map((v) => v[1]));
    const cheio = robo.blocos.map((q) => (q === flange ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x > topo - 1.9 ? x + 1.5 : x, y < baixo + 3 ? y - 2 : y, z]) } : q));
    expect(tresGraus(cheio).some((x) => [x.a, x.b].includes('flange-do-ombro.E'))).toBe(true);
  });
});
