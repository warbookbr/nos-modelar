/* aprovacao-da-familia.test.mjs — a camada mecânica da aprovação de uma família e o hash preso ao `aprovacao.json`.
   A prova: a família de fixture aprovada; a bucha com o raio da porta errado reprovada pela porta; a caixa de parede
   uniforme aprovada e a de entalhe reprovada pela parede da casca; o suporte com chapa e barras lido pelo planificado e
   pelo corte; a família alterada depois da aprovação reprovada pelo conferir, dizendo qual ponto mudou; a família aprovada por
   perfis no lugar dos cantos; e a família que traz a operação própria. */
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { PASSOS as PASSOS_DA_ARTICULACAO } from '../../procedural/extensoes/articulacao/fixture.js';
import {
  REGISTRO_OPERACOES, criarRegistroComExtensoes, neutroCanonico,
} from '../../procedural/nucleo/entrada.js';
import { sha256Hex } from '../../procedural/nucleo/sha256.js';
import { definirFamilia } from '../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { TUBO_DE_PROVA } from '../fixtures/familia-chamavel/familia.js';
import { ID_BARRA, ID_TUBO, COMPOSICOES as COMPOSICOES_DO_TUBO } from '../fixtures/familia-chamavel/composicoes.js';
import { derivar as derivarDoTubo } from '../fixtures/familia-chamavel/derivar.js';
import { criarSuporte } from '../fixtures/familia-com-chapa-e-barras/familia.js';
import { criarCaixaOca } from '../fixtures/familia-com-casca/familia.js';
import { COMPOSICOES as COMPOSICOES_DA_BUCHA, criarBucha } from '../fixtures/familia-com-porta/familia.js';
import {
  FORMATO_APROVACAO, LIMITE_DA_PAREDE_MAXIMA, aprovarFamilia, aprovarFamiliaEmParalelo, ambienteDaExecucao, conferirAprovacao, escalasDosPerfis, extensoesMedidas, hashDe, medicoesDaAprovacao,
  medirPonto, nomesDosPontos, pontosDaFamilia, pontosDosPerfis, varreduraDaFamilia,
} from './aprovacao-da-familia.mjs';
import { conferirEntradas } from './familia.mjs';
import { EXTENSOES_NATIVAS, FAMILIAS, criarRegistroDeFamilias } from '../../procedural/familias/index.js';
import { MANIFESTO as MANIFESTO_DO_PRISMA } from '../../procedural/extensoes/prisma-triangular/manifesto.js';
import { implementar as implementarPrisma } from '../../procedural/extensoes/prisma-triangular/implementacao.js';

const raizes = [];
/* a pasta de uma família aprovada: `<tmp>/<id>/familia.json`, como em procedural/familias/<id>/ */
function pastaDa(familia) {
  const raiz = mkdtempSync(join(tmpdir(), 'familia-'));
  raizes.push(raiz);
  const pasta = join(raiz, familia.contrato.id);
  mkdirSync(pasta);
  writeFileSync(join(pasta, 'familia.json'), JSON.stringify(familia.contrato));
  return pasta;
}
afterAll(() => { for (const raiz of raizes) rmSync(raiz, { recursive: true, force: true }); });

const lerAprovacao = (pasta) => JSON.parse(readFileSync(join(pasta, 'aprovacao.json'), 'utf8'));
const codigos = (resultado) => resultado.problemas.map(({ codigo }) => codigo);
/* a família com outro `derivar`, a mesma de resto */
const comOutroDerivar = (familia, mudar) => definirFamilia({ contrato: familia.contrato, composicoes: familia.composicoes, derivar: (parametros) => mudar(familia.derivar(parametros), parametros) });

describe('os pontos e a varredura saem do contrato', () => {
  it('os três pontos são todos os parâmetros no mínimo, no médio e no máximo', () => {
    expect(pontosDaFamilia(TUBO_DE_PROVA.contrato)).toEqual({
      minimo: { comprimento: 20, diametro: 10, lados: 8, parede: 0 },
      medio: { comprimento: 260, diametro: 100, lados: 36, parede: 5 },
      maximo: { comprimento: 500, diametro: 200, lados: 64, parede: 40 },
    });
  });

  it('a varredura leva cada parâmetro aos dois extremos com os outros no padrão', () => {
    const sondas = varreduraDaFamilia(TUBO_DE_PROVA.contrato);
    expect(sondas.map(({ rotulo }) => rotulo)).toEqual(['comprimento=20', 'comprimento=500', 'diametro=10', 'diametro=200', 'lados=8', 'lados=64', 'parede=0', 'parede=40']);
    expect(sondas[3].parametros).toEqual({ comprimento: 120, diametro: 200, lados: 24, parede: 3 });
  });
});

/* O tubo de prova com uma escolha, `ponta`, que o `derivar` ignora: a aprovação percorre cada opção como sonda da varredura. */
const TUBO_COM_ESCOLHA = (() => {
  const contrato = structuredClone(TUBO_DE_PROVA.contrato);
  contrato.parametros.ponta = { tipo: 'escolha', opcoes: ['reta', 'chanfrada', 'arredondada'], padrao: 'reta' };
  return definirFamilia({ contrato, composicoes: COMPOSICOES_DO_TUBO, derivar: derivarDoTubo });
})();

describe('a escolha nos pontos e na varredura', () => {
  it('os três pontos levam a escolha no padrão, e a varredura percorre cada opção com os outros no padrão', () => {
    const pontos = pontosDaFamilia(TUBO_COM_ESCOLHA.contrato);
    expect(pontos.minimo).toEqual({ comprimento: 20, diametro: 10, lados: 8, parede: 0, ponta: 'reta' });
    expect(pontos.maximo.ponta).toBe('reta');
    const sondas = varreduraDaFamilia(TUBO_COM_ESCOLHA.contrato);
    expect(sondas.map(({ rotulo }) => rotulo)).toEqual([
      'comprimento=20', 'comprimento=500', 'diametro=10', 'diametro=200', 'lados=8', 'lados=64', 'parede=0', 'parede=40',
      'ponta=reta', 'ponta=chanfrada', 'ponta=arredondada',
    ]);
    const chanfrada = sondas.find(({ rotulo }) => rotulo === 'ponta=chanfrada');
    expect(chanfrada).toEqual({ rotulo: 'ponta=chanfrada', parametro: 'ponta', opcao: 'chanfrada', parametros: { comprimento: 120, diametro: 40, lados: 24, parede: 3, ponta: 'chanfrada' } });
    expect(sondas.some(({ rotulo }) => rotulo.includes('undefined'))).toBe(false);
    expect(medicoesDaAprovacao(TUBO_COM_ESCOLHA.contrato).map(({ rotulo }) => rotulo).slice(-3)).toEqual(['ponta=reta', 'ponta=chanfrada', 'ponta=arredondada']);
  });

  it('a aprovação mede cada opção e registra a opção da sonda', () => {
    const resultado = aprovarFamilia(TUBO_COM_ESCOLHA, { gravar: false });
    expect(resultado.aprovada, JSON.stringify(resultado.problemas)).toBe(true);
    expect(resultado.pontos.medio.parametros.ponta).toBe('reta');
    const daEscolha = resultado.varredura.filter((sonda) => sonda.parametro === 'ponta');
    expect(daEscolha.map(({ rotulo, opcao, extremo }) => [rotulo, opcao, extremo])).toEqual([
      ['ponta=reta', 'reta', undefined], ['ponta=chanfrada', 'chanfrada', undefined], ['ponta=arredondada', 'arredondada', undefined],
    ]);
    expect(daEscolha.every((sonda) => sonda.estado !== 'recusa-declarada')).toBe(true);
  }, 120_000);
});

