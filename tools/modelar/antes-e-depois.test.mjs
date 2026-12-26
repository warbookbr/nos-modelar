/* A imagem de antes e depois entre dois commits, num repositório de prova: a receita e o contrato são iguais nos dois commits, e só o
   código que os expande muda, que foi o caso em que a imagem saiu com o depois nos dois lados.
 * ---
 * defeito: lado de antes com a malha do código de hoje, painel que não mudou na imagem, árvore temporária que sobra ou árvore da pessoa mudada
 * escopo: [tools/modelar/antes-e-depois.mjs, tools/modelar/esboco-nucleo.mjs]
 * camada: lento
 * teto: 60
 * origem: a imagem dos quatro perfis do carro que mudaram saiu com o depois nos dois lados, 2026-12-26
 * prova: tools/modelar/antes-e-depois.test.mjs
 * --- */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PNG } from 'pngjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { TUBO_DE_PROVA } from '../fixtures/familia-chamavel/familia.js';
import { hashDe, medirPonto } from './aprovacao-da-familia.mjs';
import { antesEDepois, lerArgumentos } from './antes-e-depois.mjs';
import { capturarLadoALado } from './esboco-nucleo.mjs';
import { REPO } from './resolver-caminho-receita.mjs';

const base = mkdtempSync(join(tmpdir(), 'prova-antes-e-depois-'));
const raiz = join(base, 'repo');
const temporarios = join(base, 'tmp');
afterAll(() => rmSync(base, { recursive: true, force: true }));

