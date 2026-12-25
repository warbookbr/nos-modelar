/* O comando `vestir`: grava uma imagem PNG que mostra o pano, imprime as medidas e recusa com saída 1.
 * ---
 * defeito: imagem vazia ou ilegível, pedido recusado que sai como certo, móvel desenhado com face virada, ou parte sem apoio no .glb dada como apoiada
 * escopo: [tools/modelar/vestir.mjs]
 * camada: rapido
 * teto: 8
 * origem: fatia 2 do plano de tecido, 2026-12-24
 * prova: tools/modelar/vestir.test.mjs
 * --- */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { afterAll, describe, expect, it } from 'vitest';
import { exportarGltf } from '../../modulos/exportador-gltf/src/index.js';
import { lerArgumentos, malhaDoMovel, principal } from './vestir.mjs';

const pasta = mkdtempSync(join(tmpdir(), 'vestir-')); afterAll(() => rmSync(pasta, { recursive: true, force: true }));
const rodar = (...args) => { const linhas = []; return { saida: principal(args, (t) => linhas.push(t)), texto: linhas.join('\n') }; };

describe('npm run vestir', () => {
  it('grava a imagem com o pano à vista e diz as medidas', () => {
    const png = join(pasta, 'mesa.png'); const r = rodar('mesa', '--nivel=simples', `--saida=${png}`, '--json'); expect(r.saida).toBe(0); expect(r.texto).toMatch(/\d+ triângulos/);
    const b = readFileSync(png); expect(b.subarray(1, 4).toString()).toBe('PNG'); const cru = inflateSync(b.subarray(41, 41 + b.readUInt32BE(33)));
    let verdes = 0; for (let y = 0; y < 640; y += 1) for (let x = 0; x < 1280; x += 1) { const o = y * 3841 + 1 + x * 3; if (cru[o + 1] > cru[o] + 15) verdes += 1; } expect(verdes).toBeGreaterThan(20000);
    expect(JSON.parse(readFileSync(join(pasta, 'mesa.json'))).faces.length).toBeGreaterThan(100);
  });
  it('recusa com saída 1 o pedido impossível e o arquivo que não existe', () => {
    const ruim = join(pasta, 'ruim.json'); writeFileSync(ruim, JSON.stringify({ movel: { largura: 100, comprimento: 100, altura: 50 }, triangulos: 30 }));
    expect(rodar(ruim)).toMatchObject({ saida: 1, texto: expect.stringMatching(/RECUSADO.*teto de 30/) }); expect(rodar('nada').saida).toBe(1); expect(() => lerArgumentos(['--cor=1'])).toThrow(/não entendi/);
  });
  it('no .glb, acusa a parte pousada que está no ar ou tomba, com o lado, e passa a que fica em pé', () => {
    const cubo = (parte, [x, y, z], k) => ({ V: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [8 * k + i, [x + (i & 1) * 0.2, y + (i >> 1 & 1) * 0.1, z + (i >> 2) * 0.2]]), F: [[0, 2, 3], [0, 3, 1], [4, 5, 7], [4, 7, 6], [0, 1, 5], [0, 5, 4], [2, 6, 7], [2, 7, 3], [0, 4, 6], [0, 6, 2], [1, 3, 7], [1, 7, 5]].map((t, i) => [12 * k + i, { id: 12 * k + i, vs: t.map((v) => 8 * k + v), parte }]) });
    const cena = (...x) => { const c = x.map(([n, d], k) => cubo(n, d, k)); const arq = join(pasta, 'cena.glb'); writeFileSync(arq, exportarGltf({ nome: 'cena', neutro: { V: new Map(c.flatMap((o) => o.V)), F: new Map(c.flatMap((o) => o.F)) } }).bytes); return arq; };
    const base = ['base', [0, 0, 0]];
    expect(rodar(cena(base, ['caixa', [0.05, 0.1, 0]]), '--pousado=caixa')).toEqual({ saida: 0, texto: 'caixa: apoiada' });
    expect(rodar(cena(base, ['caixa', [-0.15, 0.1, 0]]), '--pousado=caixa')).toEqual({ saida: 1, texto: 'SEM APOIO caixa: tomba para -x' });
    expect(rodar(cena(base, ['caixa', [0, 0.13, 0]]), '--pousado=caixa').texto).toMatch(/não encosta em nada embaixo, está a 30.0 mm/); expect(rodar(cena(base)).saida).toBe(1); expect(rodar(cena(base), '--pousado=nada').saida).toBe(1);
  });
  it('o móvel é desenhado com as faces para fora', () => {
    const { vertices: V, faces } = malhaDoMovel({ largura: 2, comprimento: 3, altura: 5, grosso: 1 });
    const v = faces.reduce((s, [a, b, c]) => s + (V[a][0] * (V[b][1] * V[c][2] - V[b][2] * V[c][1]) - V[a][1] * (V[b][0] * V[c][2] - V[b][2] * V[c][0]) + V[a][2] * (V[b][0] * V[c][1] - V[b][1] * V[c][0])) / 6, 0); expect(v).toBeCloseTo(6);
  });
});
