/* As etapas `montar`, `exportar` e `fechada` e as duas bordas: cada ponto casa na pasta montada para ele, a rodada nova não herda o aceite de
   antes, o destino só fecha com o registro das fontes de hoje e a irregularidade sai com o arquivo. Nada é medido nem exportado de verdade: os
   exportadores são de prova, e o percurso inteiro com os de verdade está no banco de provas.
 * ---
 * defeito: rodada nova que herda o aceite da montagem velho, objeto dado como pronto sem auditoria, arquivo exportado de receita velha tido como atual, JSON quebrado que derruba o lugar em vez de ser apontado
 * escopo: [tools/cerebro/montar-e-exportar.mjs, tools/cerebro/exportar-destino.mjs, tools/cerebro/lugar.mjs, src/autoria/destino-da-peca.js, docs/modelar/cerebro/etapas/]
 * camada: rapido
 * teto: 12
 * origem: plano cérebro por etapa e técnica, fatia 4, 2026-12-22
 * prova: tools/cerebro/montar-e-exportar.test.mjs, caso "a rodada nova que fecha volta a decidir: o aceite da receita anterior não vale para ela"
 * --- */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { normalizarDestino } from '../../src/autoria/destino-da-peca.js';
import { normalizarPlanoDeModelagem } from '../../src/autoria/plano-de-modelagem.js';
import { arquivoDaConferencia, fontesDaMontagem, fontesDoAceite, impressoesDasReceitas } from '../modelar/fontes-do-aceite.mjs';
import { impressaoDasFontes } from '../modelar/rodada-de-modelagem.mjs';
import { rodar as rodarExportar } from './exportar-destino.mjs';
import { foraDoMapa, lugarDaPeca, PASTA_DAS_FICHAS, rodar } from './lugar.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const RAIZ = mkdtempSync(join(tmpdir(), 'montar-'));
afterAll(() => rmSync(RAIZ, { recursive: true, force: true }));
const pastaDe = (nome) => join(RAIZ, 'procedural/pecas', nome);
function gravar(alvo, conteudo) { mkdirSync(dirname(alvo), { recursive: true }); writeFileSync(alvo, typeof conteudo === 'string' ? conteudo : JSON.stringify(conteudo)); }

const DESTINO = { formato: 'step', caminho: 'exportacoes/corpo.step' };
const plano = (destino) => ({ objeto: 'peça de prova das etapas do fim', referencias: ['alvo.md'], escala: { medida: 'altura', milimetros: 100 }, partes: [{ nome: 'corpo', forma: 'caixa reta de prova', tecnica: 'cubo', tecnicas: ['primitivas'] }], criteriosDeReprovacao: ['o corpo não é uma caixa'], ...(destino ? { destino } : {}) });
const receita = (destino, params = {}) => `export default { PLANO: ${JSON.stringify(plano(destino))}, PARAMS: ${JSON.stringify(params)}, PASSOS: [['parte', { nome: 'corpo' }]] };\n`;
const ALINHAMENTO = (extra = '') => `# Prova\n\n## Medidas\n\n| Medida | Milímetros | Fonte |\n| --- | --- | --- |\n| altura | 100 | prova |\n\n## Partes\n\n1. \`base\`\n2. \`braco\`\n${extra}\n## Aceite\n\n- alinhamento: aceito pela pessoa em 2026-12-22, "pode"\n`;
/* Uma rodada fechada da receita de hoje, com a decisão da pessoa ou sem ela. */
function rodada(ref, pasta, { numero = 1, efeito = 'aceita' } = {}) {
  const sha256 = impressaoDasFontes(join(pasta, 'receita.js')).sha256;
  gravar(join(pasta, `rodadas/rodada-0${numero}.json`), { formato: 'mecanifica.rodada-de-modelagem', versao: 1, peca: ref, numero, registradaEm: '2026-12-22T10:00:00.000Z', medidas: { passou: true, relatorio: 'prova' }, partes: [{ nome: 'corpo', confere: true, observacao: '' }],
    receita: { sha256, fontes: sha256, diferenca: { primeira: true, removidas: 0, acrescentadas: 0, linhas: [] } }, notaDePassagem: 'prova', veredito: { formato: 'mecanifica.veredito-de-forma', versao: 1, alvo: 'alvo.md', nota: 9, defeitos: [], observacao: 'prova' } });
  const arquivo = join(pasta, 'rodadas/decisoes-da-pessoa.json');
  if (efeito) gravar(arquivo, { formato: 'mecanifica.decisoes-da-pessoa', versao: 2, peca: ref, decisoes: [{ rodada: numero, decisao: 'Prova, 2026-12-22: pode', gravadaEm: '2026-12-22T11:00:00.000Z', efeito }] });
  else rmSync(arquivo, { force: true });
}
function peca(nome, { destino = null } = {}) { gravar(join(pastaDe(nome), 'receita.js'), receita(destino)); gravar(join(pastaDe(nome), 'ALINHAMENTO.md'), ALINHAMENTO()); rodada(nome, pastaDe(nome)); return nome; }

