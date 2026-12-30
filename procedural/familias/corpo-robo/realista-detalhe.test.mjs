/* A opção de detalhe das formas do realista e a base do nível principal: sem a opção, o realista e os dois níveis leves exportam a mesma malha de antes; com ela, a forma sai com menos triângulos, fechada e a menos da flecha da original; os motores do nível cabem em 3.000 triângulos no lugar dos do realista.
 * ---
 * defeito: opção de detalhe que muda o realista ou um nível leve, forma reduzida aberta, do avesso ou longe da original, motor do nível fora do teto ou fora do lugar
 * escopo: [procedural/familias/corpo-robo/, tools/corpo-robo/exportar.mjs, modulos/exportador-gltf/]
 * camada: rapido
 * teto: 12
 * origem: o nível principal do robô humanoide, aprovado pela pessoa em 2026-12-30
 * prova: procedural/familias/corpo-robo/realista-detalhe.test.mjs, caso "uma flecha de 8 mm afasta o disco mais que 1 mm e é achada"
 * --- */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contagens, exportarRobo } from '../../../tools/corpo-robo/exportar.mjs';
import { pecasDosMotores } from './realista-arranjo.js';
import { comDetalhe, detalhe } from './realista-detalhe.js';
import { montarNivelCelular } from './realista-nivel-celular.js';
import { montarNivelPerto } from './realista-nivel-perto.js';
import { ORCAMENTO_DO_PRINCIPAL, TETOS_DO_PRINCIPAL, montarNivelPrincipal } from './realista-nivel-principal.js';
import { detalheDoPrincipal } from './realista-nivel-principal-reducao.js';
import { revolucao } from './realista-solidos.js';
import { montarRealista } from './realista.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
/* o .glb com o primeiro movimento só: a malha, os materiais e o esqueleto. Forma mudada de propósito pede hash novo aqui */
const SHA = Object.freeze({
  realista: '0b6d2c4e199cb0742bff2e26bf64d03e2758e28e527d1277237d7bc038064c18',
  perto: 'c21fa6b72d24214a6553645332667d5da2cee04e7170252aeb8cf0201f8c0740',
  longe: 'b4d76ff1849a2a3665bcfbb5e0ffc3af65ad9a1559094b66dd5825b4dab032c4',
});
const sha = (robo) => createHash('sha256').update(Uint8Array.from(exportarRobo({ ...robo, movimentos: robo.movimentos.slice(0, 1) }).bytes)).digest('hex');

const abertas = (q) => {
  const n = new Map();
  for (const f of q.faces) f.forEach((a, k) => { const b = f[(k + 1) % 3]; n.set(`${a}:${b}`, (n.get(`${a}:${b}`) ?? 0) + 1); });
  return [...n].filter(([id, v]) => v !== 1 || n.get(id.split(':').reverse().join(':')) !== 1).length;
};
const volume = ({ vertices: V, faces }) => faces.reduce((s, [a, b, c]) => {
  const [p, q, r] = [V[a], V[b], V[c]];
  return s + (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
}, 0);
/* o quanto o contorno de um disco de eixo y se afasta do círculo, no meio de cada lado: medido fora dos vértices, que ficam sobre o círculo */
const afastamento = (q, raio) => Math.max(...q.faces.flatMap((f) => f.map((a, k) => [q.vertices[a], q.vertices[f[(k + 1) % 3]]]))
  .filter(([a, b]) => [a, b].every((p) => Math.abs(Math.hypot(p[0], p[2]) - raio) < 1e-6) && Math.abs(a[1] - b[1]) < 1e-6)
  .map(([a, b]) => raio - Math.hypot((a[0] + b[0]) / 2, (a[2] + b[2]) / 2)));
const disco = () => revolucao([[60, 0], [60, 10]], {});

describe('a opção de detalhe', () => {
  it('não muda o realista nem os dois níveis leves', () => {
    expect({ realista: sha(montarRealista(ficha)), perto: sha(montarNivelPerto(ficha)), longe: sha(montarNivelCelular(ficha)) }).toEqual(SHA);
    expect(detalhe()).toBeNull();
  });

  it('tira lados de um disco, que segue fechado, para fora e a menos da flecha, e vale só enquanto a forma é feita', () => {
    const cheio = disco(), magro = comDetalhe(detalheDoPrincipal(0.8), disco);
    expect(magro.faces.length).toBeLessThan(cheio.faces.length);
    expect(abertas(magro)).toBe(0);
    expect(volume(magro)).toBeGreaterThan(0);
    expect(afastamento(magro, 60)).toBeLessThanOrEqual(0.8);
    expect(disco()).toEqual(cheio);
  });

  it('uma flecha de 8 mm afasta o disco mais que 1 mm e é achada', () => {
    expect(afastamento(comDetalhe(detalheDoPrincipal(8), disco), 60)).toBeGreaterThan(1);
  });
});

describe('a base do nível principal', () => {
  const robo = montarNivelPrincipal(ficha);

  it('sai nos 56 ossos, numa malha e quatro materiais, com cada peça fechada e virada para fora', () => {
    expect(contagens(exportarRobo({ ...robo, movimentos: robo.movimentos.slice(0, 1) }).bytes)).toMatchObject({ ossos: 56, malhas: TETOS_DO_PRINCIPAL.malhas, materiais: TETOS_DO_PRINCIPAL.materiais });
    const nomes = new Set(robo.motores.ossos.map((o) => o.nome));
    expect(robo.blocos.filter((q) => abertas(q) || volume(q) <= 0 || !nomes.has(q.osso)).map((q) => q.nome)).toEqual([]);
  });

  it('tem os 23 motores dentro do teto, nos eixos, centros e medidas dos do realista', () => {
    const motores = robo.blocos.filter((q) => q.motor), antes = pecasDosMotores(robo.arranjo, robo.deMotores.ossos);
    expect(motores.map((q) => [q.nome, q.osso, q.motor])).toEqual(antes.map((q) => [q.nome, q.osso, q.motor]));
    expect(motores.reduce((s, q) => s + q.faces.length, 0)).toBeLessThanOrEqual(ORCAMENTO_DO_PRINCIPAL.motores);
    const fora = motores.filter((q) => q.vertices.some((v) => {
      const d = v.map((x, e) => x - q.motor.centro[e]);
      return Math.abs(d[q.motor.eixo]) > q.motor.espessura / 2 + 1e-6 || Math.hypot(...d.filter((_, e) => e !== q.motor.eixo)) > q.motor.diametro / 2 + 1e-6;
    }));
    expect(fora.map((q) => q.nome)).toEqual([]);
  });
});
