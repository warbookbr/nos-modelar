/* A ferramenta do lugar: cada regra do mapa casa na fixture mínima dela e na ordem, as peças reais caem onde os fatos gravados dizem, a
   mesma pasta dá a mesma ficha, e a ficha só cita o que existe. As receitas das fixtures lançam erro se alguém ler os passos delas.
 * ---
 * defeito: regra do mapa que deixa de casar ou casa fora de ordem, ficha que muda sem a pasta mudar, nome citado na ficha que não existe, lista de técnicas diferente entre o código, o mapa e a ficha
 * escopo: [tools/cerebro/, docs/modelar/cerebro/, src/autoria/tecnicas-de-parte.js, tools/fixtures/cerebro-lugar/]
 * camada: rapido
 * teto: 12
 * origem: plano cérebro por etapa e técnica, fatia 2, 2026-12-21
 * prova: tools/cerebro/lugar.test.mjs, caso "cada regra casa na fixture dela"
 * --- */
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { normalizarPlanoDeModelagem } from '../../src/autoria/plano-de-modelagem.js';
import { TECNICAS_DE_PARTE } from '../../src/autoria/tecnicas-de-parte.js';
import { abrir, PORTA, rodar as rodarPorta } from './abrir.mjs';
import { JANELAS, lugarDaPeca, PASTA_DAS_FICHAS, REGRAS, rodar, ROTEIRO_DO_LUGAR } from './lugar.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const FIXTURES = join(REPO, 'tools/fixtures/cerebro-lugar');
const ler = (caminho) => readFileSync(join(REPO, caminho), 'utf8');
const naFixture = async (peca, raiz = FIXTURES) => { const { lugar, regra, foco, parte } = await lugarDaPeca(peca, { raiz }); return [lugar, regra, foco, parte]; };

describe('as regras do mapa', () => {
  it('cada regra casa na fixture dela', async () => {
    const esperado = [
      ['situacao-irregular', 1, 'regra-01', null], ['alinhar', 2, 'regra-02', null], ['alinhar', 3, 'regra-03', null],
      ['referencia', 4, 'regra-04', null], ['escolher-forma', 5, 'regra-05', null], ['absorver-ajuste', 6, 'regra-06', null],
      ['criticar', 7, 'regra-07', null], ['decidir', 8, 'regra-08', null],
      /* as duas partes têm defeito; a coluna vem antes porque o PLANO a declara antes */
      ['modelar-parte', 9, 'regra-09', 'coluna'],
      ['decidir', 10, 'regra-10', null], ['montar', 11, 'regra-11/coluna', null], ['exportar', 12, 'regra-12', null], ['fechada', 13, 'regra-13', null],
    ];
    expect(REGRAS).toHaveLength(esperado.length);
    for (const [i, e] of esperado.entries()) expect(await naFixture(`regra-${String(i + 1).padStart(2, '0')}`)).toEqual(e);
  });

  it('a peça de partes foca a primeira parte aberta na ordem das etapas, e a parte que a montagem não cita fica de fora', async () => {
    expect(await naFixture('partes-com-foco')).toEqual(['decidir', 10, 'partes-com-foco/coluna', null]);
  });

  it('a última rodada que não fechou e não aponta defeito não passa por peça fechada', async () => {
    expect(await naFixture('sem-regra')).toEqual(['situacao-irregular', null, 'sem-regra', null]);
  });

  it('a peça sem pasta está em alinhar', async () => {
    expect(await naFixture('nao-existe')).toEqual(['alinhar', 2, 'nao-existe', null]);
  });

  it('o fato mudado muda o lugar: a receita editada volta a criticar, e a parte fora da última rodada volta a modelar', async () => {
    const raiz = mkdtempSync(join(tmpdir(), 'lugar-'));
    try {
      const peca = join(raiz, 'procedural/pecas/regra-13');
      cpSync(join(FIXTURES, 'procedural/pecas/regra-13'), peca, { recursive: true });
      const arquivo = join(peca, 'rodadas/rodada-01.json');
      const rodada = JSON.parse(readFileSync(arquivo, 'utf8'));
      writeFileSync(arquivo, JSON.stringify({ ...rodada, partes: rodada.partes.slice(0, 1) }));
      expect(await naFixture('regra-13', raiz)).toEqual(['modelar-parte', 9, 'regra-13', 'coluna']);
      writeFileSync(join(peca, 'receita.js'), `${readFileSync(join(peca, 'receita.js'), 'utf8')}// mudou\n`);
      expect(await naFixture('regra-13', raiz)).toEqual(['criticar', 7, 'regra-13', null]);
    } finally { rmSync(raiz, { recursive: true, force: true }); }
  });
});