/* O objeto de duas peças com o braço no pino da base. `aceitas` são as instâncias com aceite; `fontes` diz se o aceite as grava. */
function objeto(nome, { aceitas = ['base', 'braco'], fontes = true, destino = null, juntas = '', auditada = false } = {}) {
  const pasta = pastaDe(nome);
  const dado = { instancias: ['base', 'braco'].map((id) => ({ id, alvo: { tipo: 'peca', ref: `${nome}/${id}` } })), etapas: ['base', 'braco'],
    posicoes: [{ id: 'p', instancia: 'braco', porta: 'furo', em: { instancia: 'base', porta: 'pino' }, unidade: 'mm', afastamento: 0 }], vinculos: [{ id: 'v', alvo: { instancia: 'braco', param: 'raio' }, de: { instancia: 'base', porta: 'pino', medida: 'raio' }, unidade: 'mm', acrescimo: 0.2 }] };
  gravar(join(pasta, 'montagem.json'), dado);
  gravar(join(pasta, 'ALINHAMENTO.md'), ALINHAMENTO(juntas));
  for (const id of ['base', 'braco']) { gravar(join(pasta, 'partes', id, 'receita.js'), receita(id === 'braco' ? destino : null, { raio: 4.2 })); rodada(`${nome}/${id}`, join(pasta, 'partes', id)); }
  const impressoes = impressoesDasReceitas(dado, { raiz: RAIZ });
  gravar(join(pasta, 'montagem.etapas.json'), { formato: 'mecanifica.registro-de-etapas', versao: 3, montagem: nome, eventos: aceitas.map((instancia) => ({ tipo: 'aceite', instancia, aceite: { por: 'Prova, 2026-12-22: aceito', ...(fontes ? { fontes: fontesDoAceite(dado, instancia, impressoes) } : {}) } })) });
  if (auditada) auditar(nome);
  return nome;
}
/* O que `--auditar --gravar` deixaria, com toda etapa medida fixa. */
function auditar(nome) {
  const arquivo = join(pastaDe(nome), 'montagem.json');
  const dado = JSON.parse(readFileSync(arquivo, 'utf8'));
  const impressoes = impressoesDasReceitas(dado, { raiz: RAIZ });
  gravar(arquivoDaConferencia(arquivo), { aceites: Object.fromEntries(dado.etapas.map((id, evento) => [id, { evento, ...fontesDoAceite(dado, id, impressoes) }])), auditoria: { fontes: fontesDaMontagem(dado, [], impressoes), curso: [] } });
}
const mudarReceita = (nome, id, opcoes) => { const pasta = join(pastaDe(nome), 'partes', id); const a = join(pasta, 'receita.js'); writeFileSync(a, `${readFileSync(a, 'utf8')}// mudou\n`); rodada(`${nome}/${id}`, pasta, { numero: 2, ...opcoes }); };
const ver = (nome) => lugarDaPeca(nome, { raiz: RAIZ });
const onde = async (nome) => { const { lugar, regra, foco } = await ver(nome); return [lugar, regra, foco]; };
const passos = (texto) => [...new Set([...texto.matchAll(/^### Passo: (.*)$/gm)].map((m) => m[1]))];

describe('montar', () => {
  it('a peça a fixar traz só o passo dela, o comando pronto e a junta que falta declarar', async () => {
    const l = await ver(objeto('fixar', { aceitas: ['base'], juntas: '\n## Juntas\n\n| Junta | Peças | Curso |\n| --- | --- | --- |\n| giro | base e braco | gira de 0° a 90° |\n' }));
    expect(l).toMatchObject({ lugar: 'montar', regra: 11, foco: 'fixar/braco' });
    expect(passos(l.ficha.texto)).toEqual(['a peça a fixar']);
    expect(l.ficha.texto).toContain('`npm run etapas -- procedural/pecas/fixar/montagem.json --fixar braco --por "<quem>, <AAAA-MM-DD>: <palavras>"`');
    expect(l.ficha.texto).toContain('ninguém declarou: `giro`');
    expect(l.ficha.texto).toContain('--efeito=muda --rodada 1 --substituir`');
    expect(l.ficha.texto).not.toContain('{{');
  });

  it('o aceite de antes das fontes vale como estava, sem auditoria cobrada; o aceite com fontes a cobra', async () => {
    expect(await onde(objeto('antigo', { fontes: false }))).toEqual(['fechada', 13, 'antigo']);
    mudarReceita('antigo', 'base');
    expect(await onde('antigo')).toEqual(['fechada', 13, 'antigo']);
    const l = await ver(objeto('sem-auditoria'));
    expect(l).toMatchObject({ lugar: 'montar', regra: 11, foco: 'sem-auditoria', falta: expect.stringContaining('a auditoria do conjunto') });
    expect(passos(l.ficha.texto)).toEqual(['a auditoria']);
    auditar('sem-auditoria');
    expect(await onde('sem-auditoria')).toEqual(['fechada', 13, 'sem-auditoria']);
  });

  it('a rodada nova que fecha volta a decidir: o aceite da receita anterior não vale para ela', async () => {
    objeto('herdeira', { auditada: true });
    mudarReceita('herdeira', 'base', { efeito: null });
    expect(await onde('herdeira')).toEqual(['decidir', 9, 'herdeira/base']);
    /* a pessoa aceita a forma, e o encaixe ainda se confere */
    rodada('herdeira/base', join(pastaDe('herdeira'), 'partes/base'), { numero: 2 });
    const l = await ver('herdeira');
    expect(l).toMatchObject({ lugar: 'montar', regra: 11, foco: 'herdeira/base', falta: expect.stringContaining('a receita dela mudou depois do aceite') });
    expect(passos(l.ficha.texto)).toEqual(['a peça que mudou']);
    expect(l.ficha.texto).toContain('o aceite de antes da mudança: Prova, 2026-12-22: aceito');
    expect(l.ficha.texto).not.toContain('aceite da instância base:');
    /* medida e igual, segue aceita sem a pessoa */
    auditar('herdeira');
    expect(await onde('herdeira')).toEqual(['fechada', 13, 'herdeira']);
  });

  it('a peça que mudou só no texto, com a conferência gravada, segue decidida e pede só a conferência da montagem', async () => {
    objeto('conferida', { auditada: true });
    const pasta = join(pastaDe('conferida'), 'partes/base');
    rmSync(join(pasta, 'rodadas/decisoes-da-pessoa.json'));
    writeFileSync(join(pasta, 'receita.js'), `${readFileSync(join(pasta, 'receita.js'), 'utf8')}// só texto\n`);
    expect(await onde('conferida')).toEqual(['criticar', 8, 'conferida/base']);
    gravar(join(pasta, 'rodadas/conferencia.json'), { rodada: 1, receita: impressaoDasFontes(join(pasta, 'receita.js')).sha256, conferidaEm: '2026-12-22T12:00:00.000Z' });
    expect(await onde('conferida')).toEqual(['montar', 11, 'conferida/base']);
    auditar('conferida');
    expect(await onde('conferida')).toEqual(['fechada', 13, 'conferida']);
    gravar(join(pasta, 'rodadas/conferencia.json'), '{ "rodada": ');
    expect(await onde('conferida')).toEqual(['situacao-irregular', 1, 'conferida']);
  });

  it('o montagem.json que muda depois da auditoria a reabre', async () => {
    objeto('mexida', { auditada: true });
    const arquivo = join(pastaDe('mexida'), 'montagem.json');
    const dado = JSON.parse(readFileSync(arquivo, 'utf8'));
    gravar(arquivo, { ...dado, posicoes: [{ ...dado.posicoes[0], afastamento: 1 }] });
    expect(await ver('mexida')).toMatchObject({ lugar: 'montar', foco: 'mexida/braco', falta: expect.stringContaining('o lugar dela no montagem.json') });
    gravar(arquivo, { ...dado, apoioNoChao: {} });
    expect(await ver('mexida')).toMatchObject({ lugar: 'montar', foco: 'mexida', falta: expect.stringContaining('algo mudou depois da última') });
  });
});

describe('exportar', () => {
  const chamadas = [];
  const exportadores = { step: async ({ u, saida }) => { chamadas.push([u.ref, u.destino.unidade]); gravar(saida, 'ISO-10303-21;'); return { arquivos: [saida], prova: '1 corpo(s)' }; }, glb: async ({ saida }) => { gravar(saida, ''); return { arquivos: [saida], prova: 'vazio' }; } };
  const exportar = (nome, opcoes = {}) => rodarExportar([nome], { raiz: RAIZ, exportadores, ...opcoes });

  it('gera o declarado, grava o registro e fecha; a receita que muda reabre, e o arquivo apagado não', async () => {
    peca('com-destino', { destino: DESTINO });
    const l = await ver('com-destino');
    expect(l).toMatchObject({ lugar: 'exportar', regra: 12 });
    expect(l.ficha.texto).toContain('onde: `procedural/pecas/com-destino/exportacoes/corpo.step`');
    expect(l.ficha.texto).toContain('`npm run exportar:destino -- com-destino`');
    const r = await exportar('com-destino');
    expect(r).toMatchObject({ codigo: 0, texto: expect.stringMatching(/gerado: .*corpo\.step, 13 bytes\nconferido: 1 corpo\(s\)\nlugar: fechada/) });
    expect(chamadas).toEqual([['com-destino', 'mm']]);
    rmSync(join(pastaDe('com-destino'), 'exportacoes'), { recursive: true });
    expect(await onde('com-destino')).toEqual(['fechada', 13, 'com-destino']);
    gravar(join(pastaDe('com-destino'), 'receita.js'), receita({ ...DESTINO, unidade: 'm' }));
    expect((await exportar('com-destino')).texto).toContain('ainda não chegou à exportação do destino, e nada foi gerado. lugar: criticar');
    rodada('com-destino', pastaDe('com-destino'));
    expect(await ver('com-destino')).toMatchObject({ lugar: 'exportar', falta: expect.stringContaining('mudou depois da última exportação') });
  });

  it('sem destino a etapa é pulada e o comando diz a saída; o arquivo vazio não se registra', async () => {
    peca('sem-destino');
    expect(await onde('sem-destino')).toEqual(['fechada', 13, 'sem-destino']);
    expect(await exportar('sem-destino')).toMatchObject({ codigo: 2, texto: expect.stringContaining('não declara `destino`') });
    peca('vazia', { destino: { formato: 'glb', caminho: 'exportacoes/v.glb' } });
    expect((await exportar('vazia')).texto).toContain('não existe ou está vazio; nada foi registrado');
    expect(existsSync(join(pastaDe('vazia'), 'exportacao.json'))).toBe(false);
    expect(await exportar('nao-existe')).toMatchObject({ codigo: 2, texto: expect.stringContaining('não há peça') });
  });

  it('a peça de montagem cuja medida vem da vizinha só sai com o mesmo valor na TABELA, e a vizinha que muda reabre a exportação', async () => {
    objeto('vinculada', { destino: DESTINO, auditada: true });
    const medir = (valor) => async () => ({ etapas: { braco: { parametros: [{ param: 'raio', valor, unidade: 'mm' }] } } });
    expect((await exportar('vinculada', { medir: medir(4.7) })).texto).toContain("a montagem dá 4.7 mm a 'raio', e a TABELA dela traz 4.2");
    expect((await exportar('vinculada', { medir: medir(4.2) })).texto).toContain('lugar: fechada');
    mudarReceita('vinculada', 'base');
    auditar('vinculada');
    expect(await onde('vinculada')).toEqual(['exportar', 12, 'vinculada/braco']);
  });

  it('o destino do PLANO se normaliza e recusa o que não vale, com o exemplo', () => {
    expect(normalizarPlanoDeModelagem(plano(DESTINO)).destino).toEqual({ ...DESTINO, oQue: 'peca', unidade: 'mm' });
    expect(normalizarPlanoDeModelagem(plano(null))).not.toHaveProperty('destino');
    expect(normalizarDestino({ formato: 'ficha', caminho: 'exportacoes/ficha' })).toEqual({ formato: 'ficha', caminho: 'exportacoes/ficha', oQue: 'objeto' });
    const ruins = [
      ['exportacoes/a.step', "'destino' recebeu"], [{ ...DESTINO, para: 'cad' }, "'destino.para' não é permitido"], [{ formato: 'stl', caminho: 'exportacoes/a.stl' }, 'esperado um de step, obj, glb, ficha'],
      [{ formato: 'toString', caminho: 'exportacoes/a' }, 'esperado um de step'], ...['a.step', '/exportacoes/a.step', 'exportacoes/../a.step', 'exportacoes/a.obj', undefined].map((caminho) => [{ formato: 'step', caminho }, "'destino.caminho' recebeu"]),
      [{ ...DESTINO, oQue: 'objeto' }, 'o formato step aceita peca'], [{ ...DESTINO, unidade: 'pol' }, 'esperado mm, cm, m'], [{ formato: 'glb', caminho: 'exportacoes/a.glb', unidade: 'mm' }, 'o formato glb não a aceita'],
    ];
    for (const [valor, texto] of ruins) { expect(() => normalizarDestino(valor), JSON.stringify(valor)).toThrow(texto); expect(() => normalizarDestino(valor)).toThrow('por exemplo destino: {'); }
  });
});

describe('fechada e as bordas', () => {
  it('fechada não dá passo e traz o comando de pedir mudança de cada receita', async () => {
    const { ficha } = await ver(objeto('pronta', { auditada: true }));
    for (const id of ['base', 'braco']) expect(ficha.texto).toContain(`\`pronta/${id}\`: \`node tools/modelar/rodada-de-modelagem.mjs pronta/${id} --decisao-da-pessoa`);
    expect(ficha.texto).toContain('conjunto: toda peça aceita e auditado');
  });

  it('a situação irregular diz o arquivo e traz só o conserto do caso', async () => {
    const semAceite = peca('sem-aceite');
    gravar(join(pastaDe(semAceite), 'ALINHAMENTO.md'), ALINHAMENTO().replace(/- alinhamento.*\n/, ''));
    const malDeclarada = peca('mal-declarada');
    gravar(join(pastaDe(malDeclarada), 'rodadas/sem-rodada.json'), { receita: 'x', por: 'alguém', motivo: 'prova' });
    const semMontagem = peca('sem-montagem', { destino: { formato: 'glb', caminho: 'exportacoes/a.glb', oQue: 'objeto' } });
    const quebrada = objeto('quebrada');
    gravar(join(pastaDe(quebrada), 'montagem.etapas.json'), '{ "eventos": [');
    const casos = [[semAceite, 'rodada sem o aceite do alinhamento', 'ALINHAMENTO.md'], [malDeclarada, 'declaração mal escrita', 'rodadas/sem-rodada.json'], [semMontagem, 'destino de objeto sem montagem', 'receita.js'], [quebrada, 'arquivo que não se lê', 'montagem.etapas.json']];
    for (const [nome, passo, arquivo] of casos) {
      const l = await ver(nome);
      expect([l.lugar, l.regra], nome).toEqual(['situacao-irregular', 1]);
      expect(passos(l.ficha.texto), nome).toEqual([passo]);
      expect(l.ficha.texto, nome).toContain(`arquivo: \`procedural/pecas/${nome}/${arquivo}\``);
      expect(l.ficha.texto, nome).not.toContain('{{');
    }
    expect((await ver(quebrada)).ficha.texto).toContain('só se leem depois do conserto');
  });

  it('sem peça, a resposta é a de fora do mapa, com código 0; com --nova ou --parte falta o nome', async () => {
    const r = await rodar([], { raiz: RAIZ });
    expect(r.codigo).toBe(0);
    expect(r.texto.split('\n')[0]).toBe('lugar: fora-do-mapa; falta: o nome da peça, se o trabalho é numa');
    expect(r.texto).toContain('npm run lugar -- --trabalho=plano');
    expect(foraDoMapa(RAIZ).ficha.texto).not.toContain('{{');
    expect((await rodar(['--nova'], { raiz: RAIZ })).codigo).toBe(2);
  });

  it('as fichas cabem no alvo de tamanho', () => {
    const tamanho = (n) => Buffer.byteLength(readFileSync(join(REPO, PASTA_DAS_FICHAS, `${n}.md`)));
    for (const n of ['montar', 'exportar']) expect(tamanho(n), n).toBeLessThanOrEqual(5000);
    for (const n of ['fechada', 'situacao-irregular', 'fora-do-mapa']) expect(tamanho(n), n).toBeLessThanOrEqual(2000);
  });
});
