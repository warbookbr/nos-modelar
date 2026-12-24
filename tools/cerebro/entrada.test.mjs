/* A entrada única do repositório: sem peça, a borda com o estado do projeto; `--trabalho`, a ficha do que não é peça; e a ferramenta do MCP
   com o mesmo texto da linha de comando.
 * ---
 * defeito: estado do projeto que não acompanha os planos, trabalho sem ficha ou com janela vazia, MCP que responde diferente do terminal
 * escopo: [tools/cerebro/estado-do-projeto.mjs, tools/cerebro/lugar.mjs, tools/mcp/perfis/lugar.mjs, docs/modelar/cerebro/trabalhos/]
 * camada: rapido
 * teto: 12
 * origem: plano cérebro por etapa e técnica, fatia 5, 2026-12-22
 * prova: tools/cerebro/entrada.test.mjs, caso "a ficha do plano traz a fatia em aberto, ou a do andamento quando ele já a conta"
 * --- */
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { lugarEntrada, lugarPorMcp } from '../mcp/perfis/lugar.mjs';
import { linhasDoProjeto, planosAtivos, tarefasAbertas } from './estado-do-projeto.mjs';
import { PASTA_DOS_TRABALHOS, rodar, TRABALHOS } from './lugar.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const criadas = [];
afterAll(() => { for (const r of criadas) rmSync(r, { recursive: true, force: true }); });
/* Montado por partes para o gate de links não tomar o plano de mentira por citação quebrada. */
const PLANO_DE_TESTE = ['docs', 'modelar', 'planos', '2026-01-01-teste.md'].join('/');
const PLANO = `# O plano de teste

**Estado:** ativo

**Território:** \`src/teste/\`. A pasta do lado só entra depois.

## Fatias

1. Medir. Feita em 2026-01-02.
2. Cortar o README
   em tópicos. Com teto.
3. Fechar.
`;
function repositorio({ planos = {}, indice = '# Planos\n', tarefas = '_Nenhuma tarefa aberta._' } = {}) {
  const raiz = mkdtempSync(join(tmpdir(), 'entrada-'));
  criadas.push(raiz);
  const gravar = (relativo, texto) => { mkdirSync(dirname(join(raiz, relativo)), { recursive: true }); writeFileSync(join(raiz, relativo), texto); };
  gravar('docs/modelar/planos/README.md', indice);
  for (const [arquivo, texto] of Object.entries(planos)) gravar(arquivo, texto);
  gravar('comunicacao.md', `# Comunicação\n\n## Tarefas\n\n${tarefas}\n`);
  return raiz;
}

