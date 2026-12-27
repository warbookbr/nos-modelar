/* familia.test.mjs — o comando `npm run familia -- aprovar <id>` e o gate `familias:check`. */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { TUBO_DE_PROVA } from '../fixtures/familia-chamavel/familia.js';
import { criarCaixaOca } from '../fixtures/familia-com-casca/familia.js';
import { aprovarFamilia } from './aprovacao-da-familia.mjs';
import { conferirEntradas, pastasNaoRegistradas, principal } from './familia.mjs';
import { REPO } from './resolver-caminho-receita.mjs';

const raizes = [];
const temporaria = () => { const raiz = mkdtempSync(join(tmpdir(), 'familias-')); raizes.push(raiz); return raiz; };
afterAll(() => { for (const raiz of raizes) rmSync(raiz, { recursive: true, force: true }); });

const saidaEmMemoria = () => {
  const linhas = { log: [], error: [] };
  return { linhas, log: (t) => linhas.log.push(t), error: (t) => linhas.error.push(t) };
};
function pastaAprovada(familia) {
  const pasta = join(temporaria(), familia.contrato.id);
  mkdirSync(pasta);
  writeFileSync(join(pasta, 'familia.json'), JSON.stringify(familia.contrato));
  expect(aprovarFamilia(familia, { pasta, data: '2026-10-11' }).aprovada).toBe(true);
  return pasta;
}

describe('familias:check', () => {
  it('sem família registrada passa dizendo isso', () => {
    const saida = saidaEmMemoria();
    expect(conferirEntradas([], {}, saida)).toBe(0);
    expect(saida.linhas.log).toEqual(['familias:check ok — nenhuma família registrada em procedural/familias (FAMILIAS está vazia); nada a conferir.']);
  });

  it('passa com a família aprovada e cita quantas conferiu', () => {
    const saida = saidaEmMemoria();
    expect(conferirEntradas([{ familia: TUBO_DE_PROVA, pasta: pastaAprovada(TUBO_DE_PROVA) }], {}, saida)).toBe(0);
    expect(saida.linhas.log[0]).toMatch(/familias:check ok — 1 família\(s\)/);
  });

  it('reprova a família sem aprovação, a de geometria alterada (dizendo o ponto) e a pasta não registrada', () => {
    const alterada = { ...TUBO_DE_PROVA, derivar: (p) => { const d = TUBO_DE_PROVA.derivar(p); return p.comprimento === 20 ? { ...d, argumentos: { ...d.argumentos, raio: d.argumentos.raio * 2 } } : d; } };
    const saida = saidaEmMemoria();
    const codigo = conferirEntradas(
      [{ familia: alterada, pasta: pastaAprovada(TUBO_DE_PROVA) }, { familia: criarCaixaOca(), pasta: join(temporaria(), 'caixa-oca-de-prova') }],
      { naoRegistradas: ['sem-registro'] },
      saida,
    );
    expect(codigo).toBe(1);
    const texto = saida.linhas.error.join('\n');
    expect(texto).toMatch(/familias:check FALHOU — 3 família\(s\)/);
    expect(texto).toMatch(/\[minimo\] geometria-mudou: a geometria do ponto 'minimo' mudou desde a aprovação/);
    expect(texto).not.toMatch(/\[maximo\]/);
    expect(texto).toMatch(/caixa-oca-de-prova[\s\S]*sem-aprovacao/);
    expect(texto).toMatch(/sem-registro[\s\S]*pasta-nao-registrada/);
  });

  it('acha a pasta com familia.json que não está no registro', () => {
    const raiz = temporaria();
    for (const nome of ['registrada', 'esquecida']) { mkdirSync(join(raiz, nome)); writeFileSync(join(raiz, nome, 'familia.json'), '{}'); }
    mkdirSync(join(raiz, 'sem-contrato'));
    expect(pastasNaoRegistradas(['registrada'], raiz)).toEqual(['esquecida']);
  });

  it('o comando do repositório passa com o registro de hoje', () => {
    const r = spawnSync(process.execPath, ['tools/modelar/familia.mjs', 'conferir'], { cwd: REPO, encoding: 'utf8' });
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/^familias:check ok — /);
    /* 420 s: o comando confere as sete famílias de ponta a ponta. Em 2026-11-10 a `roda-pneu` ganhou a opção de ombro largo e o perfil
       da empilhadeira, a conferência foi de 34 para 42 s na máquina local, e no CI o arquivo levou 207 s, acima dos 180 s do teto
       geral dos testes */
  }, 420000);
});

