/* rodada-de-modelagem.test.mjs — o registro do laço, de ponta a ponta.
 *
 * A prova que interessa aqui é a sequência inteira: uma peça reprovada nas
 * medidas volta a modelar sem gastar revisão, uma peça julgada com defeitos
 * continua, e o laço só termina por decisão escrita — nunca porque quem conduz
 * achou que estava bom. O registro precisa sobreviver à rodada: veredito que
 * vive só no diálogo some com a janela de contexto.
 */
import { existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { proximaAcao } from '../../src/autoria/laco-de-modelagem.js';
import { conferirRodadasDaEtapa } from './etapas-da-montagem.mjs';
import { acaoSemMedir } from './fluxo-do-objeto.mjs';
import { conferirPontos, esperadosDosPontos, mudancasDosEsperados, textoDosPontos } from './conferir-pontos.mjs';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { conferirUmaPeca } from './guardas/guarda-referencial.mjs';
import { AJUDA, gravarConferencia, impressaoDasFontes, ARQUIVO_DAS_DECISOES, COPIAS_COM_DECISAO_NA_PASTA, conferirPacoteDoVeredito, copiasQueFicam, estaIgualNoGit, fraseDaCopia, VARIAVEL_DA_PASTA_DE_TESTE, VERSAO_DAS_DECISOES, gravarDecisaoDaPessoa, lerDecisoesDaPessoa, nomeDaPastaDoPacote, numeroDaProximaRodada, pastaDoPacoteDaRodada, CAMPOS_OPCIONAIS_LIDOS_PELO_CRITICO, CAMPOS_OPCIONAIS_NAO_LIDOS_PELO_CRITICO, planoQueOCriticoLe, acaoDaPeca, ajustarImportsDaCopia, blocoDaPeca, contradicoesEntreRodadas, entradaDosArquivos, normalizarRelatoDoModelador, resumoDoLaco, gravarRodada, impressaoDaForma, lerArgumentos, lerRodadas, medirReceita, mudancaDosPontos, pastaDeRodadas, pontosDaMedicao, registrarMedida, convergenciaDaPeca, decisaoSobreAsParadas, limiteDaPeca, textoFinalDoAssistente, ultimoBlocoJson } from './rodada-de-modelagem.mjs';
import { receitaConferida } from './leitura-das-rodadas.mjs';
import { CAMPOS_OPCIONAIS_DO_PLANO } from '../../src/autoria/plano-de-modelagem.js';
import { normalizarVeredito } from '../../src/autoria/veredito-de-forma.js';
import { conferirAcervo, pecasDoAcervo } from './guardas/guarda-acervo.mjs';
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';
import { impressaoDasPartesDaReceita } from './vistas-para-critica.mjs';

let area;
const ler = (peca) => lerRodadas(peca, { pasta: join(area, peca) });
const gravar = (peca, entrada) => gravarRodada(peca, entrada, { pasta: join(area, peca) });

const veredito = (quantos, nota = 6) => ({
  alvo: 'referencias/lateral.png',
  nota,
  defeitos: Array.from({ length: quantos }, (_, i) => ({
    parte: `parte${i}`, tipo: 'angulo', onde: 'extremidade superior', sentido: 'menor',
    evidencia: 'na vista lateral a linha do alvo nao coincide com a do modelo',
  })),
  observacao: 'a silhueta geral bate e alguns trechos saem da linha do alvo',
});

/* A pasta real do repositório não é área de teste: gravar rodada de ensaio no
   histórico deixaria evidência de algo que nunca aconteceu. */
beforeEach(() => { area = mkdtempSync(join(tmpdir(), 'rodadas-')); });

afterEach(() => rmSync(area, { recursive: true, force: true }));

const CONFERIDAS = [{ nome: 'corpo', confere: true }];

/* O pacote do crítico de uma receita, numa pasta nova da área: o `pacote.json` com a impressão do texto e a das partes, que o registro
   do veredito confere em toda peça. `impressao` troca a das partes (null: o pacote de antes de 2026-11-26, que não a trazia). */
const textoSha = (texto) => `sha256:${createHash('sha256').update(texto).digest('hex')}`;
async function pacoteDe(peca, receita, { impressao, sha256 } = {}) {
  const arquivo = resolverCaminhoReceita(receita);
  const pasta = mkdtempSync(join(area, 'pacote-'));
  writeFileSync(join(pasta, 'pacote.json'), JSON.stringify({
    formato: 'mecanifica.pacote-do-critico', peca, receita: sha256 ?? textoSha(readFileSync(arquivo, 'utf8')),
    ...(impressao === null ? {} : { impressaoDasPartes: impressao ?? await impressaoDasPartesDaReceita(arquivo) }),
  }));
  return pasta;
}

describe('registro de rodadas', () => {
  it('o número da próxima rodada a registrar, que dá nome à pasta do pacote do crítico, é o que o registro grava', () => {
    const pasta = join(area, 'peca-de-ensaio');
    expect(numeroDaProximaRodada(pasta)).toBe(1);
    for (const esperado of [1, 2]) {
      const proximo = numeroDaProximaRodada(pasta);
      const { rodada } = gravarRodada('peca-de-ensaio', { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'ok' } }, { pasta, receitaTexto: 'const A = 1;\n' });
      expect(rodada.numero).toBe(esperado);
      expect(proximo).toBe(rodada.numero);
    }
    /* a cópia da receita e o limite.json, que moram na mesma pasta, não contam como rodada */
    expect(existsSync(join(pasta, 'receita-02.js'))).toBe(true);
    writeFileSync(join(pasta, 'limite.json'), '{}');
    expect(numeroDaProximaRodada(pasta)).toBe(3);
    expect(nomeDaPastaDoPacote(3)).toBe('rodada-03');
    expect(pastaDoPacoteDaRodada('carro/lataria', 12, '/saida')).toBe(join('/saida', 'critica-carro-lataria', 'rodada-12'));
    expect(pastaDoPacoteDaRodada('carro/lataria', 3)).toBe(resolve(import.meta.dirname, '../bancadas/out/critica-carro-lataria/rodada-03'));
  });

  it('grava cada rodada num arquivo próprio, numerado e não reescrito', () => {
    const { arquivo } = gravar('peca-de-ensaio', {
      partes: CONFERIDAS,
      medidas: { passou: true, relatorio: 'guarda:acervo ok' },
      veredito: veredito(2),
    });
    expect(existsSync(arquivo)).toBe(true);
    expect(arquivo).toMatch(/rodada-01\.json$/);
    const gravado = JSON.parse(readFileSync(arquivo, 'utf8'));
    expect(gravado.veredito.defeitos).toHaveLength(2);

    gravar('peca-de-ensaio', { partes: CONFERIDAS, medidas: { passou: false, relatorio: 'contato aberto' } });
    expect(ler('peca-de-ensaio').map((r) => r.numero)).toEqual([1, 2]);
  });

  it('a sequência inteira decide sozinha, e termina com motivo escrito', () => {
    const peca = 'peca-de-ensaio';
    expect(proximaAcao(ler(peca)).acao).toBe('modelar');

    /* Rodada 1: as medidas reprovam, então nem se chama revisão. */
    gravar(peca, { partes: CONFERIDAS, medidas: { passou: false, relatorio: 'contato declarado que nao acontece' } });
    expect(proximaAcao(ler(peca))).toMatchObject({ acao: 'modelar' });

    /* Rodada 2: medidas passam e ainda não houve julgamento. */
    gravar(peca, { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'guarda:acervo ok' } });
    expect(proximaAcao(ler(peca)).acao).toBe('revisar');

    /* Rodada 3: três defeitos apontados; volta a modelar com eles na mão. */
    gravar(peca, { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'ok' }, veredito: veredito(3) });
    expect(proximaAcao(ler(peca)).acao).toBe('modelar');
    expect(ler(peca).at(-1).veredito.defeitos).toHaveLength(3);

    /* Rodada 4: um defeito restante. Ainda não fecha. */
    gravar(peca, { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'ok' }, veredito: veredito(1) });
    expect(proximaAcao(ler(peca)).acao).toBe('modelar');

    /* Rodada 5: nenhum defeito e nota alta. Só aqui o laço fecha. */
    gravar(peca, { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'ok' }, veredito: veredito(0, 9) });
    const fim = proximaAcao(ler(peca));
    expect(fim.acao).toBe('parar-fechou');
    expect(fim.motivo).toMatch(/nota 9/);

    /* O registro guarda o que motivou cada correção, e não só o fim. */
    const historia = ler(peca);
    expect(historia.map((r) => r.veredito?.defeitos.length ?? null)).toEqual([null, null, 3, 1, 0]);
  });

  it('recusa nome de peça que não serve de pasta, mesmo com a pasta injetada', () => {
    expect(() => ler('../fora')).toThrow(/não é nome de peça/);
    expect(() => gravar('Peça Com Espaço', { partes: CONFERIDAS, medidas: { passou: true } }))
      .toThrow(/não é nome de peça/);
    expect(() => pastaDeRodadas('../fora')).toThrow(/não é nome de peça/);
  });

  /* A peça é lida do acervo e não nomeada; com o acervo sem peça — o que
     `guarda:acervo` só aceita declarado — não há pasta de peça para apontar, e
     o caso volta sozinho com a próxima peça. */
  it.skipIf(pecasDoAcervo().length === 0)('a rodada mora DENTRO da pasta da peça quando a peça é uma pasta', () => {
    /* O registro fica ao lado da receita que ele julgou, e não numa árvore de
       documentação que quem abre a peça não vê. A peça usada é a que estiver no
       acervo, e não um nome escrito aqui: nome escrito faz o teste cair no
       caminho de fallback quando aquela peça sair, e aí ele afirma o contrário
       do que promete sem ninguém notar. */
    const [peca] = pecasDoAcervo();
    expect(pastaDeRodadas(peca)).toBe(join(dirname(resolverCaminhoReceita(peca)), 'rodadas'));
    expect(pastaDeRodadas(peca).replaceAll('\\', '/')).toMatch(/procedural\/pecas\//);
  });

  it('peça que não existe, ou que é arquivo solto, grava na pasta de trabalho fora do git', () => {
    /* Era `docs/modelar/historico/rodadas`, nunca rastreada, até a pasta de histórico sair em 2026-11-13. */
    expect(pastaDeRodadas('peca-que-nunca-existiu').replaceAll('\\', '/'))
      .toMatch(/tmp\/rodadas\/peca-que-nunca-existiu$/);
  });
});

/* O que a rodada TENTOU e POR QUÊ. A receita mostra só o estado final; o
   modelador da etapa seguinte é outro agente e precisa ler o que mudou em cada
   rodada e o motivo, sem depender de ninguém lembrar de escrever. */
describe('diferença da receita e nota de passagem', () => {
  const entrada = (extra = {}) => ({ partes: CONFERIDAS, medidas: { passou: false, relatorio: 'junta reprovada' }, ...extra });
  const gravarCom = (texto, extra) => gravarRodada('peca-de-ensaio', entrada(extra), { pasta: join(area, 'peca-de-ensaio'), receitaTexto: texto });

  it('a ferramenta grava o que mudou na receita desde a rodada anterior', () => {
    const primeira = gravarCom('const TABELA = {\n  raioDoFuro: 20,\n};\n').rodada;
    expect(primeira.receita.diferenca.primeira).toBe(true);
    const segunda = gravarCom('const TABELA = {\n  raioDoFuro: 20.5,\n};\n').rodada;
    expect(segunda.receita.sha256).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(segunda.receita.sha256).not.toBe(primeira.receita.sha256);
    expect(segunda.receita.diferenca).toMatchObject({ primeira: false, removidas: 1, acrescentadas: 1, cortada: false });
    expect(segunda.receita.diferenca.linhas).toEqual([
      { tipo: '-', linha: 2, texto: '  raioDoFuro: 20,' },
      { tipo: '+', linha: 2, texto: '  raioDoFuro: 20.5,' },
    ]);
  });

  it('só a cópia da última rodada fica na pasta, e a diferença de cada rodada continua no registro', () => {
    const pasta = join(area, 'peca-de-ensaio');
    gravarCom('const a = 1;\n');
    gravarCom('const a = 2;\n');
    const terceira = gravarCom('const a = 3;\n').rodada;
    expect(existsSync(join(pasta, 'receita-01.js'))).toBe(false);
    expect(existsSync(join(pasta, 'receita-02.js'))).toBe(false);
    expect(readFileSync(join(pasta, 'receita-03.js'), 'utf8')).toBe('const a = 3;\n');
    expect(terceira.receita.diferenca).toMatchObject({ primeira: false, removidas: 1, acrescentadas: 1 });
    expect(existsSync(join(pasta, 'rodada-01.json'))).toBe(true);
  });

  it('guarda a nota de passagem e recusa nota vazia', () => {
    const { rodada } = gravarCom('x', { notaDePassagem: '  folga de 0,2 porque o pino é retificado  ' });
    expect(rodada.notaDePassagem).toBe('folga de 0,2 porque o pino é retificado');
    expect(() => gravarCom('x', { notaDePassagem: '   ' })).toThrow(/notaDePassagem/);
  });
});

describe('limite de rodadas estendido por escrito', () => {
  it('sem arquivo vale o limite de sempre; com arquivo válido vale o escrito; sem autor ou motivo recusa', async () => {
    const { limiteDaPeca } = await import('./rodada-de-modelagem.mjs');
    const { LIMITE_DE_RODADAS } = await import('../../src/autoria/laco-de-modelagem.js');
    const { writeFileSync } = await import('node:fs');
    expect(limiteDaPeca('peca-x', { pasta: area })).toBe(LIMITE_DE_RODADAS);
    writeFileSync(join(area, 'limite.json'), JSON.stringify({ limite: 7, por: "a pessoa, 2026-11-18: 'mais uma'", motivo: 'fechar o bico de trás' }));
    expect(limiteDaPeca('peca-x', { pasta: area })).toBe(7);
    writeFileSync(join(area, 'limite.json'), JSON.stringify({ limite: 7 }));
    expect(() => limiteDaPeca('peca-x', { pasta: area })).toThrow(/quem decidiu/);
  });
});

describe('a decisão da pessoa sobre as paradas, em rodadas/limite.json', () => {
  const PECA = 'peca-x';
  const escrever = (dado) => writeFileSync(join(area, 'limite.json'), typeof dado === 'string' ? dado : JSON.stringify(dado));
  const QUEM = { por: "a pessoa, 2026-11-18: 'pode seguir'", motivo: 'peça de estudo' };
  const medir = async () => ({ passou: true, sha256: `sha256:${'b'.repeat(64)}`, relatorio: 'ok', avisos: [] });
  const julgadas = (defeitos) => defeitos.forEach((quantos) => gravarRodada(PECA, { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'ok' }, veredito: veredito(quantos) }, { pasta: area, receitaTexto: null }));
  const acao = async () => (await acaoDaPeca(PECA, { rodadas: lerRodadas(PECA, { pasta: area }), pasta: area, limite: limiteDaPeca(PECA, { pasta: area }), medir })).acao;

  it('"sem" declara a peça sem limite, e o inteiro continua valendo', () => {
    escrever({ limite: 'sem', ...QUEM });
    expect(decisaoSobreAsParadas(PECA, { pasta: area })).toEqual({ limite: Infinity, convergenciaDesde: 1, por: QUEM.por });
    julgadas([4, 3, 2]);
    escrever({ limite: 9, convergenciaDesde: 4, ...QUEM });
    expect(decisaoSobreAsParadas(PECA, { pasta: area })).toEqual({ limite: 9, convergenciaDesde: 4, por: QUEM.por });
    escrever({ convergenciaDesde: 2, ...QUEM });
    expect(limiteDaPeca(PECA, { pasta: area })).toBe(6);
    expect(convergenciaDaPeca(PECA, { pasta: area })).toBe(2);
  });

  it('convergenciaDesde vai no máximo até a próxima rodada a registrar, e a recusa lista as que existem', () => {
    escrever({ limite: 'sem', convergenciaDesde: 2, ...QUEM });
    expect(() => decisaoSobreAsParadas(PECA, { pasta: area })).toThrow("'convergenciaDesde' recebido: 2; esperado no máximo 1, o número da próxima rodada a registrar (as registradas são nenhuma)");
    julgadas([3, 3, 3, 3, 3]);
    escrever({ limite: 'sem', convergenciaDesde: 6, ...QUEM });
    expect(decisaoSobreAsParadas(PECA, { pasta: area }).convergenciaDesde).toBe(6);
    escrever({ limite: 'sem', convergenciaDesde: 99999, ...QUEM });
    expect(() => decisaoSobreAsParadas(PECA, { pasta: area })).toThrow("'convergenciaDesde' recebido: 99999; esperado no máximo 6, o número da próxima rodada a registrar (as registradas são 1, 2, 3, 4, 5). Corrija o arquivo e confira com `node tools/modelar/rodada-de-modelagem.mjs peca-x --acao`");
    /* e quem chama a decisão direto, sem o arquivo, é recusado do mesmo jeito: o número adiante desligaria a parada para sempre */
    expect(() => proximaAcao(lerRodadas(PECA, { pasta: area }), { limite: Infinity, convergenciaDesde: 99999 })).toThrow("'convergenciaDesde' recebido: 99999; esperado no máximo 6");
    expect(proximaAcao(lerRodadas(PECA, { pasta: area }), { limite: Infinity }).acao).toBe('parar-sem-convergencia');
  });

  it('toda declaração pede o por com quem, data e palavras, inclusive a extensão por inteiro', () => {
    for (const por of ['eu!', 'abc', 'pessoa, 2026-11-05', 'eu, x: ok ok', 'a pessoa: pode seguir']) {
      escrever({ limite: 'sem', por, motivo: 'peça de estudo' });
      expect(() => decisaoSobreAsParadas(PECA, { pasta: area })).toThrow(`'por' recebido: ${JSON.stringify(por)} (está fora do molde); esperado "<quem decidiu>, <AAAA-MM-DD>: <as palavras ou o porquê>", numa linha só, com as palavras de quem decidiu`);
      escrever({ convergenciaDesde: 1, por, motivo: 'peça de estudo' });
      expect(() => decisaoSobreAsParadas(PECA, { pasta: area })).toThrow("'por' recebido:");
    }
    /* o por em duas linhas e o de data que não existe */
    for (const [por, defeito] of [["a pessoa, 2026-11-18: 'pode seguir'\ne mais uma linha", 'tem quebra de linha ou caractere de controle'], ["a pessoa, 2026-02-30: 'pode seguir'", 'a data 2026-02-30 não existe no calendário']]) {
      escrever({ limite: 'sem', por, motivo: 'peça de estudo' });
      expect(() => decisaoSobreAsParadas(PECA, { pasta: area })).toThrow(`'por' recebido: ${JSON.stringify(por)} (${defeito}); esperado`);
    }
    escrever({ limite: 8, por: 'pessoa', motivo: 'fechar o bico' });
    expect(() => decisaoSobreAsParadas(PECA, { pasta: area })).toThrow("'por' recebido: \"pessoa\"");
    escrever({ limite: 8, por: "a pessoa, 2026-11-18: 'mais uma rodada'", motivo: 'fechar o bico' });
    expect(decisaoSobreAsParadas(PECA, { pasta: area }).limite).toBe(8);
    /* os dois arquivos antigos do braço, que ganharam as palavras da pessoa, passam */
    for (const parte of ['ombro', 'ombro-tambor']) expect(decisaoSobreAsParadas(`braco-robotico/${parte}`, { pasta: `procedural/pecas/braco-robotico/partes/${parte}/rodadas` }).limite).toBeGreaterThan(6);
    /* o arquivo da lataria do carro, que declara as duas, passa */
    const lataria = 'procedural/pecas/carro-fastback/partes/lataria/rodadas';
    expect(decisaoSobreAsParadas('carro-fastback/lataria', { pasta: lataria })).toMatchObject({ limite: Infinity, convergenciaDesde: 6 });
  });

  it('acaoDaPeca lê o limite e a convergência da mesma pasta das rodadas', async () => {
    julgadas([9, 8, 7, 6, 6, 6, 6]);
    escrever({ limite: 'sem', convergenciaDesde: 7, ...QUEM });
    const decisao = await acaoDaPeca(PECA, { pasta: area, medir });
    expect(decisao.acao).toBe('modelar');
    expect(decisao.motivo).toContain(`Segue por decisão gravada em rodadas/limite.json (por: ${QUEM.por}); sem ela a ação seria parar-sem-convergencia.`);
    rmSync(join(area, 'limite.json'));
    expect((await acaoDaPeca(PECA, { pasta: area, medir })).acao).toBe('parar-sem-convergencia');
  });

  it('sem a declaração a peça para no limite; com "sem" segue', async () => {
    julgadas([9, 8, 7, 6, 5, 4, 3]);
    expect(await acao()).toBe('parar-limite');
    escrever({ limite: 'sem', ...QUEM });
    expect(await acao()).toBe('modelar');
  });

  it('sem a declaração a peça para sem convergência; com convergenciaDesde segue, e para de novo três rodadas julgadas depois', async () => {
    julgadas([2, 2, 3]);
    expect(await acao()).toBe('parar-sem-convergencia');
    escrever({ limite: 'sem', ...QUEM });
    expect(await acao()).toBe('parar-sem-convergencia');
    escrever({ limite: 'sem', convergenciaDesde: 3, ...QUEM });
    expect(await acao()).toBe('modelar');
    julgadas([3, 3]);
    expect(await acao()).toBe('parar-sem-convergencia');
  });

  it('as três ferramentas que decidem a ação leem a mesma decisão: --acao, o fluxo do objeto e as etapas da montagem', async () => {
    julgadas([2, 2, 3]);
    const rodadas = () => lerRodadas(PECA, { pasta: area });
    const montagem = { instancias: [{ id: 'a', alvo: { ref: PECA } }] };
    const tres = async () => {
      const lida = decisaoSobreAsParadas(PECA, { pasta: area });
      let dasEtapas;
      try { conferirRodadasDaEtapa(montagem, 'a', rodadas, (ref) => decisaoSobreAsParadas(ref, { pasta: area })); } catch (erro) { mensagemDasEtapas = erro.message; dasEtapas = /pelo crítico: ([a-z-]+) — /.exec(erro.message)?.[1]; }
      const daAcao = await acaoDaPeca(PECA, { pasta: area, medir });
      const doFluxo = acaoSemMedir(rodadas(), 'texto da receita', lida);
      motivos = [daAcao.motivo, doFluxo.motivo, mensagemDasEtapas];
      return [daAcao.acao, doFluxo.acao, dasEtapas];
    };
    let motivos; let mensagemDasEtapas;
    expect(await tres()).toEqual(['parar-sem-convergencia', 'parar-sem-convergencia', 'parar-sem-convergencia']);
    escrever({ limite: 'sem', convergenciaDesde: 3, ...QUEM });
    expect(await tres()).toEqual(['modelar', 'modelar', 'modelar']);
    /* as três dizem que a peça segue por decisão gravada, de quem, e qual parada ela evitou */
    for (const motivo of motivos) expect(motivo).toContain(`Segue por decisão gravada em rodadas/limite.json (por: ${QUEM.por}); sem ela a ação seria parar-sem-convergencia.`);
    julgadas([3, 3, 3, 3]);
    expect(await tres()).toEqual(['parar-sem-convergencia', 'parar-sem-convergencia', 'parar-sem-convergencia']);
    escrever({ limite: 'sem', convergenciaDesde: 8, ...QUEM });
    expect(await tres()).toEqual(['modelar', 'modelar', 'modelar']);
    escrever({ convergenciaDesde: 8, ...QUEM });
    expect(await tres()).toEqual(['parar-limite', 'parar-limite', 'parar-limite']);
    for (const motivo of motivos) expect(motivo).not.toContain('Segue por decisão gravada');
  });

  it('recusa o formato errado dizendo o recebido, o esperado e o comando', () => {
    const recusa = (dado, texto) => {
      escrever(dado);
      expect(() => decisaoSobreAsParadas(PECA, { pasta: area })).toThrow(texto);
      expect(() => decisaoSobreAsParadas(PECA, { pasta: area })).toThrow('confira com `node tools/modelar/rodada-de-modelagem.mjs peca-x --acao`');
    };
    recusa({ limite: 'infinito', ...QUEM }, `'limite' recebido: "infinito"; esperado um inteiro maior que 6 ou "sem" (sem limite, declarado)`);
    recusa({ limite: 6, ...QUEM }, `'limite' recebido: 6; esperado um inteiro maior que 6 ou "sem"`);
    recusa({ limite: 'sem', convergenciaDesde: '6', ...QUEM }, `'convergenciaDesde' recebido: "6"; esperado o número inteiro (1 ou mais) da rodada a partir da qual a convergência volta a contar`);
    recusa({ limite: 'sem', convergenciaDesde: 0, ...QUEM }, `'convergenciaDesde' recebido: 0; esperado o número inteiro`);
    recusa(QUEM, "recebido sem 'limite' e sem 'convergenciaDesde'; esperado ao menos um dos dois");
    recusa({ limite: 'sem', motivo: 'peça de estudo' }, "'por' recebido: undefined; esperado o texto que diz quem decidiu e por quê");
    recusa({ limite: 'sem', por: 'a pessoa', motivo: '' }, `'motivo' recebido: ""; esperado o texto que diz quem decidiu e por quê`);
    recusa('{ limite: sem', 'recebido um texto que não é JSON');
    recusa([7], "recebido [7]; esperado um objeto com 'limite' ou 'convergenciaDesde', 'por' e 'motivo'");
  });
});

