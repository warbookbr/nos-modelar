/* As fontes do aceite e a conferência gravada da montagem: o aceite sem fontes segue valendo, a receita ou a vizinha que muda se vê sem medir, a
   conferência perdoa só a etapa que se mediu fixa, e a auditoria só se grava com o curso das juntas livre. Os três blocos da fixture servem de
   objeto: o pino da base entra no furo do meio.
 * ---
 * defeito: receita mudada depois do aceite que herda o aceite velho, aceite antigo que deixa de valer, auditoria gravada com etapa quebrada, colisão no curso ou junta sem declaração
 * escopo: [tools/modelar/fontes-do-aceite.mjs, tools/modelar/etapas-da-montagem.mjs]
 * camada: rapido
 * teto: 12
 * origem: plano cérebro por etapa e técnica, fatia 4, 2026-12-22
 * prova: tools/modelar/fontes-do-aceite.test.mjs, caso "a receita que muda depois do aceite se vê, e o aceite sem fontes não muda"
 * --- */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { aceitesVigentes } from '../../src/autoria/etapas-pela-impressao.js';
import { RECEITAS } from '../fixtures/tres-blocos-vinculados/receitas/bloco.js';
import { conferirCurso, estadoDasEtapas, gravarAuditoria, posadaNasJuntas } from './etapas-da-montagem.mjs';
import { acrescentarAceite } from '../../src/autoria/etapas-pela-impressao.js';
import { aceitesQueMudaram, fontesDaMontagem, fontesDoAceite, juntasSemDeclaracao, lerArticulacoes, lerConferencia } from './fontes-do-aceite.mjs';

const ORIGEM = fileURLToPath(new URL('../fixtures/tres-blocos-vinculados/montagens/tres-blocos.json', import.meta.url));
const DADO = JSON.parse(readFileSync(ORIGEM, 'utf8'));
const REFS = DADO.instancias.map((i) => i.alvo.ref);
const IMPRESSOES = new Map(REFS.map((ref) => [ref, `sha256:${ref}`]));
const PASTAS = [];
afterAll(() => { for (const p of PASTAS) rmSync(p, { recursive: true, force: true }); });

const giro = (mais = {}) => ({ id: 'giro', tipo: 'revolucao', fixo: { caminho: ['base'], porta: 'pino' }, movel: { caminho: ['meio'], porta: 'furo' }, acompanham: [['topo']], unidade: 'graus', curso: { minimo: 0, maximo: 40 }, passos: 4, folga: { valor: 0, unidade: 'mm' }, ...mais });

/* A montagem com os três blocos fixados, com as fontes de `impressoes`. Os contatos entre os blocos entram como o encaixe pretendido. */
async function montada({ articulacoes = null, alinhamento = null, mexer = (x) => x } = {}) {
  const pasta = mkdtempSync(join(tmpdir(), 'fontes-')); PASTAS.push(pasta);
  const arquivo = join(pasta, 'montagem.json');
  const par = (a, b) => ({ id: `${a}-${b}`, a: { caminho: [a] }, b: { caminho: [b] }, motivo: 'os blocos se apoiam um no outro' });
  const dado = mexer({ ...structuredClone(DADO), auditoriaIntersecoes: { toleranciaNumerica: 1e-6, expectativas: [par('base', 'meio'), par('meio', 'topo')] } });
  writeFileSync(arquivo, JSON.stringify(dado));
  if (articulacoes) writeFileSync(join(pasta, 'articulacoes.json'), JSON.stringify(articulacoes));
  if (alinhamento) writeFileSync(join(pasta, 'ALINHAMENTO.md'), alinhamento);
  let { registro, medido } = await estadoDasEtapas(arquivo, { receitas: RECEITAS });
  for (const id of dado.etapas) registro = acrescentarAceite(registro, medido, id, { por: 'Prova, 2026-12-22: aceito', fontes: fontesDoAceite(dado, id, IMPRESSOES) });
  writeFileSync(join(pasta, 'montagem.etapas.json'), JSON.stringify(registro));
  return { arquivo, dado, registro, medido };
}
const gravar = (arquivo, opcoes = {}) => gravarAuditoria(arquivo, { receitas: RECEITAS, impressoes: IMPRESSOES, agora: '2026-12-22T12:00:00.000Z', ...opcoes });
const mudou = ({ dado, registro }, impressoes, conferencia = null) => Object.fromEntries(aceitesQueMudaram(dado, registro, aceitesVigentes(registro), impressoes, conferencia).mudou);

describe('as fontes do aceite', () => {
  it('a receita que muda depois do aceite se vê, e o aceite sem fontes não muda', async () => {
    const m = await montada();
    expect(mudou(m, IMPRESSOES)).toEqual({});
    const outra = new Map(IMPRESSOES).set(REFS[1], 'sha256:nova');
    /* o topo se apoia no meio, e a base em ninguém */
    expect(mudou(m, outra)).toEqual({ meio: 'receita', topo: 'encaixe' });
    expect(mudou(m, new Map(IMPRESSOES).set(REFS[0], 'sha256:nova'))).toEqual({ base: 'receita', meio: 'encaixe', topo: 'encaixe' });
    const antigo = { ...m.registro, eventos: m.registro.eventos.map((e) => { const { fontes, ...aceite } = e.aceite; return { ...e, aceite }; }) };
    expect(aceitesQueMudaram(m.dado, antigo, aceitesVigentes(antigo), outra)).toEqual({ mudou: new Map(), comFontes: false });
  });

  it('o lugar da peça no montagem.json também é fonte do encaixe, e a posição de uma peça de cima não mexe na de baixo', async () => {
    const m = await montada();
    const dado = { ...m.dado, vinculos: m.dado.vinculos.map((v) => (v.alvo.instancia === 'meio' ? { ...v, acrescimo: 0.3 } : v)) };
    expect(mudou({ ...m, dado }, IMPRESSOES)).toEqual({ meio: 'encaixe', topo: 'encaixe' });
  });

  it('a conferência gravada perdoa a mudança só de texto, do evento que ela mediu e de nenhum outro', async () => {
    const m = await montada();
    const outra = new Map(IMPRESSOES).set(REFS[1], 'sha256:nova');
    expect((await gravar(m.arquivo, { impressoes: outra })).codigo).toBe(0);
    const conferencia = lerConferencia(m.arquivo);
    expect(mudou(m, outra, conferencia)).toEqual({});
    expect(conferencia.auditoria.fontes).toBe(fontesDaMontagem(m.dado, [], outra));
    conferencia.aceites.meio.evento += 7;
    expect(mudou(m, outra, conferencia)).toEqual({ meio: 'receita' });
  });
});