describe('npm run familia -- ver', () => {
  const ver = async (...args) => { const saida = saidaEmMemoria(); return { codigo: await principal(['ver', ...args], saida), saiu: saida.linhas.log.join('\n'), erro: saida.linhas.error.join('\n') }; };

  it('sem nome lista as famílias com os perfis; com nome e perfil diz os valores dele, a faixa, as restrições e as partes com o nome do PLANO', async () => {
    expect((await ver()).saiu).toMatch(/^cadeira: .*cadeira-rustica/m);
    const { codigo, saiu } = await ver('cadeira', '--perfil=cadeira-rustica');
    expect(codigo).toBe(0);
    expect(saiu).toMatch(/^ {2}larguraDoAssento: 600 mm, de 340 a 640$/m);
    expect(saiu).toMatch(/^ {2}numeroDeRipas: 3, de 0 a 5, inteiro$/m);
    expect(saiu).toMatch(/^restrições:\n {2}\S/m);
    expect(saiu).toMatch(/^partes, .*: tabuaAssento1, .*pernaFrenteEsq/m);
  });

  it('as partes são as que saem com face, sem repetir: o perfil sem prateleira nem cabideiro não os lista', async () => {
    const partes = (await ver('movel-de-caixa', '--perfil=criado-mudo')).saiu.split('\n').at(-1).split(': ')[1].split(', ');
    expect(partes).toEqual(['corpo', 'base', 'guia', 'porta', 'puxador', 'frente', 'lateral', 'traseira', 'fundo']);
    expect((await ver('fixador')).saiu).toMatch(/: cabeca, haste, rosca$/);
  });

  it('com estilo diz os valores e as faixas dele, e recusa o estilo e a opção que não existem', async () => {
    const { codigo, saiu } = await ver('carro-lowpoly', '--perfil=suv', '--estilo=brinquedo');
    expect(codigo).toBe(0);
    expect(saiu).toMatch(/^carro-lowpoly, com os valores do perfil suv no estilo brinquedo$/m);
    expect(saiu).toMatch(/^ {2}comprimento: 2900 mm, de 2200 a 5600$/m);
    expect(saiu).toMatch(/^ {2}fresta: nenhuma, /m);
    expect(await ver('carro-lowpoly', '--estilo=neon')).toMatchObject({ codigo: 2, erro: expect.stringMatching(/um estilo da família: atual, brinquedo, detalhado, minimo/) });
    expect(await ver('carro-lowpoly', '--estlo=brinquedo')).toMatchObject({ codigo: 2, erro: expect.stringMatching(/opção desconhecida em ver: --estlo/) });
  });

  it('o perfil e a família que não existem saem com 2 e dizem os que existem', async () => {
    const semPerfil = await ver('cadeira', '--perfil=trono');
    expect(semPerfil.codigo).toBe(2);
    expect(semPerfil.erro).toMatch(/um perfil da família: .*cadeira-rustica/);
    expect((await ver('trono')).erro).toMatch(/a família 'trono' não está registrada/);
  });
});