describe('a aprovação com os pontos medidos em processos à parte', () => {
  const origem = { modulo: new URL('../fixtures/familia-chamavel/familia.js', import.meta.url).href, exportacao: 'TUBO_DE_PROVA' };

  it('dá o mesmo resultado da aprovação num processo só, bit a bit, e as medições são as que a aprovação pede, na ordem', async () => {
    const sincrono = aprovarFamilia(TUBO_DE_PROVA, { gravar: false });
    const paralelo = await aprovarFamiliaEmParalelo(TUBO_DE_PROVA, { gravar: false, origem, fios: 3 });
    expect(paralelo.aprovada).toBe(true);
    expect(JSON.stringify(paralelo)).toBe(JSON.stringify(sincrono));
    expect(medicoesDaAprovacao(TUBO_DE_PROVA.contrato).map(({ rotulo }) => rotulo)).toEqual([
      'minimo', 'medio', 'maximo', 'comprimento=20', 'comprimento=500', 'diametro=10', 'diametro=200', 'lados=8', 'lados=64', 'parede=0', 'parede=40',
    ]);
  }, 120_000);

  it('grava a aprovação como a de um processo só', async () => {
    const pasta = pastaDa(TUBO_DE_PROVA);
    const resultado = await aprovarFamiliaEmParalelo(TUBO_DE_PROVA, { pasta, data: '2026-10-28', origem, fios: 2 });
    expect(resultado.gravada).toBe(true);
    const outra = pastaDa(TUBO_DE_PROVA);
    aprovarFamilia(TUBO_DE_PROVA, { pasta: outra, data: '2026-10-28' });
    expect(lerAprovacao(pasta)).toEqual(lerAprovacao(outra));
  }, 120_000);

  it('sem origem, ou com um fio só, mede no próprio processo; contrato inválido volta como a aprovação o devolve', async () => {
    const sincrono = aprovarFamilia(TUBO_DE_PROVA, { gravar: false });
    expect(JSON.stringify(await aprovarFamiliaEmParalelo(TUBO_DE_PROVA, { gravar: false }))).toBe(JSON.stringify(sincrono));
    expect(JSON.stringify(await aprovarFamiliaEmParalelo(TUBO_DE_PROVA, { gravar: false, origem, fios: 1 }))).toBe(JSON.stringify(sincrono));
    const invalida = { contrato: { id: 'x' }, composicoes: [], derivar: () => ({}) };
    expect((await aprovarFamiliaEmParalelo(invalida, { gravar: false, origem, fios: 3 })).problemas[0].codigo).toBe('contrato-invalido');
  }, 120_000);

  it('o processo que cai com uma medição na mão faz a aprovação recusar, em vez de seguir sem ela', async () => {
    await expect(aprovarFamiliaEmParalelo(TUBO_DE_PROVA, { gravar: false, origem: { modulo: 'file:///nao/existe/familia.js', exportacao: 'X' }, fios: 2 })).rejects.toThrow(/o processo de medição terminou/);
  }, 120_000);
});

describe('o registro de composições guardado por família', () => {
  /* `{ ...TUBO_DE_PROVA }` é outro objeto, sem registro guardado, e monta os registros como a aprovação os montava a cada execução */
  const semGuardado = () => ({ ...TUBO_DE_PROVA });

  it('é guardado por família e por modo de execução, e só enquanto as composições são as mesmas', () => {
    const a = ambienteDaExecucao(TUBO_DE_PROVA, { medir: false }).execucao.registroComposicoes;
    expect(ambienteDaExecucao(TUBO_DE_PROVA, { medir: false }).execucao.registroComposicoes).toBe(a);
    const medido = ambienteDaExecucao(TUBO_DE_PROVA, { medir: true }).execucao.registroComposicoes;
    expect(medido).not.toBe(a);
    expect(ambienteDaExecucao(TUBO_DE_PROVA, { medir: true }).execucao.registroComposicoes).toBe(medido);
    expect(medido.assinatura).toBe(a.assinatura);
    const outra = semGuardado();
    expect(ambienteDaExecucao(outra, { medir: false }).execucao.registroComposicoes).not.toBe(a);
    expect(ambienteDaExecucao(outra, { medir: false }).execucao.registroComposicoes.assinatura).toBe(a.assinatura);
    const trocada = { ...TUBO_DE_PROVA, composicoes: [...TUBO_DE_PROVA.composicoes] };
    const antes = ambienteDaExecucao(trocada, { medir: false }).execucao.registroComposicoes;
    trocada.composicoes = trocada.composicoes.slice(0, 1);
    const depois = ambienteDaExecucao(trocada, { medir: false }).execucao.registroComposicoes;
    expect(depois).not.toBe(antes);
    expect(depois.assinatura).not.toBe(antes.assinatura);
    expect(depois.manifesto).toHaveLength(1);
  });

  it('a aprovação com o registro guardado dá o resultado da que o monta a cada execução, bit a bit, e o hash é o do sha256 do núcleo', () => {
    const guardado = JSON.stringify([aprovarFamilia(TUBO_DE_PROVA, { gravar: false }), aprovarFamilia(TUBO_DE_PROVA, { gravar: false })]);
    const novo = JSON.stringify([aprovarFamilia(semGuardado(), { gravar: false }), aprovarFamilia(semGuardado(), { gravar: false })]);
    expect(guardado).toBe(novo);
    const { neutro } = executarReceita(
      { PASSOS: [['cubo', { origemId: 1, larg: 0.2, alt: 0.1, prof: 0.3 }]], PARAMS: {}, TOPO: {}, ALIASES: [], MATERIAIS: {} },
      { registroOperacoes: REGISTRO_OPERACOES },
    );
    expect(hashDe(neutro)).toBe(`sha256:${sha256Hex(JSON.stringify(neutroCanonico(neutro)))}`);
    expect(hashDe(neutro)).toBe(`sha256:${createHash('sha256').update(JSON.stringify(neutroCanonico(neutro))).digest('hex')}`);
  });
});

