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
import { impressaoDasFontes } from '../modelar/rodada-de-modelagem.mjs';
import { abrir, PORTA, rodar as rodarPorta } from './abrir.mjs';
import { comALinha, rodar as rodarAlinhamento } from './alinhamento.mjs';
import { JANELAS, lugarDaPeca, PASTA_DAS_FICHAS, REGRAS, rodar, ROTEIRO_DO_LUGAR } from './lugar.mjs';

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
const textoDaReceita = ({ partes = ['base', 'coluna'], passos = partes, tecnicas = true, plano = true, destino = null } = {}) => `export default {
  ${plano ? `PLANO: ${JSON.stringify({
    objeto: 'peça de prova da regra do lugar', referencias: ['referencias/alvo.md'], escala: { medida: 'altura', milimetros: 100 },
    partes: partes.map((nome) => ({ nome, forma: `caixa reta de prova, parte ${nome}`, tecnica: 'cubo no chão', ...(tecnicas ? { tecnicas: ['primitivas'] } : {}) })),
    criteriosDeReprovacao: ['a coluna não assenta na base'], ...(destino ? { destino } : {}),
  })},` : ''}
  contatos: [],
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
const veredito = (nota, ...comDefeito) => ({ formato: 'mecanifica.veredito-de-forma', versao: 1, alvo: 'referencias/alvo.md', nota, defeitos: comDefeito.map((parte) => ({ parte, problema: 'está torta', gravidade: 'media' })), observacao: 'prova' });
const FECHADA = Object.freeze({ passou: true, partes: ['base', 'coluna'], veredito: veredito(9) });
/* As rodadas são da receita de hoje; `mudou` acrescenta um comentário a ela depois. */
function gravarRodadas(ref, pasta, { rodadas = [], decisao = null, semRodada = null, mudou = false }) {
  const sha256 = existsSync(join(pasta, 'receita.js')) ? impressaoDasFontes(join(pasta, 'receita.js')).sha256 : null;
  rodadas.forEach((r, i) => gravar(pasta, { [`rodadas/rodada-0${i + 1}.json`]: {
    formato: 'mecanifica.rodada-de-modelagem', versao: 1, peca: ref, numero: i + 1, registradaEm: '2026-12-21T10:00:00.000Z',
    medidas: { passou: r.passou, relatorio: 'prova' }, partes: r.partes.map((nome) => ({ nome, confere: true, observacao: '' })),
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
function objeto(nome, partes, { alinhamento = {}, aceitas = [], montagem = true } = {}) {
  const pasta = pastaDe(nome);
  const ids = Object.keys(partes);
  gravar(pasta, { 'ALINHAMENTO.md': textoDoAlinhamento(alinhamento) });
  if (montagem) {
    gravar(pasta, {
      'montagem.json': { instancias: [...ids].reverse().map((id) => ({ id, alvo: { tipo: 'peca', ref: `${nome}/${id}` } })), etapas: ids },
      'montagem.etapas.json': { formato: 'mecanifica.registro-de-etapas', versao: 3, montagem: nome, eventos: aceitas.map((instancia) => ({ tipo: 'aceite', instancia, aceite: { por: 'Prova, 2026-12-21: aceita' } })) },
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
      [peca('r12', { receita: { destino: { formato: 'glb', caminho: 'saida/r12.glb' } }, rodadas: [FECHADA], decisao: { efeito: 'aceita' } }), 'exportar', 'r12', null],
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
    /* a decisão gravada para a rodada vence o aceite da instância */
    expect(await onde(objeto('muda-e-aceita', { base: { rodadas: [FECHADA], decisao: { efeito: 'muda' } } }, { aceitas: ['base'] }))).toEqual(['modelar-parte', 10, 'muda-e-aceita/base', null]);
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

  it('o lugar sem ficha escrita diz isso e o comando de hoje, e o roteiro de cada lugar existe', async () => {
    const { texto } = await rodar([peca('fechou', { rodadas: [FECHADA] })], { raiz: RAIZ });
    expect(texto.split('\n')[0]).toContain('--efeito=<aceita|muda|pausa>');
    expect(texto.split('\n')[1]).toBe('a ficha de decidir ainda não existe; o comando de hoje que serve é npm run comecar -- modelar/rodada');
    const roteiros = ler('docs/modelar/roteiros/roteiros.json');
    for (const roteiro of Object.values(ROTEIRO_DO_LUGAR)) expect(roteiros).toContain(`"${roteiro}"`);
  });

  it('todo nome que a ficha cita existe: comando, arquivo e nome da porta', () => {
    const { scripts } = JSON.parse(ler('package.json'));
    for (const nome of readdirSync(join(REPO, PASTA_DAS_FICHAS))) {
      const texto = ler(`${PASTA_DAS_FICHAS}/${nome}`);
      for (const janela of [JANELAS.estado, JANELAS.decisoes]) expect(texto.split(janela), `${nome}: ${janela}`).toHaveLength(2);
      expect([...texto.matchAll(/\{\{[^}]*\}\}/g)].filter(([j]) => !Object.values(JANELAS).includes(j)), nome).toEqual([]);
      for (const [, comando] of texto.matchAll(/npm run ([\w:-]+)/g)) expect(scripts, nome).toHaveProperty([comando]);
      for (const [, arquivo] of texto.matchAll(/((?:tools|docs|src|procedural)\/[\w./-]+)/g)) if (arquivo !== 'procedural/pecas/') expect(existsSync(join(REPO, arquivo)), `${nome}: ${arquivo}`).toBe(true);
      const daPorta = [...texto.split('## O que existe e não veio')[1].matchAll(/^- `([^`]+)`: .{20,}$/gm)].map((m) => m[1]);
      expect(daPorta.length).toBeGreaterThan(0);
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

describe('a linha de comando', () => {
  it('recusa opção, papel e nome de peça desconhecidos, e responde a --ajuda e a --json', async () => {
    expect(await rodar(['qualquer', '--medir'], { raiz: RAIZ })).toMatchObject({ codigo: 2, texto: expect.stringContaining("não conheço '--medir'") });
    expect(await rodar(['qualquer', '--papel=juiz'], { raiz: RAIZ })).toMatchObject({ codigo: 2, texto: expect.stringContaining('quem-conduz, modelador, critico, desenhista') });
    expect(await rodar(['../fora'], { raiz: RAIZ })).toMatchObject({ codigo: 2, texto: expect.stringContaining('não é nome de peça') });
    expect((await rodar(['--ajuda'])).codigo).toBe(0);
    expect(JSON.parse((await rodar([peca('sem-coluna', { receita: { passos: ['base'] } }), '--json'], { raiz: RAIZ })).texto)).toMatchObject({ lugar: 'modelar-parte', regra: 7, parte: 'coluna', ficha: null });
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
