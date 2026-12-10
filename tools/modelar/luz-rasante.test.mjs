/* Testes do comparador de luz rasante: opções, recusas, desenho com defeito plantado e folha de imagens de fixture, sem Blender. */
import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import sharp from 'sharp';
import {
  ErroDeLuzRasante, avisoDoBlender, comoCLI, compararEmLuzRasante, conferirPartes, lerMalha, lerOpcoes, luzRasante, malhaEmObj, montarFolha,
} from './luz-rasante.mjs';

const FIX = resolve(dirname(fileURLToPath(import.meta.url)), '../fixtures/luz-rasante');
const f = (n) => join(FIX, n);
const tmp = mkdtempSync(join(tmpdir(), 'luz-rasante-'));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe('leitura das opções', () => {
  it('lê opções com = e aplica os padrões', () => {
    const o = lerOpcoes([`--original=${f('original.json')}`, '--nova=b.json', '--saida=out', '--parte=base,tampa', '--azimutes=30,120', '--ampliacao=4', '--por-tras']);
    expect(o).toMatchObject({ partes: ['base', 'tampa'], azimutes: [30, 120], ampliacao: 4, vista: 'lado', elevacao: 10, porTras: true, comBlender: false });
  });
  it('--ajuda responde sem exigir malhas', () => {
    expect(lerOpcoes(['--ajuda'])).toEqual({ ajuda: true });
  });
  it('recusa dizendo o recebido, o esperado e o conserto', () => {
    const base = ['--original=a', '--nova=b', '--saida=o'];
    expect(() => lerOpcoes(['--nova=b', '--saida=o'])).toThrow(/falta --original.*Conserte: npm run luz:rasante/s);
    expect(() => lerOpcoes([...base, '--vista=diagonal'])).toThrow(/recebi 'diagonal'.*esperava uma de lado, tresquartos, topo, frente.*Conserte/s);
    expect(() => lerOpcoes([...base, '--azimutes=20,x'])).toThrow(/recebi '20,x'.*Conserte/s);
    expect(() => lerOpcoes([...base, '--elevacao=90'])).toThrow(/recebi '90'.*de 1 a 45/s);
    expect(() => lerOpcoes([...base, '--ampliacao=0'])).toThrow(/recebi '0'/);
    expect(() => lerOpcoes([...base, '--parte=a,,b'])).toThrow(/--parte/);
    expect(() => lerOpcoes([...base, '--nome=a/b'])).toThrow(/--nome/);
    expect(() => lerOpcoes([...base, '--ampliaçao=3'])).toThrow(ErroDeLuzRasante);
    expect(() => lerOpcoes([...base, '--vista', 'lado'])).toThrow(/Conserte/);
  });
  it('recusa arquivo ausente e parte que a malha não tem', () => {
    expect(() => lerMalha(f('nao-existe.json'), 'original')).toThrow(/não existe.*Confira/s);
    const m = lerMalha(f('original.json'), 'original');
    expect(() => conferirPartes(['roda'], { original: m })).toThrow(/'roda' não existe na malha original; ela tem base, tampa/);
    expect(() => conferirPartes(['base'], { original: m })).not.toThrow();
  });
});

describe('o desenho', () => {
  const o = lerMalha(f('original.json')); const n = lerMalha(f('nova.json'));
  const opts = { vista: 'tresquartos', largura: 300, azimutes: [20, 160] };
  it('malhas iguais dão diferença zero; a tampa mudada dá diferença na peça inteira e só ali', () => {
    const igual = compararEmLuzRasante(o, o, opts);
    for (const q of igual.quadros) expect(q.medidas).toMatchObject({ maior255: 0, pixelsDeSilhuetaDiferente: 0, acima4Pct: 0 });
    const mudada = compararEmLuzRasante(o, n, opts);
    expect(mudada.quadros.some((q) => q.medidas.pixelsDeSilhuetaDiferente > 0 || q.medidas.maior255 > 16)).toBe(true);
    /* fora do que a operação muda: recortar só a base, igual nas duas, volta a zero */
    const soBase = compararEmLuzRasante(o, n, { ...opts, recortar: (face) => face.parte === 'base' });
    for (const q of soBase.quadros) expect(q.medidas).toMatchObject({ maior255: 0, pixelsDeSilhuetaDiferente: 0 });
    const soTampa = compararEmLuzRasante(o, n, { ...opts, recortar: (face) => face.parte === 'tampa' });
    expect(soTampa.quadros.some((q) => q.medidas.maior255 > 16 || q.medidas.pixelsDeSilhuetaDiferente > 0)).toBe(true);
  });
  it('a ampliação clareia a diferença e o determinismo vale', async () => {
    const a = compararEmLuzRasante(o, n, { ...opts, ampliacao: 2 }); const b = compararEmLuzRasante(o, n, { ...opts, ampliacao: 16 });
    expect(Buffer.compare(a.quadros[0].diferenca, b.quadros[0].diferenca)).not.toBe(0);
    expect(Buffer.compare(a.quadros[0].original, compararEmLuzRasante(o, n, { ...opts, ampliacao: 2 }).quadros[0].original)).toBe(0);
  });
  it('recorte vazio é recusado', () => {
    expect(() => compararEmLuzRasante(o, n, { ...opts, recortar: () => false })).toThrow(/sem nenhum triângulo/);
  });
  it('o OBJ do Blender traz só o recorte, triangulado', () => {
    const obj = malhaEmObj(o, (face) => face.parte === 'base');
    expect(obj.split('\n').filter((l) => l.startsWith('v ')).length).toBe(8);
    expect(obj.split('\n').filter((l) => l.startsWith('f ')).length).toBe(12);
  });
});