describe('o esperado dos PONTOS entre rodadas', () => {
  const PECA = 'peca-de-pontos';
  const MOTIVO = 'a pessoa, 2026-11-18: o teto da prancha nova é 20 mm mais baixo';
  const lista = (em) => `[\n  { nome: 'topo', parte: 'corpo', medida: 'maximo', em: ${em}, toleranciaMm: 6 },\n  { nome: 'junta [a]', entre: ['corpo', 'tampa'], em: [0, 10, 0], toleranciaMm: 2 },\n]`;
  const texto = (em, largura = 900) => `const TABELA = { largura: ${largura} };\nexport const PONTOS = ${lista(em)};\n`;
  const receitaCom = (em) => ({ PONTOS: [{ nome: 'topo', parte: 'corpo', medida: 'maximo', em, toleranciaMm: 6 }, { nome: 'junta [a]', entre: ['corpo', 'tampa'], em: [0, 10, 0], toleranciaMm: 2 }] });
  let n = 0;
  /* a medição injetada: `receita` é a receita resolvida (ou o esperado do ponto 'topo') e `fonte` é o texto que a declara */
  const medir = (receita, fonte) => async () => {
    n += 1;
    const pontos = pontosDaMedicao(Array.isArray(receita) ? receitaCom(receita) : receita, fonte);
    return { passou: true, sha256: `sha256:${String(n).padStart(64, '0')}`, texto: fonte, relatorio: 'ok', avisos: [], ...(pontos ? { pontos } : {}) };
  };
  const pasta = () => join(area, PECA);
  const registrar = (receita, fonte, opcoes = {}) => registrarMedida(PECA, { partes: CONFERIDAS }, { pasta: pasta(), medir: medir(receita, fonte), ...opcoes });
  const gravadas = () => lerRodadas(PECA, { pasta: pasta() }).length;
  const RECUSA = 'a rodada não se registra: o esperado de ponto de PONTOS mudou desde a rodada';

  it('resolve o esperado em número e diz o que mudou, com o ponto que saiu', () => {
    expect(esperadosDosPontos(receitaCom([900, 1200, 0]))).toEqual([
      { nome: 'topo', parte: 'corpo', medida: 'maximo', em: [900, 1200, 0], toleranciaMm: 6 },
      { nome: 'junta [a]', entre: ['corpo', 'tampa'], em: [0, 10, 0], toleranciaMm: 2 },
    ]);
    const antes = esperadosDosPontos(receitaCom([900, 1200, 0]));
    expect(mudancasDosEsperados(antes, antes)).toEqual([]);
    expect(mudancasDosEsperados(antes, esperadosDosPontos(receitaCom([910, 1200, 0]))).map((m) => m.nome)).toEqual(['topo']);
    expect(mudancasDosEsperados(antes, antes.slice(0, 1))).toEqual([{ nome: 'junta [a]', de: antes[1], para: null }]);
    expect(mudancasDosEsperados(antes, [])).toHaveLength(2);
    expect(mudancasDosEsperados(antes.slice(0, 1), antes)).toEqual([]);
  });

  it('acha o texto de PONTOS só no código, sem os comentários, e devolve null quando não dá para achar com segurança', () => {
    const base = textoDosPontos(texto('[TABELA.largura, 1200, 0]'));
    expect(base).toMatch(/^\[ \{ nome: 'topo'.*toleranciaMm: 2 \}, \]$/);
    expect(textoDosPontos(texto('[TABELA.largura,  1200, 0]', 910))).toBe(base);
    /* a palavra num comentário ou num texto antes da declaração não é a âncora */
    expect(textoDosPontos(`// PONTOS: [ver abaixo]\n/* PONTOS = [1] */\nconst nota = 'PONTOS: [x]';\n${texto('[TABELA.largura, 1200, 0]')}`)).toBe(base);
    /* o apóstrofo dentro de um comentário da lista não abre texto, e o comentário não entra no texto comparado */
    expect(textoDosPontos(texto("[TABELA.largura, 1200, 0] /* d'agua ] */"))).toBe(textoDosPontos(texto('[TABELA.largura, 1200, 0] ')));
    expect(textoDosPontos(texto("[TABELA.largura, 1180, 0] /* d'agua */"))).not.toBe(textoDosPontos(texto("[TABELA.largura, 1200, 0] /* d'agua */")));
    /* o colchete dentro de um nome entre aspas não fecha a lista */
    expect(base).toContain("nome: 'junta [a]'");
    /* sem a lista escrita, entre parênteses, de uma chamada, com duas declarações ou sem fechar: não sei */
    expect(textoDosPontos("import { PONTOS } from './pontos.js';\nexport default { PONTOS, x: 1 };")).toBe(null);
    expect(textoDosPontos(`export const PONTOS = (${lista('[900, 1200, 0]')});`)).toBe(null);
    expect(textoDosPontos('export const PONTOS = pontosDa(TABELA);')).toBe(null);
    expect(textoDosPontos(`const PONTOS = ${lista('[1, 2, 3]')};\nconst r = { PONTOS: ${lista('[4, 5, 6]')} };`)).toBe(null);
    expect(textoDosPontos('export const PONTOS = [ { nome: "x" ')).toBe(null);
    expect(textoDosPontos('if (PONTOS == [1]) x(); const f = (PONTOS) => [1];')).toBe(null);
  });

  it('a rodada guarda o esperado; o mesmo esperado na rodada seguinte não avisa nem recusa', async () => {
    const { rodada } = await registrar([900, 1200, 0], texto('[900, 1200, 0]'));
    expect(rodada.pontos.esperados[0]).toEqual({ nome: 'topo', parte: 'corpo', medida: 'maximo', em: [900, 1200, 0], toleranciaMm: 6 });
    expect(rodada.pontos.texto).toMatch(/^sha256:/);
    const segunda = await registrar([900, 1200, 0], texto('[900, 1200, 0]'));
    expect(segunda.rodada.pontos.mudancas).toBeUndefined();
    expect(segunda.medicao.avisos).toEqual([]);
  });

  it('o esperado reescrito em PONTOS é recusado sem motivo e passa com ele, gravado', async () => {
    await registrar([900, 1200, 0], texto('[900, 1200, 0]'));
    await expect(registrar([900, 1180, 0], texto('[900, 1180, 0]'))).rejects.toThrow(`${RECUSA} 1. Recebido: 'topo': de [900, 1200, 0] ±6 mm para [900, 1180, 0] ±6 mm; o texto de PONTOS na receita também mudou.`);
    await expect(registrar([900, 1180, 0], texto('[900, 1180, 0]'))).rejects.toThrow('--registrar ... --motivo-dos-pontos "<quem decidiu>, <AAAA-MM-DD>: <as palavras ou o porquê>"`');
    expect(gravadas()).toBe(1);
    const { rodada, medicao } = await registrar([900, 1180, 0], texto('[900, 1180, 0]'), { motivoDosPontos: MOTIVO });
    expect(rodada.pontos.motivoDaMudanca).toBe(MOTIVO);
    expect(rodada.pontos.mudancas).toEqual([expect.objectContaining({ nome: 'topo', origem: 'declarada' })]);
    expect(medicao.avisos.join('\n')).toContain(`o texto de PONTOS na receita também mudou (motivo: ${MOTIVO})`);
  });

  it('o esperado derivado, que muda sem o texto de PONTOS mudar, também é recusado sem motivo: a TABELA ou a função de fora de PONTOS', async () => {
    const helper = (d) => `const alvo = () => 1200 - ${d};\nexport const PONTOS = ${lista('[900, alvo(), 0]')};\n`;
    await registrar([900, 1200, 0], helper(0));
    await expect(registrar([900, 1180, 0], helper(20))).rejects.toThrow(`${RECUSA} 1. Recebido: 'topo': de [900, 1200, 0] ±6 mm para [900, 1180, 0] ±6 mm; o texto de PONTOS é o mesmo, então o esperado é derivado de outro dado da receita (a TABELA ou uma função).`);
    expect(gravadas()).toBe(1);
    /* e `--acao` avisa antes do registro */
    const decisao = await acaoDaPeca(PECA, { pasta: pasta(), limite: 6, convergenciaDesde: 1, medir: medir([900, 1180, 0], helper(20)) });
    expect(decisao.medicao.avisos.join('\n')).toContain('é derivado de outro dado da receita (a TABELA ou uma função). O registro desta rodada vai pedir --motivo-dos-pontos');
    const { rodada } = await registrar([900, 1180, 0], helper(20), { motivoDosPontos: MOTIVO });
    expect(rodada.pontos).toMatchObject({ motivoDaMudanca: MOTIVO, mudancas: [{ nome: 'topo', origem: 'derivada' }] });
  });

  it('tirar PONTOS e repor com outro alvo não passa: o ponto que saiu é mudança, e a comparação é com a última rodada que tem pontos', async () => {
    await registrar([900, 1200, 0], texto('[900, 1200, 0]'));
    /* a receita sem PONTOS: os dois pontos saíram */
    await expect(registrar({}, 'export const X = 1;')).rejects.toThrow(`${RECUSA} 1. Recebido: 'topo': saiu de PONTOS (era [900, 1200, 0] ±6 mm); 'junta [a]': saiu de PONTOS (era [0, 10, 0] ±2 mm); o texto de PONTOS não foi achado`);
    expect(gravadas()).toBe(1);
    /* uma rodada sem `pontos` gravado no meio (registro antigo, ou gravado por fora) não apaga a base */
    gravarRodada(PECA, { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'ok' } }, { pasta: pasta(), receitaTexto: null });
    await expect(registrar([900, 1180, 0], texto('[900, 1180, 0]'))).rejects.toThrow(`${RECUSA} 1. Recebido: 'topo': de [900, 1200, 0] ±6 mm para [900, 1180, 0] ±6 mm`);
    /* com o motivo a saída se registra, e fica gravada com a lista vazia */
    const { rodada } = await registrar({}, 'export const X = 1;', { motivoDosPontos: MOTIVO });
    expect(rodada.pontos).toMatchObject({ texto: null, esperados: [], motivoDaMudanca: MOTIVO });
    expect(rodada.pontos.mudancas.map((m) => [m.nome, m.para, m.origem])).toEqual([['topo', null, 'desconhecida'], ['junta [a]', null, 'desconhecida']]);
  });

  it('o texto de PONTOS que não se acha (entre parênteses) é desconhecido, e não igual: a mudança é recusada', async () => {
    const entreParenteses = (em) => `export const PONTOS = (${lista(em)});\n`;
    await registrar([900, 1200, 0], texto('[900, 1200, 0]'));
    const { rodada } = await registrar([900, 1200, 0], entreParenteses('[900, 1200, 0]'));
    expect(rodada.pontos.texto).toBe(null);
    await expect(registrar([900, 1180, 0], entreParenteses('[900, 1180, 0]'))).rejects.toThrow(`${RECUSA} 2. Recebido: 'topo': de [900, 1200, 0] ±6 mm para [900, 1180, 0] ±6 mm; o texto de PONTOS não foi achado na receita de uma das duas rodadas, e a origem da mudança é desconhecida.`);
    expect(gravadas()).toBe(2);
  });

  it('o apóstrofo num comentário da lista e a palavra PONTOS num comentário antes dela não escondem a mudança', async () => {
    const comApostrofo = (em) => texto(`${em} /* d'agua */`);
    await registrar([900, 1200, 0], texto('[900, 1200, 0]'));
    const { rodada } = await registrar([900, 1200, 0], comApostrofo('[900, 1200, 0]'));
    expect(rodada.pontos.texto).toMatch(/^sha256:/);
    await expect(registrar([900, 1180, 0], comApostrofo('[900, 1180, 0]'))).rejects.toThrow(`${RECUSA} 2.`);
    const comComentario = (em) => `// PONTOS: [ver abaixo]\n${texto(em)}`;
    await expect(registrar([900, 1180, 0], comComentario('[900, 1180, 0]'))).rejects.toThrow('o texto de PONTOS na receita também mudou');
    expect(gravadas()).toBe(2);
  });

  it('nenhuma rodada com esperados gravados (as de antes desta guarda) não compara', async () => {
    gravarRodada(PECA, { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'ok' } }, { pasta: pasta(), receitaTexto: null });
    const { rodada, medicao } = await registrar([900, 1180, 0], texto('[900, 1180, 0]'));
    expect(rodada.pontos.mudancas).toBeUndefined();
    expect(medicao.avisos).toEqual([]);
    expect(mudancaDosPontos([{ numero: 1 }], medicao)).toMatchObject({ base: null, mudancas: [] });
    /* e a peça que nunca declarou PONTOS segue sem o campo */
    const semPontos = await registrarMedida('peca-sem-pontos', { partes: CONFERIDAS }, { pasta: join(area, 'peca-sem-pontos'), medir: medir({}, 'export const X = 1;') });
    expect(semPontos.rodada.pontos).toBeUndefined();
  });

  it('recusa o motivo fora do formato quem, data: palavras, dizendo o recebido, o esperado e o comando', async () => {
    await registrar([900, 1200, 0], texto('[900, 1200, 0]'));
    for (const [ruim, defeito] of [['porque sim', 'está fora do molde'], ['eu, x: ok ok', 'está fora do molde'], ['a pessoa: mudou o alvo', 'está fora do molde'],
      ['a pessoa, 2026-11-18: mudou o alvo\nmotivo: outro', 'tem quebra de linha ou caractere de controle'], ['a pessoa, 2026-11-31: mudou o alvo', 'a data 2026-11-31 não existe no calendário']]) {
      await expect(registrar([900, 1180, 0], texto('[900, 1180, 0]'), { motivoDosPontos: ruim }))
        .rejects.toThrow(`--motivo-dos-pontos recebido: ${JSON.stringify(ruim)} (${defeito}); esperado "<quem decidiu>, <AAAA-MM-DD>: <as palavras ou o porquê>", numa linha só. `
          + 'Registre de novo com `node tools/modelar/rodada-de-modelagem.mjs peca-de-pontos --registrar ... --motivo-dos-pontos "<quem decidiu>, <AAAA-MM-DD>: <as palavras ou o porquê>"`.');
    }
    expect(gravadas()).toBe(1);
    expect(lerArgumentos(['x', '--registrar', 'r.json', '--motivo-dos-pontos', 'a pessoa, hoje: mudou']).opcoes['motivo-dos-pontos']).toBe('a pessoa, hoje: mudou');
    expect(() => lerArgumentos(['x', '--registrar', 'r.json', '--motivo-dos-pontos'])).toThrow('--motivo-dos-pontos pede um valor e veio sem ele; esperado o texto "<quem decidiu>, <AAAA-MM-DD>: <as palavras ou o porquê>". Escreva `--motivo-dos-pontos <valor>` ou `--motivo-dos-pontos=<valor>`.');
  });

  it('a medição da receita com PONTOS traz o esperado, e a sem PONTOS não traz', async () => {
    expect(pontosDaMedicao({ PONTOS: [] }, '')).toBe(null);
    expect(pontosDaMedicao({}, 'export const PONTOS = [];')).toBe(null);
    expect((await medirReceita('tools/fixtures/refina-forma-global/ok/receita.js')).pontos).toBeUndefined();
  }, 60000);
});