describe('npm run familia -- aprovar', () => {
  const rodar = (...args) => spawnSync(process.execPath, ['tools/modelar/familia.mjs', ...args], { cwd: REPO, encoding: 'utf8' });
  const modulo = '--familias=tools/fixtures/familia-com-porta/familias.mjs';

  it('aprova a família do módulo apontado e imprime o hash dos três pontos', () => {
    const r = rodar('aprovar', 'bucha-de-prova', modulo, '--sem-gravar');
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/familia bucha-de-prova: aprovada na camada mecânica — 3 pontos, 8 sondas da varredura \(1 recusadas por restrição declarada\)/);
    expect(r.stdout).toMatch(/minimo: sha256:[0-9a-f]{64}/);
    expect(r.stdout).toMatch(/nada gravado \(--sem-gravar\)/);
  });

  it('--json devolve o resultado inteiro', () => {
    const r = rodar('aprovar', 'bucha-de-prova', modulo, '--sem-gravar', '--json');
    const resultado = JSON.parse(r.stdout);
    expect(resultado).toMatchObject({ aprovada: true, familia: 'bucha-de-prova', gravada: false });
    expect(resultado.pontos.medio.portas).toEqual(['assento']);
  });

  it('família desconhecida e comando desconhecido saem com 2 e dizem o que existe', () => {
    const desconhecida = rodar('aprovar', 'roda', modulo);
    expect(desconhecida.status).toBe(2);
    expect(desconhecida.stderr).toMatch(/a família 'roda' não está registrada. Registradas: bucha-de-prova/);
    expect(rodar('aprovar').stderr).toMatch(/falta o id da família/);
    expect(rodar('inventar').status).toBe(2);
  });

  it('o gate reprova a família do módulo que ainda não foi aprovada', () => {
    const r = rodar('conferir', modulo);
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/bucha-de-prova[\s\S]*sem-aprovacao/);
  });

  it('a função devolve o código de saída e escreve só na saída recebida', async () => {
    const saida = saidaEmMemoria();
    expect(await principal(['aprovar', 'bucha-de-prova', modulo, '--sem-gravar'], saida)).toBe(0);
    expect(saida.linhas.log.join('\n')).toMatch(/aprovada na camada mecânica/);
    expect(saida.linhas.error).toEqual([]);
  });

  it('ao reaprovar diz os perfis que pedem assinatura nova, com o comando que mostra a forma, e os assinados que saíram do contrato', async () => {
    mkdirSync(join(REPO, 'tmp'), { recursive: true });
    const pasta = mkdtempSync(join(REPO, 'tmp', 'familia-assinada-'));
    raizes.push(pasta);
    const tubo = JSON.stringify(pathToFileURL(join(REPO, 'tools/fixtures/familia-chamavel/familia.js')).href);
    writeFileSync(join(pasta, 'familias.mjs'), `import { TUBO_DE_PROVA as t } from ${tubo};\nexport default [{ ...t, contrato: { ...t.contrato, perfis: { cano: { descricao: 'cano', parametros: { diametro: 60, comprimento: 300, parede: 2 } } } } }];\n`);
    const alvo = `--familias=${relative(REPO, join(pasta, 'familias.mjs'))}`;
    expect(await principal(['aprovar', 'tubo-de-prova', alvo], saidaEmMemoria())).toBe(0);
    const arquivo = join(pasta, 'aprovacao.json');
    /* defeito plantado: a pessoa assinou outra forma do cano, e um perfil que o contrato não tem */
    const velho = { hash: `sha256:${'0'.repeat(64)}` };
    writeFileSync(arquivo, JSON.stringify({ ...JSON.parse(readFileSync(arquivo, 'utf8')), pessoa: { aprovou: true, perfis: { cano: velho, viga: velho } } }));
    const saida = saidaEmMemoria();
    expect(await principal(['aprovar', 'tubo-de-prova', alvo], saida)).toBe(0);
    const texto = saida.linhas.log.join('\n');
    expect(texto).toMatch(/pedem assinatura nova: cano\. .*npm run antes-e-depois -- --familia=tubo-de-prova --perfis=cano --antes=<commit>/);
    expect(texto).toMatch(/que o contrato não tem mais: viga\. Apague a entrada/);
    expect(texto).not.toMatch(/esvaziada/);
    expect(JSON.parse(readFileSync(arquivo, 'utf8')).pessoa.perfis).toEqual({ cano: velho, viga: velho });
  });
});
