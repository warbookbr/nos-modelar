import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { aplicarEscolha, comoCLI, escolhaDaFolha, trocarNoTexto } from './material-aplicar.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const FIXTURE = join(REPO, 'tools/fixtures/acervo/materiais-de-prova/receita.js');

const criadas = [];
afterAll(() => { for (const p of criadas) rmSync(p, { recursive: true, force: true }); });

/* uma cópia da receita de prova (com o import da biblioteca reescrito) e uma folha falsa ao lado, em tmp/ do repositório */
function preparar() {
  mkdirSync(join(REPO, 'tmp'), { recursive: true });
  const pasta = mkdtempSync(join(REPO, 'tmp/teste-material-aplicar-'));
  criadas.push(pasta);
  const receita = join(pasta, 'receita.js');
  /* a cópia mora em outra profundidade: o import da biblioteca de materiais passa a apontar para o mesmo arquivo do repositório */
  writeFileSync(receita, readFileSync(FIXTURE, 'utf8').replace("'../../../../src/autoria/biblioteca-de-materiais.js'",
    JSON.stringify(pathToFileURL(join(REPO, 'src/autoria/biblioteca-de-materiais.js')).href)));
  const png = Buffer.from('folha de prova');
  writeFileSync(join(pasta, 'folha.png'), png);
  const registro = {
    peca: 'materiais-de-prova', material: 'tintaComVerniz', folha: relative(REPO, join(pasta, 'folha.png')),
    sha256: createHash('sha256').update(png).digest('hex'),
    opcoes: { vermelho: { tipo: 'liso', cor: '#c03020', aspereza: 0.4, verniz: 1 }, azul: { tipo: 'liso', cor: '#2040c0', aspereza: 0.5 } },
  };
  writeFileSync(join(pasta, 'folha.json'), JSON.stringify(registro));
  return { pasta, receita, folha: relative(REPO, join(pasta, 'folha.json')) };
}

describe('material:aplicar', () => {
  it('responde a --ajuda', async () => {
    expect((await comoCLI(['--ajuda'])).stdout).toMatch(/material:aplicar -- <peça/);
  });

  it('recusa opção que não está na folha e não toca a receita', async () => {
    const { receita, folha } = preparar();
    const antes = readFileSync(receita, 'utf8');
    const r = await comoCLI([relative(REPO, receita), folha, 'verde']);
    expect(r.codigo).toBe(2);
    expect(r.stderr).toMatch(/'verde' não está na folha.*vermelho, azul/);
    expect(readFileSync(receita, 'utf8')).toBe(antes);
  });

  it('recusa folha de outra peça e folha cuja imagem mudou', () => {
    const { pasta, folha } = preparar();
    expect(() => escolhaDaFolha(folha, 'azul', { peca: 'outra-peca' })).toThrow(/é de 'materiais-de-prova'/);
    writeFileSync(join(pasta, 'folha.png'), 'outra imagem');
    expect(() => escolhaDaFolha(folha, 'azul')).toThrow(/mudou desde o registro/);
  });

  it('aplica a opção da folha na cópia da receita e a receita relida traz a opção', async () => {
    const { receita, folha } = preparar();
    const r = await aplicarEscolha({ alvo: relative(REPO, receita), folha, opcao: 'azul' });
    expect(r.material).toBe('tintaComVerniz');
    const texto = readFileSync(receita, 'utf8');
    expect(texto).toMatch(/opção 'azul' da folha .*folha\.png \(sha256 [0-9a-f]{12}\)/);
    expect(texto).toContain('tintaComVerniz: { tipo: "liso", cor: "#2040c0", aspereza: 0.5 },');
    expect(texto).toContain("vidro: comBase('vidroClaro'");
    expect(readFileSync(FIXTURE, 'utf8')).not.toContain('#2040c0');
  });

  it('trocarNoTexto recusa material ausente ou repetido', () => {
    expect(() => trocarNoTexto('const MATERIAIS = {\n  a: { cor: "#fff" },\n};', 'b', {}, 'x')).toThrow(/0 declaração/);
    expect(trocarNoTexto('const MATERIAIS = {\n  a: { cor: "#fff", x: { y: 1 } },\n  b: {},\n};', 'a', { cor: '#000' }, 'c'))
      .toBe('const MATERIAIS = {\n  /* c */\n  a: { cor: "#000" },\n  b: {},\n};');
  });
});