describe('os perfis da família: um ponto por perfil e a escala varrida', () => {
  const contrato = structuredClone(TUBO_DE_PROVA.contrato);
  contrato.perfis = {
    barra: { descricao: 'barra maciça curta', parametros: { diametro: 30, comprimento: 90, parede: 0 } },
    cano: { descricao: 'cano de parede fina', parametros: { diametro: 60, comprimento: 300, parede: 2 } },
  };
  const COM_PERFIS = definirFamilia({ contrato, composicoes: COMPOSICOES_DO_TUBO, derivar: derivarDoTubo });

  it('o ponto do perfil é o perfil completado com o padrão, e a escala leva cada parâmetro em milímetro aos dois extremos', () => {
    expect(pontosDosPerfis(COM_PERFIS.contrato)).toEqual({
      barra: { comprimento: 90, diametro: 30, lados: 24, parede: 0 },
      cano: { comprimento: 300, diametro: 60, lados: 24, parede: 2 },
    });
    expect(pontosDosPerfis(TUBO_DE_PROVA.contrato)).toEqual({});
    expect(escalasDosPerfis(TUBO_DE_PROVA.contrato)).toEqual([]);
    const escalas = escalasDosPerfis(COM_PERFIS.contrato);
    expect(escalas.map(({ rotulo }) => rotulo)).toEqual([
      'barra: comprimento=20', 'barra: comprimento=500', 'barra: diametro=10', 'barra: diametro=200', 'barra: parede=0', 'barra: parede=40',
      'cano: comprimento=20', 'cano: comprimento=500', 'cano: diametro=10', 'cano: diametro=200', 'cano: parede=0', 'cano: parede=40',
    ]);
    expect(escalas[3].parametros).toEqual({ comprimento: 90, diametro: 200, lados: 24, parede: 0 });
  });

  it('aprova os perfis e a escala, grava o hash de cada perfil, e o conferir passa e acusa o perfil que mudou, saiu ou não foi aprovado', () => {
    const pasta = pastaDa(COM_PERFIS);
    const resultado = aprovarFamilia(COM_PERFIS, { pasta, data: '2026-10-11' });
    expect(resultado.problemas).toEqual([]);
    expect(Object.keys(resultado.perfis)).toEqual(['barra', 'cano']);
    expect(resultado.escalas).toHaveLength(12);
    /* a escala é varrida e a recusa por restrição declarada vira resposta: o perfil de 90 mm de comprimento recusa o diâmetro 200 */
    expect(resultado.escalas.filter(({ estado }) => estado === 'recusa-declarada').map(({ rotulo, restricao }) => `${rotulo}:${restricao}`)).toContain('barra: diametro=200:mais-comprido-que-largo');
    const gravada = lerAprovacao(pasta).mecanica;
    expect(Object.keys(gravada.perfis)).toEqual(['barra', 'cano']);
    expect(gravada.perfis.cano.hash).toBe(resultado.perfis.cano.hash);
    expect(gravada.perfis.cano.parametros).toEqual({ comprimento: 300, diametro: 60, lados: 24, parede: 2 });
    expect(gravada.escalasDosPerfis.sondas).toBe(12);
    expect(conferirAprovacao(COM_PERFIS, { pasta }).problemas).toEqual([]);

    /* o derivar que muda só o perfil cano: o ponto dele muda de hash e os três pontos não */
    const mudou = comOutroDerivar(COM_PERFIS, (derivado, parametros) => (parametros.comprimento === 300 && parametros.diametro === 60 ? { ...derivado, argumentos: { ...derivado.argumentos, raio: derivado.argumentos.raio * 1.5 } } : derivado));
    const conferido = conferirAprovacao(mudou, { pasta });
    expect(conferido.problemas.map(({ codigo, ponto }) => `${codigo}:${ponto}`)).toEqual(['geometria-mudou:perfil cano']);

    const semBarra = structuredClone(contrato);
    delete semBarra.perfis.barra;
    /* o contrato da pasta é o aprovado, então o contrato carregado diferente também é acusado, e aqui só importa o perfil */
    const dosPerfis = (familia) => conferirAprovacao(familia, { pasta }).problemas.filter(({ codigo }) => codigo !== 'contrato-diferente-do-carregado');
    expect(dosPerfis(definirFamilia({ contrato: semBarra, composicoes: COMPOSICOES_DO_TUBO, derivar: derivarDoTubo })).map(({ codigo }) => codigo)).toEqual(['perfil-removido']);
    const comOutro = structuredClone(contrato);
    comOutro.perfis.curto = { descricao: 'barra de 40 mm', parametros: { diametro: 20, comprimento: 40, parede: 0 } };
    expect(dosPerfis(definirFamilia({ contrato: comOutro, composicoes: COMPOSICOES_DO_TUBO, derivar: derivarDoTubo })).map(({ codigo, ponto }) => `${codigo}:${ponto}`)).toEqual(['perfil-nao-aprovado:perfil curto']);
  }, 60_000);

  it('a assinatura da pessoa segue quando os perfis que ela assinou não mudam, e guarda o hash antigo do que muda', () => {
    const pasta = pastaDa(COM_PERFIS);
    const antes = aprovarFamilia(COM_PERFIS, { pasta, data: '2026-10-11' });
    const pessoa = { aprovou: true, perfis: { barra: { hash: antes.perfis.barra.hash }, cano: { hash: antes.perfis.cano.hash } } };
    writeFileSync(join(pasta, 'aprovacao.json'), JSON.stringify({ ...lerAprovacao(pasta), critico: { nota: 9 }, pessoa }));
    /* só o ponto máximo muda (diâmetro 200, fora dos dois perfis): o crítico, que julga os pontos, cai; a pessoa, que assinou os perfis, segue */
    const soMaximo = comOutroDerivar(COM_PERFIS, (derivado, parametros) => (parametros.diametro === 200 ? { ...derivado, argumentos: { ...derivado.argumentos, raio: derivado.argumentos.raio + 0.001 } } : derivado));
    const r1 = aprovarFamilia(soMaximo, { pasta, data: '2026-10-12' });
    expect(r1.esvaziou).toBe(true);
    expect(lerAprovacao(pasta)).toMatchObject({ critico: null, pessoa });
    /* o perfil cano muda: a camada fica igual, com o hash que ela viu, e o conferir reprova só o cano */
    const cano = comOutroDerivar(COM_PERFIS, (derivado, parametros) => (parametros.comprimento === 300 && parametros.diametro === 60 ? { ...derivado, argumentos: { ...derivado.argumentos, raio: derivado.argumentos.raio * 1.5 } } : derivado));
    expect(aprovarFamilia(cano, { pasta, data: '2026-10-13' })).toMatchObject({ esvaziou: false, assinarDeNovo: ['cano'], assinaturasSemPerfil: [] });
    expect(lerAprovacao(pasta).pessoa).toEqual(pessoa);
    expect(conferirAprovacao(cano, { pasta }).problemas.map(({ codigo, ponto }) => `${codigo}:${ponto}`)).toEqual(['assinatura-de-outra-forma:perfil cano']);
  }, 60_000);

  it('com três perfis assinados, o que mudou reprova sozinho, o renomeado reprova com o conserto, e o removido passa depois dele', () => {
    const comTres = structuredClone(contrato);
    comTres.perfis.vara = { descricao: 'vara fina', parametros: { diametro: 20, comprimento: 200, parede: 0 } };
    const criar = (c, derivar = derivarDoTubo) => definirFamilia({ contrato: c, composicoes: COMPOSICOES_DO_TUBO, derivar });
    const tres = criar(comTres);
    const pasta = pastaDa(tres);
    const { perfis } = aprovarFamilia(tres, { pasta, data: '2026-12-26' });
    const pessoa = { aprovou: true, palavras: 'os três', perfis: Object.fromEntries(Object.entries(perfis).map(([nome, { hash }]) => [nome, { hash }])) };
    writeFileSync(join(pasta, 'aprovacao.json'), JSON.stringify({ ...lerAprovacao(pasta), pessoa }));
    const acusados = (familia) => conferirAprovacao(familia, { pasta }).problemas.map(({ codigo, ponto }) => `${codigo}:${ponto}`);
    const reaprovar = (familia) => {
      writeFileSync(join(pasta, 'familia.json'), JSON.stringify(familia.contrato));
      return aprovarFamilia(familia, { pasta, data: '2026-12-27' });
    };
    reaprovar(tres);
    expect(lerAprovacao(pasta).pessoa).toEqual(pessoa);
    expect(acusados(tres)).toEqual([]);
    /* defeito plantado: a vara 1 mm mais grossa no raio, sem a pessoa ver */
    const varaMudou = criar(comTres, (p) => { const d = derivarDoTubo(p); return p.diametro === 20 && p.comprimento === 200 ? { ...d, argumentos: { ...d.argumentos, raio: d.argumentos.raio + 0.001 } } : d; });
    reaprovar(varaMudou);
    expect(lerAprovacao(pasta).pessoa).toEqual(pessoa);
    expect(acusados(varaMudou)).toEqual(['assinatura-de-outra-forma:perfil vara']);
    /* reaprovar uma segunda vez, já sem mudança de geometria, não lava a assinatura velha */
    reaprovar(varaMudou);
    expect(acusados(varaMudou)).toEqual(['assinatura-de-outra-forma:perfil vara']);
    /* o renomeado: o nome antigo reprova, e o novo aparece sem assinatura */
    const outroNome = structuredClone(comTres);
    outroNome.perfis.haste = outroNome.perfis.vara;
    delete outroNome.perfis.vara;
    const renomeada = criar(outroNome);
    expect(reaprovar(renomeada)).toMatchObject({ assinarDeNovo: [], assinaturasSemPerfil: ['vara'] });
    const conferida = conferirAprovacao(renomeada, { pasta });
    expect(conferida.problemas.map(({ codigo, ponto }) => `${codigo}:${ponto}`)).toEqual(['assinatura-sem-perfil:perfil vara']);
    expect(conferida.problemas[0].mensagem).toContain("apague pessoa.perfis['vara']");
    expect(conferida.avisos.map(({ codigo, ponto }) => `${codigo}:${ponto}`)).toEqual(['perfil-sem-assinatura:perfil haste']);
    /* o removido: feito o conserto que a mensagem diz, a família passa */
    const removida = criar(contrato);
    reaprovar(removida);
    expect(acusados(removida)).toEqual(['assinatura-sem-perfil:perfil vara']);
    const { vara, ...restantes } = pessoa.perfis;
    writeFileSync(join(pasta, 'aprovacao.json'), JSON.stringify({ ...lerAprovacao(pasta), pessoa: { ...pessoa, perfis: restantes } }));
    expect(conferirAprovacao(removida, { pasta })).toEqual({ ok: true, familia: 'tubo-de-prova', problemas: [] });
  }, 60_000);

  it('a assinatura sem perfis é esvaziada quando a forma muda', () => {
    const pasta = pastaDa(COM_PERFIS);
    aprovarFamilia(COM_PERFIS, { pasta, data: '2026-12-26' });
    writeFileSync(join(pasta, 'aprovacao.json'), JSON.stringify({ ...lerAprovacao(pasta), pessoa: { aprovou: true, palavras: 'gostei' } }));
    const mudou = comOutroDerivar(COM_PERFIS, (derivado) => ({ ...derivado, argumentos: { ...derivado.argumentos, raio: derivado.argumentos.raio + 0.001 } }));
    expect(aprovarFamilia(mudou, { pasta, data: '2026-12-27' })).toMatchObject({ esvaziou: true, esvaziadas: ['pessoa'], assinarDeNovo: [] });
    expect(lerAprovacao(pasta).pessoa).toBeNull();
  }, 60_000);

  it('o conferir reprova o perfil assinado com hash que não é o da camada mecânica, e só avisa do perfil sem assinatura', () => {
    const pasta = pastaDa(COM_PERFIS);
    const { perfis } = aprovarFamilia(COM_PERFIS, { pasta, data: '2026-12-23' });
    const gravada = lerAprovacao(pasta);
    const comAssinatura = (pessoa) => {
      writeFileSync(join(pasta, 'aprovacao.json'), JSON.stringify({ ...gravada, pessoa }));
      return conferirAprovacao(COM_PERFIS, { pasta });
    };
    const barra = { hash: perfis.barra.hash };
    const cano = { hash: perfis.cano.hash };
    expect(comAssinatura(null)).toEqual({ ok: true, familia: 'tubo-de-prova', problemas: [] });
    expect(comAssinatura({ aprovou: true, perfis: { barra, cano } })).toEqual({ ok: true, familia: 'tubo-de-prova', problemas: [] });
    /* defeito plantado: a assinatura do cano com o hash da barra */
    const trocada = comAssinatura({ aprovou: true, perfis: { barra, cano: barra } });
    expect(trocada.ok).toBe(false);
    expect(trocada.problemas.map(({ codigo, ponto }) => `${codigo}:${ponto}`)).toEqual(['assinatura-de-outra-forma:perfil cano']);
    expect(trocada.problemas[0].mensagem).toContain("o perfil 'cano'");
    expect(trocada.avisos).toBeUndefined();
    /* defeito plantado: o cano fora da assinatura passa com aviso, e o gate o escreve */
    const semCano = comAssinatura({ aprovou: true, perfis: { barra } });
    expect(semCano).toMatchObject({ ok: true, problemas: [] });
    expect(semCano.avisos.map(({ codigo, ponto }) => `${codigo}:${ponto}`)).toEqual(['perfil-sem-assinatura:perfil cano']);
    const linhas = [];
    expect(conferirEntradas([{ familia: COM_PERFIS, pasta }], {}, { log: (t) => linhas.push(t), error: (t) => linhas.push(t) })).toBe(0);
    expect(linhas[1]).toMatch(/^familias:check aviso — tubo-de-prova: \[perfil cano\] perfil-sem-assinatura: /);
    expect(linhas[0]).toMatch(/^familias:check ok — /);
  }, 60_000);

  it('o perfil cujo ponto a família recusa não existe: o contrato recusa na leitura', () => {
    const quebrado = structuredClone(contrato);
    quebrado.perfis.barra.parametros.comprimento = 20;
    expect(() => definirFamilia({ contrato: quebrado, composicoes: COMPOSICOES_DO_TUBO, derivar: derivarDoTubo })).toThrow(/perfis\.barra\.parametros.*mais-comprido-que-largo/);
  });
});

