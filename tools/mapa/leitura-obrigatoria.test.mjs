/* O teto de bytes das fichas e das folhas: a que passa, a que não tem teto e o teto sem arquivo são recusados, com o conserto.
 * ---
 * defeito: gate de tamanho das fichas que deixa passar o texto que cresceu ou o arquivo novo sem teto
 * escopo: [tools/mapa/leitura-obrigatoria.mjs]
 * camada: rapido
 * teto: 5
 * origem: plano cérebro por etapa e técnica, fatia 5, 2026-12-22
 * prova: tools/mapa/leitura-obrigatoria.test.mjs, caso "a ficha acima do teto é recusada, dizendo quanto passa e como cortar"
 * --- */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { conferirLeituraObrigatoria, PASTA } from './leitura-obrigatoria.mjs';

const RAIZ = mkdtempSync(join(tmpdir(), 'leitura-'));
afterAll(() => rmSync(RAIZ, { recursive: true, force: true }));
mkdirSync(join(RAIZ, PASTA, 'etapas'), { recursive: true });
writeFileSync(join(RAIZ, PASTA, 'etapas/a.md'), 'é'.repeat(50));

describe('leitura:obrigatoria', () => {
  it('a ficha acima do teto é recusada, dizendo quanto passa e como cortar', () => {
    expect(conferirLeituraObrigatoria(RAIZ, { 'etapas/a.md': 100 }).problemas).toEqual([]);
    const [problema, ...resto] = conferirLeituraObrigatoria(RAIZ, { 'etapas/a.md': 99 }).problemas;
    expect(resto).toEqual([]);
    expect(problema).toContain('etapas/a.md tem 100 bytes, 1 acima do teto de 99');
    expect(problema).toContain('npm run abrir');
  });

  it('o arquivo sem teto e o teto sem arquivo são recusados', () => {
    expect(conferirLeituraObrigatoria(RAIZ, {}).problemas).toEqual([expect.stringContaining('etapas/a.md tem 100 bytes e nenhum teto')]);
    expect(conferirLeituraObrigatoria(RAIZ, { 'etapas/a.md': 100, 'etapas/b.md': 1 }).problemas).toEqual([expect.stringContaining('etapas/b.md, que não existe')]);
  });

  it('o mapa de hoje cabe nos tetos', () => { expect(conferirLeituraObrigatoria().problemas).toEqual([]); });
});