describe('cópia da receita em rodadas/', () => {
  it('desce um nível nos imports relativos e deixa os de pacote como estão', () => {
    const texto = "import { BLOCO } from '../../../../nucleo/entrada.js';\nimport x from './vizinho.js';\nimport * as T from 'three';\n";
    expect(ajustarImportsDaCopia(texto)).toBe("import { BLOCO } from '../../../../../nucleo/entrada.js';\nimport x from '.././vizinho.js';\nimport * as T from 'three';\n");
  });
});

/* A TRAVA: a medição é da ferramenta, sobre a receita atual identificada pelo hash. Peças reais de `tools/fixtures/refina-forma-global/`
   (o suporte que passa, o que sai do envelope do andaime, o que sai do contorno) medem de verdade; a rodada grava na área de teste. */
describe('a medição da receita atual trava o laço', () => {
  const FIXTURES = 'tools/fixtures/refina-forma-global';
  const fixture = (variante) => `${FIXTURES}/${variante}/receita.js`;
  const medirFixture = (variante) => () => medirReceita(fixture(variante));
  const PECA = 'peca-de-ensaio';
  const entrada = (extra = {}) => ({ partes: CONFERIDAS, ...extra });
  /* o tempo da execução muda de uma medição para outra; o resto da medição é determinístico */
  const semTempo = ({ segundos: _s, cachePorPasso: _c, ...resto }) => resto;

  it('mede com o veredito, as guardas do acervo e do referencial, e identifica a receita pelo hash do texto', async () => {
    const ok = await medirReceita(fixture('ok'));
    expect(ok).toMatchObject({ passou: true, relatorio: 'descrever (veredito), guarda:acervo, guarda:referencial: ok' });
    expect(ok.sha256).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(ok.texto).toBe(readFileSync(resolverCaminhoReceita(fixture('ok')), 'utf8'));
    const fora = await medirReceita(fixture('parte-fora'));
    expect(fora.passou).toBe(false);
    expect(fora.sha256).not.toBe(ok.sha256);
    expect(fora.relatorio).toContain("a parte 'sapata' sai do envelope do volume 'sapata' em +x por 30 mm");
    const contorno = await medirReceita(fixture('contorno-parte-fora'));
    expect(contorno.passou).toBe(false);
    expect(contorno.relatorio).toContain('a parte "sapata" da peça desvia 29,9 mm da referência');
    expect(semTempo(await medirReceita(fixture('ok')))).toEqual(semTempo(ok));
  });

  it('a medição traz as faces da malha e o tempo da execução da receita, e a rodada registrada os grava em medidas.faces e medidas.segundos', async () => {
    const ok = await medirReceita(fixture('ok'));
    expect(Number.isInteger(ok.faces) && ok.faces > 0).toBe(true);
    expect(Number.isFinite(ok.segundos) && ok.segundos >= 0).toBe(true);
    const pasta = join(area, PECA);
    const { rodada, arquivo } = await registrarMedida(PECA, entrada(), { pasta, medir: async () => ({ ...ok, faces: 123, segundos: 4.56 }) });
    expect(rodada.medidas).toMatchObject({ passou: true, faces: 123, segundos: 4.56 });
    expect(JSON.parse(readFileSync(arquivo, 'utf8')).medidas).toMatchObject({ faces: 123, segundos: 4.56 });
    /* a medição sem as duas (receita que não executa) grava a rodada como as antigas: só passou e relatório */
    const { rodada: semMedida } = await registrarMedida(PECA, entrada(), { pasta, medir: async () => { const { faces: _f, segundos: _s, ...resto } = ok; return resto; } });
    expect(Object.keys(semMedida.medidas).sort()).toEqual(['passou', 'relatorio']);
  });

  it('a medição traz a impressão das fontes e o cache da primeira execução, e a rodada grava receita.fontes e medidas.cachePorPasso ao lado de segundos', async () => {
    const ok = await medirReceita(fixture('ok'));
    expect(ok.fontes).toBe(ok.sha256);
    expect(ok.cachePorPasso).toMatchObject({ recomecouDoPasso: expect.any(Number), total: expect.any(Number) });
    expect(ok.cachePorPasso.recomecouDoPasso).toBeLessThanOrEqual(ok.cachePorPasso.total);
    const fria = await medirReceita(fixture('ok'), { cache: false });
    expect(fria.cachePorPasso).toBeUndefined();
    const pasta = join(area, PECA);
    const fontes = `sha256:${'a'.repeat(64)}`;
    const { rodada, arquivo } = await registrarMedida(PECA, entrada(), { pasta, medir: async () => ({ ...ok, fontes, faces: 10, segundos: 1.5, cachePorPasso: { recomecouDoPasso: 7, total: 12 } }) });
    expect(rodada.medidas).toMatchObject({ faces: 10, segundos: 1.5, cachePorPasso: { recomecouDoPasso: 7, total: 12 } });
    expect(rodada.receita).toMatchObject({ sha256: ok.sha256, fontes });
    expect(JSON.parse(readFileSync(arquivo, 'utf8')).receita.fontes).toBe(fontes);
    /* a rodada sem o cache (receita sem passos executáveis) segue como as de antes */
    const { rodada: semCache } = await registrarMedida(PECA, entrada(), { pasta, medir: async () => ({ ...ok, faces: 10, segundos: 1.5, cachePorPasso: undefined }) });
    expect(semCache.medidas.cachePorPasso).toBeUndefined();
  });

  it('medidas.segundos mede a primeira execução da rodada (a guarda do acervo que aquece o cache), e não a leitura do cache quente', async () => {
    const lenta = async (...args) => { await new Promise((r) => setTimeout(r, 200)); return conferirAcervo(...args); };
    const medida = await medirReceita(fixture('ok'), { conferirAcervoDaPeca: lenta });
    expect(medida.segundos).toBeGreaterThanOrEqual(0.2);
  });

  it('a medição pelo cache por passo é a mesma da execução inteira, na peça que passa e na que reprova, e as medidas dividem uma execução', async () => {
    for (const variante of ['ok', 'parte-fora']) {
      const peloCache = await medirReceita(fixture(variante));
      expect(semTempo(await medirReceita(fixture(variante), { cache: false }))).toEqual(semTempo(peloCache));
    }
    /* os pontos e o referencial medem sobre a execução que quem chama entrega, sem executar a receita de novo */
    const receita = (await import(pathToFileURL(resolverCaminhoReceita(fixture('ok'))).href)).default;
    const executada = executarReceita(receita);
    /* a lista de pontos sozinha, sem PASSOS: só mede se a execução vier de quem chama */
    const soPontos = { PONTOS: [{ nome: 'a sapata', parte: 'sapata', em: [0, 0, 0], toleranciaMm: 1e6 }] };
    expect(conferirPontos(soPontos, { executada })).toMatchObject({ ok: true, pontos: [{ nome: 'a sapata', passou: true }] });
    expect(() => conferirPontos(soPontos, { executada: { neutro: { ...executada.neutro, V: new Map(), F: new Map() } } })).toThrow(/a peça não tem parte 'sapata'/);
    let chamadas = 0;
    expect(await conferirUmaPeca(fixture('ok'), { executar: async (r) => { chamadas += 1; return executarReceita(r); } })).toEqual(await conferirUmaPeca(fixture('ok')));
    expect(chamadas).toBe(1);
  }, 120000);

  it('--acao devolve modelar enquanto a medição da receita atual não passar, ainda que a última rodada tenha fechado', async () => {
    gravar(PECA, entrada({ medidas: { passou: true, relatorio: 'ok' }, veredito: veredito(0, 9) }));
    expect(proximaAcao(ler(PECA)).acao).toBe('parar-fechou');
    const reprovada = await acaoDaPeca(PECA, { rodadas: ler(PECA), medir: medirFixture('parte-fora') });
    expect(reprovada.acao).toBe('modelar');
    expect(reprovada.motivo).toContain('a medição da receita atual');
    expect(reprovada.motivo).toContain("a parte 'sapata' sai do envelope do volume 'sapata'");
    expect(reprovada.medicao.passou).toBe(false);
    /* com a medição passando, a receita é outra que a da rodada: o fechamento era da versão anterior */
    const passando = await acaoDaPeca(PECA, { rodadas: ler(PECA), medir: medirFixture('ok') });
    expect(passando.acao).toBe('parar-fechou');
  });

  it('a receita gravada na rodada vale como a medida: receita igual segue as rodadas, receita nova pede o crítico', async () => {
    const { rodada } = await registrarMedida(PECA, entrada({ veredito: veredito(0, 9) }), { pasta: join(area, PECA), medir: medirFixture('ok'), pacote: await pacoteDe(PECA, fixture('ok')) });
    expect(rodada.receita.sha256).toBe((await medirReceita(fixture('ok'))).sha256);
    expect(rodada.medidas).toMatchObject({ passou: true, relatorio: 'descrever (veredito), guarda:acervo, guarda:referencial: ok' });
    const igual = await acaoDaPeca(PECA, { rodadas: ler(PECA), medir: medirFixture('ok') });
    expect(igual.acao).toBe('parar-fechou');
    const nova = await acaoDaPeca(PECA, { rodadas: ler(PECA), medir: medirFixture('sapata-deslocada') });
    expect(nova.acao).toBe('revisar');
    expect(nova.motivo).toContain('a receita mudou depois da rodada 1');
  });

  it('a receita que mudou fora da malha e do PLANO segue as rodadas, e a que mudou a malha pede o crítico', async () => {
    expect(await impressaoDaForma(fixture('g01-ok'))).toBe(await impressaoDaForma(fixture('ok')));
    expect(await impressaoDaForma(fixture('sapata-deslocada'))).not.toBe(await impressaoDaForma(fixture('ok')));
    const pasta = join(area, PECA);
    await registrarMedida(PECA, entrada({ veredito: veredito(0, 9) }), { pasta, medir: medirFixture('ok'), pacote: await pacoteDe(PECA, fixture('ok')) });
    /* a cópia que a rodada guarda importa a partir da pasta rodadas/ da peça; aqui ela mora fora, e o import vai absoluto */
    writeFileSync(join(pasta, 'receita-01.js'), readFileSync(fixture('ok'), 'utf8').replace("'../suporte.js'", `'${resolve(FIXTURES, 'suporte.js')}'`));
    const mesma = await acaoDaPeca(PECA, { rodadas: ler(PECA), medir: medirFixture('g01-ok'), pasta });
    expect(mesma.acao).toBe('parar-fechou');
    expect(mesma.motivo).toContain('mas produz a mesma malha e o mesmo PLANO que o crítico julgou');
    const outra = await acaoDaPeca(PECA, { rodadas: ler(PECA), medir: medirFixture('sapata-deslocada'), pasta });
    expect(outra.medicao.passou).toBe(true);
    expect(outra.acao).toBe('revisar');
    expect(outra.motivo).toContain('falta o crítico julgar esta');
  });

  it('--registrar recusa o veredito do crítico quando a medição reprovou, e não grava nada', async () => {
    const pasta = join(area, PECA);
    await expect(registrarMedida(PECA, entrada({ veredito: veredito(1) }), { pasta, medir: medirFixture('contorno-parte-fora') }))
      .rejects.toThrow(/o veredito do crítico não se registra: a medição da receita atual \(sha256:[0-9a-f]{8}\) reprovou/);
    await expect(registrarMedida(PECA, entrada({ veredito: veredito(1) }), { pasta, medir: medirFixture('contorno-parte-fora') }))
      .rejects.toThrow(/a parte "sapata" da peça desvia 29,9 mm/);
    expect(existsSync(pasta)).toBe(false);
  });

  it('--registrar sem veredito grava o relatório da falha, e a ação seguinte é modelar', async () => {
    const pasta = join(area, PECA);
    const { rodada } = await registrarMedida(PECA, entrada(), { pasta, medir: medirFixture('parte-fora') });
    expect(rodada.veredito).toBeNull();
    expect(rodada.medidas.passou).toBe(false);
    expect(rodada.medidas.relatorio).toContain("a parte 'sapata' sai do envelope");
    expect((await acaoDaPeca(PECA, { rodadas: ler(PECA), medir: medirFixture('parte-fora') })).acao).toBe('modelar');
  });

  it('--registrar recusa as medidas que a sessão declara quando a ferramenta mede outra coisa', async () => {
    const pasta = join(area, PECA);
    await expect(registrarMedida(PECA, entrada({ medidas: { passou: true, relatorio: 'guarda:acervo ok' } }), { pasta, medir: medirFixture('parte-fora') }))
      .rejects.toThrow(/as medidas declaradas dizem que passou e a ferramenta mediu a receita atual .* como reprovada.*A medição é da ferramenta/s);
    expect(existsSync(pasta)).toBe(false);
    /* a declaração que concorda com a ferramenta é aceita, e vale a medição dela */
    const { rodada } = await registrarMedida(PECA, entrada({ medidas: { passou: true, relatorio: 'à mão' }, veredito: veredito(0, 9) }), { pasta, medir: medirFixture('ok'), pacote: await pacoteDe(PECA, fixture('ok')) });
    expect(rodada.medidas.relatorio).toBe('descrever (veredito), guarda:acervo, guarda:referencial: ok');
  });

  it.skipIf(pecasDoAcervo().length === 0)('a linha de comando mede a receita atual da peça do acervo e diz o hash e o resultado antes da ação', () => {
    const [peca] = pecasDoAcervo();
    const r = spawnSync(process.execPath, ['tools/modelar/rodada-de-modelagem.mjs', peca, '--acao'], { encoding: 'utf8' });
    expect(r.status).toBe(0);
    /* A peça é a primeira do acervo, que muda quando entra peça nova: entre a medição e a ação cabem os avisos de malha que a
       ferramenta imprime para aquela peça. */
    expect(r.stdout).toMatch(/medição da receita atual \(sha256:[0-9a-f]{8}\): (passou|reprovou)\n(aviso: [^\n]*\n)*próxima ação: (modelar|revisar|parar-[a-z-]+) — /);
  }, 60000);

  it('a peça sem receita não tem medição, e a rodada não se registra', async () => {
    await expect(registrarMedida(PECA, entrada({ veredito: veredito(0, 9) }), { pasta: join(area, PECA), medir: () => medirReceita('peca-que-nunca-existiu') }))
      .rejects.toThrow(/não consegui medir a receita de 'peca-de-ensaio'.*sem medição a rodada não se registra/);
    const sem = await acaoDaPeca(PECA, { rodadas: [], limite: 6, medir: () => medirReceita('peca-que-nunca-existiu') });
    expect(sem).toMatchObject({ acao: 'modelar', medicao: null });
  });
});

/* A RODADA LIDA DIRETO DO QUE OS AGENTES DEVOLVERAM. As fixtures são pequenas e sintéticas, nos dois formatos que o comando reconhece:
   texto puro e a transcrição JSONL do harness (um bloco da resposta por linha, com thinking, tool_use e dois textos na última mensagem). */
describe('a medição confere as promessas de lados e de rente do PLANO', () => {
  const copia = (n) => `tools/fixtures/acervo/peca-c0${n}/receita.js`;

  it('a parte prometida rente que sai da vizinha reprova, e a mesma peça com ela rente passa', async () => {
    const rente = await medirReceita(copia(1));
    expect(rente.passou, rente.relatorio).toBe(true);
    expect(rente.relatorio).toContain('promessas medidas');
    const saliente = await medirReceita(copia(2));
    expect(saliente.passou).toBe(false);
    expect(saliente.relatorio).toMatch(/promessa do PLANO que a malha não cumpre: a parte 'parabrisa' sai 29,2 mm em relação à superfície de 'fuselagem'/);
  }, 120_000);

  it('a revolução com menos lados que os prometidos reprova, e a que tem os lados passa', async () => {
    const lisa = await medirReceita(copia(3));
    expect(lisa.passou, lisa.relatorio).toBe(true);
    const facetada = await medirReceita(copia(4));
    expect(facetada.passou).toBe(false);
    expect(facetada.relatorio).toMatch(/a parte 'cilindroElevacao' saiu com 12 lados em volta de y, e o PLANO promete 96 lados \(mínimo 72\)/);
    expect(facetada.relatorio).toMatch(/a parte 'hasteElevacao' saiu com 12 lados/);
  }, 120_000);
});