describe('a família de fixture aprovada', () => {
  const pasta = pastaDa(TUBO_DE_PROVA);
  const resultado = aprovarFamilia(TUBO_DE_PROVA, { pasta, data: '2026-10-11' });

  it('passa nos três pontos e na varredura, e a recusa pela restrição declarada vira resposta, não defeito', () => {
    expect(resultado.problemas).toEqual([]);
    expect(resultado.aprovada).toBe(true);
    expect(Object.values(resultado.pontos).map(({ estado }) => estado)).toEqual(['ok', 'ok', 'ok']);
    const recusadas = resultado.varredura.filter(({ estado }) => estado === 'recusa-declarada');
    expect(recusadas.map(({ rotulo, restricao }) => `${rotulo}:${restricao}`)).toEqual([
      'comprimento=20:mais-comprido-que-largo', 'diametro=200:mais-comprido-que-largo', 'parede=40:parede-nao-fecha-o-furo',
    ]);
  });

  it('grava a camada mecânica com o hash da geometria dos três pontos e a data, e as outras camadas vazias', () => {
    const aprovacao = lerAprovacao(pasta);
    expect(aprovacao).toMatchObject({ formato: FORMATO_APROVACAO, familia: 'tubo-de-prova', versao: '1.0.0', critico: null, pessoa: null });
    expect(aprovacao.mecanica.data).toBe('2026-10-11');
    expect(Object.keys(aprovacao.mecanica.pontos)).toEqual(['minimo', 'medio', 'maximo']);
    const hashes = Object.values(aprovacao.mecanica.pontos).map(({ hash }) => hash);
    for (const hash of hashes) expect(hash).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(new Set(hashes).size).toBe(3);
    expect(aprovacao.mecanica.pontos.maximo.parametros).toEqual({ comprimento: 500, diametro: 200, lados: 64, parede: 40 });
    expect(aprovacao.mecanica.varredura.sondas).toBe(8);
    expect(aprovacao.mecanica.varredura.recusasDeclaradas).toHaveLength(3);
  });

  it('aprovar de novo dá os mesmos hashes (determinismo) e mantém as camadas do crítico e da pessoa da mesma geometria', () => {
    const antes = lerAprovacao(pasta);
    writeFileSync(join(pasta, 'aprovacao.json'), JSON.stringify({ ...antes, critico: { nota: 9 }, pessoa: { assinou: true } }));
    const outra = aprovarFamilia(TUBO_DE_PROVA, { pasta, data: '2026-10-12' });
    const depois = lerAprovacao(pasta);
    expect(outra.esvaziou).toBe(false);
    expect(Object.values(depois.mecanica.pontos).map(({ hash }) => hash)).toEqual(Object.values(antes.mecanica.pontos).map(({ hash }) => hash));
    expect(depois).toMatchObject({ critico: { nota: 9 }, pessoa: { assinou: true } });
    expect(depois.mecanica.data).toBe('2026-10-12');
    writeFileSync(join(pasta, 'aprovacao.json'), `${JSON.stringify(antes, null, 2)}\n`);
  });

  it('o conferir passa com a aprovação gravada', () => {
    expect(conferirAprovacao(TUBO_DE_PROVA, { pasta })).toEqual({ ok: true, familia: 'tubo-de-prova', problemas: [] });
  });
});

describe('a geometria alterada depois da aprovação', () => {
  const pasta = pastaDa(TUBO_DE_PROVA);
  aprovarFamilia(TUBO_DE_PROVA, { pasta, data: '2026-10-11' });

  it('reprova dizendo qual ponto mudou: aqui só o máximo, onde o derivar passa a engrossar o diâmetro', () => {
    const alterada = comOutroDerivar(TUBO_DE_PROVA, (derivado, parametros) => (parametros.diametro === 200
      ? { ...derivado, argumentos: { ...derivado.argumentos, raio: derivado.argumentos.raio + 0.001 } }
      : derivado));
    const conferido = conferirAprovacao(alterada, { pasta });
    expect(conferido.ok).toBe(false);
    expect(conferido.problemas.map(({ codigo, ponto }) => `${ponto}:${codigo}`)).toEqual(['maximo:geometria-mudou']);
    expect(conferido.problemas[0].mensagem).toMatch(/geometria do ponto 'maximo' mudou desde a aprovação.*npm run familia -- aprovar tubo-de-prova/);
  });

  it('reprova os três pontos quando a mudança vale para todos', () => {
    const alterada = comOutroDerivar(TUBO_DE_PROVA, (derivado) => ({ ...derivado, argumentos: { ...derivado.argumentos, comprimento: derivado.argumentos.comprimento + 0.001 } }));
    const conferido = conferirAprovacao(alterada, { pasta });
    expect(conferido.problemas.map(({ ponto }) => ponto)).toEqual(['minimo', 'medio', 'maximo']);
  });

  it('reprova a faixa que o contrato mudou depois da aprovação, dizendo o ponto', () => {
    const contrato = JSON.parse(JSON.stringify(TUBO_DE_PROVA.contrato));
    contrato.parametros.comprimento.maximo = 600;
    const alterada = definirFamilia({ contrato, composicoes: TUBO_DE_PROVA.composicoes, derivar: TUBO_DE_PROVA.derivar });
    const conferido = conferirAprovacao(alterada, { pasta, exigirNomeDaPasta: false });
    expect(conferido.problemas.filter(({ codigo }) => codigo === 'ponto-mudou-de-parametros').map(({ ponto }) => ponto)).toEqual(['maximo']);
  });

  it('reprova a família sem aprovação e a pasta com outro nome', () => {
    expect(codigos(conferirAprovacao(criarBucha(), { pasta: pastaDa(criarBucha()) }))).toEqual(['sem-aprovacao']);
    const conferido = conferirAprovacao(TUBO_DE_PROVA, { pasta: join(pasta, '..', '..') });
    expect(codigos(conferido)).toContain('pasta-com-outro-nome');
  });

  it('o familia.json da pasta tem de ser o contrato carregado', () => {
    const outra = pastaDa(TUBO_DE_PROVA);
    aprovarFamilia(TUBO_DE_PROVA, { pasta: outra });
    const contrato = JSON.parse(readFileSync(join(outra, 'familia.json'), 'utf8'));
    contrato.versao = '1.0.1';
    writeFileSync(join(outra, 'familia.json'), JSON.stringify(contrato));
    expect(codigos(conferirAprovacao(TUBO_DE_PROVA, { pasta: outra }))).toEqual(['contrato-diferente-do-carregado']);
  });
});

