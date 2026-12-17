/* indice-do-cerebro.test.mjs — o índice único das Instruções: a árvore de hoje medida e cada defeito plantado reprovado. */
import { describe, expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { cabecalho, classificar, conferir, gerarPagina, montar, PAGINA } from './indice-do-cerebro.mjs';

const no = (nome, extra) => ({ caminho: `.claude/skills/${nome}/SKILL.md`, nome, texto: `---\nname: ${nome}\ndescription: x\n${extra}\n---\nTEXTO-DO-CORPO-XYZ\n` });
const completo = (abertura, assuntos = 'modelagem') => `tipo: skill\nassuntos: [${assuntos}]\nvigencia: vigente\nsubstitui: []\napoia-se: []\nabertura: ${abertura}`;

describe('indice-do-cerebro', () => {
  it('lê o cabeçalho com listas', () => {
    expect(cabecalho(no('a', completo('roteiro', 'modelagem, prancha')).texto).assuntos).toEqual(['modelagem', 'prancha']);
  });
  it('passa o nó citado e o declarado', () => {
    const r = classificar([no('citada', completo('roteiro')), no('avulsa', completo('descricao'))], '{"skill": "citada"}');
    expect(r.falhas).toEqual([]);
  });
  it('reprova a skill sem citação nem declaração', () => {
    const r = classificar([no('solta', completo('roteiro'))], '{"skill": "outra-solta"}');
    expect(r.falhas.join()).toMatch(/solta.*nenhum roteiro/);
  });
  it('reprova o agente sem citação nem declaração', () => {
    const ag = { caminho: '.claude/agents/x.md', nome: 'x', texto: `---\nname: x\n${completo('roteiro').replace('skill', 'agente')}\n---\n` };
    expect(classificar([ag], '{}').falhas.join()).toMatch(/agents\/x\.md.*nenhum roteiro/);
  });
  it('reprova assunto fora da lista fechada e campo faltando', () => {
    const r = classificar([no('a', completo('descricao', 'culinaria')), no('b', 'tipo: skill\nabertura: descricao')], '');
    expect(r.falhas.join()).toMatch(/"culinaria" fora da lista/);
    expect(r.falhas.join()).toMatch(/b\/SKILL\.md: cabeçalho sem assuntos/);
  });
  it('reprova a página fora de dia e a instrução avulsa ausente', () => {
    const raiz = mkdtempSync(path.join(tmpdir(), 'cerebro-'));
    mkdirSync(path.join(raiz, '.claude/skills/a'), { recursive: true });
    writeFileSync(path.join(raiz, '.claude/skills/a/SKILL.md'), no('a', completo('descricao')).texto);
    mkdirSync(path.join(raiz, path.dirname(PAGINA)), { recursive: true });
    writeFileSync(path.join(raiz, PAGINA), 'velha\n');
    const f = conferir(raiz).falhas.join('\n');
    expect(f).toMatch(/fora de dia/);
    expect(f).toMatch(/REGRAS-DOS-AGENTES\.md: instrução avulsa do índice não existe/);
    expect(f).toMatch(/servidor\.mjs: instrução avulsa do índice não existe/);
  });
  it('a página não repete o corpo das instruções', () => {
    const r = classificar([no('a', completo('descricao'))], '');
    expect(gerarPagina(r, [])).not.toMatch(/TEXTO-DO-CORPO-XYZ/);
  });
  it('mede a árvore: 16 nós, 46 apoios, as duas avulsas e o crítico visual ainda fora', () => {
    const m = montar();
    expect(m.linhas.length).toBe(16);
    expect(m.apoios.length).toBe(46);
    expect(m.apoios.every((a) => a.por.length > 0)).toBe(true);
    expect(m.linhas.filter((l) => l.fora).map((l) => l.nome)).toEqual(['critico-visual']);
    expect(m.pagina).toMatch(/REGRAS-DOS-AGENTES\.md/);
    expect(m.pagina).toMatch(/tools\/mcp\/servidor\.mjs/);
  });
});