describe('o veredito só se registra sobre o pacote que mostra a receita medida, em toda peça', () => {
  const PECA = 'peca-de-ensaio';
  const CONFERIDA = { partes: [{ nome: 'corpo', confere: true }, { nome: 'tampa', confere: true }] };
  /* uma receita que importa um módulo ao lado: o texto dela é o mesmo nas duas pastas, e só o módulo muda a largura da tampa */
  const RECEITA = `import { LARGURA_DA_TAMPA } from './modulo.js';
export const MATERIAIS = { aco: { cor: '#888888' } };
export const PASSOS = [
  ['cubo', { origemId: 1, larg: 0.2, alt: 0.1, prof: 0.1, em: [0, 0, 0] }],
  ['parte', { nome: 'corpo', sel: { origem: { op: 'cubo', id: 1 } } }],
  ['cubo', { origemId: 2, larg: LARGURA_DA_TAMPA, alt: 0.02, prof: 0.1, em: [0, 0.2, 0] }],
  ['parte', { nome: 'tampa', sel: { origem: { op: 'cubo', id: 2 } } }],
];
`;
  const versao = (nome, largura) => {
    const pasta = join(area, nome);
    mkdirSync(pasta, { recursive: true });
    writeFileSync(join(pasta, 'receita.js'), RECEITA);
    writeFileSync(join(pasta, 'modulo.js'), `export const LARGURA_DA_TAMPA = ${largura};\n`);
    return join(pasta, 'receita.js');
  };
  const medicaoDe = (caminho) => async () => ({ passou: true, sha256: textoSha(readFileSync(caminho, 'utf8')), texto: readFileSync(caminho, 'utf8'), caminho, relatorio: 'ok', avisos: [] });
  const pacoteCom = (dado) => { const pasta = mkdtempSync(join(area, 'pacote-')); if (dado !== undefined) writeFileSync(join(pasta, 'pacote.json'), typeof dado === 'string' ? dado : JSON.stringify(dado)); return pasta; };
  const REFAZER = `Gere o pacote de novo com \`npm run vistas:critica -- ${PECA}\` (com --saida, passe a mesma pasta em --pacote), despache o crítico com o pedido.md novo e registre o veredito dele.`;
  const registrar = (caminho, pacote, extra = {}) => registrarMedida(PECA, { ...CONFERIDA, veredito: veredito(0, 9), ...extra }, { pasta: join(area, 'rodadas'), medir: medicaoDe(caminho), pacote });

  it('só o módulo importado muda depois do pacote: o texto da receita é o mesmo, a parte tem outra malha e o veredito é recusado', async () => {
    const [antes, depois] = [versao('antes', 0.2), versao('depois', 0.25)];
    expect(readFileSync(depois, 'utf8')).toBe(readFileSync(antes, 'utf8'));
    const [doPacote, deAgora] = [await impressaoDasPartesDaReceita(antes), await impressaoDasPartesDaReceita(depois)];
    expect(Object.keys(doPacote.malhas)).toEqual(['corpo', 'tampa']);
    expect(deAgora.malhas.corpo).toBe(doPacote.malhas.corpo);
    expect(deAgora.malhas.tampa).not.toBe(doPacote.malhas.tampa);
    const sha256 = textoSha(RECEITA);
    const pacote = pacoteCom({ peca: PECA, receita: sha256, impressaoDasPartes: doPacote });
    await expect(registrar(depois, pacote)).rejects.toThrow(
      `o veredito do crítico não se registra: recebido: o pacote de ${pacote} mostra outra malha ou outra promessa na parte tampa; esperado as mesmas partes da receita medida agora (${sha256}): `
      + `o texto da receita é o do pacote, e mudou um módulo que ela importa ou o que ela declara para a parte. ${REFAZER}`,
    );
    expect(existsSync(join(area, 'rodadas'))).toBe(false);
    /* com o pacote da receita de agora, registra, e a rodada grava a impressão das partes que o pacote seguinte compara */
    const { rodada } = await registrar(depois, pacoteCom({ peca: PECA, receita: sha256, impressaoDasPartes: deAgora }));
    expect(rodada.impressaoDasPartes).toEqual(deAgora);
    expect(JSON.parse(readFileSync(join(area, 'rodadas', 'rodada-01.json'), 'utf8')).impressaoDasPartes).toEqual(deAgora);
  });

  it('recusa a pasta sem pacote.json, o pacote de outra peça e o de outro texto de receita, na peça que não é de lataria', async () => {
    const caminho = versao('antes', 0.2);
    const sha256 = textoSha(RECEITA);
    const impressao = await impressaoDasPartesDaReceita(caminho);
    const vazia = pacoteCom();
    await expect(registrar(caminho, vazia)).rejects.toThrow(
      `o veredito do crítico não se registra: recebido: a pasta do pacote ${vazia} não tem o pacote.json; esperado o pacote.json que o vistas:critica grava com as imagens que o crítico julgou. ${REFAZER}`,
    );
    const quebrado = pacoteCom('{ isto não');
    await expect(registrar(caminho, quebrado)).rejects.toThrow(new RegExp(`recebido: ${quebrado}/pacote\\.json não é JSON \\(.*\\); esperado o pacote\\.json que o vistas:critica grava\\. Gere o pacote de novo com`));
    const alheio = pacoteCom({ peca: 'outra-peca', receita: sha256, impressaoDasPartes: impressao });
    await expect(registrar(caminho, alheio)).rejects.toThrow(`recebido: o pacote de ${alheio} é da peça "outra-peca"; esperado o pacote de '${PECA}'. ${REFAZER}`);
    const velho = pacoteCom({ peca: PECA, receita: `sha256:${'0'.repeat(64)}`, impressaoDasPartes: impressao });
    await expect(registrar(caminho, velho)).rejects.toThrow(
      `recebido: o pacote de ${velho} mostra a receita sha256:${'0'.repeat(64)}; esperado ${sha256}, a receita medida agora: o texto dela mudou depois do pacote. ${REFAZER}`,
    );
    expect(existsSync(join(area, 'rodadas'))).toBe(false);
    /* sem `--pacote`, a pasta é a da rodada a registrar, e a falta dela é recusada do mesmo jeito */
    await expect(registrarMedida(PECA, { ...CONFERIDA, veredito: veredito(0, 9) }, { pasta: join(area, 'rodadas'), medir: medicaoDe(caminho) }))
      .rejects.toThrow(/recebido: a pasta do pacote .*critica-peca-de-ensaio\/rodada-01 não tem o pacote\.json/);
    /* a rodada sem veredito não tem pacote a conferir, e não grava impressão das partes */
    const { rodada } = await registrarMedida(PECA, CONFERIDA, { pasta: join(area, 'rodadas'), medir: medicaoDe(caminho) });
    expect(rodada.veredito).toBeNull();
    expect(rodada).not.toHaveProperty('impressaoDasPartes');
  });

  it('a conferência diz quais partes diferem, recusa a promessa mudada e a receita que deixou de executar, e o pacote de antes passa pelo texto', async () => {
    const A = { malhas: { corpo: 'a'.repeat(64), tampa: 'b'.repeat(64) }, promessas: { corpo: 'c'.repeat(64) } };
    const sha256 = `sha256:${'1'.repeat(64)}`;
    const conferir = (doPacote, impressao) => conferirPacoteDoVeredito(PECA, { pasta: pacoteCom({ peca: PECA, receita: sha256, ...(doPacote === undefined ? {} : { impressaoDasPartes: doPacote }) }), sha256, impressao });
    expect(await conferir(A, structuredClone(A))).toEqual(A);
    await expect(conferir(A, { ...A, malhas: { corpo: 'd'.repeat(64) } })).rejects.toThrow('mostra outra malha ou outra promessa nas partes corpo, tampa; esperado');
    await expect(conferir(A, { ...A, promessas: { corpo: 'e'.repeat(64) } })).rejects.toThrow('mostra outra malha ou outra promessa na parte corpo; esperado');
    await expect(conferir(A, { ...A, promessas: {} })).rejects.toThrow('na parte corpo; esperado');
    await expect(conferir(A, null)).rejects.toThrow('mostra partes que a receita de agora não dá, porque ela não executa; esperado as mesmas partes da receita medida agora');
    /* o pacote sem a impressão passa pelo texto, e a rodada fica sem impressão, em vez de gravar a de agora como a julgada */
    expect(await conferir(undefined, A)).toBeNull();
    expect(await conferir(null, A)).toBeNull();
    expect(await conferir(undefined, null)).toBeNull();
  });
});

describe('a rodada lida dos arquivos dos agentes', () => {
  const PASTA = 'tools/fixtures/rodada-dos-agentes';
  const f = (nome) => `${PASTA}/${nome}`;
  const blocoDoCritico = ultimoBlocoJson(readFileSync(f('critico-texto.txt'), 'utf8'));
  const blocoDoModelador = ultimoBlocoJson(readFileSync(f('modelador-texto.txt'), 'utf8'));
  const escrever = (nome, texto) => { const caminho = join(area, nome); writeFileSync(caminho, texto, 'utf8'); return caminho; };
  const comBloco = (objeto) => `Conferi.\n\n\`\`\`json\n${JSON.stringify(objeto)}\n\`\`\`\n`;

  it('reconhece o texto puro e a transcrição JSONL, e pega o último bloco do último texto do assistente', () => {
    const puro = textoFinalDoAssistente(readFileSync(f('critico-texto.txt'), 'utf8'));
    const transcricao = textoFinalDoAssistente(readFileSync(f('critico-transcricao.jsonl'), 'utf8'));
    expect(puro.formato).toBe('texto');
    expect(transcricao.formato).toBe('transcrição');
    /* o bloco citado no texto anterior (nota 3) e o citado no meio do último texto não são a resposta */
    expect(ultimoBlocoJson(puro.texto)).toEqual(blocoDoCritico);
    expect(ultimoBlocoJson(transcricao.texto)).toEqual(blocoDoCritico);
    expect(blocoDoCritico.nota).toBe(7);
    expect(ultimoBlocoJson(textoFinalDoAssistente(readFileSync(f('modelador-transcricao.jsonl'), 'utf8')).texto)).toEqual(blocoDoModelador);
  });

  it('a transcrição sem bloco no último texto é recusada, dizendo isso e o arquivo, ainda que um texto anterior tenha bloco', () => {
    const arquivo = f('critico-transcricao-sem-bloco.jsonl');
    expect(() => entradaDosArquivos({ modelador: f('modelador-texto.txt'), critico: arquivo }))
      .toThrow(new RegExp(`${arquivo}: o último texto do crítico não tem bloco`));
    const vazia = escrever('so-usuario.jsonl', `${JSON.stringify({ type: 'user', message: { role: 'user', content: 'brief' } })}\n`);
    expect(() => textoFinalDoAssistente(readFileSync(vazia, 'utf8'), { arquivo: vazia })).toThrow(/não tem nenhum texto do assistente/);
  });

  it('o relato entregue pela ferramenta de devolução, sem bloco de texto, vale como o último texto do agente', () => {
    const relato = 'Li as vistas.\n\n```json\n{ "alvo": "a.png", "nota": 6, "defeitos": [] }\n```';
    const linhas = [
      { type: 'user', message: { role: 'user', content: 'pedido' } },
      { type: 'assistant', message: { id: 'm1', role: 'assistant', content: [{ type: 'text', text: 'Vou abrir as imagens.' }] } },
      { type: 'assistant', message: { id: 'm2', role: 'assistant', content: [{ type: 'tool_use', name: 'Read', input: { file_path: 'a.png' } }] } },
      { type: 'assistant', message: { id: 'm3', role: 'assistant', content: [{ type: 'tool_use', name: 'SubagentHandback', input: { message: relato } }] } },
      { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', content: 'ok' }] } },
    ];
    const arquivo = escrever('critico-devolucao.jsonl', `${linhas.map((l) => JSON.stringify(l)).join('\n')}\n`);
    const lido = textoFinalDoAssistente(readFileSync(arquivo, 'utf8'), { arquivo });
    expect(lido.formato).toBe('transcrição');
    expect(ultimoBlocoJson(lido.texto)).toEqual({ alvo: 'a.png', nota: 6, defeitos: [] });
  });

  it('o bloco que não é JSON válido é recusado com o arquivo', () => {
    const quebrado = escrever('modelador-quebrado.txt', 'Conferi.\n\n```json\n{ "partes": [ }\n```\n');
    expect(() => entradaDosArquivos({ modelador: quebrado })).toThrow(new RegExp(`${quebrado}: o último bloco .*não é JSON válido`));
  });

  it('monta a entrada igual nos dois formatos: o veredito é o bloco do crítico sem mudar, e o atrito de quem conduz vem depois', () => {
    const entradaTexto = entradaDosArquivos({ modelador: f('modelador-texto.txt'), critico: f('critico-texto.txt'), atrito: ['o defeito foi do plano'] });
    const entradaJsonl = entradaDosArquivos({ modelador: f('modelador-transcricao.jsonl'), critico: f('critico-transcricao.jsonl'), atrito: ['o defeito foi do plano'] });
    expect(entradaJsonl).toEqual(entradaTexto);
    expect(entradaTexto.veredito).toEqual(blocoDoCritico);
    expect(entradaTexto.partes).toEqual(blocoDoModelador.partes);
    expect(entradaTexto.notaDePassagem).toBe(blocoDoModelador.notaDePassagem);
    expect(entradaTexto.atrito).toEqual([...blocoDoModelador.atrito, 'o defeito foi do plano']);
  });

  it('sem --critico a entrada não tem veredito, e sem --modelador não há entrada', () => {
    expect(entradaDosArquivos({ modelador: f('modelador-texto.txt') })).not.toHaveProperty('veredito');
    expect(() => entradaDosArquivos({ critico: f('critico-texto.txt') })).toThrow(/falta --modelador/);
    expect(() => entradaDosArquivos({ modelador: join(area, 'nao-existe.txt') })).toThrow(/nao-existe\.txt: não consegui ler o arquivo do modelador/);
  });

  it('o erro de validação diz de qual arquivo e de qual campo veio', () => {
    const longa = 'x'.repeat(241);
    const atritoLongo = escrever('modelador-atrito.txt', comBloco({ ...blocoDoModelador, atrito: [longa] }));
    expect(() => entradaDosArquivos({ modelador: atritoLongo })).toThrow(new RegExp(`^${atritoLongo}, campo atrito\\[0\\]: 'atrito\\[0\\]' excede 240`));
    /* a frase de quem conduz: o erro aponta o --atrito, pela ordem em que foi dado */
    expect(() => entradaDosArquivos({ modelador: f('modelador-texto.txt'), atrito: ['curta', longa] }))
      .toThrow(/^--atrito nº 2: 'atrito\[2\]' excede 240/);
    const semPartes = escrever('modelador-sem-partes.txt', comBloco({ atrito: [], notaDePassagem: 'nota' }));
    expect(() => entradaDosArquivos({ modelador: semPartes })).toThrow(new RegExp(`^${semPartes}, campo partes: a rodada precisa trazer 'partes'`));
    const observacaoLonga = escrever('modelador-observacao.txt', comBloco({ partes: [{ nome: 'corpo', confere: false, observacao: longa }] }));
    expect(() => entradaDosArquivos({ modelador: observacaoLonga })).toThrow(new RegExp(`^${observacaoLonga}, campo partes: 'partes\\[0\\]\\.observacao' não passa de 240`));
    const notaLonga = escrever('modelador-nota.txt', comBloco({ ...blocoDoModelador, notaDePassagem: 'n'.repeat(601) }));
    expect(() => entradaDosArquivos({ modelador: notaLonga })).toThrow(new RegExp(`^${notaLonga}, campo notaDePassagem: 'notaDePassagem' não passa de 600`));
    const vereditoRuim = escrever('critico-ruim.txt', comBloco({ ...blocoDoCritico, nota: 11 }));
    expect(() => entradaDosArquivos({ modelador: f('modelador-texto.txt'), critico: vereditoRuim })).toThrow(new RegExp(`^${vereditoRuim}, bloco do veredito: `));
  });

  it('recusa no bloco do modelador o que não é dele', () => {
    const alheio = escrever('modelador-com-veredito.txt', comBloco({ ...blocoDoModelador, veredito: blocoDoCritico, medidas: { passou: true } }));
    expect(() => entradaDosArquivos({ modelador: alheio })).toThrow(new RegExp(`^${alheio}: o bloco do modelador traz 'veredito', 'medidas'`));
  });

  it('grava a rodada com o veredito idêntico ao bloco do crítico, e a medição da ferramenta continua valendo', async () => {
    const FIXTURES = 'tools/fixtures/refina-forma-global';
    const pasta = join(area, 'peca-de-ensaio');
    const entrada = entradaDosArquivos({ modelador: f('modelador-transcricao.jsonl'), critico: f('critico-transcricao.jsonl'), atrito: ['atribuição de quem conduz'] });
    const { rodada, arquivo } = await registrarMedida('peca-de-ensaio', entrada, { pasta, medir: () => medirReceita(`${FIXTURES}/ok/receita.js`), pacote: await pacoteDe('peca-de-ensaio', `${FIXTURES}/ok/receita.js`) });
    const gravada = JSON.parse(readFileSync(arquivo, 'utf8'));
    expect(JSON.stringify(gravada.veredito)).toBe(JSON.stringify(normalizarVeredito(blocoDoCritico)));
    expect(gravada.partes.map((p) => p.nome)).toEqual(['sapata', 'corpo']);
    expect(rodada.atrito).toEqual([...blocoDoModelador.atrito, 'atribuição de quem conduz']);
    expect(rodada.medidas.passou).toBe(true);
    /* a recusa do veredito quando a medição reprova vale também para esta forma */
    await expect(registrarMedida('peca-de-ensaio', entrada, { pasta: join(area, 'outra'), medir: () => medirReceita(`${FIXTURES}/parte-fora/receita.js`) }))
      .rejects.toThrow(/o veredito do crítico não se registra/);
  }, 60000);

  it('lê os argumentos: --atrito repete, --registrar aceita arquivo ou nenhum, e a peça pode vir depois das opções', () => {
    expect(lerArgumentos(['aviao/partes/x', '--registrar', '--modelador', 'm.txt', '--critico', 'c.jsonl', '--atrito', 'um', '--atrito', 'dois']))
      .toEqual({ peca: 'aviao/partes/x', opcoes: { atrito: ['um', 'dois'], registrar: true, modelador: 'm.txt', critico: 'c.jsonl' } });
    expect(lerArgumentos(['p', '--registrar', 'rodada.json']).opcoes.registrar).toBe('rodada.json');
    expect(lerArgumentos(['--registrar', '--modelador', 'm.txt', 'p']).peca).toBe('p');
    expect(() => lerArgumentos(['p', '--registrar', '--modelador'])).toThrow(/--modelador pede um valor/);
  });

  it('a linha de comando recusa misturar as duas formas e pede uma delas', () => {
    const roda = (...args) => spawnSync(process.execPath, ['tools/modelar/rodada-de-modelagem.mjs', ...args], { encoding: 'utf8' });
    const mistura = roda('peca-de-ensaio', '--registrar', 'rodada.json', '--modelador', f('modelador-texto.txt'));
    expect(mistura.status).toBe(1);
    expect(mistura.stderr).toContain('formas diferentes');
    const nada = roda('peca-de-ensaio', '--registrar');
    expect(nada.status).toBe(1);
    expect(nada.stderr).toContain('--registrar precisa de');
    const semArquivo = roda('peca-de-ensaio', '--registrar', '--modelador', join(area, 'nao-existe.txt'));
    expect(semArquivo.status).toBe(1);
    expect(semArquivo.stderr).toContain('não consegui ler o arquivo do modelador');
  }, 60000);
});

describe('a impressão da forma e os afastamentos declarados', () => {
  it('a mesma malha com afastamento declarado no REFINA tem outra impressão, e a sem afastamento não muda', async () => {
    const { impressaoDaForma } = await import('./rodada-de-modelagem.mjs');
    const pasta = 'tools/fixtures/forma-do-esboco';
    const semDeclarar = await impressaoDaForma(`${pasta}/deslocada/receita.js`);
    const declarada = await impressaoDaForma(`${pasta}/deslocada-declarada/receita.js`);
    expect(semDeclarar).toMatch(/^sha256:/);
    expect(declarada).toMatch(/^sha256:/);
    expect(declarada).not.toBe(semDeclarar);
    expect(await impressaoDaForma(`${pasta}/deslocada/receita.js`)).toBe(semDeclarar);
  });
});

describe('o alvo do veredito fica no repositório', async () => {
  const { alvoDoRepositorio } = await import('./rodada-de-modelagem.mjs');
  const { mkdtempSync, writeFileSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const raiz = '/repo';
  it('passa texto que não é caminho e torna relativo o caminho absoluto, inclusive o de pasta de trabalho de agente', () => {
    expect(alvoDoRepositorio('sem alvo: o plano não cita imagem', raiz)).toBe('sem alvo: o plano não cita imagem');
  });
  it('recusa o alvo em pasta que o CI não tem', () => {
    expect(() => alvoDoRepositorio('/repo/tools/bancadas/out/critica-x/vista.png', raiz)).toThrow(/não é um arquivo do repositório/);
    expect(() => alvoDoRepositorio('/fora/imagem.png', raiz)).toThrow(/não é um arquivo do repositório/);
    /* em 2026-11-11 um crítico escreveu "sem referência; comparado com o pedido.md de .../tools/bancadas/out/...": o texto passou, e o CI reprovou o link */
    expect(() => alvoDoRepositorio(`sem referência; comparado com o pedido de /repo/${['tools', 'bancadas', 'out'].join('/')}/critica-x/pedido.txt`, raiz)).toThrow(/pasta que o CI não tem/);
    /* a imagem que existe fora do repositório é a referência externa, e só o nome dela é gravado */
    const fora = mkdtempSync(`${tmpdir()}/alvo-externo-`);
    writeFileSync(`${fora}/lado.png`, 'x');
    expect(alvoDoRepositorio(`${fora}/lado.png`, raiz)).toBe('referência externa, fora do repositório: lado.png');
  });
});

describe('o relato de várias peças num texto só', () => {
  const bloco = (objeto) => `\`\`\`json\n${JSON.stringify(objeto)}\n\`\`\``;
  const relato = [
    'Entreguei três peças.', '', '**banco**:', bloco({ partes: [{ nome: 'assento', confere: true }] }), '',
    '`roda-traseira`', bloco({ partes: [{ nome: 'aro', confere: true }] }), '', '## carcaca:', bloco({ partes: [{ nome: 'chassi', confere: true }] }),
  ].join('\n');

  it('escolhe o bloco precedido do nome da peça, tolerando crases, negrito, título e dois-pontos', () => {
    expect(blocoDaPeca(relato, 'empilhadeira/banco').partes[0].nome).toBe('assento');
    expect(blocoDaPeca(relato, 'empilhadeira/roda-traseira').partes[0].nome).toBe('aro');
    expect(blocoDaPeca(relato, 'carcaca').partes[0].nome).toBe('chassi');
  });

  it('com um bloco só, ou com vários sem nome, vale o último; com nomes e nenhum da peça, recusa dizendo os nomes', () => {
    expect(blocoDaPeca(`texto\n\nbanco\n${bloco({ a: 1 })}`, 'obj/outra')).toEqual({ a: 1 });
    expect(blocoDaPeca(`citei o anterior\n${bloco({ a: 1 })}\n\na resposta é esta\n${bloco({ a: 2 })}`, 'obj/outra')).toEqual({ a: 2 });
    expect(() => blocoDaPeca(relato, 'empilhadeira/garfo', { arquivo: 'm.txt', papel: 'modelador' }))
      .toThrow(/^m\.txt: o texto do modelador tem 3 blocos .*nenhum nomeado 'garfo'; os nomes achados são 'banco', 'roda-traseira', 'carcaca'/);
  });

  it('normaliza o confere em texto e o atrito em frase única sem perder o dado', () => {
    expect(normalizarRelatoDoModelador({
      partes: [{ nome: 'a', confere: 'sim, com o raio de 8 mm' }, { nome: 'b', confere: 'não: falta a aba' }, { nome: 'c', confere: 'sim' }, { nome: 'd', confere: true }],
      atrito: 'a família não aceita o ombro largo',
    })).toEqual({
      partes: [{ nome: 'a', confere: true, observacao: 'sim, com o raio de 8 mm' }, { nome: 'b', confere: false, observacao: 'não: falta a aba' },
        { nome: 'c', confere: true }, { nome: 'd', confere: true }],
      atrito: ['a família não aceita o ombro largo'],
    });
  });

  it('a entrada dos arquivos usa o bloco da peça e passa na validação depois de normalizar', () => {
    const arquivo = join(area, 'modelador-varias.txt');
    writeFileSync(arquivo, `${relato}\n\nbanco\n${bloco({ partes: [{ nome: 'encosto', confere: 'sim, sem abas' }], atrito: 'uma frase só' })}\n`, 'utf8');
    const entrada = entradaDosArquivos({ modelador: arquivo, peca: 'empilhadeira/banco' });
    expect(entrada.partes).toEqual([{ nome: 'encosto', confere: true, observacao: 'sim, sem abas' }]);
    expect(entrada.atrito).toEqual(['uma frase só']);
    expect(() => entradaDosArquivos({ modelador: arquivo, peca: 'empilhadeira/volante' })).toThrow(/nenhum nomeado 'volante'/);
  });
});

describe('a data da rodada', () => {
  it('grava a data e a hora do registro em ISO e UTC, e a rodada antiga sem data continua lida', () => {
    const pasta = join(area, 'datada');
    const { rodada } = gravarRodada('datada', { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'ok' } }, { pasta, receitaTexto: null, agora: () => '2026-11-11T12:00:00.000Z' });
    expect(rodada.registradaEm).toBe('2026-11-11T12:00:00.000Z');
    const segunda = gravarRodada('datada', { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'ok' } }, { pasta, receitaTexto: null }).rodada;
    expect(segunda.registradaEm).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    writeFileSync(join(pasta, 'rodada-03.json'), JSON.stringify({ ...segunda, numero: 3, registradaEm: undefined }), 'utf8');
    expect(lerRodadas('datada', { pasta }).map((r) => r.registradaEm ?? null)).toEqual(['2026-11-11T12:00:00.000Z', segunda.registradaEm, null]);
  });
});