describe('a porta que não confere com a malha', () => {
  it('a bucha com a porta no raio certo passa, com a porta declarada publicada e conferida', () => {
    const resultado = aprovarFamilia(criarBucha(), { gravar: false });
    expect(resultado.problemas).toEqual([]);
    expect(resultado.pontos.medio.portas).toEqual(['assento']);
    expect(resultado.varredura.filter(({ estado }) => estado === 'recusa-declarada').map(({ rotulo }) => rotulo)).toEqual(['diametro=30']);
  });

  it('a bucha com o raio da porta 2 mm acima do raio da peça é reprovada pela porta, nos três pontos, e não grava', () => {
    const familia = criarBucha({ erroDoRaioMm: 2 });
    const pasta = pastaDa(familia);
    const resultado = aprovarFamilia(familia, { pasta });
    expect(resultado.aprovada).toBe(false);
    expect(resultado.gravada).toBe(false);
    expect(resultado.problemas.filter(({ ponto }) => ['minimo', 'medio', 'maximo'].includes(ponto)).map(({ ponto, codigo }) => `${ponto}:${codigo}`))
      .toEqual(['minimo:porta-com-raio-errado', 'medio:porta-com-raio-errado', 'maximo:porta-com-raio-errado']);
    expect(resultado.problemas[2].mensagem).toMatch(/declara raio 62\.00 mm, e a peça junto do plano dela chega a 60\.00 mm do eixo/);
    expect(() => lerAprovacao(pasta)).toThrow(/ENOENT/);
  });

  it('a porta declarada que a receita não publica é reprovada como ausente, e a de outro papel como outro papel', () => {
    const bucha = criarBucha();
    const contrato = JSON.parse(JSON.stringify(bucha.contrato));
    contrato.portas = [{ id: 'encosto', tipo: 'anel', papel: 'ocupa' }];
    const ausente = aprovarFamilia(definirFamilia({ contrato, composicoes: COMPOSICOES_DA_BUCHA, derivar: bucha.derivar }), { gravar: false });
    expect(codigos(ausente)).toContain('porta-ausente');
    contrato.portas = [{ id: 'assento', tipo: 'anel', papel: 'recebe' }];
    const papel = medirPonto(definirFamilia({ contrato, composicoes: COMPOSICOES_DA_BUCHA, derivar: bucha.derivar }), pontosDaFamilia(contrato).medio);
    expect(papel.problemas.map(({ codigo }) => codigo)).toEqual(['porta-de-outro-papel']);
    contrato.portas = [{ id: 'assento', tipo: 'cilindro', papel: 'externa' }];
    const tipo = medirPonto(definirFamilia({ contrato, composicoes: COMPOSICOES_DA_BUCHA, derivar: bucha.derivar }), pontosDaFamilia(contrato).medio);
    expect(tipo.problemas.map(({ codigo }) => codigo)).toEqual(['porta-de-outro-tipo']);
  });

  it('a porta publicada e não declarada aparece como informação, sem reprovar', () => {
    const bucha = criarBucha();
    const contrato = JSON.parse(JSON.stringify(bucha.contrato));
    contrato.portas = [];
    const ponto = medirPonto(definirFamilia({ contrato, composicoes: COMPOSICOES_DA_BUCHA, derivar: bucha.derivar }), pontosDaFamilia(contrato).medio);
    expect(ponto.estado).toBe('ok');
    expect(ponto.portasNaoDeclaradas).toEqual(['assento']);
  });
});

describe('a parede da casca', () => {
  it('a caixa de parede uniforme passa, com a parede medida igual à pedida', () => {
    const resultado = aprovarFamilia(criarCaixaOca(), { gravar: false });
    expect(resultado.problemas).toEqual([]);
    const [casca] = resultado.pontos.maximo.medidas;
    expect(casca).toMatchObject({ ferramenta: 'casca', espessura: 0.01 });
    expect(casca.espessuraMinima).toBeCloseTo(0.01, 9);
    expect(casca.espessuraMaxima).toBeCloseTo(0.01, 9);
  });

  it(`a caixa com entalhe engrossa a parede até 2 vezes a pedida, acima do limite de ${LIMITE_DA_PAREDE_MAXIMA}, e é reprovada pela medida`, () => {
    const familia = criarCaixaOca({ comEntalhe: true });
    const pasta = pastaDa(familia);
    const resultado = aprovarFamilia(familia, { pasta });
    expect(resultado.aprovada).toBe(false);
    expect(resultado.problemas.map(({ ponto, codigo }) => `${ponto}:${codigo}`)).toEqual(['maximo:parede-acima-do-limite', 'varredura entalhe=1:parede-acima-do-limite']);
    expect(resultado.problemas[0].mensagem).toMatch(/engrossa até 0\.02, 2\.00 vezes a pedida \(0\.01\); o limite é 1\.5 vezes/);
    expect(resultado.pontos.maximo.medidas[0].espessuraMaxima / resultado.pontos.maximo.medidas[0].espessura).toBeCloseTo(2, 6);
    expect(resultado.pontos.minimo.estado).toBe('ok');
    expect(() => lerAprovacao(pasta)).toThrow(/ENOENT/);
  });
});

describe('a chapa e as barras', () => {
  const resultado = aprovarFamilia(criarSuporte(), { gravar: false });

  it('a família com chapa e barras passa', () => {
    expect(resultado.problemas).toEqual([]);
  });

  it('o planificado da chapa é a soma dos trechos retos com o desenvolvimento das dobras', () => {
    const [chapa] = resultado.pontos.minimo.medidas;
    expect(chapa.ferramenta).toBe('chapaDobrada');
    expect(chapa.comprimentoReto).toBeCloseTo(0.06, 9);
    expect(chapa.comprimentoPlanificado).toBeCloseTo(chapa.comprimentoReto + chapa.desenvolvimentoDasDobras, 9);
    expect(chapa.areaPlanificada).toBeCloseTo(chapa.comprimentoPlanificado * 0.03, 9);
  });

  it('o corte de cada barra sai da lista de corte da extensão', () => {
    const [quadro] = resultado.pontos.maximo.medidas;
    expect(quadro.ferramenta).toBe('estruturaDeBarras');
    expect(quadro.cortes).toEqual([
      { barra: 'base', comprimentoEntreNos: 1000, comprimentoDeCorte: 1040 },
      { barra: 'direita', comprimentoEntreNos: 500, comprimentoDeCorte: 540 },
      { barra: 'topo', comprimentoEntreNos: 1000, comprimentoDeCorte: 1040 },
      { barra: 'esquerda', comprimentoEntreNos: 500, comprimentoDeCorte: 540 },
    ]);
  });
});

