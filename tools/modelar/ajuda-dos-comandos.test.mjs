/* A ajuda de `ondulacao`, `contorno` e `contorno:prancha`: diz as opções, sai com zero e não lê `--ajuda` como nome de peça.
 * ---
 * defeito: `--ajuda` lido como peça, ou ajuda que não diz as opções que o comando lê
 * escopo: [tools/modelar/ondulacao-da-superficie.mjs, tools/modelar/contorno-da-imagem.mjs, tools/modelar/prancha/prancha-dos-contornos.mjs]
 * camada: rapido
 * teto: 12
 * origem: plano cérebro por etapa e técnica, reflexão das folhas, 2026-12-21
 * prova: tools/modelar/ajuda-dos-comandos.test.mjs, caso "sem argumento o comando recusa com a mesma ajuda"
 * --- */
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { REPO } from './resolver-caminho-receita.mjs';

const rodar = (...args) => spawnSync(process.execPath, args, { cwd: REPO, encoding: 'utf8' });
const COMANDOS = [
  ['tools/modelar/ondulacao-da-superficie.mjs', ['--opcao', '--passo', '--limiar-mm', '--raio', '--zona', '--emenda-graus', '--virada-graus', '--sem-cache']],
  ['tools/modelar/contorno-da-imagem.mjs', ['--regioes', '--saida', '--opacidade', '--fora-do-repositorio', '--acao', '--registrar', '--nova-serie', '--aceite-humano', '--por', '--pendencias', '"ancoras"']],
  ['tools/modelar/prancha/prancha-dos-contornos.mjs', ['--titulo', '--acao', '--registrar', '--nova-serie', '--aceite-humano', '--por', '--pendencias', '"cotas"']],
];

describe('a ajuda dos comandos de superfície e de imagem', () => {
  it.each(COMANDOS)('%s --ajuda diz as opções e sai com zero', (comando, opcoes) => {
    const r = rodar(comando, '--ajuda');
    expect(r).toMatchObject({ status: 0, stderr: '' });
    for (const opcao of opcoes) expect(r.stdout, opcao).toContain(opcao);
  });

  it('sem argumento o comando recusa com a mesma ajuda', () => {
    for (const [comando] of COMANDOS) {
      const r = rodar(comando);
      expect(r).toMatchObject({ status: 2, stdout: '' });
      expect(r.stderr).toMatch(/falta[\s\S]*--ajuda/);
    }
  });
});