const git = (...args) => execFileSync('git', ['-c', 'user.name=prova', '-c', 'user.email=prova@prova.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd: raiz, encoding: 'utf8' }).trim();
const por = (caminho, texto) => { mkdirSync(dirname(join(raiz, caminho)), { recursive: true }); writeFileSync(join(raiz, caminho), texto); };
const url = (caminho) => JSON.stringify(pathToFileURL(join(REPO, caminho)).href);
const gravar = (mensagem) => { git('add', '-A'); git('commit', '-q', '-m', mensagem); return git('rev-parse', 'HEAD'); };
const PERFIS = {
  barra: { descricao: 'barra maciça curta', parametros: { diametro: 30, comprimento: 90, parede: 0 } },
  cano: { descricao: 'cano de parede fina', parametros: { diametro: 60, comprimento: 300, parede: 2 } },
};
const commits = {};

beforeAll(() => {
  mkdirSync(raiz); mkdirSync(temporarios);
  git('init', '-q');
  por('package.json', '{"type":"module"}');
  /* o motor é o deste repositório; o que muda entre os commits é `codigo.js`, que a família e a peça importam */
  for (const c of ['src/autoria/executar-receita.js', 'procedural/nucleo/composicoes.js', 'tools/modelar/importar-receita.mjs', 'tools/modelar/resolver-caminho-receita.mjs', 'tools/modelar/aprovacao-da-familia.mjs']) por(c, `export * from ${url(c)};\n`);
  por('procedural/familias/index.js', `import { definirFamilia } from ${url('src/autoria/chamar-familia.js')};
import { TUBO_DE_PROVA as t } from ${url('tools/fixtures/familia-chamavel/familia.js')};
import { FATOR } from '../codigo.js';
export const FAMILIAS = [definirFamilia({ contrato: { ...structuredClone(t.contrato), perfis: ${JSON.stringify(PERFIS)} }, composicoes: t.composicoes, derivar: (p) => {
  const d = t.derivar(p);
  return p.diametro === 60 ? { ...d, argumentos: { ...d.argumentos, raio: d.argumentos.raio * FATOR } } : d;
} })];\n`);
  por('procedural/pecas/bloco/receita.js', `import { FATOR } from '../../codigo.js';
export default { meta: { nome: 'Bloco' }, PARAMS: {}, TOPO: {}, ALIASES: [], MATERIAIS: {}, PASSOS: [['cubo', { origemId: 1, larg: 0.1 * FATOR, alt: 0.1, prof: 0.1, em: [0, 0, 0] }]] };\n`);
  por('procedural/codigo.js', 'export const FATOR = 1;\n');
  commits.antes = gravar('antes');
  por('procedural/codigo.js', 'export const FATOR = 2;\n');
  commits.depois = gravar('depois');
  por('procedural/codigo.js', "import 'pacote-que-nao-existe';\nexport const FATOR = 3;\n");
  commits.quebrado = gravar('quebrado');
  por('procedural/codigo.js', 'export const FATOR = 2;\n');
  gravar('hoje');
});

/* roda com a captura trocada por uma que guarda o que recebeu; confere sempre que nada sobrou e nada mudou */
async function rodar(...argv) {
  const capturas = [];
  let erro = null;
  const estado = () => [git('status', '--porcelain', '--ignored'), git('worktree', 'list'), git('for-each-ref')].join('\n');
  const antes = estado();
  const capturar = async (o) => { capturas.push(o); return { saida: o.saida, telas: [], largura: 0, altura: 0 }; };
  try { await antesEDepois(argv, { raiz, temporarios, capturar, log: () => {} }); } catch (e) { erro = e.message; }
  expect(readdirSync(temporarios)).toEqual([]);
  expect(estado()).toBe(antes);
  return { capturas, erro };
}
const largura = ({ neutro }) => { const x = [...neutro.V.values()].map((v) => (Array.isArray(v) ? v : v.co ?? [v.x])[0]); return Math.max(...x) - Math.min(...x); };

describe('cada lado sai do código do seu commit', () => {
  it('a família: o contrato é o mesmo, o código muda, e o lado de antes tem o hash da forma de antes', async () => {
    const { capturas: [c], erro } = await rodar('--familia=tubo-de-prova', '--perfis=cano', `--antes=${commits.antes}`, '--vista=direita');
    expect(erro).toBeNull();
    expect(c).toMatchObject({ malhaPronta: true, colunas: 2, vista: 'direita' });
    const deAntes = medirPonto(TUBO_DE_PROVA, { diametro: 60, comprimento: 300, parede: 2, lados: 24 }).hash;
    expect(c.paineis.map(({ titulo }) => titulo)).toEqual(['cano, antes', 'cano, depois']);
    expect(c.paineis[0].hash).toBe(deAntes);
    expect(c.paineis[1].hash).not.toBe(deAntes);
    expect(c.paineis[0].nota).toBe(`${c.paineis[0].neutro.F.size} faces, ${deAntes.slice(0, 19)}, ${commits.antes.slice(0, 9)}`);
    expect(c.paineis[1].nota).toMatch(/faces, sha256:[0-9a-f]{12}, a árvore de trabalho$/);
  }, 60_000);

  it('a peça: a receita é o mesmo texto nos dois commits, e a largura dobra', async () => {
    const { capturas: [c], erro } = await rodar('bloco', `--antes=${commits.antes}`, `--depois=${commits.depois}`);
    expect(erro).toBeNull();
    expect(largura(c.paineis[1]) / largura(c.paineis[0])).toBeCloseTo(2, 9);
  }, 60_000);
});

describe('as recusas, sem imagem e sem sobra', () => {
  it('o perfil que não mudou é recusado pelo nome, com os hashes e o comando que serve', async () => {
    const { capturas, erro } = await rodar('--familia=tubo-de-prova', '--perfis=barra,cano', `--antes=${commits.antes}`, `--depois=${commits.depois}`);
    expect(capturas).toEqual([]);
    expect(erro).toMatch(/^'barra' tem a mesma malha nos dois lados \(\w{9} sha256:\w{12}, \w{9} sha256:\w{12}\)\. Nenhuma imagem foi gravada\. .*--perfis=cano,/);
  }, 60_000);

  it('o commit que não executa, o perfil e o commit que não existem são recusados com o motivo', async () => {
    const quebrado = await rodar('bloco', `--antes=${commits.quebrado}`);
    expect(quebrado.capturas).toEqual([]);
    expect(quebrado.erro).toMatch(/o lado antes \(\w{9}\) não deu a malha[\s\S]*pacote-que-nao-existe[\s\S]*--antes=/);
    expect((await rodar('--familia=tubo-de-prova', '--perfis=viga', `--antes=${commits.antes}`)).erro).toMatch(/não tem neste lado o perfil viga; os perfis são barra, cano/);
    expect((await rodar('bloco', '--antes=nao-existe')).erro).toMatch(/o commit "nao-existe" não existe/);
  }, 60_000);

  it('o pedido malfeito é recusado com o que falta', () => {
    const recusa = (...a) => { try { lerArgumentos(a); return null; } catch (e) { return e.message; } };
    expect(recusa('bloco', '--antes=x')).toBeNull();
    expect(recusa('bloco')).toMatch(/--antes=<commit>/);
    expect(recusa('--antes=x')).toMatch(/não veio peça nem família/);
    expect(recusa('bloco', '--familia=f', '--perfis=a', '--antes=x')).toMatch(/vieram a peça bloco e a família f/);
    expect(recusa('--familia=f', '--antes=x')).toMatch(/--perfis=<a,b>/);
    expect(recusa('bloco', '--antes')).toMatch(/--antes veio sem valor/);
    expect(recusa('bloco', '--antes=x', '--visto=frontal')).toMatch(/opção desconhecida --visto=frontal/);
    expect(recusa('bloco', '--antes=x', '--vista=lado')).toMatch(/"lado" não existe/);
  });
});

describe('a bancada desenha a malha que recebeu', () => {
  it('com a malha pronta os dois painéis diferem; a mesma receita reexpandida, o defeito plantado, dá dois painéis iguais', async () => {
    const cubo = (larg) => ({ meta: { nome: 'Bloco' }, PARAMS: {}, TOPO: {}, ALIASES: [], MATERIAIS: {}, PASSOS: [['cubo', { origemId: 1, larg, alt: 0.1, prof: 0.1, em: [0, 0, 0] }]] });
    const hoje = cubo(0.2);
    const paineis = [0.1, 0.2].map((larg) => ({ titulo: 'x', nota: '', receita: hoje, neutro: executarReceita(cubo(larg)).neutro }));
    expect(hashDe(paineis[0].neutro)).not.toBe(hashDe(paineis[1].neutro));
    /* a fração dos pixels em que os dois painéis de uma linha diferem no azul, o canal que separa a peça do fundo claro */
    const diferentes = async (malhaPronta) => {
      const saida = join(base, `${malhaPronta}.png`);
      const { quadro: [W, H] } = await capturarLadoALado({ paineis, vista: 'frontal', saida, titulo: 'x', largura: 320, malhaPronta, colunas: 2 });
      const png = PNG.sync.read(readFileSync(saida));
      const passo = W + 10;
      let n = 0;
      for (let y = 60; y < 40 + H; y += 1) for (let x = 20; x < 10 + W; x += 1) if (Math.abs(png.data[4 * (y * png.width + x) + 2] - png.data[4 * (y * png.width + x + passo) + 2]) > 40) n += 1;
      return n / (W * H);
    };
    expect(await diferentes(true)).toBeGreaterThan(0.1);
    expect(await diferentes(false)).toBeLessThan(0.01);
  }, 120_000);
});