describe('a contradição e a repetição entre rodadas', () => {
  const defeito = (parte, tipo, sentido, onde, evidencia = 'na vista lateral a linha do alvo passa por fora') => ({ parte, tipo, sentido, onde, evidencia });
  const rodada = (numero, defeitos, atrito = []) => ({ numero, medidas: { passou: true }, veredito: { nota: 6, defeitos }, atrito });

  it('acusa o sentido oposto na mesma parte e no mesmo lugar, e a repetição do que foi atribuído ao plano', () => {
    const rodadas = [
      rodada(1, [defeito('pino', 'comprimento', 'maior', 'ponta de cima do pino'), defeito('base', 'uniao', 'afastado', 'borda de baixo da base, sobre a tampa', 'fresta escura sob a borda')],
        ['rodada 1, fresta sob a borda da base: e a folga de 0,5 mm; atribuido ao plano da montagem']),
      rodada(2, [defeito('pino', 'comprimento', 'menor', 'ponta de cima do pino'), defeito('base', 'uniao', 'afastado', 'borda de baixo da base, lado da frente'),
        defeito('pino', 'espessura', 'menor', 'meio do pino'), defeito('aba', 'comprimento', 'menor', 'ponta de cima')]),
    ];
    const achados = contradicoesEntreRodadas(rodadas);
    expect(achados).toEqual([
      { caso: 'contradicao', rodada: 2, rodadaAnterior: 1, parte: 'pino', agora: 'comprimento menor em ponta de cima do pino', antes: 'comprimento maior em ponta de cima do pino' },
      { caso: 'repeticao', rodada: 2, rodadaAnterior: 1, parte: 'base', agora: 'uniao afastado em borda de baixo da base, lado da frente',
        antes: rodadas[0].atrito[0], atribuicao: 'plano' },
    ]);
    const resumo = resumoDoLaco('obj/peca', { rodadas, decisao: { acao: 'modelar', motivo: 'x', medicao: null } });
    expect(resumo).toContain('contradições e repetições:');
    expect(resumo).toContain('rodada 2, pino: "comprimento menor em ponta de cima do pino" contradiz a rodada 1');
    expect(resumo).toContain('repete o que a rodada 1 atribuiu ao plano');
  });

  it('não acusa nada com uma rodada só, nem a repetição do que foi atribuído ao modelador, nem o lugar diferente', () => {
    expect(contradicoesEntreRodadas([rodada(1, [defeito('pino', 'comprimento', 'maior', 'ponta')])])).toEqual([]);
    expect(contradicoesEntreRodadas([
      rodada(1, [defeito('base', 'uniao', 'afastado', 'borda de baixo da base', 'fresta escura sob a borda')], ['rodada 1, fresta sob a borda da base: atribuido ao modelador']),
      rodada(2, [defeito('base', 'uniao', 'afastado', 'borda de baixo da base'), defeito('pino', 'comprimento', 'menor', 'raiz junto ao furo')]),
    ])).toEqual([]);
    expect(resumoDoLaco('obj/peca', { rodadas: [], decisao: { acao: 'modelar', motivo: 'x', medicao: null } })).not.toContain('contradições');
  });
});

/* AS FACES FINAS NA MEDIÇÃO. A caçamba do carrinho de mão teve 70 faces finas e `--acao` dizia que a medição passou; o crítico só
   suspeitou, por uma mancha no mapa de curvatura. A contagem vira aviso, e reprova quando cresce ou quando a peça de lataria é nova. */
describe('a medição conta as faces finas da malha', () => {
  const fina = 'tools/fixtures/faces-finas/fina/receita.js';
  const latariaFina = 'tools/fixtures/faces-finas/fina-de-lataria/receita.js';
  const limpa = 'tools/fixtures/faces-finas/sem-fina/receita.js';
  const rodadaCom = (total) => ({ numero: 1, facesFinas: { total, porParte: { chapa: total } } });

  it('avisa quantas, em que parte e o comando para listá-las, sem reprovar a peça que já as tinha', async () => {
    const medicao = await medirReceita(fina, { rodadas: [rodadaCom(4)] });
    expect(medicao.passou).toBe(true);
    expect(medicao.facesFinas).toEqual({ total: 4, porParte: { chapa: 4 } });
    expect(medicao.avisos.join('\n')).toMatch(/4 face\(s\) fina\(s\) na malha \(chapa: 4\); liste-as com `npm run -s malha:lascas -- tools\/fixtures\/faces-finas\/fina\/receita\.js`/);
    expect(medicao.relatorio).toBe('descrever (veredito), guarda:acervo, guarda:referencial: ok');
    const resumo = resumoDoLaco(fina, { rodadas: [], decisao: { acao: 'revisar', motivo: 'x', medicao } });
    expect(resumo).toContain('aviso: 4 face(s) fina(s) na malha (chapa: 4)');
  });

  it('a peça sem face fina não tem aviso nem contagem a gravar além de zero', async () => {
    const medicao = await medirReceita(limpa, { rodadas: [] });
    expect(medicao.passou).toBe(true);
    expect(medicao.facesFinas.total).toBe(0);
    expect(medicao.avisos).toEqual([]);
  });

  it('reprova quando a contagem cresce em relação à última rodada da peça', async () => {
    const cresceu = await medirReceita(fina, { rodadas: [rodadaCom(2)] });
    expect(cresceu.passou).toBe(false);
    expect(cresceu.relatorio).toMatch(/faces finas cresceram: 4 agora contra 2 na última rodada \(chapa: 4\)/);
    expect((await medirReceita(fina, { rodadas: [rodadaCom(9)] })).passou).toBe(true);
  });

  it('reprova a peça nova que declara chapa de lataria, e só ela', async () => {
    const nova = await medirReceita(latariaFina, { rodadas: [] });
    expect(nova.passou).toBe(false);
    expect(nova.relatorio).toMatch(/peça nova de chapa de lataria com 4 face\(s\) fina\(s\)/);
    expect((await medirReceita(fina, { rodadas: [] })).passou).toBe(true);
    expect((await medirReceita(latariaFina, { rodadas: [rodadaCom(4)] })).passou).toBe(true);
  });

  it('a rodada gravada guarda a contagem, e a que não a tinha segue sem ela', async () => {
    const pasta = join(area, PECA_DAS_FACES);
    const { rodada } = await registrarMedida(PECA_DAS_FACES, { partes: CONFERIDAS }, { pasta, medir: () => medirReceita(fina, { rodadas: [] }) });
    expect(rodada.facesFinas).toEqual({ total: 4, porParte: { chapa: 4 } });
    expect(ler(PECA_DAS_FACES)[0].facesFinas.total).toBe(4);
    const { rodada: antiga } = gravarRodada('peca-antiga', { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'ok' } }, { pasta: join(area, 'peca-antiga') });
    expect(antiga).not.toHaveProperty('facesFinas');
  });
});
const PECA_DAS_FACES = 'peca-das-faces';

/* TEXTO DE PLANO MUDOU, FORMA NÃO. O chassi do carrinho trocou só o `PLANO.lataria` por uma dispensa, com a malha idêntica, e a ação
   passou de `parar-fechou` a `revisar`. Só o que o pedido do crítico lê (objeto, partes, critérios, referências) pede novo julgamento. */
describe('a ação mantém o julgamento quando só o texto da receita mudou', () => {
  const SUPORTE = resolve('tools/fixtures/refina-forma-global/suporte.js');
  const PECA = 'peca-de-ensaio';
  const receita = (corpo = '') => `import { receitaDoSuporte } from '${SUPORTE}';\nconst r = receitaDoSuporte();\n${corpo}\nexport default r;\n`;
  const DISPENSA = "r.PLANO.lataria = { dispensa: 'a peça é suporte de chapa grossa, sem superfície livre a conferir com a luz rasante' };";
  const gravarNaArea = (nome, texto) => { const arquivo = join(area, `${nome}.js`); writeFileSync(arquivo, texto); return arquivo; };

  async function julgadaCom(texto) {
    const pasta = join(area, PECA);
    gravarRodada(PECA, { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'ok' }, veredito: veredito(0, 9) }, { pasta, receitaTexto: texto });
    return pasta;
  }
  const medirTexto = (caminho, texto) => async () => ({
    passou: true, sha256: `sha256:${'a'.repeat(64)}`, caminho, texto, relatorio: 'ok', avisos: [],
  });

  it('a impressão não muda com a dispensa da lataria e muda com o objeto, a forma da parte, o critério ou a referência', async () => {
    const base = await impressaoDaForma(gravarNaArea('base', receita()));
    expect(await impressaoDaForma(gravarNaArea('dispensa', receita(DISPENSA)))).toBe(base);
    expect(await impressaoDaForma(gravarNaArea('dobras', receita("r.PLANO.dobrasAceitas = [{ parte: 'sapata', regiao: { min: [-100, 0, -100], max: [100, 20, 100] }, motivo: 'a sapata é uma caixa de quina viva por projeto, e a quina é desenho' }];")))).toBe(base);
    for (const [nome, mudanca] of [
      ['objeto', "r.PLANO.objeto += ', com o furo de fixação no meio';"],
      ['forma', "r.PLANO.partes[0].forma += ' e cantos chanfrados';"],
      ['criterio', "r.PLANO.criteriosDeReprovacao.push('a coluna fora do centro da sapata por mais de 2 mm');"],
      ['referencia', "r.PLANO.referencias.push('../alvo.json');"],
    ]) {
      expect(await impressaoDaForma(gravarNaArea(nome, receita(mudanca)))).not.toBe(base);
    }
  });

  it('só o texto da lataria mudou: mantém o fechamento e diz que só o texto mudou', async () => {
    const pasta = await julgadaCom(receita());
    const nova = gravarNaArea('nova', receita(DISPENSA));
    const decisao = await acaoDaPeca(PECA, { rodadas: ler(PECA), pasta, medir: medirTexto(nova) });
    expect(decisao.acao).toBe('parar-fechou');
    expect(decisao.motivo).toContain('Só o texto mudou, e nada do que o crítico lê');
  });

  it('o que o crítico lê mudou: continua pedindo novo julgamento', async () => {
    const pasta = await julgadaCom(receita());
    const nova = gravarNaArea('nova', receita("r.PLANO.criteriosDeReprovacao.push('a coluna fora do centro da sapata por mais de 2 mm');"));
    const decisao = await acaoDaPeca(PECA, { rodadas: ler(PECA), pasta, medir: medirTexto(nova) });
    expect(decisao.acao).toBe('revisar');
    expect(decisao.motivo).toContain('falta o crítico julgar esta');
  });

  it('o registro sem cópia da receita julgada segue como antes: pede novo julgamento', async () => {
    const pasta = await julgadaCom(receita());
    rmSync(join(pasta, 'receita-01.js'));
    const nova = gravarNaArea('nova', receita(DISPENSA));
    const decisao = await acaoDaPeca(PECA, { rodadas: ler(PECA), pasta, medir: medirTexto(nova) });
    expect(decisao.acao).toBe('revisar');
    expect(decisao.motivo).toContain('falta o crítico julgar esta');
  });
});

/* A MUDANÇA SÓ DE TEXTO NA PEÇA. Declarar `destino` numa peça fechada a mandava de volta a `criticar`, e a saída era a pessoa declarar de novo. */
describe('--conferir: a última rodada vale para a receita que mudou sem mexer na forma', () => {
  const SUPORTE = resolve('tools/fixtures/refina-forma-global/suporte.js');
  const texto = (corpo = '') => `import { receitaDoSuporte } from '${SUPORTE}';\nconst r = receitaDoSuporte();\n${corpo}\nexport default r;\n`;
  const DESTINO = "r.PLANO.destino = { formato: 'step', caminho: 'exportacoes/a.step' };";
  const PASSA = { passou: true, relatorio: 'ok', avisos: [], pontosEsperados: [] };
  function julgada(nome, { passou = true, corpo = '' } = {}) {
    const pasta = join(area, nome, 'rodadas');
    mkdirSync(pasta, { recursive: true });
    const receita = join(area, nome, 'receita.js');
    writeFileSync(receita, texto(corpo));
    gravarRodada(nome, { partes: CONFERIDAS, medidas: { passou, relatorio: 'ok' }, ...(passou ? { veredito: veredito(0, 9) } : {}) }, { pasta, receitaTexto: texto(corpo), fontes: impressaoDasFontes(receita).sha256 });
    const conferir = (medicao = PASSA) => gravarConferencia(nome, { pasta, receita, medir: async () => medicao, agora: '2026-12-22T00:00:00.000Z' });
    const vale = () => receitaConferida(pasta, lerRodadas(nome, { pasta }).at(-1), impressaoDasFontes(receita).sha256);
    return { pasta, receita, conferir, vale, muda: (c) => writeFileSync(receita, texto(c)) };
  }

  it('o destino e o comentário se conferem, e a mudança seguinte não herda a conferência', async () => {
    const p = julgada('conferida');
    await expect(p.conferir()).rejects.toThrow('a rodada 1 já vale para a receita de hoje');
    p.muda(DESTINO);
    expect(p.vale()).toBe(false);
    await p.conferir();
    expect(p.vale()).toBe(true);
    p.muda(`${DESTINO} // outro texto`);
    expect(p.vale()).toBe(false);
    await p.conferir();
    expect(p.vale()).toBe(true);
  });

  it('recusa a malha ou o critério que mudou, a medida que reprova, e a peça sem julgamento; nada é gravado', async () => {
    const p = julgada('recusada');
    for (const corpo of ["r.PLANO.criteriosDeReprovacao.push('a coluna fora do centro da sapata por mais de 2 mm');", "r.PLANO.objeto += ', com o furo de fixação no meio';"]) {
      p.muda(corpo);
      await expect(p.conferir(), corpo).rejects.toThrow('a malha ou o que o crítico lê mudou desde a rodada 1');
    }
    p.muda(DESTINO);
    await expect(p.conferir({ ...PASSA, passou: false, relatorio: 'parte fora' })).rejects.toThrow('reprovou: parte fora');
    expect(existsSync(join(p.pasta, 'conferencia.json'))).toBe(false);
    const reprovada = julgada('reprovada', { passou: false });
    reprovada.muda(DESTINO);
    await expect(reprovada.conferir()).rejects.toThrow('a rodada 1 reprovou na medida');
    await expect(gravarConferencia('sem-rodada', { pasta: join(area, 'nenhuma'), receita: p.receita, medir: async () => PASSA })).rejects.toThrow('não tem rodada com que comparar');
  });

  it('o arquivo que não se lê não vale em silêncio: o erro diz qual é', () => {
    const p = julgada('ilegivel');
    writeFileSync(join(p.pasta, 'conferencia.json'), '{ "rodada": ');
    p.muda(DESTINO);
    expect(() => p.vale()).toThrow('conferencia.json');
  });
});

describe('o PLANO que o crítico lê', () => {
  const PLANO = {
    objeto: 'copo baixo de vidro liso de noventa milímetros de altura',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura total', milimetros: 90 },
    partes: [{ nome: 'corpo', forma: 'revolução com fundo maciço', tecnica: 'revolução' }],
    criteriosDeReprovacao: ['parede mais fina que a declarada na tabela'],
  };

  it('o mesmo PLANO com e sem categoria dá a mesma impressão, e a categoria não entra no que o crítico lê', () => {
    expect(planoQueOCriticoLe({ ...PLANO, categoria: 'utensilios' })).toEqual(planoQueOCriticoLe(PLANO));
    expect(planoQueOCriticoLe({ ...PLANO, categoria: 'utensilios' })).not.toHaveProperty('categoria');
  });

  it('a receita que só ganha `tecnicas` nas partes segue com a mesma impressão do que o crítico leu', () => {
    const com = { ...PLANO, partes: PLANO.partes.map((p) => ({ ...p, tecnicas: ['revolucao'] })) };
    expect(planoQueOCriticoLe(com)).toEqual(planoQueOCriticoLe(PLANO));
    expect(planoQueOCriticoLe({ ...PLANO, partes: PLANO.partes.map((p) => ({ ...p, forma: 'cone com fundo maciço e boca larga' })) })).not.toEqual(planoQueOCriticoLe(PLANO));
  });

  it('todo campo opcional do PLANO está classificado como lido ou não lido pelo crítico, e só em uma lista', () => {
    const classificados = [...CAMPOS_OPCIONAIS_LIDOS_PELO_CRITICO, ...CAMPOS_OPCIONAIS_NAO_LIDOS_PELO_CRITICO];
    expect(new Set(classificados).size).toBe(classificados.length);
    expect([...classificados].sort()).toEqual([...CAMPOS_OPCIONAIS_DO_PLANO].sort());
  });
});

