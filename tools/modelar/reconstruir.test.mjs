/* reconstruir.test.mjs — a primeira entrega da ferramenta de reconstrução: a execução do zero com a impressão do neutro, o portão
   de regressão do acervo (gravar e comparar) e o resumo do perfil de CPU por função. */
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { nucleo } from '../../procedural/nucleo/entrada.js';
import { compararImpressoes, FORMATO, hashDaImpressao, principal, receitasDoAcervo, reconstruirDoZero, resumoDoPerfilDeCpu } from './reconstruir.mjs';
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';

const rodar = (passos) => nucleo(passos, {}, {}, {}, null, [], {});
const saida = () => { const linhas = []; return { linhas, escrever: (t) => linhas.push(t) }; };

describe('a impressão do neutro', () => {
  it('é a mesma para a mesma execução e muda com um vértice deslocado de um bit', () => {
    const passos = [['cubo', { origemId: 1, larg: 2, alt: 1, prof: 3 }]];
    const a = rodar(passos), b = rodar(passos);
    expect(hashDaImpressao(a)).toBe(hashDaImpressao(b));
    const [id, p] = b.V.entries().next().value;
    b.V.set(id, [p[0] + Number.EPSILON * Math.max(1, Math.abs(p[0])), p[1], p[2]]);
    expect(hashDaImpressao(b)).not.toBe(hashDaImpressao(a));
  });
});

describe('o portão de regressão', () => {
  it('acusa impressão mudada, alvo sumido, alvo que passou a falhar e alvo novo, e cala quando tudo bate', () => {
    const gravado = [{ alvo: 'a', impressao: '1' }, { alvo: 'b', impressao: '2' }, { alvo: 'c', impressao: '3' }];
    expect(compararImpressoes(gravado, gravado)).toEqual([]);
    const problemas = compararImpressoes(gravado, [{ alvo: 'a', impressao: '9' }, { alvo: 'c', erro: 'quebrou' }, { alvo: 'd', impressao: '4' }]);
    expect(problemas).toEqual(['a: a impressão mudou (1 -> 9)', 'b: sumiu', 'c: passou a falhar (quebrou)', 'd: novo, sem impressão gravada']);
  });

  it('grava e compara pela linha de comando, e sai com 1 quando a impressão gravada não bate', async () => {
    const pasta = mkdtempSync(join(tmpdir(), 'reconstruir-'));
    try {
      const arquivo = join(pasta, 'impressao.json');
      expect(await principal(['poltrona-vime-roxa', '--do-zero', `--gravar=${arquivo}`], saida())).toBe(0);
      const gravado = JSON.parse(readFileSync(arquivo, 'utf8'));
      expect(gravado.formato).toBe(FORMATO);
      expect(gravado.alvos).toEqual([expect.objectContaining({ alvo: 'procedural/pecas/poltrona-vime-roxa/receita.js', impressao: expect.stringMatching(/^[0-9a-f]{64}$/) })]);
      const igual = saida();
      expect(await principal(['poltrona-vime-roxa', '--do-zero', `--comparar=${arquivo}`], igual)).toBe(0);
      expect(igual.linhas.at(-1)).toMatch(/as 1 impressões batem/);
      /* o defeito plantado: a impressão gravada trocada */
      const { writeFileSync } = await import('node:fs');
      writeFileSync(arquivo, JSON.stringify({ ...gravado, alvos: [{ ...gravado.alvos[0], impressao: '0'.repeat(64) }] }));
      const diferente = saida();
      expect(await principal(['poltrona-vime-roxa', '--do-zero', `--comparar=${arquivo}`], diferente)).toBe(1);
      expect(diferente.linhas.at(-1)).toMatch(/a impressão mudou/);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  });

  it('--continuar retoma a gravação: o alvo já gravado não se refaz, e o novo entra no fim', async () => {
    const pasta = mkdtempSync(join(tmpdir(), 'reconstruir-'));
    try {
      const arquivo = join(pasta, 'impressao.json');
      expect(await principal(['poltrona-vime-roxa', '--do-zero', `--gravar=${arquivo}`], saida())).toBe(0);
      const s = saida();
      expect(await principal(['poltrona-vime-roxa', 'poltrona-vime-azul', '--do-zero', '--continuar', `--gravar=${arquivo}`], s)).toBe(0);
      expect(s.linhas).toHaveLength(1);
      expect(s.linhas[0]).toMatch(/poltrona-vime-azul/);
      expect(JSON.parse(readFileSync(arquivo, 'utf8')).alvos.map((x) => x.alvo)).toEqual(['procedural/pecas/poltrona-vime-roxa/receita.js', 'procedural/pecas/poltrona-vime-azul/receita.js']);
      expect(await principal(['poltrona-vime-roxa', '--do-zero', '--continuar'], saida())).toBe(2);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  });

  it('recusa rodar sem --do-zero e sem alvo, dizendo o comando', async () => {
    const s = saida();
    expect(await principal(['poltrona-vime-roxa'], s)).toBe(2);
    expect(s.linhas[0]).toMatch(/--do-zero/);
    expect(await principal(['--do-zero'], s)).toBe(2);
    expect(s.linhas.at(-1)).toMatch(/diga as peças ou --acervo/);
  });

  it('o acervo lista as receitas das peças e das partes', () => {
    const lista = receitasDoAcervo();
    expect(lista.length).toBeGreaterThan(100);
    expect(lista).toContain('procedural/pecas/bicicleta-urbana/receita.js');
    expect(lista).toContain('procedural/pecas/carro-fastback/partes/lataria/receita.js');
  });
});

describe('o perfil', () => {
  it('separa carga, geração e execução, com o tempo por passo e as funções da execução', async () => {
    const r = await reconstruirDoZero(resolverCaminhoReceita('poltrona-vime-roxa'), { perfil: true, topo: 5 });
    expect(r.passos).toBeGreaterThan(0);
    expect(r.perfil.porOperacao.reduce((s, o) => s + o.passos, 0)).toBe(r.passos);
    expect(r.perfil.execucao.proprio.length).toBeGreaterThan(0);
  });

  it('o resumo por função soma o tempo próprio no topo da pilha e o inclusivo uma vez por amostra', () => {
    const quadro = (id, nome, filhos = []) => ({ id, callFrame: { functionName: nome, url: '', lineNumber: 0 }, children: filhos });
    /* raiz -> f -> g, e g recursiva (g -> g): a amostra em g dentro de g conta g uma vez só no inclusivo */
    const perfil = { nodes: [quadro(1, '(root)', [2]), quadro(2, 'f', [3]), quadro(3, 'g', [4]), quadro(4, 'g')], samples: [3, 4, 2, 4], timeDeltas: [0, 1000, 1000, 1000, 1000] };
    const r = resumoDoPerfilDeCpu(perfil);
    expect(r.proprio).toEqual([{ funcao: 'g', ms: 3, parte: 0.75 }, { funcao: 'f', ms: 1, parte: 0.25 }]);
    expect(r.inclusivo.find((x) => x.funcao === 'g').ms).toBe(3);
    expect(r.inclusivo.find((x) => x.funcao === 'f').ms).toBe(4);
  });
});
