/* A ferramenta do lugar: cada regra do mapa casa na peça montada para ela e na ordem, os casos de fronteira caem num lugar só, a mesma
   pasta dá a mesma ficha, e a ficha só cita o que existe. As peças de prova nascem numa pasta temporária, e o passo delas lança erro se
   alguém o executar. O acervo vivo fica em `acervo-no-mapa.test.mjs`, que não prende peça nenhuma a um lugar.
 * ---
 * defeito: regra do mapa que deixa de casar ou casa fora de ordem, ficha que muda sem a pasta mudar, nome citado na ficha que não existe, lista de técnicas diferente entre o código, o mapa e a ficha
 * escopo: [tools/cerebro/, docs/modelar/cerebro/, src/autoria/tecnicas-de-parte.js]
 * camada: rapido
 * teto: 12
 * origem: plano cérebro por etapa e técnica, fatia 2, 2026-12-21
 * prova: tools/cerebro/lugar.test.mjs, caso "cada regra casa na peça montada para ela"
 * --- */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { normalizarPlanoDeModelagem } from '../../src/autoria/plano-de-modelagem.js';
import { TECNICAS_DE_PARTE } from '../../src/autoria/tecnicas-de-parte.js';
import { textoDoEsqueleto } from '../modelar/receita-esqueleto.mjs';
import { semAvisos } from '../modelar/relatorio-da-medida.mjs';
import { impressaoDasFontes } from '../modelar/rodada-de-modelagem.mjs';
import { abrir, PORTA, rodar as rodarPorta } from './abrir.mjs';
import { comALinha, semOQuePreencher, rodar as rodarAlinhamento } from './alinhamento.mjs';
import { FOLHAS } from './tecnicas.mjs';
import { JANELAS, lugarDaPeca, PASTA_DAS_FICHAS, PASTA_DOS_TRABALHOS, REGRAS, rodar } from './lugar.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const ler = (caminho) => readFileSync(join(REPO, caminho), 'utf8');
const RAIZ = mkdtempSync(join(tmpdir(), 'lugar-'));
afterAll(() => rmSync(RAIZ, { recursive: true, force: true }));

/* ---- as peças de prova ---- */

const pastaDe = (peca) => join(RAIZ, 'procedural/pecas', peca);
function gravar(pasta, arquivos) {
  for (const [nome, conteudo] of Object.entries(arquivos)) {
    const alvo = join(pasta, nome);
    mkdirSync(dirname(alvo), { recursive: true });
    writeFileSync(alvo, typeof conteudo === 'string' ? conteudo : JSON.stringify(conteudo));
  }
}
const textoDaReceita = ({ partes = ['base', 'coluna'], passos = partes, tecnicas = true, plano = true, destino = null, contatos = [] } = {}) => `export default {
  ${plano ? `PLANO: ${JSON.stringify({
    objeto: 'peça de prova da regra do lugar', referencias: ['referencias/alvo.md'], escala: { medida: 'altura', milimetros: 100 },
    partes: partes.map((nome) => ({ nome, forma: `caixa reta de prova, parte ${nome}`, tecnica: 'cubo no chão', ...(tecnicas ? { tecnicas: tecnicas === true ? ['primitivas'] : tecnicas } : {}) })),
    criteriosDeReprovacao: ['a coluna não assenta na base'], ...(destino ? { destino } : {}),
  })},` : ''}
  contatos: ${JSON.stringify(contatos)},
  PASSOS: ${JSON.stringify(passos)}.map((nome) => ['parte', { nome, get args() { throw new Error('a ferramenta do lugar executou o passo'); } }]),
};
`;
const ACEITE = '- alinhamento: aceito pela pessoa em 2026-12-21, "pode seguir"';
const textoDoAlinhamento = ({ aceite = true, pendente = '' } = {}) => `# Peça de prova

## Medidas

| Medida | Milímetros | Fonte |
| --- | --- | --- |
| altura | 100 | prova |

## Partes

1. A peça única, \`prova\`.
${pendente ? `\n## Decisões que dependem da pessoa\n\n${pendente}\n` : ''}
## Aceite

${aceite ? ACEITE : ''}
`;
const veredito = (nota, ...comDefeito) => ({ formato: 'mecanifica.veredito-de-forma', versao: 1, alvo: 'referencias/alvo.md', nota, defeitos: comDefeito.map((parte) => ({ parte, tipo: 'angulo', onde: 'na face de cima', sentido: 'maior', evidencia: 'a parte pende para a direita' })), observacao: 'prova' });
const FECHADA = Object.freeze({ passou: true, partes: ['base', 'coluna'], veredito: veredito(9) });
/* As rodadas são da receita de hoje; `mudou` acrescenta um comentário a ela depois. */
function gravarRodadas(ref, pasta, { rodadas = [], decisao = null, semRodada = null, mudou = false }) {
  const sha256 = existsSync(join(pasta, 'receita.js')) ? impressaoDasFontes(join(pasta, 'receita.js')).sha256 : null;
  rodadas.forEach((r, i) => gravar(pasta, { [`rodadas/rodada-0${i + 1}.json`]: {
    formato: 'mecanifica.rodada-de-modelagem', versao: 1, peca: ref, numero: i + 1, registradaEm: '2026-12-21T10:00:00.000Z',
    medidas: { passou: r.passou, relatorio: r.relatorio ?? 'prova' }, partes: r.partes.map((nome) => ({ nome, confere: !r.abertas?.[nome], observacao: r.abertas?.[nome] ?? '' })),
    receita: { sha256, fontes: sha256, diferenca: { primeira: true, removidas: 0, acrescentadas: 0, linhas: [] } }, ...(r.veredito ? { veredito: r.veredito } : {}),
  } }));
  if (decisao) gravar(pasta, { 'rodadas/decisoes-da-pessoa.json': { formato: 'mecanifica.decisoes-da-pessoa', versao: 2, peca: ref, decisoes: [{ rodada: rodadas.length, decisao: 'Prova, 2026-12-21: palavras da pessoa', gravadaEm: '2026-12-21T11:00:00.000Z', ...decisao }] } });
  if (semRodada) gravar(pasta, { 'rodadas/sem-rodada.json': { receita: sha256, por: 'Prova, 2026-12-21: segue sem rodada', motivo: 'peça de prova', ...semRodada } });
  if (mudou) gravar(pasta, { 'receita.js': `${readFileSync(join(pasta, 'receita.js'), 'utf8')}// mudou\n` });
}
function peca(nome, { receita = {}, alinhamento = {}, arquivos = {}, ...rodadas } = {}) {
  gravar(pastaDe(nome), { ...(alinhamento ? { 'ALINHAMENTO.md': textoDoAlinhamento(alinhamento) } : {}), ...(receita ? { 'receita.js': textoDaReceita(receita) } : {}), ...arquivos });
  gravarRodadas(nome, pastaDe(nome), rodadas);
  return nome;
}
/* O objeto de várias peças, com a montagem fora da ordem das etapas para a ordem ter de sair delas. */
function objeto(nome, partes, { alinhamento = {}, aceitas = [], porAceite = 'Prova, 2026-12-21: aceita', montagem = true } = {}) {
  const pasta = pastaDe(nome);
  const ids = Object.keys(partes);
  gravar(pasta, { 'ALINHAMENTO.md': textoDoAlinhamento(alinhamento) });
  if (montagem) {
    gravar(pasta, {
      'montagem.json': { instancias: [...ids].reverse().map((id) => ({ id, alvo: { tipo: 'peca', ref: `${nome}/${id}` } })), etapas: ids },
      'montagem.etapas.json': { formato: 'mecanifica.registro-de-etapas', versao: 3, montagem: nome, eventos: aceitas.map((instancia) => ({ tipo: 'aceite', instancia, aceite: { por: porAceite } })) },
    });
  }
  for (const [id, { receita = {}, ...rodadas }] of Object.entries(partes)) {
    if (receita) gravar(join(pasta, 'partes', id), { 'receita.js': textoDaReceita(receita) });
    gravarRodadas(`${nome}/${id}`, join(pasta, 'partes', id), rodadas);
  }
  return nome;
}
const onde = async (nome) => { const { lugar, regra, foco, parte } = await lugarDaPeca(nome, { raiz: RAIZ }); return [lugar, regra, foco, parte]; };

