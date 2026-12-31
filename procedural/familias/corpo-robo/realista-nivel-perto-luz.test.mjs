/* realista-nivel-perto-luz.test.mjs — a luz sobre as poucas faces do nível de computador: a normal de canto não depende da diagonal do quadrilátero, e a face de motor à vista não é iluminada como a face do lado.
 * ---
 * defeito: mancha de luz em cunha, de normal contada por triângulo que muda com a diagonal ou faz quina no meio de um quadrilátero, e face de motor à vista com a normal emprestada da face vizinha
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: os dois críticos cegos do nível de computador viram a superfície amassada nos antebraços, punhos, coxas, canelas, dedos e nuca, 2026-12-30
 * prova: procedural/familias/corpo-robo/realista-nivel-perto-luz.test.mjs, casos "a normal por triângulo e área entorta a luz do tronco de cone e faz quina na diagonal" e "o motor sem as faces chapadas é achado"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cruz, escalar, menos, soma, unitario } from '../../../modulos/movimento/src/vetor.js';
import { solido } from './carcaca-solidos.js';
import { arvore, voltas } from './realista-contato.js';
import { aneis, cilindro } from './realista-nivel-perto-formas.js';
import { montarNivelPerto } from './realista-nivel-perto.js';

const robo = montarNivelPerto(JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8')));
const graus = (a, b) => (Math.acos(Math.max(-1, Math.min(1, escalar(a, b) / (Math.hypot(...a) * Math.hypot(...b) || 1)))) * 180) / Math.PI;
const daFace = (q, f) => unitario(cruz(menos(q.vertices[f[1]], q.vertices[f[0]]), menos(q.vertices[f[2]], q.vertices[f[0]])));

/* os quadriláteros são dois triângulos seguidos com um lado comum, a menos de 45 graus um do outro. `quinas` conta os que têm normal diferente nos dois lados da diagonal;
 * `pior` é quanto a normal no meio do quadrilátero muda se ele for cortado pela outra diagonal. A face que leva normal emprestada fica de fora: é a escondida. */
function diagonais(q, coberta = () => false) {
  let quinas = 0, pior = 0;
  const emprestada = (i) => coberta(q.faces[i]) || q.normais[i].some((n) => graus(n, daFace(q, q.faces[i])) > 55);
  for (let i = 0; i + 1 < q.faces.length; i += 1) {
    const a = q.faces[i], b = q.faces[i + 1], comum = a.filter((v) => b.includes(v));
    if (comum.length !== 2 || graus(daFace(q, a), daFace(q, b)) > 45 || emprestada(i) || emprestada(i + 1)) continue;
    const em = (j, v) => q.normais[j][q.faces[j].indexOf(v)];
    if (comum.some((v) => graus(em(i, v), em(i + 1, v)) > 1)) { quinas += 1; continue; }
    const pontas = [em(i, a.find((v) => !comum.includes(v))), em(i + 1, b.find((v) => !comum.includes(v)))];
    pior = Math.max(pior, graus(soma(em(i, comum[0]), em(i, comum[1])), soma(...pontas)));
    i += 1;
  }
  return { quinas, pior };
}

const arvoreDe = (q) => arvore(q.faces.map((f) => f.map((i) => q.vertices[i])));
/* o meio da face, um passo à frente dela, dentro de uma das árvores */
function coberto(q, arvores) {
  return (f) => {
    const normal = daFace(q, f), meio = [0, 1, 2].map((e) => f.reduce((s, v) => s + q.vertices[v][e] / 3, 0) + normal[e] * 0.2);
    return arvores.some((a) => voltas(a, meio) !== 0);
  };
}

/* um tronco de cone de oito lados com três anéis: a normal certa de um canto é a radial, com a queda da parede */
const RAIOS = [[0, 23], [125, 40], [175, 42]];
const cone = aneis(RAIOS.map(([h, r]) => Array.from({ length: 8 }, (_, i) => [r * Math.cos((Math.PI * i) / 4), h, r * Math.sin((Math.PI * i) / 4)])), { tampas: [false, false] });
/* o maior desvio, nas faces do lado, entre a normal do canto e o plano radial do ponto */
const desvio = (q) => Math.max(...q.faces.flatMap((f, i) => (Math.abs(daFace(q, f)[1]) > 0.9 ? [] : f.map((v, k) => {
  const [x, , z] = q.vertices[v], n = q.normais[i][k];
  return graus([n[0], 0, n[2]], [x, 0, z]);
}))));

/* a face de motor sem nada um passo à frente dela, em peça nenhuma, com um canto a mais de 55 graus da própria face */
function motoresTortos(blocos) {
  const arvores = blocos.map(arvoreDe);
  return blocos.filter((q, n) => {
    const escondida = coberto(q, arvores.filter((_, k) => k !== n));
    return q.motor && q.faces.some((f, i) => q.normais[i].some((m) => graus(m, daFace(q, f)) > 55) && !escondida(f));
  }).map((q) => q.nome);
}

describe('a luz do nível de computador', () => {
  it('num tronco de cone a normal do canto é a radial, sem quina em diagonal', () => {
    expect(desvio(cone)).toBeLessThan(0.1);
    expect(diagonais(cone).quinas).toBe(0);
    expect(diagonais(cone).pior).toBeLessThan(1);
  });

  it('a normal por triângulo e área entorta a luz do tronco de cone e faz quina na diagonal', () => {
    expect(desvio({ ...cone, ...solido(cone.vertices, cone.faces, 50) })).toBeGreaterThan(5);
    /* dois quadriláteros torcidos a 44 graus do vizinho: contado por triângulo, o vinco de 50 graus cai em um dos dois */
    const torcido = aneis([0, 80].map((h) => Array.from({ length: 8 }, (_, i) => { const t = (Math.PI * i) / 4 + h / 300; return [30 * Math.cos(t), h + (i % 2) * h * 0.1, 30 * Math.sin(t)]; })), { tampas: [false, false] });
    expect(diagonais(torcido).quinas).toBe(0);
    expect(diagonais({ ...torcido, ...solido(torcido.vertices, torcido.faces, 50) }).quinas).toBeGreaterThan(0);
  });

  it('não tem quadrilátero com quina na diagonal nem com a luz mudando mais de 22 graus conforme a diagonal', () => {
    const ruins = robo.blocos.map((q, n) => ({ nome: q.nome, ...diagonais(q, coberto(q, robo.blocos.filter((o, k) => k !== n && o.osso === q.osso).map(arvoreDe))) })).filter((r) => r.quinas || r.pior > 22);
    expect(ruins).toEqual([]);
  });

  it('não mostra face de motor iluminada como a do lado', () => {
    expect(motoresTortos(robo.blocos)).toEqual([]);
  });

  it('o motor sem as faces chapadas é achado', () => {
    const solto = { nome: 'motor-solto', motor: {}, ...cilindro([0, 0, 0], 0, 40, -10, 10, 8, { tampas: [false, false] }) };
    expect(motoresTortos([solto])).toEqual(['motor-solto']);
    expect(motoresTortos([{ ...solto, ...cilindro([0, 0, 0], 0, 40, -10, 10, 8) }])).toEqual([]);
  });
});
