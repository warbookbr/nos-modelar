/* limpar-cache-de-medida.test.mjs — a pasta `tmp/cache-de-medida/` tem idade máxima e teto somado: o arquivo velho sai, o `.parcial`
 * de uma gravação morta sai, e acima do teto saem os mais velhos até caber. */
import { mkdtempSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { gravarNoCache, limparPastaDoCache } from './entrada-de-medida.mjs';

const area = mkdtempSync(join(tmpdir(), 'limpar-cache-'));
afterAll(() => rmSync(area, { recursive: true, force: true }));
const HORA = 3_600_000;
const agora = Date.parse('2026-12-04T12:00:00Z');
function arquivo(pasta, nome, tamanho, horasAtras) {
  writeFileSync(join(pasta, nome), Buffer.alloc(tamanho));
  const t = (agora - horasAtras * HORA) / 1000;
  utimesSync(join(pasta, nome), t, t);
}

describe('a limpeza da pasta do cache de medida', () => {
  it('defeito plantado da revisão: o arquivo mais velho que a idade máxima e o .parcial morto saem, o resto fica', () => {
    const pasta = mkdtempSync(join(area, 'idade-'));
    arquivo(pasta, 'x.esboco.json.abc123.o1-1.v8', 10, 24 * 8);
    arquivo(pasta, 'novo.v8', 10, 1);
    arquivo(pasta, 'gravando.v8.123.parcial', 10, 2);
    arquivo(pasta, 'agora.v8.456.parcial', 10, 0.1);
    const apagados = limparPastaDoCache(pasta, { agora });
    expect(apagados.sort()).toEqual(['gravando.v8.123.parcial', 'x.esboco.json.abc123.o1-1.v8']);
    expect(readdirSync(pasta).sort()).toEqual(['agora.v8.456.parcial', 'novo.v8']);
  });

  it('defeito plantado da revisão: acima do teto somado saem os mais velhos até caber', () => {
    const pasta = mkdtempSync(join(area, 'teto-'));
    arquivo(pasta, 'a.v8', 400, 5);
    arquivo(pasta, 'b.v8', 400, 4);
    arquivo(pasta, 'c.v8', 400, 3);
    expect(limparPastaDoCache(pasta, { agora, teto: 900 })).toEqual(['a.v8']);
    expect(readdirSync(pasta).sort()).toEqual(['b.v8', 'c.v8']);
  });

  it('a primeira gravação de um processo numa pasta a limpa', () => {
    const pasta = mkdtempSync(join(area, 'gravar-'));
    arquivo(pasta, 'velho.v8', 10, 24 * 30);
    expect(gravarNoCache(pasta, 'k', 'rotulo', { a: 1 })).toBe(true);
    expect(readdirSync(pasta)).toEqual(['rotulo-k.v8']);
  });
});