describe('as regras do mapa', () => {
  it('cada regra casa na peça montada para ela', async () => {
    const esperado = [
      [peca('r01', { alinhamento: { aceite: false }, rodadas: [FECHADA] }), 'situacao-irregular', 'r01', null],
      [peca('r02', { receita: { plano: false } }), 'alinhar', 'r02', null],
      [peca('r03', { alinhamento: { aceite: false, pendente: 'A coluna no centro ou na borda da base. Recomendo o centro.' } }), 'alinhar', 'r03', null],
      [peca('r04', { arquivos: { 'referencias/papeis.json': { imagens: { lateral: { papel: 'principal' } } } } }), 'referencia', 'r04', null],
      [peca('r05', { arquivos: { 'referencias/topo.esboco.json': { emAberto: true } } }), 'escolher-forma', 'r05', null],
      [peca('r06', { arquivos: { 'rodadas/ajustes/ajuste-01.json': { valores: {} } }, rodadas: [FECHADA] }), 'absorver-ajuste', 'r06', null],
      [peca('r07', { receita: { passos: ['base'] } }), 'modelar-parte', 'r07', 'coluna'],
      [peca('r08'), 'criticar', 'r08', null],
      [peca('r09', { rodadas: [FECHADA] }), 'decidir', 'r09', null],
      /* as duas partes têm defeito; a coluna vem antes porque o PLANO a declara antes */
      [peca('r10', { receita: { partes: ['coluna', 'base'] }, rodadas: [{ ...FECHADA, veredito: veredito(5, 'base', 'coluna') }] }), 'modelar-parte', 'r10', 'coluna'],
      [objeto('r11', { base: { rodadas: [FECHADA], decisao: { efeito: 'aceita' } }, coluna: { rodadas: [FECHADA], decisao: { efeito: 'aceita' } } }, { aceitas: ['base'] }), 'montar', 'r11/coluna', null],
      [peca('r12', { receita: { destino: { formato: 'glb', caminho: 'exportacoes/r12.glb' } }, rodadas: [FECHADA], decisao: { efeito: 'aceita' } }), 'exportar', 'r12', null],
      [peca('r13', { rodadas: [FECHADA], decisao: { efeito: 'aceita' } }), 'fechada', 'r13', null],
    ];
    expect(REGRAS).toHaveLength(esperado.length);
    for (const [i, [nome, lugar, foco, parte]] of esperado.entries()) expect(await onde(nome)).toEqual([lugar, i + 1, foco, parte]);
  });

  it('antes do aceite, o que falta escrever mantém a ficha inteira, com o foco na primeira peça em que falta', async () => {
    const semAceite = { alinhamento: { aceite: false } };
    expect(await onde(peca('sem-tecnicas', { receita: { tecnicas: false }, ...semAceite }))).toEqual(['alinhar', 2, 'sem-tecnicas', null]);
    expect(await onde(peca('sem-alinhamento', { alinhamento: null }))).toEqual(['alinhar', 2, 'sem-alinhamento', null]);
    expect(await onde(peca('com-aceite-sem-tecnicas', { receita: { tecnicas: false, passos: [] } }))).toEqual(['modelar-parte', 7, 'com-aceite-sem-tecnicas', 'base']);
    expect(await onde(objeto('peca-sem-receita', { base: {}, coluna: { receita: null } }, semAceite))).toEqual(['alinhar', 2, 'peca-sem-receita/coluna', null]);
    const semMontagem = await lugarDaPeca(objeto('sem-montagem', { base: {} }, { montagem: false }), { raiz: RAIZ });
    expect(semMontagem).toMatchObject({ regra: 2, foco: 'sem-montagem', falta: expect.stringContaining('o montagem.json') });
  });

  it('a decisão da pessoa sobre a última rodada vale antes do veredito do crítico', async () => {
    const comDefeito = { ...FECHADA, veredito: veredito(5, 'base') };
    expect(await onde(peca('aceita-com-defeito', { rodadas: [comDefeito], decisao: { efeito: 'aceita' } }))).toEqual(['fechada', 13, 'aceita-com-defeito', null]);
    expect(await onde(peca('pausada-incompleta', { receita: { passos: ['base'] }, rodadas: [comDefeito], decisao: { efeito: 'pausa' } }))).toEqual(['decidir', 9, 'pausada-incompleta', null]);
    expect(await onde(peca('pausada', { rodadas: [comDefeito], decisao: { efeito: 'pausa' } }))).toEqual(['decidir', 9, 'pausada', null]);
    expect(await onde(peca('muda-parte', { rodadas: [FECHADA], decisao: { efeito: 'muda', partes: ['coluna'] } }))).toEqual(['modelar-parte', 10, 'muda-parte', 'coluna']);
    expect(await onde(peca('muda-inteira', { rodadas: [FECHADA], decisao: { efeito: 'muda' } }))).toEqual(['modelar-parte', 10, 'muda-inteira', null]);
    expect(await onde(peca('aceita-sem-veredito', { rodadas: [{ ...FECHADA, veredito: null }], decisao: { efeito: 'aceita' } }))).toEqual(['fechada', 13, 'aceita-sem-veredito', null]);
    /* a correção muda a receita, e a rodada nova é que volta à pessoa */
    expect(await onde(peca('muda-corrigida', { rodadas: [FECHADA], decisao: { efeito: 'muda' }, mudou: true }))).toEqual(['criticar', 8, 'muda-corrigida', null]);
    /* a decisão da rodada 1 não fala da rodada 2 */
    expect(await onde(peca('decisao-velha', { rodadas: [FECHADA, FECHADA], decisao: { rodada: 1, efeito: 'muda' } }))).toEqual(['decidir', 9, 'decisao-velha', null]);
  });

  it('sem decisão, toda rodada da receita de hoje cai em criticar, decidir ou modelar-parte', async () => {
    const ruim = { ...FECHADA, veredito: veredito(5, 'base') };
    expect(await onde(peca('sem-veredito', { rodadas: [{ ...FECHADA, veredito: null }] }))).toEqual(['criticar', 8, 'sem-veredito', null]);
    expect(await onde(peca('medida-reprovada', { rodadas: [{ ...FECHADA, passou: false, veredito: null }] }))).toEqual(['modelar-parte', 10, 'medida-reprovada', null]);
    expect(await onde(peca('nota-baixa', { rodadas: [{ ...FECHADA, veredito: veredito(6) }] }))).toEqual(['modelar-parte', 10, 'nota-baixa', null]);
    expect(await onde(peca('parte-ausente', { rodadas: [{ ...FECHADA, partes: ['base'] }] }))).toEqual(['modelar-parte', 10, 'parte-ausente', 'coluna']);
    expect(await onde(peca('no-limite', { rodadas: [ruim, ruim, ruim] }))).toEqual(['decidir', 9, 'no-limite', null]);
  });

  it('a receita sem rodada por decisão: a válida segue, a de receita anterior pede rodada e a malformada é irregular', async () => {
    expect(await onde(peca('declarada', { semRodada: {} }))).toEqual(['fechada', 13, 'declarada', null]);
    expect(await onde(peca('declaracao-velha', { semRodada: {}, mudou: true }))).toEqual(['criticar', 8, 'declaracao-velha', null]);
    expect(await onde(peca('declaracao-ruim', { semRodada: { por: 'sem data' } }))).toEqual(['situacao-irregular', 1, 'declaracao-ruim', null]);
  });

  it('o objeto foca a primeira peça aberta na ordem das etapas, e o aceite da instância vale como decisão', async () => {
    const partes = { base: { rodadas: [FECHADA] }, coluna: { rodadas: [FECHADA] } };
    expect(await onde(objeto('na-ordem', partes))).toEqual(['decidir', 9, 'na-ordem/base', null]);
    gravar(join(pastaDe('na-ordem'), 'partes/avulsa'), { 'receita.js': 'throw new Error("a peça que a montagem não cita foi lida");\n' });
    expect(await onde(objeto('na-ordem', partes, { aceitas: ['base'] }))).toEqual(['decidir', 9, 'na-ordem/coluna', null]);
    expect(await onde(objeto('na-ordem', partes, { aceitas: ['base', 'coluna'] }))).toEqual(['fechada', 13, 'na-ordem', null]);
    /* com a decisão gravada e o aceite da instância, vale o mais novo; no mesmo dia, ou sem data no aceite, a gravada */
    const comMuda = (nome, porAceite) => objeto(nome, { base: { rodadas: [FECHADA], decisao: { efeito: 'muda' } } }, { aceitas: ['base'], porAceite });
    expect(await onde(comMuda('muda-e-aceita', 'Prova, 2026-12-21: aceita'))).toEqual(['modelar-parte', 10, 'muda-e-aceita/base', null]);
    expect(await onde(comMuda('muda-e-aceite-sem-data', 'Prova aceitou'))).toEqual(['modelar-parte', 10, 'muda-e-aceite-sem-data/base', null]);
    expect(await onde(comMuda('muda-e-aceita-depois', 'Prova, 2026-12-22: aceita'))).toEqual(['fechada', 13, 'muda-e-aceita-depois', null]);
  });

  it('a receita declarada sem rodada está fechada, e a mudança ou a pausa pedida depois mora na declaração e vale, sem comparar datas', async () => {
    const com = async (nome, efeito, { deHoje = false } = {}) => {
      peca(nome, { rodadas: [FECHADA], decisao: { efeito: 'pausa' }, mudou: !deHoje });
      const decisao = efeito ? { decisao: { decisao: 'Prova, 2026-12-20: palavras da pessoa', efeito, gravadaEm: '2026-12-21T12:00:00.000Z' } } : {};
      gravar(pastaDe(nome), { 'rodadas/sem-rodada.json': { receita: impressaoDasFontes(join(pastaDe(nome), 'receita.js')).sha256, por: 'Prova, 2026-12-21: segue sem rodada', motivo: 'peça de prova', ...decisao } });
      return (await onde(nome)).slice(0, 2);
    };
    expect(await com('sr-so', null)).toEqual(['fechada', 13]);
    expect(await com('sr-muda', 'muda')).toEqual(['modelar-parte', 10]);
    expect(await com('sr-pausa', 'pausa')).toEqual(['decidir', 9]);
    expect(await com('sr-aceita', 'aceita')).toEqual(['fechada', 13]);
    /* com rodada da receita de hoje, a declaração não tem efeito: vale o que se gravou sobre a rodada */
    expect(await com('sr-com-rodada', 'muda', { deHoje: true })).toEqual(['decidir', 9]);
    /* a decisão sem o formato da pessoa é irregular, e não some */
    expect(await com('sr-torta', 'talvez')).toEqual(['situacao-irregular', 1]);
    const janela = async (nome) => (await lugarDaPeca(nome, { raiz: RAIZ })).ficha.texto.split('## As decisões em vigor')[1].split('\n## ')[0];
    expect(await janela('sr-pausa')).toContain('depois de declarar a receita sem rodada, pausa: Prova, 2026-12-20');
    expect(await janela('sr-pausa')).not.toContain('rodada 1,');
  });
});