describe('o estado do projeto', () => {
  it('a ficha do plano traz a fatia em aberto, ou a do andamento quando ele já a conta', () => {
    const linha = (texto) => linhasDoProjeto(repositorio({ planos: { [PLANO_DE_TESTE]: texto } }), { inteiro: true })[1];
    expect(linha(PLANO)).toBe(`plano 1: O plano de teste, em \`${PLANO_DE_TESTE}\`; território: \`src/teste/\`; fatia 2 em aberto: Cortar o README em tópicos.`);
    expect(linha(`${PLANO}\n## Andamento\n\nFatia 2, 2026-01-03: pronta.\n`)).toContain('o andamento já conta a fatia 2: leia nele o que falta');
    expect(linha(`${PLANO}\n## Andamento\n\nFatia 1, 2026-01-02: pronta.\n`)).toContain('fatia 2 em aberto');
    expect(linha(PLANO.replace('tópicos. Com', 'tópicos. Feita. Com').replace('3. Fechar.', '3. Fechar. Feita.'))).toContain('todas as fatias feitas, falta encerrar');
  });

  it('os planos saem na prioridade do índice, e o que não é ativo fica de fora', () => {
    const b = PLANO_DE_TESTE.replace('teste.md', 'b.md');
    const c = PLANO_DE_TESTE.replace('teste.md', 'c.md');
    const raiz = repositorio({ planos: { [PLANO_DE_TESTE]: PLANO, [b]: PLANO.replace('de teste', 'primeiro'), [c]: PLANO.replace('ativo', 'rascunho') }, indice: '# Planos\n\n**Planos ativos:**\n\n1. [B](2026-01-01-b.md).\n2. [T](2026-01-01-teste.md).\n' });
    expect(planosAtivos(raiz).map((p) => p.titulo)).toEqual(['O plano primeiro', 'O plano de teste']);
  });

  it('sem plano, diz que o backlog não autoriza; a tarefa do canal sai com o que falta', () => {
    expect(linhasDoProjeto(repositorio())).toEqual(['nenhum plano ativo: o backlog não autoriza implementação', 'nenhuma tarefa em `comunicacao.md`']);
    const raiz = repositorio({ tarefas: '### T3 — Cortar\n\n- **Status:** feita\n\n### Tarefa 4 — Medir\n\n- **Status:** aberta\n' });
    expect(tarefasAbertas(raiz).map((t) => t.id)).toEqual(['T3', 'Tarefa 4']);
    expect(linhasDoProjeto(raiz).slice(1)).toEqual(['tarefa em `comunicacao.md`, T3: Cortar; feita, falta revisar o relatório e limpar a tarefa', 'tarefa em `comunicacao.md`, Tarefa 4: Medir; aberta, com a outra IA, e os arquivos dela não se tocam até o relatório']);
  });
});

describe('os trabalhos que não são peça', () => {
  it('cada um tem a sua ficha, preenchida, e o nome desconhecido é recusado com a lista', async () => {
    expect(readdirSync(join(REPO, PASTA_DOS_TRABALHOS)).sort()).toEqual(TRABALHOS.map((t) => `${t}.md`).sort());
    const raiz = repositorio({ planos: { [PLANO_DE_TESTE]: PLANO, 'docs/modelar/decisoes/README.md': '<!-- decisoes:inicio -->\n- 2026-01-01: [Fica assim](registros/a.md)\n<!-- decisoes:fim -->\n' } });
    for (const trabalho of TRABALHOS) {
      const { codigo, texto } = await rodar([`--trabalho=${trabalho}`], { raiz });
      expect(codigo, trabalho).toBe(0);
      expect(texto.split('\n')[0], trabalho).toBe('lugar: fora-do-mapa; falta: o que a ficha do trabalho pede na saída');
      expect(texto, trabalho).toContain('plano 1: O plano de teste');
      expect(texto, trabalho).not.toContain('{{');
      expect(texto.includes('Fica assim'), trabalho).toBe(trabalho === 'pesquisar');
    }
    const ruim = await rodar(['--trabalho=medir'], { raiz });
    expect([ruim.codigo, ruim.texto]).toEqual([2, expect.stringContaining(TRABALHOS.join(', '))]);
    expect((await rodar(['garrafa', '--trabalho=plano'], { raiz })).codigo).toBe(2);
  });
});

describe('a ferramenta do MCP', () => {
  it('devolve o texto da linha de comando, com a recusa no mesmo texto', async () => {
    for (const [entrada, argv] of [[{}, []], [{ trabalho: 'defeito' }, ['--trabalho=defeito']], [{ peca: 'objeto-novo', nova: true }, ['objeto-novo', '--nova']], [{ peca: 'objeto-novo', nova: true, familia: 'mola' }, ['objeto-novo', '--nova', '--familia=mola']], [{ peca: 'nome-que-falta' }, ['nome-que-falta']]]) {
      const pedido = lugarEntrada.parse(entrada);
      const cli = await rodar(argv);
      const mcp = await lugarPorMcp(pedido);
      expect([mcp.codigo, mcp.texto], argv.join(' ')).toEqual([cli.codigo, cli.texto]);
      expect(mcp.ok).toBe(cli.codigo === 0);
      if (mcp.ok) expect(mcp.resultado).toEqual(JSON.parse((await rodar([...argv, '--json'])).texto));
    }
  });
});