describe('a articulação', () => {
  it('a declaração é anotada com o curso, sem ser dada como conferida contra a montagem', () => {
    const coletor = [];
    const registroOperacoes = criarRegistroComExtensoes({ registroBase: REGISTRO_OPERACOES, extensoes: extensoesMedidas(coletor) });
    executarReceita({ PASSOS: PASSOS_DA_ARTICULACAO, PARAMS: {}, TOPO: {}, ALIASES: [], MATERIAIS: {} }, { registroOperacoes });
    expect(coletor).toEqual([{ ferramenta: 'articulacao', id: 'porta-no-batente', tipo: 'revolucao', unidade: 'graus', curso: { minimo: 0, maximo: 90 }, passos: 18 }]);
  });
});

describe('o que reprova um ponto', () => {
  const tubo = TUBO_DE_PROVA;
  const medio = pontosDaFamilia(tubo.contrato).medio;

  it('recusa que a família não declara como restrição', () => {
    const quebrada = comOutroDerivar(tubo, () => ({ composicao: 'prova.inexistente', argumentos: {} }));
    const ponto = medirPonto(quebrada, medio);
    expect(ponto.estado).toBe('reprovado');
    expect(ponto.problemas.map(({ codigo }) => codigo)).toEqual(['recusa-fora-das-restricoes']);
    expect(ponto.problemas[0].mensagem).toMatch(/uma composição da família/);
  });

  it('passo que não faz efeito (órfão): a casca recusada pela extensão', () => {
    const grossa = comOutroDerivar(criarCaixaOca(), (derivado) => ({ ...derivado, argumentos: { ...derivado.argumentos, parede: 1 } }));
    const ponto = medirPonto(grossa, pontosDaFamilia(grossa.contrato).medio);
    expect(ponto.problemas.map(({ codigo }) => codigo)).toContain('orfaos');
  });

  it('geometria que muda entre duas execuções', () => {
    let chamadas = 0;
    const instavel = comOutroDerivar(tubo, (derivado) => {
      chamadas += 1;
      /* muda a cada derivação, e não só nas ímpares: quantas vezes uma execução lê os passos é detalhe do executor (a fatia 4 do laço mais rápido passou de duas leituras para uma) */
      return { ...derivado, argumentos: { ...derivado.argumentos, comprimento: derivado.argumentos.comprimento + chamadas * 0.001 } };
    });
    const ponto = medirPonto(instavel, medio);
    expect(ponto.problemas.map(({ codigo }) => codigo)).toContain('nao-deterministico');
  });

  it('malha aberta: o perfil de revolução que não volta ao eixo', () => {
    const aberta = definirFamilia({
      contrato: tubo.contrato,
      composicoes: COMPOSICOES_DO_TUBO.map((c) => (c.id === ID_BARRA
        ? { ...c, nos: c.nos.map((no) => (no.operacao === 'lathe' ? { ...no, argumentos: { ...no.argumentos, perfil: no.argumentos.perfil.slice(0, 3), superficie: true } } : no)) }
        : c)),
      derivar: tubo.derivar,
    });
    const ponto = medirPonto(aberta, { ...medio, parede: 0 });
    expect(ponto.problemas.map(({ codigo }) => codigo)).toContain('malha-aberta');
    expect(ID_TUBO).toBe('prova.tubo-de-parede');
  });

  it('ponto aprovado recusado por restrição reprova a aprovação', () => {
    const contrato = JSON.parse(JSON.stringify(tubo.contrato));
    contrato.restricoes.push({ id: 'diametro-pequeno', expressao: 'diametro < 150', motivo: 'o diâmetro máximo da família passou do que a restrição aceita' });
    const resultado = aprovarFamilia(definirFamilia({ contrato, composicoes: tubo.composicoes, derivar: tubo.derivar }), { gravar: false });
    expect(resultado.aprovada).toBe(false);
    expect(resultado.problemas.map(({ ponto, codigo }) => `${ponto}:${codigo}`)).toContain('maximo:ponto-aprovado-recusado');
  });
});

/* Os estilos: cada um em cada perfil guarda o hash, o gate o acusa quando muda, e a assinatura da pessoa entra em `pessoa.estilos`. */
describe('os estilos da família na aprovação', () => {
  const contrato = structuredClone(TUBO_DE_PROVA.contrato);
  contrato.perfis = { barra: { descricao: 'barra', parametros: { diametro: 30, comprimento: 90, parede: 0 } }, cano: { descricao: 'cano', parametros: { diametro: 60, comprimento: 300, parede: 2 } } };
  contrato.estilos = { gordo: { descricao: 'curto e de oito lados', fatores: { comprimento: 0.8 }, parametros: { lados: 8 } } };
  const comContrato = (c) => definirFamilia({ contrato: c, composicoes: COMPOSICOES_DO_TUBO, derivar: derivarDoTubo });
  const COM_ESTILOS = comContrato(contrato);

  it('aprova cada estilo em cada perfil com o hash, e a medição dele entra na lista das paralelas', () => {
    const pasta = pastaDa(COM_ESTILOS);
    const resultado = aprovarFamilia(COM_ESTILOS, { pasta, data: '2026-12-26' });
    expect(resultado.problemas).toEqual([]);
    const gravada = lerAprovacao(pasta).mecanica;
    expect(Object.keys(gravada.estilos.gordo)).toEqual(['barra', 'cano']);
    expect(gravada.estilos.gordo.cano.hash).not.toBe(gravada.perfis.cano.hash);
    expect(medicoesDaAprovacao(COM_ESTILOS.contrato).filter(({ rotulo }) => rotulo.startsWith('estilo'))).toHaveLength(2);
    expect(conferirAprovacao(COM_ESTILOS, { pasta, exigirNomeDaPasta: false })).toEqual({ ok: true, familia: 'tubo-de-prova', problemas: [] });
  });

  it('o estilo que muda, falta ou sai do contrato reprova, com o perfil intacto', () => {
    const pasta = pastaDa(COM_ESTILOS);
    aprovarFamilia(COM_ESTILOS, { pasta, data: '2026-12-26' });
    const acusa = (mudar) => { const c = structuredClone(contrato); mudar(c); writeFileSync(join(pasta, 'familia.json'), JSON.stringify(c)); return conferirAprovacao(comContrato(c), { pasta, exigirNomeDaPasta: false }).problemas; };
    /* defeito plantado: o fator do estilo muda, e o hash gravado é o da forma de antes */
    const mudou = acusa((c) => { c.estilos.gordo.fatores.comprimento = 0.9; });
    expect(mudou.map(({ codigo, ponto }) => [codigo, ponto])).toEqual([['geometria-mudou', 'estilo gordo no perfil barra'], ['geometria-mudou', 'estilo gordo no perfil cano']]);
    expect(acusa((c) => { c.estilos.fino = { descricao: 'fino', parametros: { lados: 12 } }; }).map(({ codigo }) => codigo)).toEqual(['estilo-nao-aprovado', 'estilo-nao-aprovado']);
    expect(acusa((c) => { delete c.estilos; }).map(({ codigo }) => codigo)).toEqual(['estilo-removido', 'estilo-removido']);
  });

  it('a assinatura do estilo segue a regra dos perfis: sem ela é aviso, e a de outra forma reprova', () => {
    const pasta = pastaDa(COM_ESTILOS);
    aprovarFamilia(COM_ESTILOS, { pasta, data: '2026-12-26' });
    const gravada = lerAprovacao(pasta);
    const { perfis, estilos } = gravada.mecanica;
    const doEstilo = (assinado) => {
      const pessoa = { aprovou: true, perfis: Object.fromEntries(Object.entries(perfis).map(([nome, { hash }]) => [nome, { hash }])), ...(assinado ? { estilos: { gordo: { data: '2026-12-27', perfis: assinado } } } : {}) };
      writeFileSync(join(pasta, 'aprovacao.json'), JSON.stringify({ ...gravada, pessoa }));
      return conferirAprovacao(COM_ESTILOS, { pasta, exigirNomeDaPasta: false });
    };
    expect(doEstilo(null)).toMatchObject({ ok: true, avisos: [{ codigo: 'estilo-sem-assinatura', ponto: 'estilo gordo' }] });
    expect(doEstilo(estilos.gordo)).toEqual({ ok: true, familia: 'tubo-de-prova', problemas: [] });
    expect(codigos(doEstilo({ ...estilos.gordo, cano: { hash: perfis.cano.hash } }))).toEqual(['assinatura-de-outra-forma']);
    expect(codigos(doEstilo({ ...estilos.gordo, vara: { hash: perfis.cano.hash } }))).toEqual(['assinatura-de-outra-forma']);
  });
});