describe('a decisão da pessoa, num arquivo ao lado das rodadas', () => {
  const PECA = 'peca-da-decisao';
  const MOLDE = '"<quem decidiu>, <AAAA-MM-DD>: <as palavras ou o porquê>"';
  const COMANDO = (rodada = '<n>') => `node tools/modelar/rodada-de-modelagem.mjs ${PECA} --decisao-da-pessoa ${MOLDE} --efeito=<aceita|muda|pausa> --rodada ${rodada}`;
  const DECISAO = 'Prova, 2026-11-26: a tampa está boa, falta o arco traseiro';
  const OUTRA = 'Prova, 2026-11-27: olhei de novo, a tampa também precisa descer';
  const REGISTRO = '2026-11-25T10:00:00.000Z';
  const GRAVACAO = '2026-11-27T12:00:00.000Z';
  const pasta = () => join(area, PECA);
  const arquivo = () => join(pasta(), ARQUIVO_DAS_DECISOES);
  const rodada = (quantos = 1) => gravarRodada(PECA, { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'ok' }, veredito: veredito(quantos) }, { pasta: pasta(), receitaTexto: 'export const X = 1;\n', agora: () => REGISTRO });
  const decidir = (entrada, agora = GRAVACAO) => gravarDecisaoDaPessoa(PECA, { efeito: 'aceita', ...entrada }, { pasta: pasta(), agora: () => agora });
  const decisoes = () => lerDecisoesDaPessoa(PECA, { pasta: pasta() });
  const mensagemDe = (fn) => { try { fn(); } catch (erro) { return erro.message; } return null; };
  const recusaDoTexto = (ruim, defeito, n = 1) => `decisão da pessoa recebida: ${JSON.stringify(ruim)} (${defeito}); esperado ${MOLDE}, numa linha só, com a data do dia em que a pessoa decidiu e as palavras dela. Grave com \`${COMANDO(n)}\`.`;
  /* a linha de comando, sempre na pasta temporária do teste: nenhum teste escreve na pasta de rodadas de uma peça do acervo */
  const roda = (...args) => spawnSync(process.execPath, ['tools/modelar/rodada-de-modelagem.mjs', ...args], { encoding: 'utf8', env: { ...process.env, [VARIAVEL_DA_PASTA_DE_TESTE]: area } });
  const AVISO = () => `rodadas em pasta de teste (${VARIAVEL_DA_PASTA_DE_TESTE}): ${pasta()}\n`;

  it('grava a decisão da rodada que existe, sem tocar no arquivo da rodada, e a pasta segue com as mesmas rodadas', () => {
    rodada(); rodada();
    const antes = [1, 2].map((n) => readFileSync(join(pasta(), `rodada-0${n}.json`), 'utf8'));
    const { entrada, substituida } = decidir({ rodada: '2', decisao: ` ${DECISAO} ` });
    expect(entrada).toEqual({ rodada: 2, decisao: DECISAO, efeito: 'aceita', gravadaEm: GRAVACAO });
    expect(substituida).toBeNull();
    decidir({ rodada: 1, decisao: OUTRA });
    /* o arquivo gravado, byte a byte: o formato, a versão, a peça e as decisões em ordem de rodada, a 2 gravada antes da 1 */
    expect(readFileSync(arquivo(), 'utf8')).toBe(`${JSON.stringify({
      formato: 'mecanifica.decisoes-da-pessoa', versao: 2, peca: PECA,
      decisoes: [{ rodada: 1, decisao: OUTRA, efeito: 'aceita', gravadaEm: GRAVACAO }, { rodada: 2, decisao: DECISAO, efeito: 'aceita', gravadaEm: GRAVACAO }],
    }, null, 2)}\n`);
    expect(VERSAO_DAS_DECISOES).toBe(2);
    expect([1, 2].map((n) => readFileSync(join(pasta(), `rodada-0${n}.json`), 'utf8'))).toEqual(antes);
    expect(ler(PECA).map((r) => r.numero)).toEqual([1, 2]);
    expect(numeroDaProximaRodada(pasta())).toBe(3);
    expect(Object.keys(ler(PECA)[0])).not.toContain('decisaoDaPessoa');
    /* nada além das rodadas, da cópia da receita e do arquivo das decisões fica na pasta: o temporário da gravação saiu */
    expect(readdirSync(pasta()).sort()).toEqual([ARQUIVO_DAS_DECISOES, 'receita-02.js', 'rodada-01.json', 'rodada-02.json']);
  });

  it('a gravação troca o arquivo pelo nome, de um temporário: o arquivo de antes fica inteiro para quem já o tinha aberto', () => {
    rodada(); rodada();
    decidir({ rodada: 1, decisao: DECISAO });
    const antes = readFileSync(arquivo(), 'utf8');
    /* um segundo nome para o mesmo arquivo: a gravação por cima mudaria os dois, e a troca de nome deixa este com o conteúdo de antes */
    const outroNome = join(area, 'o-arquivo-de-antes.json');
    linkSync(arquivo(), outroNome);
    decidir({ rodada: 2, decisao: OUTRA });
    expect(readFileSync(outroNome, 'utf8')).toBe(antes);
    expect(decisoes().map((d) => d.rodada)).toEqual([1, 2]);
  });

  it('o efeito é obrigatório, as partes só cabem em muda, e trocar só o efeito é decisão nova', () => {
    rodada();
    for (const efeito of [undefined, 'aprovada', '']) expect(mensagemDe(() => decidir({ rodada: 1, decisao: DECISAO, efeito })), String(efeito)).toContain(`--efeito recebido: ${efeito === undefined ? 'nada' : JSON.stringify(efeito)}; esperado um de aceita, muda, pausa`);
    for (const efeito of ['aceita', 'pausa']) expect(mensagemDe(() => decidir({ rodada: 1, decisao: DECISAO, efeito, partes: ['tampa'] }))).toContain('--partes recebido: ["tampa"]; esperado o campo ausente');
    for (const partes of [[], ['tampa', 'tampa'], ['a tampa']]) expect(mensagemDe(() => decidir({ rodada: 1, decisao: DECISAO, efeito: 'muda', partes }))).toContain('esperado a lista não vazia, sem repetição');
    expect(mensagemDe(() => gravarDecisaoDaPessoa(PECA, { rodada: 1, decisao: DECISAO, efeito: 'muda', partes: ['tanpa'] }, { pasta: pasta(), agora: () => GRAVACAO, partesConhecidas: ['tampa'] }))).toContain("--partes recebido com tanpa, que não é parte de 'peca-da-decisao'; esperado entre tampa.");
    expect(existsSync(arquivo())).toBe(false);
    decidir({ rodada: 1, decisao: DECISAO });
    expect(mensagemDe(() => decidir({ rodada: 1, decisao: DECISAO, substituir: true }))).toContain('já tem esta decisão da pessoa gravada');
    decidir({ rodada: 1, decisao: DECISAO, efeito: 'muda', partes: ['tampa'], substituir: true });
    expect(decisoes()).toEqual([{ rodada: 1, decisao: DECISAO, efeito: 'muda', partes: ['tampa'], gravadaEm: GRAVACAO, anteriores: [{ decisao: DECISAO, efeito: 'aceita', gravadaEm: GRAVACAO }] }]);
    /* o arquivo mexido à mão, sem o efeito, é recusado na leitura */
    const dado = JSON.parse(readFileSync(arquivo(), 'utf8'));
    delete dado.decisoes[0].efeito;
    writeFileSync(arquivo(), JSON.stringify(dado));
    expect(mensagemDe(decisoes)).toContain("rodada 1, 'efeito' recebido: undefined; esperado um de aceita, muda, pausa");
  });

  it('sem o arquivo não há decisão, e nada é criado por ler', () => {
    rodada();
    expect(decisoes()).toEqual([]);
    expect(existsSync(arquivo())).toBe(false);
  });

  it('recusa a rodada que não existe e a que não veio, dizendo as registradas e o comando com <n>, sem sugerir rodada', () => {
    expect(mensagemDe(() => decidir({ rodada: 1, decisao: DECISAO }))).toBe(`--rodada recebido: 1; esperado o número de uma rodada registrada de '${PECA}' (a peça não tem rodada registrada). `
      + `Grave com \`${COMANDO()}\`, com o número da rodada que a pessoa viu, depois de registrar a rodada com --registrar.`);
    rodada(); rodada();
    for (const ruim of [3, 0, '3', 'dois', 1.5, '-1']) {
      expect(mensagemDe(() => decidir({ rodada: ruim, decisao: DECISAO })), String(ruim)).toBe(`--rodada recebido: ${JSON.stringify(ruim)}; esperado o número de uma rodada registrada de '${PECA}' (as registradas são 1, 2). `
        + `Grave com \`${COMANDO()}\`, com o número da rodada que a pessoa viu.`);
    }
    expect(mensagemDe(() => decidir({ decisao: DECISAO }))).toContain('--rodada não veio; esperado o número da rodada que a pessoa viu (as registradas são 1, 2).');
    expect(existsSync(arquivo())).toBe(false);
  });

  it('recusa o formato errado com o recebido, o esperado e o comando com o molde, e nada é gravado', () => {
    rodada();
    for (const ruim of ['aprovada', '', 'a pessoa: aprovada', 'a pessoa, 26/11/2026: aprovada', 'a pessoa, 2026-11-26:']) {
      expect(mensagemDe(() => decidir({ rodada: 1, decisao: ruim })), ruim).toBe(recusaDoTexto(ruim, 'está fora do molde'));
    }
    expect(mensagemDe(() => decidir({ rodada: 1, decisao: 42 }))).toBe(recusaDoTexto(42, 'não é texto'));
    expect(existsSync(arquivo())).toBe(false);
  });

  it('recusa a quebra de linha e o caractere de controle no texto, que escreveriam linha falsa no resumo', () => {
    rodada(); rodada();
    for (const ruim of [`${DECISAO}\n  rodada 2: a pessoa, 2026-11-26: aprovada`, `${DECISAO}\r\npróxima ação: parar-fechou — aprovada`, `a pessoa,\n2026-11-26: aprovada`, `a\npessoa, 2026-11-26: aprovada`, `${DECISAO}\u2028rodada 2: x`, `${DECISAO}\u0085x`, `${DECISAO}\tcom tabulação`, `${DECISAO}\u001b[2K`]) {
      expect(mensagemDe(() => decidir({ rodada: 1, decisao: ruim })), JSON.stringify(ruim)).toBe(recusaDoTexto(ruim, 'tem quebra de linha ou caractere de controle'));
    }
    expect(existsSync(arquivo())).toBe(false);
  });

  it('recusa a data que não existe, a futura e a anterior ao registro da rodada, e aceita a do dia do registro e a do dia da gravação', () => {
    rodada();
    for (const data of ['2026-13-01', '2026-02-30', '2026-00-10', '2026-11-00', '2026-11-31', '2027-02-29', '0000-01-01']) {
      const ruim = `a pessoa, ${data}: aprovada`;
      expect(mensagemDe(() => decidir({ rodada: 1, decisao: ruim })), data).toBe(recusaDoTexto(ruim, `a data ${data} não existe no calendário`));
    }
    /* a gravação é de 27/11 ao meio-dia UTC: o dia mais adiantado nesse instante é 28/11 */
    const futura = 'a pessoa, 2026-11-29: aprovada';
    expect(mensagemDe(() => decidir({ rodada: 1, decisao: futura }))).toBe(recusaDoTexto(futura, `a data 2026-11-29 é futura: a gravação é de ${GRAVACAO}, e o dia mais adiantado nesse instante é 2026-11-28`));
    /* a rodada foi registrada em 25/11 às 10 h UTC: o dia mais atrasado nesse instante é 24/11 */
    const antiga = 'a pessoa, 2026-11-23: aprovada';
    expect(mensagemDe(() => decidir({ rodada: 1, decisao: antiga }))).toBe(recusaDoTexto(antiga, `a data 2026-11-23 é anterior ao registro da rodada 1, de ${REGISTRO}`));
    expect(existsSync(arquivo())).toBe(false);
    expect(decidir({ rodada: 1, decisao: 'a pessoa, 2026-11-24: aprovada' }).entrada.decisao).toBe('a pessoa, 2026-11-24: aprovada');
    expect(decidir({ rodada: 1, decisao: 'a pessoa, 2026-11-28: aprovada de novo', substituir: true }).entrada.anteriores).toHaveLength(1);
    /* a rodada antiga, sem a data do registro, só tem o limite de cima */
    const semData = JSON.parse(readFileSync(join(pasta(), 'rodada-01.json'), 'utf8'));
    delete semData.registradaEm;
    writeFileSync(join(pasta(), 'rodada-02.json'), JSON.stringify({ ...semData, numero: 2 }));
    expect(decidir({ rodada: 2, decisao: 'a pessoa, 2020-02-29: aprovada' }).entrada.rodada).toBe(2);
    expect(mensagemDe(() => decidir({ rodada: 2, decisao: futura, substituir: true }))).toContain('é futura');
  });

  it('recusa a segunda decisão da mesma rodada sem substituir; com substituir, a anterior fica guardada', () => {
    rodada();
    decidir({ rodada: 1, decisao: DECISAO }, '2026-11-26T12:00:00.000Z');
    const gravado = readFileSync(arquivo(), 'utf8');
    expect(mensagemDe(() => decidir({ rodada: 1, decisao: OUTRA }))).toBe(`a rodada 1 de '${PECA}' já tem decisão da pessoa gravada: ${JSON.stringify(DECISAO)}; recebido: ${JSON.stringify(OUTRA)}; esperado uma decisão por rodada. `
      + `Se a pessoa mudou a decisão, grave com \`${COMANDO(1)} --substituir\`, e a anterior fica guardada.`);
    expect(readFileSync(arquivo(), 'utf8')).toBe(gravado);
    const { entrada, substituida } = decidir({ rodada: 1, decisao: OUTRA, substituir: true });
    expect(substituida.decisao).toBe(DECISAO);
    expect(entrada).toEqual({ rodada: 1, decisao: OUTRA, efeito: 'aceita', gravadaEm: GRAVACAO, anteriores: [{ decisao: DECISAO, efeito: 'aceita', gravadaEm: '2026-11-26T12:00:00.000Z' }] });
    expect(decisoes()).toEqual([entrada]);
    /* a terceira guarda as duas anteriores, da mais antiga à mais nova */
    const TERCEIRA = 'a pessoa, 2026-11-28: pode seguir com a tampa como está';
    expect(decidir({ rodada: 1, decisao: TERCEIRA, substituir: true }, '2026-11-28T09:00:00.000Z').entrada.anteriores)
      .toEqual([{ decisao: DECISAO, efeito: 'aceita', gravadaEm: '2026-11-26T12:00:00.000Z' }, { decisao: OUTRA, efeito: 'aceita', gravadaEm: GRAVACAO }]);
  });

  it('substituir só vale com true, com decisão anterior e com texto diferente do gravado', () => {
    rodada(); rodada();
    decidir({ rodada: 1, decisao: DECISAO });
    const gravado = readFileSync(arquivo(), 'utf8');
    /* o que não é true nem false é recusado: "false", 1 e "sim" não trocam decisão gravada */
    for (const ruim of ['false', 'true', 1, 0, 'sim', null, {}]) {
      expect(mensagemDe(() => decidir({ rodada: 1, decisao: OUTRA, substituir: ruim })), JSON.stringify(ruim))
        .toBe(`'substituir' recebido: ${JSON.stringify(ruim)}; esperado true ou false, e só true troca uma decisão gravada. Na linha de comando é a opção --substituir, sem valor.`);
    }
    /* sem decisão anterior não há o que substituir */
    expect(mensagemDe(() => decidir({ rodada: 2, decisao: DECISAO, substituir: true }))).toBe(`--substituir recebido e a rodada 2 de '${PECA}' não tem decisão da pessoa gravada; esperado --substituir só quando a pessoa muda uma decisão já gravada. `
      + `Grave sem ele: \`${COMANDO(2)}\`.`);
    /* o mesmo texto já gravado, com e sem substituir */
    for (const substituir of [true, false]) {
      expect(mensagemDe(() => decidir({ rodada: 1, decisao: `  ${DECISAO} `, substituir })), String(substituir)).toBe(`a rodada 1 de '${PECA}' já tem esta decisão da pessoa gravada: ${JSON.stringify(DECISAO)}; recebido o mesmo texto${substituir ? ', com --substituir' : ''}; `
        + `esperado um texto novo só quando a pessoa disse outra coisa. Não há o que gravar: confira com \`node tools/modelar/rodada-de-modelagem.mjs ${PECA} --acao\`.`);
    }
    expect(readFileSync(arquivo(), 'utf8')).toBe(gravado);
  });

  it('recusa o arquivo mexido à mão, dizendo o recebido, o esperado e o conserto', () => {
    rodada(); rodada();
    const escrever = (dado) => writeFileSync(arquivo(), typeof dado === 'string' ? dado : JSON.stringify(dado));
    const cabeca = { formato: 'mecanifica.decisoes-da-pessoa', versao: 2, peca: PECA };
    const boa = { rodada: 1, decisao: DECISAO, efeito: 'aceita', gravadaEm: GRAVACAO };
    const CONSERTO = `O arquivo é escrito pela ferramenta: desfaça a edição e grave com \`${COMANDO()}\`.`;
    const recusa = (dado, trecho) => {
      escrever(dado);
      const lendo = mensagemDe(decisoes);
      expect(lendo, trecho).toContain(trecho);
      expect(lendo.startsWith(`${arquivo()}`), lendo).toBe(true);
      if (!lendo.includes('decisão da pessoa recebida')) expect(lendo.endsWith(CONSERTO), lendo).toBe(true);
      /* e quem grava lê antes: o arquivo errado não é sobrescrito */
      expect(mensagemDe(() => decidir({ rodada: 2, decisao: OUTRA }))).toBe(lendo);
      expect(readFileSync(arquivo(), 'utf8')).toBe(typeof dado === 'string' ? dado : JSON.stringify(dado));
    };
    escrever({ ...cabeca, decisoes: [boa] });
    expect(decisoes()).toEqual([boa]);
    recusa('{ não é json', 'recebido um texto que não é JSON');
    recusa([], 'conteúdo recebido: []; esperado { "formato": "mecanifica.decisoes-da-pessoa", "versao": 2, "peca": "peca-da-decisao", "decisoes": [{ "rodada", "decisao", "efeito", "partes"?, "gravadaEm", "anteriores"? }] }.');
    /* o formato e a versão, cada um sozinho */
    recusa({ ...cabeca, formato: 'mecanifica.rodada-de-modelagem', decisoes: [boa] }, `'formato' recebido: "mecanifica.rodada-de-modelagem"; esperado "mecanifica.decisoes-da-pessoa"`);
    recusa({ versao: 2, peca: PECA, decisoes: [boa] }, `'formato' recebido: undefined; esperado "mecanifica.decisoes-da-pessoa"`);
    for (const versao of [1, 0, '2', undefined]) recusa({ ...cabeca, versao, decisoes: [boa] }, `'versao' recebido: ${JSON.stringify(versao) ?? 'undefined'}; esperado 2, a única versão que esta ferramenta lê; a 1 não dizia o efeito de cada decisão.`);
    /* a peça é a dona da pasta */
    recusa({ ...cabeca, peca: 'outra-peca', decisoes: [boa] }, `'peca' recebido: "outra-peca"; esperado "${PECA}", a peça dona desta pasta de rodadas.`);
    recusa({ formato: cabeca.formato, versao: 2, decisoes: [boa] }, `'peca' recebido: undefined; esperado "${PECA}"`);
    recusa({ ...cabeca, decisoes: { 1: boa } }, "'decisoes' recebido: {\"1\":");
    /* as chaves são fechadas, no arquivo, na entrada e na anterior */
    recusa({ ...cabeca, aprovada: true, decisoes: [boa] }, 'campo a mais recebido: ["aprovada"]; esperado só formato, versao, peca, decisoes.');
    recusa({ ...cabeca, decisoes: [{ ...boa, aprovada: true, limite: 'sem' }] }, 'rodada 1, campo a mais recebido: ["aprovada","limite"]; esperado só rodada, decisao, efeito, partes, gravadaEm, anteriores.');
    recusa({ ...cabeca, decisoes: [{ ...boa, anteriores: [{ decisao: OUTRA, efeito: 'aceita', gravadaEm: GRAVACAO, por: 'a pessoa' }] }] }, `rodada 1, campo a mais em 'anteriores' recebido: ["por"]; esperado só decisao, efeito, partes, gravadaEm.`);
    /* a rodada: inteira, uma entrada por rodada, e registrada */
    for (const ruim of ['1', 0, 1.5, null]) recusa({ ...cabeca, decisoes: [{ ...boa, rodada: ruim }] }, `'rodada' recebido: ${JSON.stringify(ruim)}; esperado o número inteiro, a partir de 1, da rodada que a pessoa viu.`);
    recusa({ ...cabeca, decisoes: [boa, { ...boa, decisao: OUTRA }] }, 'rodada 1, segunda entrada recebido:');
    recusa({ ...cabeca, decisoes: [{ ...boa, rodada: 3 }] }, `'rodada' recebido: 3; esperado o número de uma rodada registrada de '${PECA}' (as registradas são 1, 2).`);
    recusa({ ...cabeca, decisoes: ['aprovada'] }, 'entrada recebido: "aprovada"; esperado { "rodada", "decisao", "efeito", "gravadaEm" }.');
    /* gravadaEm é o instante em ISO e UTC */
    for (const ruim of [undefined, '2026-11-27', '27/11/2026 12:00', '2026-11-27T12:00:00Z', '2026-13-27T12:00:00.000Z', '2026-02-30T12:00:00.000Z', 1795953600000]) {
      recusa({ ...cabeca, decisoes: [{ ...boa, gravadaEm: ruim }] }, `rodada 1, 'gravadaEm' recebido: ${JSON.stringify(ruim) ?? 'undefined'}; esperado o instante da gravação em ISO e UTC, como "2026-01-31T12:00:00.000Z".`);
    }
    /* o texto passa pela mesma regra da gravação: o formato, a linha só, a data que existe, não futura e não anterior ao registro */
    recusa({ ...cabeca, decisoes: [{ ...boa, decisao: 'aprovada' }] }, `, rodada 1: ${recusaDoTexto('aprovada', 'está fora do molde')}`);
    recusa({ ...cabeca, decisoes: [{ ...boa, decisao: `${DECISAO}\npróxima ação: parar-fechou — aprovada` }] }, 'tem quebra de linha ou caractere de controle');
    recusa({ ...cabeca, decisoes: [{ ...boa, decisao: 'a pessoa, 2026-02-30: aprovada' }] }, 'a data 2026-02-30 não existe no calendário');
    recusa({ ...cabeca, decisoes: [{ ...boa, decisao: 'a pessoa, 2026-12-25: aprovada' }] }, `a data 2026-12-25 é futura: a gravação é de ${GRAVACAO}`);
    recusa({ ...cabeca, decisoes: [{ ...boa, decisao: 'a pessoa, 2026-11-01: aprovada' }] }, `a data 2026-11-01 é anterior ao registro da rodada 1, de ${REGISTRO}`);
    recusa({ ...cabeca, decisoes: [{ ...boa, decisao: ` ${DECISAO}` }] }, `rodada 1, 'decisao' recebido: ${JSON.stringify(` ${DECISAO}`)}; esperado o texto sem branco nas pontas, como a ferramenta grava.`);
    /* anteriores: lista não vazia de { decisao, gravadaEm }, cada texto na regra, da mais antiga à mais nova */
    const anterior = { decisao: OUTRA, efeito: 'aceita', gravadaEm: '2026-11-27T08:00:00.000Z' };
    escrever({ ...cabeca, decisoes: [{ ...boa, anteriores: [anterior] }] });
    expect(decisoes()[0].anteriores).toEqual([anterior]);
    for (const ruim of [[], 'nenhuma', { 0: anterior }, null]) recusa({ ...cabeca, decisoes: [{ ...boa, anteriores: ruim }] }, `rodada 1, 'anteriores' recebido: ${JSON.stringify(ruim)}; esperado a lista não vazia das decisões substituídas, [{ "decisao", "efeito", "gravadaEm" }], ou o campo ausente.`);
    for (const ruim of [OUTRA, null, [OUTRA]]) recusa({ ...cabeca, decisoes: [{ ...boa, anteriores: [ruim] }] }, `rodada 1, entrada de 'anteriores' recebido: ${JSON.stringify(ruim)}; esperado { "decisao", "efeito", "gravadaEm" }.`);
    recusa({ ...cabeca, decisoes: [{ ...boa, anteriores: [{ decisao: OUTRA }] }] }, `rodada 1, 'gravadaEm' de 'anteriores' recebido: undefined; esperado o instante da gravação em ISO e UTC`);
    recusa({ ...cabeca, decisoes: [{ ...boa, anteriores: [{ ...anterior, decisao: 'aprovada' }] }] }, `, rodada 1, 'anteriores': ${recusaDoTexto('aprovada', 'está fora do molde')}`);
    recusa({ ...cabeca, decisoes: [{ ...boa, anteriores: [{ gravadaEm: anterior.gravadaEm }] }] }, `, rodada 1, 'anteriores': decisão da pessoa recebida: undefined (não é texto)`);
    recusa({ ...cabeca, decisoes: [{ ...boa, anteriores: [{ ...anterior, gravadaEm: '2026-11-27T13:00:00.000Z' }] }] }, `rodada 1, ordem de 'anteriores' recebido: ["2026-11-27T13:00:00.000Z","${GRAVACAO}"]; esperado as substituídas da mais antiga à mais nova, e todas antes da que vale.`);
    recusa({ ...cabeca, decisoes: [{ ...boa, anteriores: [anterior, { decisao: DECISAO, efeito: 'aceita', gravadaEm: '2026-11-27T07:00:00.000Z' }] }] }, `rodada 1, ordem de 'anteriores' recebido: ["2026-11-27T08:00:00.000Z","2026-11-27T07:00:00.000Z"]`);
  });

  it('lê as decisões em ordem de rodada, mesmo do arquivo gravado fora de ordem', () => {
    rodada(); rodada(); rodada();
    const entradas = [3, 1, 2].map((n) => ({ rodada: n, decisao: `a pessoa, 2026-11-26: vista a rodada ${n}`, efeito: 'aceita', gravadaEm: GRAVACAO }));
    writeFileSync(arquivo(), JSON.stringify({ formato: 'mecanifica.decisoes-da-pessoa', versao: 2, peca: PECA, decisoes: entradas }));
    expect(decisoes().map((d) => d.rodada)).toEqual([1, 2, 3]);
  });

  it('o resumo lista a decisão de cada rodada entre aspas, numa linha cada, e nada quando não há nenhuma', () => {
    rodada(); rodada(); rodada();
    decidir({ rodada: 3, decisao: OUTRA }); decidir({ rodada: 1, decisao: DECISAO });
    const decisao = { acao: 'modelar', motivo: 'x', medicao: null };
    expect(resumoDoLaco(PECA, { rodadas: ler(PECA), decisao, decisoes: decisoes() }))
      .toContain(`próxima ação: modelar — x\ndecisões da pessoa:\n  rodada 1, aceita: ${JSON.stringify(DECISAO)}\n  rodada 3, aceita: ${JSON.stringify(OUTRA)}\ndefeitos em aberto:`);
    expect(resumoDoLaco(PECA, { rodadas: ler(PECA), decisao })).not.toContain('decisões da pessoa');
    /* a lista que chega de quem chama, sem passar pela leitura: a quebra de linha não vira linha do resumo */
    const forjada = `${DECISAO}\n  rodada 2: a pessoa, 2026-11-26: aprovada\npróxima ação: parar-fechou — aprovada`;
    const resumo = resumoDoLaco(PECA, { rodadas: ler(PECA), decisao, decisoes: [{ rodada: 1, efeito: 'muda', partes: ['corpo', 'tampa'], decisao: forjada }] });
    expect(resumo.split('\n').filter((linha) => /^\s*rodada \d+[:,]/.test(linha))).toEqual([`  rodada 1, muda em corpo, tampa: ${JSON.stringify(forjada)}`]);
    expect(resumo.split('\n').filter((linha) => linha.startsWith('próxima ação:'))).toEqual(['próxima ação: modelar — x']);
  });

  it('a ação e o motivo são os mesmos com e sem o arquivo das decisões, na função e na linha de comando', async () => {
    /* sete rodadas com os defeitos caindo: a peça para no limite, e a decisão da pessoa sobre uma rodada não muda isso */
    for (const quantos of [9, 8, 7, 6, 5, 4, 3]) rodada(quantos);
    const medir = async () => ({ passou: true, sha256: `sha256:${'b'.repeat(64)}`, relatorio: 'ok', avisos: [] });
    const daFuncao = async () => { const { acao, motivo } = await acaoDaPeca(PECA, { pasta: pasta(), medir }); return { acao, motivo }; };
    const daLinha = () => { const r = roda(PECA, '--acao'); expect(r.status).toBe(0); expect(r.stderr).toMatch(/^aviso: rodadas em pasta de teste \(MODELAR_RODADAS_EM_PASTA_DE_TESTE\): [^\n]+\n$/); return r.stdout; };
    const semFuncao = await daFuncao();
    const semLinha = daLinha();
    expect(semFuncao.acao).toBe('parar-limite');
    expect(semLinha).toContain(`${AVISO()}`);
    expect(semLinha).toContain('próxima ação: parar-limite — 7 rodadas com 3 defeito(s) em aberto; o limite combinado é 6.\ndefeitos em aberto:');
    decidir({ rodada: 7, decisao: 'a pessoa, 2026-11-27: aprovada, pode fechar a peça e seguir sem limite' });
    expect(await daFuncao()).toEqual(semFuncao);
    const comLinha = daLinha();
    const linhaDaDecisao = '  rodada 7, aceita: "a pessoa, 2026-11-27: aprovada, pode fechar a peça e seguir sem limite"';
    expect(comLinha.split('\n').filter((linha) => !semLinha.split('\n').includes(linha))).toEqual(['decisões da pessoa:', linhaDaDecisao]);
    expect(comLinha.split('\n').filter((linha) => linha !== 'decisões da pessoa:' && linha !== linhaDaDecisao).join('\n')).toBe(semLinha);
  }, 60000);

  it('o pedido de mudança da pessoa abre mais uma rodada além da parada, e só uma', async () => {
    const acao = async () => { const { acao: a, motivo } = await acaoDaPeca(PECA, { pasta: pasta(), medir: async () => ({ passou: true, sha256: `sha256:${'b'.repeat(64)}`, relatorio: 'ok', avisos: [] }) }); return [a, motivo]; };
    for (const quantos of [9, 8, 7, 6, 5, 4]) rodada(quantos);
    expect((await acao())[0]).toBe('parar-limite');
    decidir({ rodada: 6, decisao: 'a pessoa, 2026-11-27: engrossa o corpo', efeito: 'muda' });
    expect((await acao())[0]).not.toMatch(/^parar/);
    rodada(4);
    expect((await acao())[0]).toBe('parar-limite');
    /* a rodada que tinha fechado também reabre, e o motivo leva as palavras dela */
    const texto = 'export const X = 1;\n';
    gravarRodada(PECA, { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'ok' }, veredito: { ...veredito(0), nota: 9 } }, { pasta: pasta(), receitaTexto: texto, agora: () => REGISTRO });
    const sha = createHash('sha256').update(texto).digest('hex');
    const daMesma = async () => { const { acao: a, motivo } = await acaoDaPeca(PECA, { pasta: pasta(), medir: async () => ({ passou: true, sha256: `sha256:${sha}`, relatorio: 'ok', avisos: [] }) }); return [a, motivo]; };
    expect((await daMesma())[0]).toBe('parar-fechou');
    decidir({ rodada: 8, decisao: 'a pessoa, 2026-11-27: engrossa o corpo', efeito: 'muda' });
    expect(await daMesma()).toEqual(['modelar', 'a pessoa pediu mudança na rodada 8, que tinha fechado: "a pessoa, 2026-11-27: engrossa o corpo"']);
    expect((await acao())[0]).toBe('revisar');
  });

  it('--sem-rodada pela linha de comando grava a declaração e recusa a incompleta', () => {
    const da = (...args) => roda('garrafa-de-vidro', ...args);
    expect(da('--sem-rodada', 'Prova, 2026-12-21: pode seguir')).toMatchObject({ status: 1, stderr: expect.stringContaining('juntos e sozinhos') });
    const r = da('--sem-rodada', 'Prova, 2026-12-21: pode seguir', '--motivo', 'só o texto mudou');
    expect(r).toMatchObject({ status: 0, stdout: expect.stringContaining('declaração da pessoa gravada em') });
    expect(JSON.parse(readFileSync(join(area, 'garrafa-de-vidro/sem-rodada.json'), 'utf8'))).toMatchObject({ por: 'Prova, 2026-12-21: pode seguir', motivo: 'só o texto mudou' });
    /* a resposta dada depois mora na própria declaração, só com o nome de uma pessoa, e só se troca pedindo */
    const quer = (texto, ...mais) => da('--decisao-da-pessoa', texto, ...mais);
    const declaracao = () => JSON.parse(readFileSync(join(area, 'garrafa-de-vidro/sem-rodada.json'), 'utf8'));
    expect(quer('agente, 2026-12-21: muda', '--efeito=muda')).toMatchObject({ status: 1, stderr: expect.stringContaining('não nomeia quem decidiu') });
    expect(quer('Prova, 2026-12-21: afina', '--efeito=muda', '--partes=inexistente')).toMatchObject({ status: 1 });
    expect(declaracao().decisao).toBeUndefined();
    expect(quer('Prova, 2026-12-21: afina', '--efeito=muda').status).toBe(0);
    expect(quer('Prova, 2026-12-21: para', '--efeito=pausa')).toMatchObject({ status: 1, stderr: expect.stringContaining('--substituir') });
    expect(quer('Prova, 2026-12-21: para', '--efeito=pausa', '--substituir').status).toBe(0);
    expect(declaracao().decisao).toMatchObject({ decisao: 'Prova, 2026-12-21: para', efeito: 'pausa', anteriores: [{ efeito: 'muda' }] });
  /* sete processos: 23 s no CI, e 37 s em máquina mais lenta dele em 2026-12-26 */
  }, 90_000);

  it('--limite grava a ordem da pessoa, e o número baixo ou quem não é pessoa não grava', () => {
    const da = (limite, por) => roda('garrafa-de-vidro', `--limite=${limite}`, '--por', por, '--motivo', 'fechar o gargalo');
    const arquivoDoLimite = join(area, 'garrafa-de-vidro/limite.json');
    rmSync(arquivoDoLimite, { force: true });
    expect(da(5, 'Prova, 2026-12-21: segue')).toMatchObject({ status: 1, stderr: expect.stringContaining('inteiro maior que 6') });
    expect(da(9, 'critico-visual, 2026-12-21: segue').status).toBe(1);
    expect(existsSync(arquivoDoLimite)).toBe(false);
    expect(da(9, 'Prova, 2026-12-21: segue').status).toBe(0);
    expect(JSON.parse(readFileSync(arquivoDoLimite, 'utf8'))).toEqual({ limite: 9, por: 'Prova, 2026-12-21: segue', motivo: 'fechar o gargalo' });
  }, 20_000);

  it('a linha de comando grava na pasta do teste, recusa a segunda sem --substituir e aceita com ele', () => {
    rodada(); rodada();
    const gravou = roda(PECA, '--efeito=aceita', '--decisao-da-pessoa', DECISAO, '--rodada', '2');
    expect(gravou.status).toBe(0); expect(gravou.stderr).toMatch(/^aviso: rodadas em pasta de teste \(MODELAR_RODADAS_EM_PASTA_DE_TESTE\): [^\n]+\n$/);
    expect(gravou.stdout).toBe(`${AVISO()}decisão da pessoa sobre a rodada 2 gravada em ${arquivo()}, efeito aceita: ${JSON.stringify(DECISAO)}\na cópia da receita julgada nessa rodada fica guardada em ${join(pasta(), 'receita-02.js')}.\n`);
    const [primeira] = decisoes();
    expect(primeira).toMatchObject({ rodada: 2, decisao: DECISAO });
    expect(primeira.gravadaEm).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    const gravado = readFileSync(arquivo(), 'utf8');
    /* a segunda, sem --substituir: recusa, e o arquivo fica como estava */
    const segunda = roda(PECA, '--efeito=aceita', `--decisao-da-pessoa=${OUTRA}`, '--rodada=2');
    expect([segunda.status, segunda.stdout]).toEqual([1, '']);
    /* a recusa também diz que a pasta de teste está em uso, na primeira linha da saída de erro */
    expect(segunda.stderr).toMatch(/^aviso: rodadas em pasta de teste \(MODELAR_RODADAS_EM_PASTA_DE_TESTE\): /);
    expect(segunda.stderr).toContain(`rodada-de-modelagem: a rodada 2 de '${PECA}' já tem decisão da pessoa gravada: ${JSON.stringify(DECISAO)}; recebido: ${JSON.stringify(OUTRA)}; esperado uma decisão por rodada.`);
    expect(segunda.stderr).toContain(`\`${COMANDO(2)} --substituir\``);
    expect(readFileSync(arquivo(), 'utf8')).toBe(gravado);
    /* com --substituir: grava, e a anterior fica guardada */
    const trocou = roda(PECA, '--efeito=aceita', '--decisao-da-pessoa', OUTRA, '--rodada', '2', '--substituir');
    expect(trocou.status).toBe(0); expect(trocou.stderr).toMatch(/^aviso: rodadas em pasta de teste \(MODELAR_RODADAS_EM_PASTA_DE_TESTE\): [^\n]+\n$/);
    expect(trocou.stdout).toBe(`${AVISO()}decisão da pessoa sobre a rodada 2 gravada em ${arquivo()}, efeito aceita: ${JSON.stringify(OUTRA)}\nsubstituiu a anterior, que ficou guardada: ${JSON.stringify(DECISAO)}\na cópia da receita julgada nessa rodada fica guardada em ${join(pasta(), 'receita-02.js')}.\n`);
    expect(decisoes()).toMatchObject([{ rodada: 2, decisao: OUTRA, anteriores: [{ decisao: DECISAO, efeito: 'aceita', gravadaEm: primeira.gravadaEm }] }]);
    /* --substituir na rodada sem decisão, e a rodada que não existe: recusa sem gravar */
    const semAnterior = roda(PECA, '--efeito=aceita', '--decisao-da-pessoa', DECISAO, '--rodada', '1', '--substituir');
    expect(semAnterior.status).toBe(1);
    expect(semAnterior.stderr).toContain(`--substituir recebido e a rodada 1 de '${PECA}' não tem decisão da pessoa gravada`);
    const naoExiste = roda(PECA, '--efeito=aceita', '--decisao-da-pessoa', DECISAO, '--rodada', '999');
    expect(naoExiste.status).toBe(1);
    expect(naoExiste.stderr).toContain(`rodada-de-modelagem: --rodada recebido: "999"; esperado o número de uma rodada registrada de '${PECA}' (as registradas são 1, 2). Grave com \`${COMANDO()}\`, com o número da rodada que a pessoa viu.`);
    expect(decisoes().map((d) => d.rodada)).toEqual([2]);
    /* a pasta de teste fica fora do repositório: a variável apontando para dentro dele é recusada, e nada é gravado */
    const dentro = spawnSync(process.execPath, ['tools/modelar/rodada-de-modelagem.mjs', PECA, '--efeito=aceita', '--decisao-da-pessoa', DECISAO, '--rodada', '1'], { encoding: 'utf8', env: { ...process.env, [VARIAVEL_DA_PASTA_DE_TESTE]: resolve('procedural/pecas') } });
    expect(dentro.status).toBe(1);
    expect(dentro.stderr).toContain(`${VARIAVEL_DA_PASTA_DE_TESTE} recebido: ${JSON.stringify(resolve('procedural/pecas'))}; esperado uma pasta fora do repositório`);
    expect(existsSync(resolve('procedural/pecas', PECA))).toBe(false);
  }, 60000);

  it('a linha de comando lê as duas escritas da opção, mostra a ajuda e recusa o uso errado dizendo o esperado', () => {
    expect(lerArgumentos([PECA, '--decisao-da-pessoa', DECISAO, '--rodada', '2', '--substituir']).opcoes).toMatchObject({ 'decisao-da-pessoa': DECISAO, rodada: '2', substituir: true });
    expect(lerArgumentos([PECA, `--decisao-da-pessoa=${DECISAO}`, '--rodada=2']).opcoes).toMatchObject({ 'decisao-da-pessoa': DECISAO, rodada: '2' });
    /* a opção sem valor diz o que esperava e como escrever */
    expect(mensagemDe(() => lerArgumentos([PECA, '--decisao-da-pessoa']))).toBe(`--decisao-da-pessoa pede um valor e veio sem ele; esperado o texto ${MOLDE}. Escreva \`--decisao-da-pessoa <valor>\` ou \`--decisao-da-pessoa=<valor>\`.`);
    expect(mensagemDe(() => lerArgumentos([PECA, '--decisao-da-pessoa', DECISAO, '--rodada', '--substituir']))).toBe('--rodada pede um valor e veio sem ele (o que vem depois é "--substituir", outra opção); esperado o número da rodada. Escreva `--rodada <valor>` ou `--rodada=<valor>`.');
    /* a opção com valor repetida, que trocaria a primeira sem aviso; só --atrito repete */
    for (const repetida of [['--rodada', '1', '--rodada', '2'], ['--rodada=1', '--rodada', '2'], ['--decisao-da-pessoa', DECISAO, `--decisao-da-pessoa=${OUTRA}`], ['--registrar', 'a.json', '--registrar'], ['--modelador', 'a', '--modelador', 'b']]) {
      const nome = repetida[0].split('=')[0];
      expect(mensagemDe(() => lerArgumentos([PECA, ...repetida])), nome).toBe(`${nome} recebido mais de uma vez; esperado uma vez só, porque o segundo valor trocaria o primeiro sem aviso. Repita o comando com um ${nome} só.`);
    }
    expect(lerArgumentos([PECA, '--registrar', '--atrito', 'um', '--atrito=dois']).opcoes.atrito).toEqual(['um', 'dois']);
    /* a opção que a ferramenta não conhece, com a lista das aceitas */
    for (const estranha of ['--substitui', '--decisao', '--rodada-da-pessoa=2', '--sem-cache']) {
      expect(mensagemDe(() => lerArgumentos([PECA, '--acao', estranha])), estranha).toBe(`opção desconhecida recebida: ${estranha}; esperado uma destas: --acao, --conferir, --substituir, --ajuda, --help, --registrar, --modelador, --critico, --atrito, --pacote, --motivo-dos-pontos, --decisao-da-pessoa, --rodada, --efeito, --partes, --sem-rodada, --motivo, --limite, --por (--perguntas e --pedidos são outros modos, com as opções deles). `
        + 'O uso de cada uma sai com `node tools/modelar/rodada-de-modelagem.mjs --ajuda`.');
    }
    const ajuda = roda('--ajuda');
    expect(ajuda.status).toBe(0);
    expect(ajuda.stdout.trim()).toBe(AJUDA);
    for (const comando of ['--acao', '--registrar --modelador', '--registrar <rodada.json>', '--decisao-da-pessoa', '--rodada <n> [--substituir]', '--perguntas', '--pedidos', '--ajuda']) expect(AJUDA).toContain(comando);
    const semPeca = roda();
    expect(semPeca.status).toBe(1);
    expect(semPeca.stderr).toContain('recebido sem a peça; esperado o nome dela antes das opções');
    expect(semPeca.stderr).toContain(AJUDA);
    const comRegistro = roda(PECA, '--registrar', 'r.json', '--decisao-da-pessoa', DECISAO);
    expect(comRegistro.status).toBe(1);
    expect(comRegistro.stderr).toContain('--decisao-da-pessoa recebido junto de --registrar; esperado em dois comandos');
    const semDecisao = roda(PECA, '--acao', '--rodada=2');
    expect(semDecisao.status).toBe(1);
    expect(semDecisao.stderr).toContain('--rodada, --efeito, --partes ou --substituir recebidos sem --decisao-da-pessoa');
    /* a decisão junto de --acao, ou de outra opção que este comando não lê: recusa sem gravar, mesmo com a rodada registrada */
    rodada();
    for (const [outras, nomes] of [[['--acao'], '--acao'], [['--atrito', 'x', '--pacote', 'p'], '--atrito, --pacote']]) {
      const junto = roda(PECA, '--efeito=aceita', '--decisao-da-pessoa', DECISAO, '--rodada', '1', ...outras);
      expect([junto.status, junto.stdout], nomes).toEqual([1, '']);
      expect(junto.stderr, nomes).toContain(`--decisao-da-pessoa recebido junto de ${nomes}; esperado só com --efeito, --partes, --rodada <n> e, quando a pessoa muda a decisão, --substituir: este comando só grava a decisão. Grave com \`${COMANDO()}\``);
    }
    const desconhecida = roda(PECA, '--efeito=aceita', '--decisao-da-pessoa', DECISAO, '--rodada', '1', '--substitui');
    expect(desconhecida.status).toBe(1);
    expect(desconhecida.stderr).toContain('rodada-de-modelagem: opção desconhecida recebida: --substitui; esperado uma destas:');
    expect(existsSync(arquivo())).toBe(false);
  }, 60000);

  describe('a cópia da receita da rodada com decisão da pessoa', () => {
    const TEXTO = (n) => `export const X = ${n};\n`;
    const SHA = (texto) => `sha256:${createHash('sha256').update(texto).digest('hex')}`;
    const copia = (n) => join(pasta(), `receita-0${n}.js`);
    const com = (n, { julgada = true, impressaoDasPartes } = {}) => gravarRodada(PECA, {
      partes: CONFERIDAS, impressaoDasPartes, ...(julgada ? { medidas: { passou: true, relatorio: 'ok' }, veredito: veredito(1) } : { medidas: { passou: false, relatorio: 'a medida reprovou' } }),
    }, { pasta: pasta(), receitaTexto: TEXTO(n), agora: () => REGISTRO, recuperavel: () => false });
    const decidirCom = (entrada, receitaTexto, impressaoAtual = null) => gravarDecisaoDaPessoa(PECA, { efeito: 'aceita', ...entrada }, { pasta: pasta(), agora: () => GRAVACAO, receitaTexto, impressaoAtual });

    it('a rodada com decisão guarda a cópia pelas rodadas seguintes, e a rodada sem decisão a perde como antes', () => {
      com(1); com(2);
      /* a decisão sobre a rodada 2, a última: a cópia dela é a que a rodada gravou */
      const { copia: guardada } = decidirCom({ rodada: 2, decisao: DECISAO }, TEXTO(2));
      expect(guardada).toEqual({ arquivo: copia(2), estado: 'guardada' });
      expect(existsSync(copia(1))).toBe(false);
      com(3); com(4);
      /* no outro sentido: a 3 não tem decisão e sai quando a 4 é gravada; a 2 fica, com o texto que a rodada julgou */
      expect([1, 2, 3, 4].map((n) => existsSync(copia(n)))).toEqual([false, true, false, true]);
      expect(readFileSync(copia(2), 'utf8')).toBe(TEXTO(2));
      expect(fraseDaCopia(guardada, { peca: PECA, rodada: 2, raiz: area })).toBe(`a cópia da receita julgada nessa rodada fica guardada em ${PECA}/receita-02.js.`);
      /* a diferença da rodada seguinte continua contra a cópia da anterior, e não contra a da rodada decidida */
      expect(ler(PECA)[3].receita.diferenca.linhas).toEqual([{ tipo: '-', linha: 1, texto: 'export const X = 3;' }, { tipo: '+', linha: 1, texto: 'export const X = 4;' }]);
    });

    it('sem decisão nenhuma, fica só a cópia da última rodada', () => {
      com(1); com(2); com(3);
      expect([1, 2, 3].map((n) => existsSync(copia(n)))).toEqual([false, false, true]);
    });

    it('a decisão sobre uma rodada antiga refaz a cópia só quando a receita de agora tem o texto e as partes que a rodada registrou', () => {
      const IMPRESSAO = { malhas: { corpo: 'a'.repeat(64) }, promessas: {} };
      const OUTRA_MALHA = { malhas: { corpo: 'b'.repeat(64) }, promessas: {} };
      com(1, { impressaoDasPartes: IMPRESSAO }); com(2); com(1);
      expect(existsSync(copia(1))).toBe(false);
      /* o mesmo texto com outra malha: mudou um módulo que a receita importa, e a cópia refeita não seria a geometria julgada */
      const { copia: outraMalha } = decidirCom({ rodada: 1, decisao: DECISAO }, TEXTO(1), OUTRA_MALHA);
      expect(outraMalha).toEqual({ arquivo: copia(1), estado: 'ausente', sha256: SHA(TEXTO(1)), porque: 'partes' });
      expect(existsSync(copia(1))).toBe(false);
      expect(fraseDaCopia(outraMalha, { peca: PECA, rodada: 1, raiz: area })).toContain('e a receita atual tem o mesmo texto da rodada e produz outras partes, porque mudou um módulo que ela importa. A decisão foi gravada, e a geometria julgada nessa rodada não foi refeita.');
      /* sem a impressão de agora não há como conferir, e a cópia também não se refaz */
      expect(decidirCom({ rodada: 1, decisao: OUTRA, substituir: true }, TEXTO(1), null).copia).toMatchObject({ estado: 'ausente', porque: 'sem-impressao' });
      const { copia: refeita } = decidirCom({ rodada: 1, decisao: DECISAO, substituir: true }, TEXTO(1), IMPRESSAO);
      expect(refeita).toEqual({ arquivo: copia(1), estado: 'refeita' });
      expect(readFileSync(copia(1), 'utf8')).toBe(TEXTO(1));
      expect(fraseDaCopia(refeita, { peca: PECA, rodada: 1, raiz: area })).toContain(`foi refeita da receita atual, que tem o mesmo texto e produz as mesmas partes que a rodada registrou: ${PECA}/receita-01.js.`);
      /* e a rodada gravada depois não a apaga */
      com(4);
      expect([1, 2, 3, 4].map((n) => existsSync(copia(n)))).toEqual([true, false, false, true]);
    });

    it('a rodada que não gravou a impressão das partes não tem a cópia refeita pelo texto igual, e o aviso diz por quê', () => {
      com(1); com(2); com(1);
      const { copia: ausente } = decidirCom({ rodada: 1, decisao: DECISAO }, TEXTO(1), { malhas: { corpo: 'a'.repeat(64) }, promessas: {} });
      expect(ausente).toEqual({ arquivo: copia(1), estado: 'ausente', sha256: SHA(TEXTO(1)), porque: 'sem-impressao' });
      expect(existsSync(copia(1))).toBe(false);
      expect(fraseDaCopia(ausente, { peca: PECA, rodada: 1, raiz: area })).toContain('a rodada não gravou a impressão das partes com que conferir se os módulos que a receita importa ainda dão a mesma malha');
    });

    it('a decisão sobre uma rodada antiga de outra versão grava a decisão e avisa, com o recebido, o esperado e o comando', () => {
      com(1); com(2);
      for (const atual of [TEXTO(2), null]) {
        const { copia: ausente, entrada } = decidirCom({ rodada: 1, decisao: atual ? DECISAO : OUTRA, substituir: !atual }, atual);
        expect(entrada.rodada).toBe(1);
        expect(ausente).toEqual({ arquivo: copia(1), estado: 'ausente', sha256: SHA(TEXTO(1)), porque: 'texto' });
        expect(existsSync(copia(1))).toBe(false);
        const frase = fraseDaCopia(ausente, { peca: PECA, rodada: 1, raiz: area });
        expect(frase).toBe(`AVISO: a cópia da receita da rodada 1 de '${PECA}' não está na pasta (recebido: ${PECA}/receita-01.js não existe; esperado o arquivo que o registro da rodada grava), `
          + `e a receita atual é outra versão que a registrada na rodada (${SHA(TEXTO(1))}). A decisão foi gravada, e a geometria julgada nessa rodada não foi refeita. `
          + `Se a versão existir no git, recupere-a com \`git log --oneline -- ${PECA}/receita-01.js\` e \`git show <commit>:${PECA}/receita-01.js > ${PECA}/receita-01.js\`.`);
      }
      expect(decisoes().map((d) => d.rodada)).toEqual([1]);
    });

    it('as cópias com decisão têm limite: ficam as das três decididas mais novas, e a mais antiga só sai quando o git a tem igual', () => {
      expect(COPIAS_COM_DECISAO_NA_PASTA).toBe(3);
      const rodadas = [1, 2, 3, 4, 5, 6].map((numero) => ({ numero, veredito: numero === 6 ? null : {} }));
      /* cinco decididas: as três mais novas ficam; a 1 e a 2 ficam enquanto o git não as tem, e saem quando tem */
      expect([...copiasQueFicam(rodadas, [1, 2, 3, 4, 5])].sort()).toEqual([1, 2, 3, 4, 5]);
      expect([...copiasQueFicam(rodadas, [1, 2, 3, 4, 5], { recuperavel: () => true })].sort()).toEqual([3, 4, 5]);
      expect([...copiasQueFicam(rodadas, [1, 2, 3, 4, 5], { recuperavel: (n) => n === 2 })].sort()).toEqual([1, 3, 4, 5]);
      /* a decisão fora de ordem não muda quais são as mais novas, e a última julgada fica mesmo sem decisão */
      expect([...copiasQueFicam(rodadas, [4, 1, 3, 2], { recuperavel: () => true })].sort()).toEqual([2, 3, 4, 5]);
      expect([...copiasQueFicam(rodadas, [1, 2], { limite: 1, recuperavel: () => true })].sort()).toEqual([2, 5]);
      /* na pasta: cinco rodadas decididas e mais uma; com o git tendo as cópias, ficam as três decididas mais novas e a última */
      const gravarCom = (n, recuperavel) => gravarRodada(PECA, { partes: CONFERIDAS, medidas: { passou: true, relatorio: 'ok' }, veredito: veredito(1) }, { pasta: pasta(), receitaTexto: TEXTO(n), agora: () => REGISTRO, recuperavel });
      const consultadas = [];
      for (const n of [1, 2, 3, 4, 5]) { gravarCom(n, () => false); decidirCom({ rodada: n, decisao: DECISAO }, TEXTO(n)); }
      expect([1, 2, 3, 4, 5].map((n) => existsSync(copia(n)))).toEqual([true, true, true, true, true]);
      gravarCom(6, (arquivo) => { consultadas.push(arquivo); return arquivo === copia(1); });
      expect(consultadas).toEqual([copia(1), copia(2)]);
      expect([1, 2, 3, 4, 5, 6].map((n) => existsSync(copia(n)))).toEqual([false, true, true, true, true, true]);
      expect(readFileSync(copia(2), 'utf8')).toBe(TEXTO(2));
    });

    it('a cópia só conta como recuperável quando o último commit do git a tem com o mesmo conteúdo', () => {
      const repo = mkdtempSync(join(area, 'git-'));
      const git = (...args) => spawnSync('git', ['-C', repo, '-c', 'user.name=teste', '-c', 'user.email=teste@exemplo.invalid', '-c', 'commit.gpgsign=false', ...args], { encoding: 'utf8' });
      expect(git('init', '-q').status).toBe(0);
      const arquivo = join(repo, 'receita-01.js');
      expect(estaIgualNoGit(arquivo)).toBe(false);
      writeFileSync(arquivo, TEXTO(1));
      /* fora do git, e depois só no índice: ainda não se recupera */
      expect(estaIgualNoGit(arquivo)).toBe(false);
      git('add', '.');
      expect(estaIgualNoGit(arquivo)).toBe(false);
      expect(git('commit', '-q', '-m', 'cópia').status).toBe(0);
      expect(estaIgualNoGit(arquivo)).toBe(true);
      /* mudada depois do commit: o git tem outra, e esta não sai */
      writeFileSync(arquivo, TEXTO(2));
      expect(estaIgualNoGit(arquivo)).toBe(false);
    });

    it('a cópia da última rodada julgada pelo crítico fica quando a rodada seguinte não tem veredito', () => {
      com(1); com(2); com(3, { julgada: false });
      expect([1, 2, 3].map((n) => existsSync(copia(n)))).toEqual([false, true, true]);
      com(4, { julgada: false });
      expect([1, 2, 3, 4].map((n) => existsSync(copia(n)))).toEqual([false, true, false, true]);
      com(5);
      expect([2, 3, 4, 5].map((n) => existsSync(copia(n)))).toEqual([false, false, false, true]);
    });

    it('com o arquivo das decisões ilegível nenhuma cópia sai, e as que ficam são as decididas e a última julgada', () => {
      com(1); com(2);
      writeFileSync(arquivo(), '{ isto não é JSON', 'utf8');
      com(3);
      expect([1, 2, 3].map((n) => existsSync(copia(n)))).toEqual([false, true, true]);
      const rodadas = [{ numero: 1, veredito: {} }, { numero: 2, veredito: {} }, { numero: 3, veredito: null }, { numero: 4, veredito: null }];
      expect([...copiasQueFicam(rodadas, [1])].sort()).toEqual([1, 2]);
      expect([...copiasQueFicam(rodadas, [])]).toEqual([2]);
      expect([...copiasQueFicam(rodadas, null)].sort()).toEqual([1, 2, 3, 4]);
      expect([...copiasQueFicam([{ numero: 1, veredito: null }], [])]).toEqual([]);
    });

    it('a linha de comando diz onde a cópia da rodada decidida ficou', () => {
      com(1);
      const r = roda(PECA, '--efeito=aceita', '--decisao-da-pessoa', DECISAO, '--rodada', '1');
      expect(r.status).toBe(0);
      expect(r.stdout).toContain(`decisão da pessoa sobre a rodada 1 gravada em`);
      expect(r.stdout).toContain(`a cópia da receita julgada nessa rodada fica guardada em ${join(pasta(), 'receita-01.js')}.`);
      expect(AJUDA).toContain('a cópia da receita\n      dessa rodada (rodadas/receita-NN.js) passa a ficar guardada, e as rodadas seguintes não a apagam (além das 3\n      rodadas decididas mais novas, a cópia mais antiga sai da pasta quando o git a tem igual)');
      expect(AJUDA).toContain('com veredito, confere que o\n      pacote.json da pasta do pacote (a da rodada, ou a de --pacote) mostra a receita medida, no texto e nas partes');
    }, 60000);
  });

  it('nenhuma recusa e nenhuma ajuda da ferramenta traz palavras prontas para a decisão: só o molde', () => {
    rodada();
    decidir({ rodada: 1, decisao: DECISAO });
    const textos = [
      AJUDA,
      readFileSync('tools/modelar/rodada-de-modelagem.mjs', 'utf8'),
      readFileSync('src/autoria/laco-de-modelagem.js', 'utf8'),
      mensagemDe(() => decidir({ rodada: 1, decisao: 'aprovada' })),
      mensagemDe(() => decidir({ rodada: 9, decisao: OUTRA })),
      mensagemDe(() => decidir({ decisao: OUTRA })),
      mensagemDe(() => decidir({ rodada: 1, decisao: OUTRA })),
      mensagemDe(() => lerArgumentos([PECA, '--decisao-da-pessoa'])),
      mensagemDe(() => lerArgumentos([PECA, '--motivo-dos-pontos'])),
      roda(PECA, '--rodada', '1').stderr,
      roda(PECA, '--registrar', 'r.json', '--decisao-da-pessoa', DECISAO).stderr,
    ];
    /* um texto no formato, com data de verdade, é uma decisão pronta para copiar; o molde tem <AAAA-MM-DD> no lugar da data */
    const PRONTA = /["`'][^"`'\n<>]{2,}, \d{4}-\d{2}-\d{2}: [^"`'\n<>]{3,}["`']/;
    for (const texto of textos) {
      expect(typeof texto).toBe('string');
      const semORecebido = texto.replaceAll(JSON.stringify(DECISAO), '<recebido>').replaceAll(JSON.stringify(OUTRA), '<recebido>').replaceAll(DECISAO, '<recebido>');
      expect(PRONTA.exec(semORecebido)?.[0] ?? null).toBeNull();
    }
    for (const texto of textos.slice(3)) expect(texto).toContain(MOLDE);
    expect('Grave com `x --decisao-da-pessoa "a pessoa, 2026-11-26: aprovada, pode seguir" --rodada 3`').toMatch(PRONTA);
  }, 60000);
});

describe('a pasta de teste da linha de comando', () => {
  it('recusa o elo simbólico de fora que aponta para as rodadas reais do acervo', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'rodadas-elo-'));
    try {
      mkdirSync(join(raiz, 'braco-robotico'), { recursive: true });
      symlinkSync(resolve('procedural/pecas/braco-robotico/partes/ombro/rodadas'), join(raiz, 'braco-robotico', 'elo'));
      const r = spawnSync(process.execPath, ['tools/modelar/rodada-de-modelagem.mjs', 'braco-robotico/elo', '--acao'], { encoding: 'utf8', env: { ...process.env, MODELAR_RODADAS_EM_PASTA_DE_TESTE: raiz } });
      expect(r.status).toBe(1);
      expect(r.stderr).toMatch(/esperado uma pasta fora do repositório/);
    } finally { rmSync(raiz, { recursive: true, force: true }); }
  });
});