describe('a ficha', () => {
  it('a mesma pasta dá a mesma resposta, byte a byte, com as janelas preenchidas', async () => {
    peca('sem-plano', { receita: { plano: false } });
    const uma = await rodar(['sem-plano'], { raiz: RAIZ });
    expect(await rodar(['sem-plano'], { raiz: RAIZ })).toEqual(uma);
    expect(uma.codigo).toBe(0);
    expect(uma.texto.split('\n')[0]).toBe('lugar: alinhar (regra 2); foco: sem-plano; falta: o PLANO completo: a receita não declara o PLANO');
    expect(uma.texto).not.toContain('{{');
    expect(uma.texto).toContain('PLANO: a receita não declara o PLANO');
    expect(uma.texto).toContain('npm run guarda:acervo -- sem-plano`');
    expect(uma.texto).toContain('aceite do alinhamento: aceito pela pessoa em 2026-12-21, "pode seguir"');
  });

  it('o PLANO pronto sem aceite recebe a versão curta, com as escolhas que dependem da pessoa', async () => {
    const { ficha } = await lugarDaPeca(peca('so-aceite', { alinhamento: { aceite: false, pendente: 'A coluna no centro ou na borda da base. Recomendo o centro.' } }), { raiz: RAIZ });
    expect(ficha.arquivo).toBe(`${PASTA_DAS_FICHAS}/alinhar-aceite.md`);
    expect(ficha.texto).toContain('escolha 1: A coluna no centro ou na borda da base. Recomendo o centro.');
    expect(ficha.texto.length).toBeLessThan(ler(`${PASTA_DAS_FICHAS}/alinhar.md`).length / 2);
  });

  it('a situação irregular também tem ficha', async () => {
    const { texto } = await rodar([peca('irregular', { alinhamento: { aceite: false }, rodadas: [FECHADA] })], { raiz: RAIZ });
    expect(texto).toMatch(/^lugar: situacao-irregular/);
    expect(texto).not.toContain('ainda não existe');
  });

  it('a ficha de alinhar só traz a seção das várias peças quando a pasta as tem, e pede o resto pelo nome', async () => {
    const avulsa = (await rodar([peca('avulsa-sem-plano', { receita: { plano: false } })], { raiz: RAIZ })).texto;
    expect(avulsa).not.toMatch(/### O objeto de várias peças|Sem a pessoa na rodada|\{\{|Juntas/);
    for (const nome of ['mecanismo', 'varias-pecas', 'sem-a-pessoa']) expect(avulsa).toContain(`- \`${nome}\`: `);
    mkdirSync(join(pastaDe('so-partes'), 'partes'), { recursive: true });
    expect((await rodar(['so-partes'], { raiz: RAIZ })).texto).toMatch(/\n\n### O objeto de várias peças\n\n`npm run receita:esqueleto` com `--pecas`[^\n]+\n\n## As ferramentas daqui/);
  });

  it('todo nome que a ficha cita existe: comando, arquivo e nome da porta', () => {
    const { scripts } = JSON.parse(ler('package.json'));
    for (const caminho of [PASTA_DAS_FICHAS, PASTA_DOS_TRABALHOS].flatMap((p) => readdirSync(join(REPO, p)).map((n) => `${p}/${n}`))) {
      const nome = caminho.split('/').pop();
      const texto = ler(caminho);
      for (const janela of [JANELAS.estado, JANELAS.decisoes]) expect(texto.split(janela), `${nome}: ${janela}`).toHaveLength(2);
      expect([...texto.matchAll(/\{\{[^}]*\}\}/g)].filter(([j]) => !Object.values(JANELAS).includes(j)), nome).toEqual([]);
      for (const [, comando] of texto.matchAll(/npm run ([\w:-]+)/g)) expect(scripts, nome).toHaveProperty([comando]);
      for (const [, arquivo] of texto.matchAll(/((?:tools|docs|src|procedural)\/[\w./-]+)/g)) if (arquivo !== 'procedural/pecas/') expect(existsSync(join(REPO, arquivo)), `${nome}: ${arquivo}`).toBe(true);
      const daPorta = [...texto.split('## O que existe e não veio')[1].matchAll(/^- `([^`]+)`: .{20,}$/gm)].map((m) => m[1]);
      /* o crítico não abre mais nada, e a ficha dele diz isso */
      if (nome !== 'referencia-critico.md') expect(daPorta.length, nome).toBeGreaterThan(0);
      for (const n of daPorta) expect(Object.keys(PORTA), nome).toContain(n);
    }
  });

  it('o PLANO de exemplo da ficha passa no normalizador', () => {
    const codigo = /```js\nexport const PLANO = ([\s\S]*?);\n```/.exec(ler(`${PASTA_DAS_FICHAS}/alinhar.md`))[1];
    expect(normalizarPlanoDeModelagem(new Function(`return ${codigo}`)()).partes[0].tecnicas).toEqual(['revolucao', 'acabamento']);
  });

  it('o exemplo da porta: os PLANOs passam no normalizador e o ALINHAMENTO.md leva um objeto até depois do aceite', async () => {
    const texto = ler('docs/modelar/cerebro/exemplo-de-alinhamento.md');
    const pasta = pastaDe('caixa-com-tampa');
    const blocos = [...texto.matchAll(/## `([^`]+)`\n\n```\w+\n([\s\S]*?)```/g)].map((m) => [m[1], m[2]]);
    expect(blocos.map((b) => b[0])).toEqual(['partes/caixa/receita.js', 'partes/tampa/receita.js', 'referencias/alvo.md', 'ALINHAMENTO.md']);
    gravar(pasta, Object.fromEntries(blocos.map(([nome, corpo]) => [nome, nome.endsWith('.js') ? `${corpo}\nexport default { PLANO, contatos: CONTATOS, PASSOS: [] };\n` : corpo])));
    gravar(pasta, { 'montagem.json': { instancias: ['caixa', 'tampa'].map((id) => ({ id, alvo: { tipo: 'peca', ref: `caixa-com-tampa/${id}` } })), etapas: ['caixa', 'tampa'] } });
    expect(await onde('caixa-com-tampa')).toEqual(['modelar-parte', 7, 'caixa-com-tampa/caixa', 'corpo']);
  });

  it('a lista de técnicas é a mesma no código, na tabela do mapa e na ficha', () => {
    const secao = (texto, titulo) => texto.split(`${titulo}\n`)[1].split(/^#/m)[0];
    const tabela = [...secao(ler('docs/modelar/cerebro/README.md'), '## As técnicas').matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]);
    const naFicha = [...secao(ler(`${PASTA_DAS_FICHAS}/alinhar.md`), '### A técnica de cada parte').matchAll(/^- `([^`]+)`:/gm)].map((m) => m[1]);
    expect(tabela).toEqual([...TECNICAS_DE_PARTE]);
    expect(naFicha).toEqual([...TECNICAS_DE_PARTE]);
  });
});

describe('as fichas de criticar, decidir e absorver-ajuste', () => {
  const ficha = async (nome) => { const l = await lugarDaPeca(nome, { raiz: RAIZ }); expect(l.ficha.texto).not.toMatch(/\{\{/); return l.ficha.texto; };
  const RUIM = { ...FECHADA, veredito: veredito(5, 'base') };

  it('criticar traz a última rodada e diz que a que reprovou não serve de linha de base; a ficha do crítico é o pedido.md', async () => {
    const texto = await ficha(peca('c-mudou', { rodadas: [RUIM], mudou: true }));
    expect(texto).toContain('- rodadas gravadas: 1; o laço para na 6');
    expect(texto).toContain('- defeito em `base`: `angulo` maior em na face de cima; o que se vê: a parte pende para a direita');
    expect(texto).toContain('- a rodada 1 reprovou e não serve de linha de base');
    expect(texto).toContain('`npm run vistas:critica -- c-mudou`');
    expect(await ficha(peca('c-fechada', { rodadas: [FECHADA], mudou: true }))).not.toContain('- a rodada 1 reprovou');
    const doCritico = await lugarDaPeca('c-mudou', { raiz: RAIZ, papel: 'critico' });
    expect(doCritico.ficha).toBeNull();
    expect(doCritico.semFicha).toContain('a ficha do crítico é o pedido.md do pacote');
  });

  it('decidir diz o caso, os defeitos em aberto e o comando pronto com a peça e a rodada', async () => {
    const COMANDO = (nome, n) => `node tools/modelar/rodada-de-modelagem.mjs ${nome} --decisao-da-pessoa "<quem decidiu>, <AAAA-MM-DD>: <as palavras ou o porquê>" --efeito=<aceita|muda|pausa> --rodada ${n}`;
    const casos = [
      ['d-fechou', { rodadas: [FECHADA] }, 'a rodada fechou, sem defeito e com a nota mínima', `${COMANDO('d-fechou', 1)}\n`],
      ['d-parou', { rodadas: [RUIM, RUIM, RUIM] }, 'parada sem convergência: os defeitos não caíram', `${COMANDO('d-parou', 3)}\n`],
      ['d-limite', { rodadas: [6, 5, 4, 3, 2, 1].map((n) => ({ ...FECHADA, veredito: veredito(5, ...Array(n).fill('base')) })) }, 'parada no limite: 6 rodadas com 1 defeito(s) em aberto', `${COMANDO('d-limite', 6)}\n`],
      ['d-pausada', { rodadas: [RUIM], decisao: { efeito: 'pausa' } }, 'pausada: Prova, 2026-12-21: palavras da pessoa', `${COMANDO('d-pausada', 1)} --substituir\n`],
    ];
    for (const [nome, rodadas, caso, comando] of casos) {
      const texto = await ficha(peca(nome, rodadas));
      expect(texto, nome).toContain(`- caso: ${caso}`);
      expect(texto, nome).toContain(comando);
    }
    expect(await ficha('d-limite')).toContain('- defeito em `base`');
  });

  it('absorver-ajuste diz o arquivo, as partes mexidas e os que esperam, e os comandos já o levam', async () => {
    const ajuste = { formato: 'mecanifica.alvo-do-ajuste/1', peca: 'a-puxada', partes: [], gestos: [{ junta: 'base+coluna', deslocamento: [0, 0.01, 0] }], descricaoDoGesto: { mexidas: ['coluna'] } };
    const texto = await ficha(peca('a-puxada', { arquivos: { 'rodadas/ajustes/ajuste-01.json': { ...ajuste, absorvidoPor: `sha256:${'a'.repeat(64)}` }, 'rodadas/ajustes/ajuste-02.json': ajuste, 'rodadas/ajustes/ajuste-03.json': ajuste }, rodadas: [FECHADA] }));
    expect(texto).toContain('- o que ele traz: 1 junta(s) puxada(s); partes mexidas: `coluna`');
    expect(texto).toContain('- outros à espera, um por vez, depois deste: `ajuste-03.json`');
    expect(texto).toContain('`npm run absorver -- procedural/pecas/a-puxada/rodadas/ajustes/ajuste-02.json --receita=a-puxada --gravar`');
  });
});

describe('a ficha de modelar-parte', () => {
  const doModelador = async (nome, mais = {}) => (await lugarDaPeca(nome, { raiz: RAIZ, papel: 'modelador', ...mais })).ficha.texto;
  const ENCOSTO = [{ par: ['base', 'coluna'], motivo: 'a coluna nasce em cima da base' }];

  it('o estado diz o que trouxe a peça ali: a parte sem passo, o defeito, a medida reprovada ou as palavras da pessoa', async () => {
    const semPasso = await doModelador(peca('m-sem-passo', { receita: { passos: ['base'], contatos: ENCOSTO } }));
    expect(semPasso).toContain('- forma: caixa reta de prova, parte coluna');
    expect(semPasso).not.toContain('caixa reta de prova, parte base');
    expect(semPasso).toContain('- toca `base` (com passo): a coluna nasce em cima da base');
    expect(semPasso).toContain('| altura | 100 | prova |');
    const defeito = await doModelador(peca('m-defeito', { rodadas: [{ ...FECHADA, veredito: veredito(5, 'base', 'coluna') }] }));
    expect(defeito).toContain('- defeito 1: `angulo` maior em na face de cima; o que se vê: a parte pende para a direita');
    expect(defeito).not.toContain('defeito 2');
    expect(defeito).toContain('outras partes citadas, a corrigir na mesma volta: `coluna` (`npm run lugar -- m-defeito --papel=modelador --parte=coluna`)');
    expect(await doModelador(peca('m-medida', { rodadas: [{ ...FECHADA, passou: false, veredito: null }] }))).toContain('- relatório da medida reprovada: prova');
    const muda = await doModelador(peca('m-muda', { rodadas: [{ ...FECHADA, veredito: veredito(5, 'base') }], decisao: { efeito: 'muda', partes: ['coluna'] } }));
    expect(muda).toContain('palavras da pessoa');
    expect(muda).not.toContain('- defeito 1');
    /* o defeito que a pessoa não mandou corrigir segue à vista, e o pedido dela não vai para a outra parte */
    const outra = await doModelador('m-muda', { parte: 'base' });
    expect(outra).toContain('nada nesta parte: na rodada 1 a pessoa pediu mudança em `coluna`');
    expect(outra).toContain('- defeito 1 em `base`, apontado pelo crítico, sem ordem da pessoa');
    expect(outra).toContain('devolva em `atrito`');
    expect((await lugarDaPeca('m-muda', { raiz: RAIZ })).ficha.texto).toContain('- defeito 1 em `base`, apontado pelo crítico');
  });

  it('a medida reprovada cita a parte sem geometria e a que quem modelou deixou aberta, e o relatório vem sem os avisos', async () => {
    const relatorio = "guarda:acervo reprovou 'x':\n  AVISO: 1 régua(s) de malha com achado\n    126 triângulo(s) fino(s)\n  \n  1 PARTE(S) PROMETIDA(S) E NÃO ENTREGUE(S)\n    O plano de modelagem declara: coluna.\n    A peça não tem nenhuma face com esses nomes.\n  \n  1 CONTATO(S) DECLARADO(S) EM QUE UMA PARTE ATRAVESSA A OUTRA\n    (aviso: nenhum destes pares declara `penetracaoMaxima`; o padrão relativo não reprova)";
    const reprovada = { ...FECHADA, passou: false, veredito: null, relatorio };
    expect(await onde(peca('m-prometida', { rodadas: [reprovada] }))).toEqual(['modelar-parte', 10, 'm-prometida', 'coluna']);
    const texto = await doModelador('m-prometida');
    expect(texto).toContain('- o que trouxe aqui: falta a geometria da parte, que a medida da rodada 1 não achou');
    expect(texto).toContain("- relatório da medida reprovada: guarda:acervo reprovou 'x': | 1 PARTE(S) PROMETIDA(S)");
    expect(texto).not.toMatch(/triângulo\(s\) fino|ATRAVESSA/);
    expect(await onde(peca('m-aberta', { rodadas: [{ ...FECHADA, passou: false, veredito: null, abertas: { base: 'saiu maciça' } }] }))).toEqual(['modelar-parte', 10, 'm-aberta', 'base']);
    expect(await doModelador('m-aberta')).toContain('- quem modelou diz que `base` não confere: saiu maciça');
    /* o que é só aviso não some: sem causa nenhuma, o relatório fica inteiro */
    expect(semAvisos('AVISO: um')).toBe('AVISO: um');
  });

  it('em criticar, --parte traz a ficha de modelar enquanto a receita de hoje não tem rodada, e o lugar não muda', async () => {
    peca('c-sem-rodada');
    const l = await lugarDaPeca('c-sem-rodada', { raiz: RAIZ, papel: 'modelador', parte: 'coluna' });
    expect(l).toMatchObject({ lugar: 'criticar', regra: 8, parte: 'coluna', ficha: { arquivo: `${PASTA_DAS_FICHAS}/modelar-parte.md` } });
    expect(l).not.toHaveProperty('pedida');
    expect(l.ficha.texto).toContain('- o que trouxe aqui: a peça está em `criticar`, onde falta a primeira rodada');
    expect((await lugarDaPeca('c-sem-rodada', { raiz: RAIZ, parte: 'coluna' })).ficha.texto).toContain('`npm run lugar -- c-sem-rodada --papel=modelador --parte=coluna`');
    peca('c-mudou', { rodadas: [{ ...FECHADA, veredito: veredito(5, 'base') }], mudou: true });
    expect(await doModelador('c-mudou', { parte: 'base' })).toContain('- na rodada 1, de antes da receita de hoje, defeito 1: `angulo`');
    for (const args of [['c-sem-rodada', '--papel=critico', '--parte=base'], [peca('c-medida', { rodadas: [{ ...FECHADA, veredito: null }] }), '--parte=base']]) expect(await rodar(args, { raiz: RAIZ })).toMatchObject({ codigo: 2, texto: expect.stringContaining('está em criticar') });
  });

  it('as palavras da pessoa entram como foram escritas, mesmo com sinal de janela ou de troca', async () => {
    peca('m-sinais', { rodadas: [FECHADA], decisao: { efeito: 'muda', partes: ['base'], decisao: "Prova, 2026-12-21: custa $& e {{peca}} e $'" } });
    expect(await doModelador('m-sinais')).toContain("custa $& e {{peca}} e $'");
  });

  it('a ficha do modelador termina com a folha de cada técnica; a de quem conduz traz o despacho e nenhuma folha', async () => {
    const nome = peca('m-folhas', { receita: { passos: [], tecnicas: ['acabamento', 'revolucao'] } });
    const texto = await doModelador(nome);
    expect(texto.trimEnd().endsWith(`${ler(FOLHAS.acabamento).trimEnd()}\n\n${ler(FOLHAS.revolucao).trimEnd()}`)).toBe(true);
    expect(await doModelador(peca('m-interseccao', { receita: { passos: [], tecnicas: ['intersecao-pelas-vistas'] } }))).toContain('`npm run vistas:fidelidade -- m-interseccao`');
    expect(texto.indexOf('# Técnica: `acabamento`')).toBeLessThan(texto.indexOf('# Técnica: `revolucao`'));
    /* a ficha inteira cabe numa leitura */
    expect(Buffer.byteLength(texto)).toBeLessThan(16_000);
    const { ficha } = await lugarDaPeca(nome, { raiz: RAIZ });
    expect(ficha.texto).toContain('`npm run lugar -- m-folhas --papel=modelador`');
    expect(ficha.texto).not.toContain('# Técnica:');
  });

  it('a parte sem `tecnicas` recebe a lista e o modo de gravar', async () => {
    const semCampo = await doModelador(peca('m-sem-campo', { receita: { tecnicas: false, passos: [] } }));
    expect(semCampo).toContain('# A parte sem o campo `tecnicas`');
    for (const t of TECNICAS_DE_PARTE) expect(semCampo).toContain(`Folha: \`npm run abrir -- ${t}\`.`);
  });

  it('a peça de montagem recebe as peças já construídas ligadas a ela, com as portas e a posição; a avulsa não recebe nada disso', async () => {
    const JUNTAS = '\n## Juntas\n\n| Junta | Peças |\n| --- | --- |\n| dobradica | corpo e tampa |\n';
    const nome = objeto('m-caixa', { corpo: {}, tampa: { receita: { passos: [] } }, avental: {} });
    const pasta = pastaDe(nome);
    gravar(pasta, { 'ALINHAMENTO.md': readFileSync(join(pasta, 'ALINHAMENTO.md'), 'utf8').replace('\n## Aceite', `${JUNTAS}\n## Aceite`) });
    /* a porta sai do cilindro que o alias da parte `coluna` junta; ler a lista não executa o passo */
    const receita = join(pasta, 'partes/corpo/receita.js');
    writeFileSync(receita, readFileSync(receita, 'utf8').replace('  PASSOS: ["base","coluna"]', `  ALIASES: [['pino', { unir: [{ origem: { op: 'cilindro', id: 7 } }] }]],
  PASSOS: [["parte", { nome: 'base' }], ["parte", { nome: 'coluna', sel: { alias: 'pino' } }], ["publicarPorta", { id: 'dobradica', de: { op: 'cilindro', id: 7 }, interface: { forma: 'cilindro', raio: 0.1 + 0.2 } }]], outros: ["x"]`));
    gravarRodadas(`${nome}/corpo`, join(pasta, 'partes/corpo'), { rodadas: [FECHADA], decisao: { efeito: 'aceita' } });
    expect(await onde(nome)).toEqual(['modelar-parte', 7, 'm-caixa/tampa', 'base']);
    const semLugar = await doModelador(nome);
    expect(semLugar).toContain('| dobradica | corpo e tampa |');
    expect(semLugar).toContain('- `m-caixa/corpo`, já construída: `procedural/pecas/m-caixa/partes/corpo/receita.js`');
    expect(semLugar).toContain('- porta `dobradica` de `m-caixa/corpo`, na parte `coluna`: `{"forma":"cilindro","raio":0.3}`');
    expect(semLugar).toContain('- posição de `tampa` na montagem: nenhuma; a peça nasce na origem do objeto');
    expect(semLugar).not.toContain('avental');
    expect(semLugar).toContain("['publicarPorta', {");
    expect(semLugar).toContain('`npm run etapas -- procedural/pecas/m-caixa/montagem.json --olhar --vistas=direita,isometrica --foco=tampa`');
    const montagem = JSON.parse(readFileSync(join(pasta, 'montagem.json'), 'utf8'));
    gravar(pasta, { 'montagem.json': { ...montagem, posicoes: [{ id: 'fecha', instancia: 'tampa', porta: 'furo', em: { instancia: 'corpo', porta: 'dobradica' }, unidade: 'mm', afastamento: 0 }],
      vinculos: [{ id: 'folga', alvo: { instancia: 'tampa', param: 'raioDoFuro' }, de: { instancia: 'corpo', porta: 'dobradica', medida: 'raio' }, unidade: 'mm', acrescimo: 0.2 }] } });
    for (const papel of ['modelador', 'quem-conduz']) {
      const texto = await doModelador(nome, { papel });
      expect(texto).not.toContain('{{');
      expect(texto).toContain('- posição `fecha`: a porta `furo` de `tampa` na porta `dobradica` de `corpo`, afastamento 0 mm');
      expect(texto).toContain('- vínculo `folga`: `raioDoFuro` de `tampa` = `raio` da porta `dobradica` de `corpo` + 0.2 mm');
      expect(texto).not.toContain('nenhuma; a peça nasce');
    }
    const conduz = await doModelador(nome, { papel: 'quem-conduz' });
    expect(conduz).toContain('`--efeito=aceita` grava que a pessoa aceitou a forma da peça');
    expect(conduz).not.toContain("['publicarPorta'");
    for (const papel of ['modelador', 'quem-conduz']) expect(await doModelador('m-sem-passo', { papel })).not.toMatch(/npm run etapas|publicarPorta|já construída|\{\{|\n{3}/);
  });

  it('--parte pede a ficha de outra parte da mesma receita, e só em modelar-parte', async () => {
    const outra = await lugarDaPeca('m-defeito', { raiz: RAIZ, papel: 'modelador', parte: 'coluna' });
    expect(outra).toMatchObject({ lugar: 'modelar-parte', regra: 10, parte: 'coluna' });
    expect(outra.ficha.texto).toContain('parte `coluna`');
    peca('m-inteira', { rodadas: [FECHADA], decisao: { efeito: 'muda' } });
    expect(await doModelador('m-inteira')).toContain('nenhuma parte foi citada; a ficha de cada uma: `base` (`npm run lugar -- m-inteira --papel=modelador --parte=base`)');
    expect(await rodar(['m-defeito', '--parte=tampa'], { raiz: RAIZ })).toMatchObject({ codigo: 2, texto: expect.stringContaining('base, coluna') });
    expect(await rodar([peca('m-fechada', { rodadas: [FECHADA] }), '--parte=base'], { raiz: RAIZ })).toMatchObject({ codigo: 2, texto: expect.stringContaining('está em decidir') });
  });
});

describe('a linha de comando', () => {
  it('recusa opção, papel e nome de peça desconhecidos, e responde a --ajuda e a --json', async () => {
    expect(await rodar(['qualquer', '--medir'], { raiz: RAIZ })).toMatchObject({ codigo: 2, texto: expect.stringContaining("não conheço '--medir'") });
    expect(await rodar(['qualquer', '--papel=juiz'], { raiz: RAIZ })).toMatchObject({ codigo: 2, texto: expect.stringContaining('quem-conduz, modelador, critico, desenhista') });
    expect(await rodar(['../fora'], { raiz: RAIZ })).toMatchObject({ codigo: 2, texto: expect.stringContaining('não é nome de peça') });
    expect((await rodar(['--ajuda'])).codigo).toBe(0);
    expect(JSON.parse((await rodar([peca('sem-coluna', { receita: { passos: ['base'] } }), '--json'], { raiz: RAIZ })).texto)).toMatchObject({ lugar: 'modelar-parte', regra: 7, parte: 'coluna', ficha: { arquivo: `${PASTA_DAS_FICHAS}/modelar-parte-conduzir.md` } });
  });

  it('o papel que a etapa não serve recebe essa resposta, sem a ficha', async () => {
    const { ficha, semFicha } = await lugarDaPeca(peca('outro-papel', { receita: null }), { raiz: RAIZ, papel: 'modelador' });
    expect(ficha).toBeNull();
    expect(semFicha).toContain('a etapa alinhar não serve o papel modelador; a ficha dela é de quem-conduz');
    expect(semFicha).toContain('npm run lugar -- outro-papel --papel=quem-conduz');
  });

  it('o nome sem pasta é recusado com os parecidos, e com --nova responde pela regra 2', async () => {
    peca('garrafa-alta');
    const errado = await rodar(['garafa-alta'], { raiz: RAIZ });
    expect(errado).toEqual({ codigo: 2, texto: 'lugar: não há peça `garafa-alta`; as de nome parecido são garrafa-alta. Para começar uma peça nova: `npm run lugar -- garafa-alta --nova`.' });
    const nova = await rodar(['garafa-alta', '--nova'], { raiz: RAIZ });
    expect(nova.codigo).toBe(0);
    expect(nova.texto.split('\n')[0]).toContain('lugar: alinhar (regra 2); foco: garafa-alta;');
    expect((await rodar(['garrafa-alta', '--nova'], { raiz: RAIZ })).texto).toContain('já existe');
  });

  it('a porta entrega todo nome da tabela, sempre igual, e recusa o desconhecido com a lista', () => {
    for (const nome of Object.keys(PORTA)) {
      const texto = abrir(nome);
      expect(abrir(nome)).toBe(texto);
      expect(texto, nome).not.toMatch(/\{\{|^---$/m);
      /* o que a porta tem se pede por ela: nenhum caminho de um arquivo dela fica no texto, fora a primeira linha */
      for (const alvo of Object.values(PORTA).map((p) => p.arquivo ?? p).filter((c) => c.startsWith('.claude/'))) expect(texto.split('\n').slice(1).join('\n'), nome).not.toContain(alvo);
    }
    expect(abrir('referencia-da-parte')).not.toContain('Rodadas fora do laço');
    expect(rodarPorta(['nada'])).toMatchObject({ codigo: 2, texto: expect.stringContaining(Object.keys(PORTA).join(', ')) });
    expect(rodarPorta(['mapa', '--tudo']).codigo).toBe(2);
  });
});

describe('o aceite do alinhamento', () => {
  const agora = '2026-12-21T12:00:00.000Z';
  const gravarNo = (nome, ...args) => rodarAlinhamento([nome, ...args], { raiz: RAIZ, agora });

  it('grava a linha com as palavras da pessoa e diz o lugar seguinte, com espaço ou igual depois da opção', async () => {
    peca('aceitar', { alinhamento: { aceite: false }, receita: { passos: [] } });
    const r = await gravarNo('aceitar', '--aceite', 'Fulana, 2026-12-21: é isso, pode fazer');
    expect(r).toMatchObject({ codigo: 0, texto: expect.stringContaining('lugar: modelar-parte (regra 7); foco: aceitar, parte base') });
    expect(readFileSync(join(pastaDe('aceitar'), 'ALINHAMENTO.md'), 'utf8')).toContain('## Aceite\n\n- alinhamento: aceito pela pessoa em 2026-12-21, "é isso, pode fazer" (por: Fulana)\n');
    expect(await gravarNo('aceitar', '--aceite=Fulana, 2026-12-21: de novo')).toMatchObject({ codigo: 2, texto: expect.stringContaining('já tem aceite') });
    peca('delegar', { alinhamento: { aceite: false } });
    expect((await gravarNo('delegar', '--delegacao=Fulana, 2026-12-21: "decida você"')).texto).toContain('- delegação: pela pessoa em 2026-12-21, "decida você" (por: Fulana)');
  });

  it('o objeto de várias peças sem categoria no montagem.json é recusado antes do aceite', async () => {
    peca('sem-categoria', { alinhamento: { aceite: false }, receita: { passos: [] } });
    const montagem = (extra) => gravar(pastaDe('sem-categoria'), { 'montagem.json': JSON.stringify({ instancias: [{ id: 'base', alvo: { tipo: 'peca', ref: 'sem-categoria' } }], etapas: ['base'], ...extra }) });
    montagem({});
    expect(await gravarNo('sem-categoria', '--aceite', 'Fulana, 2026-12-21: pode')).toMatchObject({ codigo: 2, texto: expect.stringContaining('falta "categoria" no montagem.json, com um de: veiculos') });
    montagem({ categoria: 'utensilios' });
    expect((await gravarNo('sem-categoria', '--aceite', 'Fulana, 2026-12-21: pode')).codigo).toBe(0);
  });

  it('com o aceite saem da receita os comentários A PREENCHER, só eles; a receita recusada fica como estava', async () => {
    const receitaDe = (nome) => readFileSync(join(pastaDe(nome), 'receita.js'), 'utf8');
    const suja = `/* o que fica */\n/* A PREENCHER no alinhamento: objeto,\n * partes. */\n${textoDaReceita()}`;
    for (const nome of ['com-sobra', 'com-sobra-recusada']) { peca(nome, { alinhamento: { aceite: false } }); gravar(pastaDe(nome), { 'receita.js': suja }); }
    expect((await gravarNo('com-sobra', '--aceite', 'Fulana, 2026-12-21: pode')).codigo).toBe(0);
    expect(receitaDe('com-sobra')).toBe(`/* o que fica */\n${textoDaReceita()}`);
    expect((await gravarNo('com-sobra-recusada', '--aceite', 'pode')).codigo).toBe(2);
    expect(receitaDe('com-sobra-recusada')).toBe(suja);
    const doEsqueleto = textoDoEsqueleto({ peca: 'prova' });
    expect(doEsqueleto.match(/A PREENCHER/g)).toHaveLength(2);
    expect(semOQuePreencher(doEsqueleto)).not.toContain('A PREENCHER');
  });

  it('recusa o que falta escrever, o texto sem quem ou com data futura, e o papel de agente; nada é gravado', async () => {
    peca('incompleta', { alinhamento: { aceite: false }, receita: { tecnicas: false } });
    expect((await gravarNo('incompleta', '--aceite', 'Fulana, 2026-12-21: pode')).texto).toContain('antes do aceite falta o campo `tecnicas` de `base`, `coluna`');
    peca('pronta', { alinhamento: { aceite: false } });
    for (const por of ['pode seguir', 'Fulana, 2027-01-10: pode', 'o modelador, 2026-12-21: pode']) expect((await gravarNo('pronta', '--aceite', por)).codigo, por).toBe(2);
    expect((await gravarNo('pronta')).codigo).toBe(2);
    expect((await gravarNo('nao-existe', '--aceite', 'Fulana, 2026-12-21: pode')).texto).toContain('não há peça');
    expect((await onde('pronta'))[1]).toBe(3);
  });

  it('a linha entra no fim da seção, antes da seguinte, e a seção nasce quando falta', () => {
    expect(comALinha('# A\n\n## Aceite\n\n- rascunho: x\n\n## Fim\n', '- L')).toBe('# A\n\n## Aceite\n\n- rascunho: x\n- L\n\n## Fim\n');
    expect(comALinha('# A\n', '- L')).toBe('# A\n\n## Aceite\n\n- L\n');
  });
});