/* A aprovação por perfis (`"aprovacao": "por-perfis"`): a família cujo canto máximo a própria restrição recusa é reprovada pelos
   cantos e aprovada pelos perfis, com cada extremo de cada faixa, de qualquer unidade, varrido a partir de cada perfil. */
describe('a aprovação por perfis', () => {
  const contrato = structuredClone(TUBO_DE_PROVA.contrato);
  contrato.restricoes.push({ id: 'parede-pelo-comprimento', expressao: 'parede * 20 <= comprimento', motivo: 'a parede passa de um vigésimo do comprimento' });
  contrato.perfis = {
    barra: { descricao: 'barra maciça curta', motivo: 'o menor corpo maciço que a família faz', parametros: { diametro: 30, comprimento: 90, parede: 0 } },
    cano: { descricao: 'cano de parede fina', motivo: 'o cano longo de parede fina, perto do diâmetro médio', parametros: { diametro: 60, comprimento: 300, parede: 2 } },
  };
  const PELOS_CANTOS = definirFamilia({ contrato, composicoes: COMPOSICOES_DO_TUBO, derivar: derivarDoTubo });
  /* por perfis, a faixa estreita até o extremo que algum perfil constrói: comprimento 30 (a barra) e parede 15 (o cano); com 20 e 40
     nenhuma sonda construía o extremo, e a aprovação reprova (extremo-nunca-construido) */
  const faixasDosPerfis = structuredClone(contrato);
  faixasDosPerfis.parametros.comprimento.minimo = 30;
  faixasDosPerfis.parametros.parede.maximo = 15;
  const POR_PERFIS = definirFamilia({ contrato: { ...faixasDosPerfis, aprovacao: 'por-perfis' }, composicoes: COMPOSICOES_DO_TUBO, derivar: derivarDoTubo });

  it('troca os cantos pelo ponto médio e varre a partir de cada perfil cada parâmetro numérico, também o que não é milímetro', () => {
    expect(nomesDosPontos(PELOS_CANTOS.contrato)).toEqual(['minimo', 'medio', 'maximo']);
    expect(nomesDosPontos(POR_PERFIS.contrato)).toEqual(['medio']);
    expect(Object.keys(pontosDaFamilia(POR_PERFIS.contrato))).toEqual(['medio']);
    /* pelos cantos a escala só leva o milímetro; por perfis, também a contagem `lados` */
    expect(escalasDosPerfis(PELOS_CANTOS.contrato).map(({ rotulo }) => rotulo).filter((r) => r.startsWith('cano'))).toEqual(['cano: comprimento=20', 'cano: comprimento=500', 'cano: diametro=10', 'cano: diametro=200', 'cano: parede=0', 'cano: parede=40']);
    const escalas = escalasDosPerfis(POR_PERFIS.contrato);
    expect(escalas.map(({ rotulo }) => rotulo).filter((r) => r.startsWith('cano'))).toEqual(['cano: comprimento=30', 'cano: comprimento=500', 'cano: diametro=10', 'cano: diametro=200', 'cano: lados=8', 'cano: lados=64', 'cano: parede=0', 'cano: parede=15']);
    expect(escalas.find(({ rotulo }) => rotulo === 'cano: lados=64').parametros).toEqual({ comprimento: 300, diametro: 60, lados: 64, parede: 2 });
    expect(medicoesDaAprovacao(POR_PERFIS.contrato).map(({ rotulo }) => rotulo).slice(0, 2)).toEqual(['medio', 'comprimento=30']);
  });

  it('o canto máximo recusado reprova a família pelos cantos, e a mesma família por perfis é aprovada, com as recusas declaradas como resposta', () => {
    const pelosCantos = aprovarFamilia(PELOS_CANTOS, { gravar: false });
    expect(pelosCantos.problemas.map(({ ponto, codigo }) => `${ponto}:${codigo}`)).toEqual(['maximo:ponto-aprovado-recusado']);
    const pasta = pastaDa(POR_PERFIS);
    const porPerfis = aprovarFamilia(POR_PERFIS, { pasta, data: '2026-12-19' });
    expect(porPerfis.problemas).toEqual([]);
    expect(Object.keys(porPerfis.pontos)).toEqual(['medio']);
    expect(porPerfis.escalas).toHaveLength(16);
    expect(porPerfis.escalas.filter(({ estado }) => estado === 'recusa-declarada').map(({ rotulo, restricao }) => `${rotulo}:${restricao}`)).toEqual([
      'barra: diametro=200:mais-comprido-que-largo', 'barra: parede=15:parede-nao-fecha-o-furo', 'cano: comprimento=30:mais-comprido-que-largo',
    ]);
    const gravada = lerAprovacao(pasta).mecanica;
    expect(Object.keys(gravada.pontos)).toEqual(['medio']);
    expect(gravada.escalasDosPerfis.sondas).toBe(16);
    expect(conferirAprovacao(POR_PERFIS, { pasta }).problemas).toEqual([]);
    /* a aprovação gravada pelos cantos não serve à família por perfis: o ponto que o contrato não pede mais é acusado */
    writeFileSync(join(pasta, 'aprovacao.json'), JSON.stringify({ ...lerAprovacao(pasta), mecanica: { ...gravada, pontos: { minimo: gravada.pontos.medio, ...gravada.pontos } } }));
    expect(conferirAprovacao(POR_PERFIS, { pasta }).problemas.map(({ ponto, codigo }) => `${ponto}:${codigo}`)).toEqual(['minimo:ponto-removido']);
  }, 60_000);

  it('o defeito plantado num extremo que só a varredura por perfis alcança reprova, dizendo o perfil e o extremo', () => {
    /* o derivar que quebra só no cano com 64 lados: nenhum canto, nenhuma sonda da varredura e nenhuma escala em milímetro o chama */
    const quebra = (familia) => comOutroDerivar(familia, (derivado, parametros) => (parametros.lados === 64 && parametros.comprimento === 300 ? { composicao: 'prova.inexistente', argumentos: {} } : derivado));
    const cantos = { ...contrato, restricoes: TUBO_DE_PROVA.contrato.restricoes };
    expect(aprovarFamilia(quebra(definirFamilia({ contrato: cantos, composicoes: COMPOSICOES_DO_TUBO, derivar: derivarDoTubo })), { gravar: false }).problemas).toEqual([]);
    const reprovada = aprovarFamilia(quebra(POR_PERFIS), { gravar: false });
    expect(reprovada.problemas.map(({ ponto, codigo }) => `${ponto}:${codigo}`)).toEqual(['escala cano: lados=64:recusa-fora-das-restricoes']);
  }, 60_000);

  it('a família sem o campo tem os mesmos pontos e as mesmas sondas que o aprovacao.json gravado de cada uma das famílias do produto', () => {
    const outras = FAMILIAS.filter(({ contrato: c }) => !c.aprovacao);
    expect(outras.length).toBeGreaterThanOrEqual(25);
    for (const familia of outras) {
      const { id } = familia.contrato;
      const gravada = JSON.parse(readFileSync(new URL(`../../procedural/familias/${id}/aprovacao.json`, import.meta.url), 'utf8')).mecanica;
      expect(Object.keys(gravada.pontos), id).toEqual(['minimo', 'medio', 'maximo']);
      const pontos = pontosDaFamilia(familia.contrato);
      for (const nome of ['minimo', 'medio', 'maximo']) expect(gravada.pontos[nome].parametros, `${id} ${nome}`).toEqual(pontos[nome]);
      expect(varreduraDaFamilia(familia.contrato), id).toHaveLength(gravada.varredura.sondas);
      expect(escalasDosPerfis(familia.contrato), id).toHaveLength(gravada.escalasDosPerfis?.sondas ?? 0);
      /* a `cadeira` é a única família aprovada pelos três pontos que traz operação própria, a da almofada */
      if (id === 'cadeira') expect(familia.extensoes, id).toHaveLength(1);
      else expect(familia.extensoes, id).toBeUndefined();
    }
  });
});