describe('a folha, de imagens de fixture', () => {
  it('monta uma linha por azimute, três colunas, com o tamanho calculado', async () => {
    const q = (az) => ({ azimute: az, original: f('quadro-original.png'), nova: f('quadro-nova.png'), diferenca: f('quadro-diferenca.png') });
    const { png, largura, altura } = await montarFolha({ titulo: 'fixture', legenda: 'legenda', quadros: [q(20), q(160)], larguraQuadro: 128 });
    const meta = await sharp(png).metadata();
    expect([meta.width, meta.height]).toEqual([largura, altura]);
    expect(largura).toBe(3 * 128 + 4 * 8);
    expect(altura).toBe(56 + 2 * (34 + 80) + 3 * 8); /* quadro de 64x40 reduzido a 128 de largura tem 80 de altura */
    /* o quadro da diferença cai na terceira coluna, linha 1: pixel magenta ou preto xadrez, e o da original é azulado */
    const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
    const px = (x, y) => [0, 1, 2].map((k) => data[(y * info.width + x) * info.channels + k]);
    const yImg = 56 + 8 + 34 + 40;
    expect(px(8 + 2 * (128 + 8) + 64, yImg)[1]).toBe(0);
    expect(px(8 + 64, yImg)[2]).toBeGreaterThan(80);
  });
  it('recusa folha sem quadro e quadro incompleto', async () => {
    await expect(montarFolha({ titulo: 't', quadros: [] })).rejects.toThrow(/ao menos um quadro/);
    await expect(montarFolha({ titulo: 't', quadros: [{ azimute: 20, original: f('quadro-original.png') }] })).rejects.toThrow(/não traz 'nova'/);
  });
});

describe('o comando, de ponta a ponta e sem Blender', () => {
  it('grava a folha, as medidas e as soltas e relata', async () => {
    const saida = join(tmp, 'a');
    const r = await comoCLI([`--original=${f('original.json')}`, `--nova=${f('nova.json')}`, `--saida=${saida}`, '--parte=tampa', '--vista=tresquartos', '--largura=300', '--largura-quadro=200', '--soltas', '--nome=prova']);
    expect(r.codigo).toBe(0);
    expect(r.stdout).toMatch(/folha: .*prova\.png/);
    expect(existsSync(join(saida, 'prova.png'))).toBe(true);
    expect(existsSync(join(saida, 'soltas', 'prova-tresquartos-20-diferenca.png'))).toBe(true);
    const m = JSON.parse(readFileSync(join(saida, 'prova.json'), 'utf8'));
    expect(m.partes).toEqual(['tampa']); expect(m.triangulos).toEqual({ original: 12, nova: 12 }); expect(m.quadros).toHaveLength(2);
  });
  it('erro de uso sai com 2 e a mensagem diz o conserto', async () => {
    const r = await comoCLI(['--original=a']);
    expect(r.codigo).toBe(2); expect(r.stderr).toMatch(/^luz-rasante: falta --nova/);
  });
  it('--ajuda sai com 0', async () => {
    const r = await comoCLI(['--ajuda']); expect(r.codigo).toBe(0); expect(r.stdout).toMatch(/--com-blender/);
  });
});

describe('o Blender', () => {
  const pedido = (extra = []) => [`--original=${f('original.json')}`, `--nova=${f('nova.json')}`, `--saida=${join(tmp, 'b')}`, '--largura=200', '--largura-quadro=100', '--com-blender', ...extra];
  it('variável vazia avisa e entrega a folha em software', async () => {
    const r = await comoCLI(pedido(), { blender: '' });
    expect(r.codigo).toBe(0);
    expect(r.stderr).toMatch(/aviso: --com-blender pedido, mas MODELAR_BLENDER está vazia.*MODELAR_BLENDER=<caminho do Blender>/);
    expect(existsSync(join(tmp, 'b', 'luz-rasante.png'))).toBe(true);
  });
  it('binário ausente avisa dizendo o caminho', () => {
    expect(avisoDoBlender('/nao/existe/blender', 'o')).toMatch(/'\/nao\/existe\/blender'.*não existe/);
    expect(avisoDoBlender('/x/blender', 'o', () => true)).toBeNull();
  });
  it('com binário presente, roda o script com a nova e a original como referência', async () => {
    const chamadas = [];
    const executar = (bin, args) => { chamadas.push([bin, args]); return { status: 0 }; };
    const r = await luzRasante({ ...lerOpcoes(pedido(['--vista=frente'])) }, { blender: '/x/blender', executar, existe: () => true });
    expect(chamadas).toHaveLength(1);
    const args = chamadas[0][1];
    expect(args).toContain('--referencia'); expect(args.join(' ')).toMatch(/--vista frente --azimutes 20,160 --rasante-graus 10/);
    expect(r.blender).toMatch(/blender$/);
    expect(existsSync(join(tmp, 'b', 'blender', 'nova.obj'))).toBe(true);
  });
  it('falha do Blender é recusa, não silêncio', async () => {
    await expect(luzRasante(lerOpcoes(pedido()), { blender: '/x/blender', executar: () => ({ status: 1, stderr: 'quebrou' }), existe: () => true })).rejects.toThrow(/saiu com 1.*quebrou/s);
  });
});