describe('as peças reais', () => {
  it('o carro de base está em decidir e a garrafa em alinhar, pelo aceite', async () => {
    expect((await naFixture('carro-lowpoly-base', REPO)).slice(0, 3)).toEqual(['decidir', 10, 'carro-lowpoly-base']);
    expect((await naFixture('garrafa-de-vidro', REPO)).slice(0, 3)).toEqual(['alinhar', 3, 'garrafa-de-vidro']);
  });

  it('o braço robótico foca a base, a primeira parte aberta da montagem', async () => {
    expect((await naFixture('braco-robotico', REPO)).slice(0, 3)).toEqual(['criticar', 7, 'braco-robotico/base']);
  });

  /* O mapa espera `decidir`, pela pausa da pessoa. A pausa não está em arquivo que uma regra leia, e a peça tem rodadas sem o aceite do
     alinhamento, que é o primeiro exemplo da regra 1. */
  it('a roda esportiva cai na regra 1, porque tem rodadas sem aceite gravado', async () => {
    expect((await naFixture('roda-esportiva', REPO)).slice(0, 3)).toEqual(['situacao-irregular', 1, 'roda-esportiva']);
  });
});

describe('a ficha', () => {
  it('a mesma pasta dá a mesma resposta, byte a byte, com as duas janelas preenchidas', async () => {
    const uma = await rodar(['regra-02'], { raiz: FIXTURES });
    expect(await rodar(['regra-02'], { raiz: FIXTURES })).toEqual(uma);
    expect(uma.codigo).toBe(0);
    expect(uma.texto.split('\n')[0]).toBe('lugar: alinhar (regra 2); foco: regra-02; falta: o PLANO completo: a receita não declara o PLANO');
    expect(uma.texto).not.toContain('{{');
    expect(uma.texto).toContain('PLANO: a receita não declara o PLANO');
    expect(uma.texto).toContain('aceite do alinhamento: aceito pela pessoa em 2026-12-21, "pode seguir"');
  });

  it('o PLANO pronto sem aceite recebe a versão curta, com as escolhas que dependem da pessoa', async () => {
    const { ficha } = await lugarDaPeca('regra-03', { raiz: FIXTURES });
    expect(ficha.arquivo).toBe(`${PASTA_DAS_FICHAS}/alinhar-aceite.md`);
    expect(ficha.texto).toContain('escolha 1: A coluna no centro ou na borda da base. Recomendo o centro.');
    expect(ficha.texto.length).toBeLessThan((await lugarDaPeca('regra-02', { raiz: FIXTURES })).ficha.texto.length / 2);
  });

  it('o lugar sem ficha escrita diz isso e o comando de hoje, e o roteiro de cada lugar existe', async () => {
    const { texto } = await rodar(['regra-10'], { raiz: FIXTURES });
    expect(texto.split('\n')[1]).toBe('a ficha de decidir ainda não existe; o comando de hoje que serve é npm run comecar -- modelar/rodada');
    const roteiros = ler('docs/modelar/roteiros/roteiros.json');
    for (const roteiro of Object.values(ROTEIRO_DO_LUGAR)) expect(roteiros).toContain(`"${roteiro}"`);
  });

  it('todo nome que a ficha cita existe: comando, arquivo e nome da porta', () => {
    const { scripts } = JSON.parse(ler('package.json'));
    for (const nome of readdirSync(join(REPO, PASTA_DAS_FICHAS))) {
      const texto = ler(`${PASTA_DAS_FICHAS}/${nome}`);
      for (const janela of Object.values(JANELAS)) expect(texto.split(janela), `${nome}: ${janela}`).toHaveLength(2);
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
    expect(await rodar(['regra-10', '--medir'], { raiz: FIXTURES })).toMatchObject({ codigo: 2, texto: expect.stringContaining("não conheço '--medir'") });
    expect(await rodar(['regra-10', '--papel=juiz'], { raiz: FIXTURES })).toMatchObject({ codigo: 2, texto: expect.stringContaining('quem-conduz, modelador, critico, desenhista') });
    expect(await rodar(['../fora'], { raiz: FIXTURES })).toMatchObject({ codigo: 2, texto: expect.stringContaining('não é nome de peça') });
    expect((await rodar(['--ajuda'])).codigo).toBe(0);
    expect(JSON.parse((await rodar(['regra-09', '--json'], { raiz: FIXTURES })).texto)).toMatchObject({ lugar: 'modelar-parte', regra: 9, parte: 'coluna', ficha: null });
  });

  it('o papel que a etapa não serve recebe essa resposta, sem a ficha', async () => {
    expect(await lugarDaPeca('regra-02', { raiz: FIXTURES, papel: 'critico' })).toMatchObject({ ficha: null, semFicha: 'a etapa alinhar não serve o papel critico; a ficha dela é de quem-conduz' });
  });

  it('a porta entrega todo nome da tabela, sempre igual, e recusa o desconhecido com a lista', () => {
    for (const nome of Object.keys(PORTA)) { expect(abrir(nome)).toBe(abrir(nome)); expect(abrir(nome)).not.toContain('{{'); }
    expect(rodarPorta(['nada'])).toMatchObject({ codigo: 2, texto: expect.stringContaining(Object.keys(PORTA).join(', ')) });
    expect(rodarPorta(['mapa', '--tudo']).codigo).toBe(2);
  });
});
