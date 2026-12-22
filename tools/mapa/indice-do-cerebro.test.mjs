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
    expect(cabecalho(no('a', completo('ficha', 'modelagem, prancha')).texto).assuntos).toEqual(['modelagem', 'prancha']);
  });
  it('passa o nó citado e o declarado', () => {
    const r = classificar([no('citada', completo('ficha')), no('avulsa', completo('descricao'))], 'Siga a skill citada.');
    expect(r.falhas).toEqual([]);
  });
  it('reprova a skill sem citação nem declaração', () => {
    const r = classificar([no('solta', completo('ficha'))], 'Siga a skill outra-solta.');
    expect(r.falhas.join()).toMatch(/solta.*nenhuma ficha do mapa/);
  });
  it('reprova o agente sem citação nem declaração', () => {
    const ag = { caminho: '.claude/agents/x.md', nome: 'x', texto: `---\nname: x\n${completo('ficha').replace('skill', 'agente')}\n---\n` };
    expect(classificar([ag], '').falhas.join()).toMatch(/agents\/x\.md.*nenhuma ficha do mapa/);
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
  it('reprova a instrução do MCP que sai do lugar apontado e passa quando volta', () => {
    const raiz = mkdtempSync(path.join(tmpdir(), 'cerebro-'));
    mkdirSync(path.join(raiz, '.claude'), { recursive: true });
    mkdirSync(path.join(raiz, 'tools/mcp'), { recursive: true });
    writeFileSync(path.join(raiz, '.claude/REGRAS-DOS-AGENTES.md'), '# regras\n');
    writeFileSync(path.join(raiz, 'tools/mcp/servidor.mjs'), 'export const OUTRA = 1;\n');
    expect(montar(raiz).falhas.join()).toMatch(/servidor\.mjs: não traz mais INSTRUCOES_AGENTE/);
    writeFileSync(path.join(raiz, 'tools/mcp/servidor.mjs'), 'export const INSTRUCOES_AGENTE = [];\n');
    expect(montar(raiz).falhas).toEqual([]);
  });
  it('a página não repete o corpo das instruções', () => {
    const r = classificar([no('a', completo('descricao'))], '');
    expect(gerarPagina(r, [])).not.toMatch(/TEXTO-DO-CORPO-XYZ/);
  });
  it('mede a árvore: 17 nós, 46 apoios, as duas avulsas e nenhum fora', () => {
    const m = montar();
    expect(m.linhas.length).toBe(17);
    expect(m.apoios.length).toBe(46);
    expect(m.apoios.every((a) => a.por.length > 0)).toBe(true);
    expect(m.linhas.filter((l) => l.fora).map((l) => l.nome)).toEqual([]);
    expect(m.pagina).toMatch(/REGRAS-DOS-AGENTES\.md/);
    expect(m.pagina).toMatch(/tools\/mcp\/servidor\.mjs/);
  });
});

describe('o cabeçalho do índice fora das réguas de tamanho', () => {
  it('tira só os campos do índice do cabeçalho, e não a mesma linha no corpo', async () => {
    const { semCamposDoIndice, contarPalavras } = await import('./instrucoes-curtas.mjs');
    const t = '---\nname: a\ntipo: skill\nassuntos: [modelagem]\nabertura: descricao\n---\ntipo: isto é corpo e conta\n';
    expect(semCamposDoIndice(t)).toBe('---\nname: a\n---\ntipo: isto é corpo e conta\n');
    expect(contarPalavras(semCamposDoIndice(t))).toBe(contarPalavras('---\nname: a\n---\ntipo: isto é corpo e conta\n'));
  });
  it('o corpo que cresce continua contando nas duas réguas', async () => {
    const { semCamposDoIndice, contarPalavras } = await import('./instrucoes-curtas.mjs');
    const base = '---\nname: a\ntipo: skill\n---\numa duas\n';
    const maior = '---\nname: a\ntipo: skill\n---\numa duas tres\n';
    expect(contarPalavras(semCamposDoIndice(maior))).toBe(contarPalavras(semCamposDoIndice(base)) + 1);
    expect(Buffer.byteLength(semCamposDoIndice(maior))).toBeGreaterThan(Buffer.byteLength(semCamposDoIndice(base)));
  });
});
