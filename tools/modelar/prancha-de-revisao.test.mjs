/* prancha-de-revisao.test.mjs — a prancha de revisão: a recusa sem câmera, a mesma imagem byte a byte em duas execuções, a
   transparência que muda a imagem, a configuração gravada que refaz a imagem, e a comparação nos dois sentidos. */
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PNG } from 'pngjs';
import { glbDeCaixas, PECAS } from '../fixtures/prancha-de-revisao/caixas.mjs';
import { compararImagens, desenharPrancha, principal, resolverConfiguracao } from './prancha-de-revisao.mjs';

const CFG = JSON.parse(readFileSync(new URL('../fixtures/prancha-de-revisao/prancha.json', import.meta.url), 'utf8'));
const pasta = mkdtempSync(join(tmpdir(), 'prancha-'));
for (const [nome, caixas] of Object.entries(PECAS)) writeFileSync(join(pasta, nome), glbDeCaixas(caixas));

describe('configuração da prancha', () => {
  it('recusa a configuração sem câmera, dizendo o campo', () => {
    const { camera, ...sem } = CFG;
    expect(() => resolverConfiguracao(sem)).toThrow(/"camera"/);
    for (const campo of ['elevacao', 'azimute', 'campoDeVisao', 'distancia']) {
      const { [campo]: _, ...parcial } = camera;
      expect(() => resolverConfiguracao({ ...CFG, camera: parcial })).toThrow(new RegExp(`camera\\.${campo}`));
    }
    expect(() => resolverConfiguracao({ ...CFG, escala: undefined })).toThrow(/"escala"/);
  });
  it('aceita a configuração completa e preenche os padrões', () => {
    const r = resolverConfiguracao(CFG);
    expect(r.camera).toEqual(CFG.camera);
    expect(r.fundo).toBe('#F1ECE2');
  });
  it('a comparação dá 100% na mesma imagem e menos numa alterada', () => {
    const im = new PNG({ width: 10, height: 10 }); im.data.fill(100);
    const a = PNG.sync.write(im); im.data[0] = 103; im.data[4] = 102; const b = PNG.sync.write(im);
    expect(compararImagens(a, a).fracaoDentro).toBe(1);
    const r = compararImagens(a, b, 2);
    expect(r.fracaoDentro).toBeCloseTo(0.99, 10); expect(r.maiorDiferenca).toBe(3);
  });
});

describe('desenho da prancha', () => {
  it('desenha a mesma imagem byte a byte em duas execuções, e a transparência muda a imagem', async () => {
    const a = await desenharPrancha(CFG, { base: pasta });
    const b = await desenharPrancha(CFG, { base: pasta });
    expect(Buffer.compare(a.png, b.png)).toBe(0);
    const im = PNG.sync.read(a.png); expect([im.width, im.height]).toEqual([480, 240]);
    writeFileSync(join(pasta, 'opaca.glb'), glbDeCaixas(PECAS['caixa-com-tampa.glb'].map((c) => ({ ...c, cor: [...c.cor.slice(0, 3), 1] }))));
    const c = await desenharPrancha({ ...CFG, itens: [CFG.itens[0], { rotulo: 'caixa com tampa', glbs: ['opaca.glb'] }] }, { base: pasta });
    expect(compararImagens(a.png, c.png, 2).fracaoDentro).toBeLessThan(0.995);
  }, 180000);
  it('a configuração gravada ao lado da imagem refaz a mesma imagem', async () => {
    const cfg = join(pasta, 'prancha.json'); writeFileSync(cfg, JSON.stringify(CFG));
    const s1 = join(pasta, 'saida', 'p1.png'); const { mkdirSync } = await import('node:fs'); mkdirSync(join(pasta, 'saida'), { recursive: true });
    await principal([cfg, `--saida=${s1}`]);
    const gravada = join(pasta, 'saida', 'p1.prancha.json'); expect(existsSync(gravada)).toBe(true);
    const g = JSON.parse(readFileSync(gravada, 'utf8')); expect(g.camera).toEqual(CFG.camera); expect(g.itens[0].glbs).toEqual(['../caixa-grande.glb']);
    const s2 = join(pasta, 'saida', 'p2.png');
    await principal([gravada, `--saida=${s2}`]);
    expect(Buffer.compare(readFileSync(s1), readFileSync(s2))).toBe(0);
  }, 180000);
});
