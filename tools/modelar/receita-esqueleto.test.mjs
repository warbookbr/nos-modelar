/* receita-esqueleto.test.mjs — `npm run receita:esqueleto` cria a receita que o alinhamento vai preencher, e o `PLANO` vazio é
   recusado pelo normalizador até estar completo. */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { normalizarPlanoDeModelagem } from '../../src/autoria/plano-de-modelagem.js';
import { lerMontagemPersistida } from '../../src/autoria/ler-montagem-persistida.js';
import { lerAlinhamento, partesDoAlinhamento, pecasDoObjeto } from './fluxo-do-objeto.mjs';
import { executar } from './receita-esqueleto.mjs';

let raiz;
beforeEach(() => { raiz = mkdtempSync(join(tmpdir(), 'esqueleto-')); });
afterEach(() => rmSync(raiz, { recursive: true, force: true }));

const caminho = (peca) => join(raiz, 'procedural/pecas', peca, 'receita.js');
const carregar = async (peca) => (await import(`${pathToFileURL(caminho(peca)).href}?t=${Math.random()}`));

describe('receita:esqueleto', () => {
  it('cria a receita com contatos [], TABELA {} e sem passos, e o PLANO vazio é recusado', async () => {
    const r = executar(['pedal'], { raiz });
    expect(r.codigo).toBe(0);
    const modulo = await carregar('pedal');
    expect(modulo.TABELA).toEqual({});
    expect(modulo.default.contatos).toEqual([]);
    expect(modulo.default.PASSOS).toEqual([]);
    /* a cadeia que a guarda do acervo cobra já nasce, com `PASSOS` lido da TABELA */
    expect(modulo.gerarPassos(modulo.TABELA)).toEqual([]);
    expect(modulo.derivar(modulo.TABELA)).toEqual({});
    expect(() => normalizarPlanoDeModelagem(modulo.PLANO)).toThrow(/PLANO/);
    /* o alinhamento nasce ao lado, incompleto, e o fluxo segue lendo uma peça só */
    const pasta = join(raiz, 'procedural/pecas/pedal');
    expect(lerAlinhamento(pasta)).toMatchObject({ feito: false, aceite: null, falta: [expect.stringContaining('tabela de medidas')] });
    expect(pecasDoObjeto(pasta).map((p) => p.ref)).toEqual(['pedal']);
    expect(JSON.parse(readFileSync(join(pasta, 'referencias/papeis.json'), 'utf8'))).toEqual({ imagens: {} });
  });

  it('--objeto, --escala e --partes adiantam o dito, e o plano segue recusado enquanto forma, técnica e critérios faltam', async () => {
    const r = executar(['pedal', '--objeto=pedal de bicicleta, o conjunto inteiro', '--escala=comprimento total:100', '--partes=corpo,eixoDoPedal'], { raiz });
    expect(r.codigo).toBe(0);
    const { PLANO } = await carregar('pedal');
    expect(PLANO.objeto).toBe('pedal de bicicleta, o conjunto inteiro');
    expect(PLANO.escala).toEqual({ medida: 'comprimento total', milimetros: 100 });
    expect(PLANO.partes.map((p) => p.nome)).toEqual(['corpo', 'eixoDoPedal']);
    expect(() => normalizarPlanoDeModelagem(PLANO)).toThrow(/referencias|forma|criteriosDeReprovacao/);
    expect(PLANO.partes.map((p) => p.tecnicas)).toEqual([[], []]);
    /* preenchido o que faltava, o mesmo texto vira plano válido */
    const pronto = {
      ...PLANO,
      referencias: ['referencias/locais/estudo.jpg'],
      partes: PLANO.partes.map((p) => ({ ...p, forma: 'cilindro de revolução com a ponta chanfrada', tecnica: 'revolução', tecnicas: ['revolucao'] })),
      criteriosDeReprovacao: ['o eixo não atravessa o furo do corpo no centro'],
    };
    expect(() => normalizarPlanoDeModelagem({ ...pronto, partes: pronto.partes.map((p) => ({ ...p, tecnicas: [] })) })).toThrow(/tecnicas/);
    expect(normalizarPlanoDeModelagem(pronto).partes).toHaveLength(2);
  });

  it('recusa quando a receita já existe, sem sobrescrevê-la', () => {
    expect(executar(['pedal', '--objeto=primeiro objeto dito'], { raiz }).codigo).toBe(0);
    const antes = readFileSync(caminho('pedal'), 'utf8');
    const r = executar(['pedal', '--objeto=outro objeto dito aqui'], { raiz });
    expect(r.codigo).toBe(2);
    expect(r.stderr).toContain('já existe');
    expect(readFileSync(caminho('pedal'), 'utf8')).toBe(antes);
  });

  it('recusa nome de peça, escala e partes malformados, sem criar arquivo', () => {
    expect(executar(['Pedal Novo'], { raiz }).codigo).toBe(2);
    expect(executar(['pedal', '--escala=cem'], { raiz }).stderr).toContain('--escala');
    expect(executar(['pedal', '--partes=corpo,corpo'], { raiz }).stderr).toContain('repetir');
    expect(executar(['pedal', '--partes=corpo-1'], { raiz }).stderr).toContain('nome de parte');
    expect(existsSync(caminho('pedal'))).toBe(false);
  });

  it('--pecas cria o objeto de várias peças, com a montagem lida pelo leitor dela e o alinhamento ainda incompleto', async () => {
    const r = executar(['suporte', '--pecas=base,braco-superior', '--escala=altura total:450'], { raiz });
    expect(r).toMatchObject({ codigo: 0, stderr: '' });
    const pasta = join(raiz, 'procedural/pecas/suporte');
    const montagem = lerMontagemPersistida(JSON.parse(readFileSync(join(pasta, 'montagem.json'), 'utf8')));
    expect(montagem.etapas).toEqual(['base', 'bracoSuperior']);
    expect(existsSync(join(pasta, 'referencias/papeis.json'))).toBe(true);
    expect(montagem.instancias.map((i) => i.alvo.ref)).toEqual(['suporte/base', 'suporte/braco-superior']);
    const { PLANO } = await carregar('suporte/partes/braco-superior');
    expect(PLANO.partes.map((p) => p.nome)).toEqual(['bracoSuperior']);
    expect(PLANO.escala).toEqual({ medida: 'altura total', milimetros: 450 });
    expect(partesDoAlinhamento(pasta).map((p) => p.nome)).toEqual(['base', 'braco-superior']);
    /* a tabela das juntas não passa por tabela de medidas */
    expect(lerAlinhamento(pasta)).toMatchObject({ feito: false, aceite: null, falta: [expect.stringContaining('tabela de medidas')] });
    expect(executar(['suporte', '--pecas=base,haste'], { raiz }).stderr).toContain('já existe');
    /* a imagem guardada antes do esqueleto não impede criar o objeto, e fica onde estava */
    const imagem = join(raiz, 'procedural/pecas/luminaria/referencias/lateral.png');
    mkdirSync(dirname(imagem), { recursive: true });
    writeFileSync(imagem, 'imagem');
    expect(executar(['luminaria', '--pecas=base,cupula'], { raiz })).toMatchObject({ codigo: 0 });
    expect(readFileSync(imagem, 'utf8')).toBe('imagem');
  });

  it('--pecas recusa nome ruim, peça só e a mistura com --partes, sem criar arquivo', () => {
    for (const [args, trecho] of [[['--pecas=base'], 'duas peças'], [['--pecas=base,base'], 'repetir'], [['--pecas=base,bracoSuperior'], 'nome de peça'], [['--pecas=a,b', '--partes=c'], 'não vão juntos']]) {
      expect(executar(['suporte', ...args], { raiz }).stderr).toContain(trecho);
    }
    expect(existsSync(join(raiz, 'procedural/pecas/suporte'))).toBe(false);
  });

  it('--ajuda imprime o uso e não cria nada', () => {
    const r = executar(['--ajuda'], { raiz });
    expect(r.codigo).toBe(0);
    expect(r.stdout).toContain('receita:esqueleto');
    expect(executar([], { raiz }).codigo).toBe(2);
  });
});
