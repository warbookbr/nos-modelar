/* material-opcoes.test.mjs — a folha de opções de material: as capturas sobre a malha em cache, a varredura de campo e as recusas. */
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { PNG } from 'pngjs';
import { comoCLI, conferirOpcoes, folhaDeOpcoes, gerarVarredura, lerOpcoes, rotuloDaOpcao } from './material-opcoes.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const pasta = mkdtempSync(join(REPO, 'tmp', 'teste-material-opcoes-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));

describe('material:opcoes', () => {
  it('responde a --ajuda', async () => {
    expect((await comoCLI(['--ajuda'])).stdout).toMatch(/--varrer=<campo>/);
  });

  it('lê o arquivo de opções e recusa opção inválida, opção única e nome que não vira pasta', () => {
    const arquivo = join(pasta, 'opcoes.json');
    writeFileSync(arquivo, JSON.stringify({ material: 'lataria', opcoes: { a: { cor: '#ffffff' }, b: { cor: '#eeeeee', aspereza: 0.3 } } }));
    expect(Object.keys(lerOpcoes(relative(REPO, arquivo)).opcoes)).toEqual(['a', 'b']);
    expect(() => conferirOpcoes({ material: 'x', opcoes: { a: {} } })).toThrow(/ao menos duas/);
    expect(() => conferirOpcoes({ material: 'x', opcoes: { a: {}, b: { aspereza: 2 } } })).toThrow(/opção 'b'/);
    expect(() => conferirOpcoes({ material: 'x', opcoes: { 'A B': {}, b: {} } })).toThrow(/vira nome de pasta/);
  });

  it('a varredura gera n opções sobre a base, determinística, e recusa campo não numérico e faixa errada', () => {
    const { opcoes } = gerarVarredura('aspereza:0.3..0.9:4', { tipo: 'liso', cor: '#fff' }, 'lataria');
    expect(Object.keys(opcoes)).toEqual(['aspereza-0p3', 'aspereza-0p5', 'aspereza-0p7', 'aspereza-0p9']);
    expect(opcoes['aspereza-0p5']).toEqual({ tipo: 'liso', cor: '#fff', aspereza: 0.5 });
    expect(gerarVarredura('aspereza:0.3..0.9:4', {}, 'l')).toEqual(gerarVarredura('aspereza:0.3..0.9:4', {}, 'l'));
    expect(() => gerarVarredura('cor:0..1:3', {}, 'l')).toThrow(/não é campo numérico/);
    expect(() => gerarVarredura('aspereza:0..2:3', {}, 'l')).toThrow(/vai de 0 a 1/);
    expect(() => gerarVarredura('aspereza:0..1:1', {}, 'l')).toThrow(/de 2 a 8/);
  });

  it('o rótulo traz os campos declarados na ordem do schema', () => {
    expect(rotuloDaOpcao({ verniz: 1, cor: '#fff' })).toBe('cor #fff · verniz 1');
  });

  it('a folha usa uma abertura, passa a opção por --materiais e grava o registro com o sha256 da folha', async () => {
    const chamadas = [];
    const rapidas = [];
    const png = new PNG({ width: 4, height: 4 });
    const imagem = join(pasta, 'v.png');
    writeFileSync(imagem, PNG.sync.write(png));
    let aberturas = 0;
    const falsa = {
      async abrirCapturaCompartilhada() {
        aberturas += 1;
        return { cargas: 1, fechar: async () => {}, browser: { newPage: async () => ({ setContent: async () => {}, screenshot: async () => Buffer.from('folha'), close: async () => {} }) } };
      },
      async fotografarTrocaDeMaterial({ materiais, arquivo }) {
        rapidas.push(materiais);
        if (rapidas.length > 1) return { trocado: false, motivo: 'divisão mudaria' };
        writeFileSync(arquivo, PNG.sync.write(png));
        return { trocado: true, malhas: 3, msNaPagina: 1, tempos: {} };
      },
      async comoCLI(argv) {
        chamadas.push({ argv, materiais: JSON.parse(readFileSync(join(REPO, argv.find((a) => a.startsWith('--materiais=')).slice(12)), 'utf8')) });
        return { ok: true, resultado: { arquivos: [imagem] } };
      },
    };
    const saida = relative(REPO, join(pasta, 'folha'));
    const registro = await folhaDeOpcoes({ peca: 'p', material: 'lataria', opcoes: { a: { cor: '#fff' }, b: { cor: '#000' }, c: { cor: '#111' } }, saida, dependencias: { bancada: falsa } });
    expect(aberturas).toBe(1);
    /* a primeira pela captura de sempre, a segunda na página aberta, a terceira volta à captura quando a troca não serve */
    expect(chamadas.map((c) => c.materiais)).toEqual([{ lataria: { cor: '#fff' } }, { lataria: { cor: '#111' } }]);
    expect(rapidas).toEqual([{ lataria: { cor: '#000' } }, { lataria: { cor: '#111' } }]);
    expect(registro.avisos).toEqual([expect.stringMatching(/opção 'c'.*divisão mudaria/)]);
    expect(chamadas[0].argv).toContain('--ambiente=estudio');
    expect(registro.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(existsSync(join(REPO, saida, 'folha.json'))).toBe(true);
    expect(JSON.parse(readFileSync(join(REPO, saida, 'folha.json'), 'utf8')).opcoes).toEqual({ a: { cor: '#fff' }, b: { cor: '#000' }, c: { cor: '#111' } });
  });
});