/* A família que traz a operação própria: o registro de famílias e a aprovação a registram ao lado das nativas. */
describe('a extensão que a família traz', () => {
  it('a aprovação executa a composição que cita a operação da família, e o registro recusa a operação de nome repetido', () => {
    const PRISMA = { manifesto: MANIFESTO_DO_PRISMA, implementacao: implementarPrisma };
    const contrato = { ...structuredClone(TUBO_DE_PROVA.contrato), id: 'prisma-de-prova', restricoes: [] };
    const composicao = {
      formato: 'mecanifica.composicao-procedural@1', id: 'prova.prisma', versao: '1.0.0',
      parametros: { raio: { tipo: 'numero' }, altura: { tipo: 'numero' } }, artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
      nos: [
        { id: 'prisma', operacao: 'prismaTriangular', argumentos: { raio: { parametro: 'raio' }, altura: { parametro: 'altura' } } },
        { id: 'parte', operacao: 'parte', argumentos: { nome: 'corpo', sel: { tudo: true } } },
      ],
    };
    const derivar = ({ diametro, comprimento }) => ({ composicao: 'prova.prisma', argumentos: { raio: diametro / 2000, altura: comprimento / 1000 } });
    expect(() => definirFamilia({ contrato, composicoes: [composicao], derivar, extensoes: [] })).toThrow(/extensoes recebeu \[\]/);
    const familia = definirFamilia({ contrato, composicoes: [composicao], derivar, extensoes: [PRISMA] });
    const ponto = medirPonto(familia, pontosDaFamilia(familia.contrato).medio);
    expect(ponto.problemas).toEqual([]);
    /* sem a extensão, a composição cita operação que o registro não tem */
    const sem = medirPonto(definirFamilia({ contrato, composicoes: [composicao], derivar }), pontosDaFamilia(contrato).medio);
    expect(sem.problemas.map(({ codigo }) => codigo)).toEqual(['recusa-fora-das-restricoes']);
    expect(sem.problemas[0].mensagem).toMatch(/prismaTriangular/);
    const registro = criarRegistroDeFamilias({ familias: [familia] });
    expect(registro.registroOperacoes.resolver('prismaTriangular')).toBeTruthy();
    const casca = { manifesto: EXTENSOES_NATIVAS[0].manifesto, implementacao: EXTENSOES_NATIVAS[0].implementacao };
    expect(() => criarRegistroDeFamilias({ familias: [definirFamilia({ contrato, composicoes: [composicao], derivar, extensoes: [PRISMA, casca] })] })).toThrow(/'casca' já vem de as extensões nativas/);
  });
});

/* Revisão adversarial (2026-12-19). Os dois casos descrevem o que se espera e FALHAM no código de 161066dc3. */
describe('a aprovação por perfis e a extensão da família sob ataque (revisão adversarial)', () => {
  it('o extremo da faixa recusado a partir do padrão e de todos os perfis reprova a aprovação por perfis: ninguém o construiu', () => {
    const contrato = structuredClone(TUBO_DE_PROVA.contrato);
    contrato.perfis = {
      barra: { descricao: 'barra maciça curta', motivo: 'o menor corpo maciço que a família faz', parametros: { diametro: 30, comprimento: 90, parede: 0 } },
      cano: { descricao: 'cano de parede fina', motivo: 'o cano longo de parede fina', parametros: { diametro: 60, comprimento: 300, parede: 2 } },
    };
    contrato.aprovacao = 'por-perfis';
    const familia = definirFamilia({ contrato, composicoes: COMPOSICOES_DO_TUBO, derivar: derivarDoTubo });
    const resultado = aprovarFamilia(familia, { gravar: false });
    /* parede=40 é recusada no padrão, na barra e no cano (parede-nao-fecha-o-furo): metade da faixa de parede nunca virou sólido */
    const noMaximoDaParede = [...resultado.varredura, ...resultado.escalas].filter(({ parametro, extremo }) => parametro === 'parede' && extremo === 'maximo');
    expect(noMaximoDaParede.map(({ estado }) => estado)).toEqual(['recusa-declarada', 'recusa-declarada', 'recusa-declarada']);
    expect(resultado.aprovada).toBe(false);
    /* a reprovação diz cada extremo e as restrições: também o comprimento 20, mais curto que o diâmetro do padrão e dos dois perfis;
       o diâmetro 200, recusado no padrão e na barra, o cano constrói */
    expect(resultado.problemas.map(({ ponto, codigo }) => `${ponto}:${codigo}`)).toEqual(['comprimento=20:extremo-nunca-construido', 'parede=40:extremo-nunca-construido']);
    expect(resultado.problemas[1].mensagem).toMatch(/o máximo de parede, 40, é recusado no padrão e em todos os 2 perfis \('parede-nao-fecha-o-furo'\); estreite a faixa de parede/);
    /* o estilo que usa o extremo e se constrói o cumpre; o que passa perto dele não */
    const comEstilo = (parede) => aprovarFamilia(definirFamilia({ contrato: { ...contrato, estilos: { grosso: { descricao: 'grosso, de parede larga', parametros: { diametro: 120, comprimento: 300, parede } } } }, composicoes: COMPOSICOES_DO_TUBO, derivar: derivarDoTubo }), { gravar: false }).problemas.map(({ ponto }) => ponto);
    expect(comEstilo(40)).toEqual(['comprimento=20']);
    expect(comEstilo(39)).toEqual(['comprimento=20', 'parede=40']);
  }, 60_000);

  it('a extensão de família com o id de módulo de outra extensão é recusada, e não troca a outra em silêncio', () => {
    const contrato = { ...structuredClone(TUBO_DE_PROVA.contrato), id: 'prisma-de-prova', restricoes: [] };
    const composicao = {
      formato: 'mecanifica.composicao-procedural@1', id: 'prova.prisma', versao: '1.0.0',
      parametros: { raio: { tipo: 'numero' }, altura: { tipo: 'numero' } }, artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
      nos: [
        { id: 'prisma', operacao: 'prismaTriangular', argumentos: { raio: { parametro: 'raio' }, altura: { parametro: 'altura' } } },
        { id: 'parte', operacao: 'parte', argumentos: { nome: 'corpo', sel: { tudo: true } } },
      ],
    };
    const derivar = ({ diametro, comprimento }) => ({ composicao: 'prova.prisma', argumentos: { raio: diametro / 2000, altura: comprimento / 1000 } });
    /* o prisma com o id de módulo da casca nativa: a operação tem nome livre, e a casca some do registro */
    const comIdDaCasca = { manifesto: { ...MANIFESTO_DO_PRISMA, id: EXTENSOES_NATIVAS[0].manifesto.id }, implementacao: implementarPrisma };
    const familia = definirFamilia({ contrato, composicoes: [composicao], derivar, extensoes: [comIdDaCasca] });
    let registro = null;
    try { registro = criarRegistroDeFamilias({ familias: [familia] }); } catch { /* a recusa é o que se espera */ }
    if (registro) expect(registro.registroOperacoes.resolver(EXTENSOES_NATIVAS[0].manifesto.operacao.nome)).toBeTruthy();
    expect(() => criarRegistroDeFamilias({ familias: [familia] })).toThrow(new RegExp(`família 'prisma-de-prova': extensoes\\.manifesto\\.id recebeu "${EXTENSOES_NATIVAS[0].manifesto.id.replace(/\./g, '\\.')}"; aceito: id de módulo livre; .* já é o módulo de as extensões nativas`));
    /* duas famílias com o mesmo id de módulo: a segunda é recusada, dizendo a primeira */
    const outra = definirFamilia({ contrato: { ...contrato, id: 'prisma-de-prova-dois' }, composicoes: [{ ...composicao, id: 'prova.prisma-dois' }], derivar: () => ({ composicao: 'prova.prisma-dois', argumentos: {} }),
      extensoes: [{ manifesto: { ...MANIFESTO_DO_PRISMA, operacao: { ...MANIFESTO_DO_PRISMA.operacao, nome: 'prismaTriangularDois' } }, implementacao: implementarPrisma }] });
    const primeira = definirFamilia({ contrato, composicoes: [composicao], derivar, extensoes: [{ manifesto: MANIFESTO_DO_PRISMA, implementacao: implementarPrisma }] });
    expect(() => criarRegistroDeFamilias({ familias: [primeira, outra] })).toThrow(/família 'prisma-de-prova-dois': extensoes\.manifesto\.id recebeu .*já é o módulo de a família 'prisma-de-prova'/);
  });
});
