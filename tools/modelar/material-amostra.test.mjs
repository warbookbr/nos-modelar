/* material-amostra.test.mjs — a amostra rápida: a forma de prova escolhida, as recusas e o PNG determinístico nos dois sentidos. */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { normalizarMaterial } from '../../src/autoria/material-da-receita.js';
import { comoCLI, formaDaAmostra, lerMaterialDoAlvo, receitaDaForma } from './material-amostra.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const pasta = mkdtempSync(join(REPO, 'tmp', 'teste-material-amostra-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));

describe('material:amostra', () => {
  it('responde a --ajuda e recusa alvo, forma e lado errados com código 2', async () => {
    expect((await comoCLI(['--ajuda'])).stdout).toMatch(/<peça>:<material>/);
    expect((await comoCLI(['materiais-de-prova'])).codigo).toBe(2);
    expect((await comoCLI(['materiais-de-prova:naoExiste'])).stderr).toMatch(/os declarados são .*tintaComVerniz/);
    expect((await comoCLI(['materiais-de-prova:tintaComVerniz', '--lado=20'])).stderr).toMatch(/--lado vai de 128/);
    expect((await comoCLI(['materiais-de-prova:tintaComVerniz', '--forma=cubo'])).stderr).toMatch(/as formas são esfera, cilindro, placa/);
  });

  it('escolhe a forma pela projeção do relevo, e a esfera sem relevo', () => {
    expect(formaDaAmostra(normalizarMaterial('a', { cor: '#fff' }))).toBe('esfera');
    expect(formaDaAmostra(normalizarMaterial('a', { relevo: { tipo: 'bandaDeRodagem' } }))).toBe('cilindro');
    expect(formaDaAmostra(normalizarMaterial('a', { relevo: { tipo: 'granulado' } }))).toBe('placa');
    expect(formaDaAmostra(normalizarMaterial('a', { relevo: { tipo: 'bandaDeRodagem', projecao: 'plana' } }))).toBe('placa');
    expect(formaDaAmostra(normalizarMaterial('a', {}), 'cilindro')).toBe('cilindro');
    expect(receitaDaForma('esfera', 'a', {})).toEqual(receitaDaForma('esfera', 'a', {}));
  });

  it('lê o material da receita e o avulso, embrulhado ou não', async () => {
    expect((await lerMaterialDoAlvo('materiais-de-prova:vidro')).declaracao.transmissao).toBe(1);
    const avulso = join(pasta, 'meu.json');
    writeFileSync(avulso, JSON.stringify({ nome: 'azulFosco', material: { cor: '#2040a0', aspereza: 0.8 } }));
    expect(await lerMaterialDoAlvo(relative(REPO, avulso))).toMatchObject({ nome: 'azulFosco', declaracao: { aspereza: 0.8 } });
    writeFileSync(avulso, JSON.stringify({ cor: '#2040a0' }));
    expect((await lerMaterialDoAlvo(relative(REPO, avulso))).nome).toBe('meu');
  });

  it('a mesma declaração dá o mesmo PNG, byte a byte, e outra declaração dá outro', async () => {
    const saida = (n) => relative(REPO, join(pasta, `${n}.png`));
    const a = await comoCLI(['materiais-de-prova:tintaComVerniz', `--saida=${saida('a')}`, '--lado=128']);
    const b = await comoCLI(['materiais-de-prova:tintaComVerniz', `--saida=${saida('b')}`, '--lado=128']);
    const c = await comoCLI(['materiais-de-prova:acoPintado', `--saida=${saida('c')}`, '--lado=128', '--forma=esfera']);
    expect([a.codigo, b.codigo, c.codigo], a.stderr ?? c.stderr).toEqual([0, 0, 0]);
    expect(readFileSync(join(pasta, 'a.png')).equals(readFileSync(join(pasta, 'b.png')))).toBe(true);
    expect(readFileSync(join(pasta, 'a.png')).equals(readFileSync(join(pasta, 'c.png')))).toBe(false);
  }, 120_000);
});
