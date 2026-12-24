/* O comando `vestir`: grava uma imagem PNG que mostra o pano, imprime as medidas e recusa com saída 1.
 * ---
 * defeito: imagem vazia ou ilegível, pedido recusado que sai como certo, ou móvel desenhado com face virada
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
  it('o móvel é desenhado com as faces para fora', () => {
    const { vertices: V, faces } = malhaDoMovel({ largura: 2, comprimento: 3, altura: 5, grosso: 1 });
    const v = faces.reduce((s, [a, b, c]) => s + (V[a][0] * (V[b][1] * V[c][2] - V[b][2] * V[c][1]) - V[a][1] * (V[b][0] * V[c][2] - V[b][2] * V[c][0]) + V[a][2] * (V[b][0] * V[c][1] - V[b][1] * V[c][0])) / 6, 0); expect(v).toBeCloseTo(6);
  });
});
