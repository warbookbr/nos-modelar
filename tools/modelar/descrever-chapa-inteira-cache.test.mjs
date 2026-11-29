/* descrever-chapa-inteira-cache.test.mjs — a abertura que cai na booleana da chapa inteira, num passo restaurado do cache por prefixo, segue avisada
   (stdout e stderr) e dá a mesma conta de aberturas que a execução do zero; o tempo do passo restaurado sai declarado como não medido. */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { descreverPecaReutilizavel } from './descrever-peca.mjs';
import chapaInteira from '../fixtures/descrever-sem-calar/chapa-inteira/receita.js';

const PASTA = 'tools/fixtures/descrever-sem-calar';

it('o passo restaurado do cache continua avisado, e diz que o tempo dele não foi medido', async () => {
  const pasta = mkdtempSync(join(tmpdir(), 'chapa-inteira-cache-'));
  try {
    const rodar = (cachePorPrefixo) => descreverPecaReutilizavel({ peca: `${PASTA}/chapa-inteira/receita`, modulo: chapaInteira, semVeredito: true, cachePorPrefixo, pastaDoCachePorPrefixo: pasta });
    await rodar(true);
    const quente = await rodar(true);
    const doZero = await rodar(false);
    const linha = /passo 1 \(aberturaPorContorno\): a booleana viu a chapa inteira, de 5616 faces/;
    expect(doZero.stdout).toMatch(linha);
    expect(quente.stdout).toMatch(linha);
    expect(quente.resultado.neutro.aberturas.length).toBe(doZero.resultado.neutro.aberturas.length);
    expect(quente.stdout).toMatch(/o tempo do passo não foi medido porque o cache por prefixo o restaurou \(rode com --sem-cache para medi-lo\)/);
    expect(quente.stderr).toMatch(/AVISO: 1 abertura\(s\) na booleana da chapa inteira \(o motivo e o tempo de cada uma\)\n  passo 1 /);
  } finally { rmSync(pasta, { recursive: true, force: true }); }
});