describe('--auditar --gravar', () => {
  it('a etapa quebrada não se confere: a auditoria não sai, e as outras ficam com as fontes de hoje', async () => {
    const m = await montada();
    writeFileSync(m.arquivo, JSON.stringify({ ...m.dado, vinculos: m.dado.vinculos.map((v) => (v.alvo.instancia === 'topo' ? { ...v, acrescimo: 0.21 } : v)) }));
    const r = await gravar(m.arquivo);
    expect(r).toMatchObject({ codigo: 1, texto: expect.stringContaining("'topo' está quebrada") });
    expect(r.texto).toContain('só ela reabre e aceita de novo');
    expect(lerConferencia(m.arquivo)).toMatchObject({ aceites: { base: {}, meio: {} } });
    expect(lerConferencia(m.arquivo)).not.toHaveProperty('auditoria');
    expect(lerConferencia(m.arquivo).aceites).not.toHaveProperty('topo');
  });

  it('grava o curso da junta livre e recusa a que bate no caminho, com a posição', async () => {
    const livre = await montada({ articulacoes: { articulacoes: [giro()] } });
    expect((await gravar(livre.arquivo)).texto).toContain('passa   giro: de 0 a 40 graus');
    expect(lerConferencia(livre.arquivo).auditoria.curso).toEqual([{ id: 'giro', minimo: 0, maximo: 40, unidade: 'graus' }]);
    /* a junta que desce o meio para dentro da base */
    const bate = await montada({ articulacoes: [giro({ tipo: 'prismatica', unidade: 'mm', curso: { minimo: -4, maximo: 0 } })] });
    const r = await gravar(bate.arquivo);
    expect(r.codigo).toBe(1);
    expect(r.texto).toMatch(/REPROVA giro[\s\S]*penetra[\s\S]*não foi gravada: há reprovação acima/);
    expect(lerConferencia(bate.arquivo)).not.toHaveProperty('auditoria');
  });

  it('a junta que a tabela do alinhamento diz que se move e ninguém declarou impede a gravação, pelo nome', async () => {
    const tabela = (curso) => `# x\n\n## Juntas\n\n| Junta | Peças | Curso |\n| --- | --- | --- |\n| Giro da base | base e meio | ${curso} |\n\n## Aceite\n`;
    expect(juntasSemDeclaracao(tabela('gira de 0° a 40°'), [])).toEqual(['Giro da base']);
    expect(juntasSemDeclaracao(tabela('gira de 0° a 40°'), [{ id: 'giroDaBase' }])).toEqual([]);
    expect(juntasSemDeclaracao(tabela('fixa, com 4 parafusos'), [])).toEqual([]);
    expect(juntasSemDeclaracao(null, [])).toEqual([]);
    const m = await montada({ alinhamento: tabela('gira de 0° a 40°') });
    expect(await gravar(m.arquivo)).toMatchObject({ codigo: 1, texto: expect.stringContaining("'Giro da base' se move") });
  });

  it('o --por fora do molde é recusado antes de medir', async () => {
    await expect(gravar('/nao/existe.json', { por: 'pode' })).rejects.toThrow(/--por: .*esperado/);
  });
});

describe('as juntas', () => {
  it('a montagem se desenha com a junta no valor pedido, e o valor fora do curso é recusado', async () => {
    const m = await montada({ articulacoes: [giro()] });
    const juntas = lerArticulacoes(m.arquivo);
    expect(conferirCurso(m.medido.resolvida, [])).toMatchObject({ ok: true, juntas: [] });
    const posada = await posadaNasJuntas(m.medido.resolvida, juntas, { giro: 40 });
    const rotacao = (r, id) => r.instancias.find((i) => i.id === id).poseMundo.rotacao[0][0];
    expect(rotacao(posada, 'meio')).toBeCloseTo(Math.cos((40 * Math.PI) / 180), 9);
    expect(rotacao(posada, 'topo')).toBeCloseTo(Math.cos((40 * Math.PI) / 180), 9);
    expect(rotacao(posada, 'base')).toBe(1);
    await expect(posadaNasJuntas(m.medido.resolvida, juntas, { giro: 41 })).rejects.toThrow('de 0 a 40 graus');
    await expect(posadaNasJuntas(m.medido.resolvida, juntas, { porta: 1 })).rejects.toThrow('as declaradas são giro');
    writeFileSync(join(m.arquivo, '../articulacoes.json'), '{}');
    expect(() => lerArticulacoes(m.arquivo)).toThrow('esperado { "articulacoes": [...] }');
  });
});
