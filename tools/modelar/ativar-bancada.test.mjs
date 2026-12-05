/* ativar-bancada.test.mjs — grito do motor é RECUSA, e não decoração no rodapé.
 *
 * O caso real: uma receita com `orientacao` paralela à tangente do loft saiu com
 * "✓ Receita ativada na Bancada com sucesso!", código 0, contagem de corpos
 * tranquilizadora — e a bancada estourou com 11 referências inválidas, sem
 * desenhar nada. A sessão que estava funcionando foi trocada pela que não
 * desenha. Estes testes prendem as quatro coisas erradas de uma vez: o veredito,
 * o código de saída, o arquivo de sessão e a ordem da mensagem.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, utimesSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { IDADE_DA_SESSAO_ABANDONADA_MS, arquivoDoNeutroDaSessao, ativarReceitaBancada, limitarPastaDasPartes, varrerSessoesAbandonadas } from './ativar-bancada.mjs';
import { chavesDaCabeca, dividirNeutro } from '../../src/bancada/sessao/neutro-por-partes.js';
import { impressaoDaReceita, lerNeutroEmTexto } from '../../procedural/nucleo/planejador/neutro-em-texto.js';
import { PASTA_DO_CACHE } from './entrada-de-medida.mjs';
import { pecasDoAcervo } from './guardas/guarda-acervo.mjs';
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AQUI, '../..');
const ATIVAR = join(AQUI, 'ativar-bancada.mjs');
const PECAS = join(REPO, 'procedural/pecas');

/* A receita precisa morar dentro do repositório para o importador enxergá-la —
 * mas NÃO em `procedural/pecas/`. Escrever ali punha fixtures de
 * teste dentro do acervo real durante a execução, e `descrever-peca.mjs` monta
 * `PECAS_DISPONIVEIS` lendo essa pasta NO MOMENTO DO IMPORT. Com os arquivos de
 * teste rodando em paralelo, `tools/mcp/mcp.test.mjs` podia enxergar uma peça
 * `_teste-*` que só existe por alguns milissegundos: falha que não se reproduz
 * sozinha, e que some quando alguém vai investigar.
 *
 * Pasta própria dentro de `tmp/`, criada e removida por execução. O resolvedor
 * de receita aceita caminho relativo à raiz, então o alvo continua endereçável
 * do mesmo jeito, e o acervo nunca é tocado. */
/* `tmp/` não é versionado, então num clone novo ele não existe e o `mkdtemp`
   falhava com ENOENT antes de qualquer teste rodar — verde na máquina de quem
   já tinha a pasta, vermelho no CI. Criar aqui é a única forma de o teste não
   depender do que sobrou de execuções anteriores. */
mkdirSync(join(REPO, 'tmp'), { recursive: true });
const AREA = mkdtempSync(join(REPO, 'tmp', 'teste-ativar-bancada-'));
/* A sessão de teste é gravada AQUI, não no `public/sessao-ativa.json` do
   repositório: o arquivo real diz qual peça está na bancada de quem está
   trabalhando, e teste não desmonta o trabalho de ninguém. */
const AREA_SESSAO = mkdtempSync(join(tmpdir(), 'modelar-sessao-teste-'));
const SESSAO = join(AREA_SESSAO, 'public/sessao-ativa.json');
/* e o cache por prefixo também: a ativação não grava no `tmp/cache-por-prefixo/` do repositório */
const PASTA_PREFIXO = join(AREA_SESSAO, 'cache-por-prefixo');
const temporarias = [];
function receitaTemporaria(nome, corpo) {
  const caminho = join(AREA, `_teste-${nome}.js`);
  writeFileSync(caminho, corpo, 'utf8');
  temporarias.push(caminho);
  return caminho.slice(REPO.length + 1).replace(/\\/g, '/');
}

function ativar(relativo) {
  try {
    const saida = execFileSync('node', [ATIVAR, `--peca=${relativo}`, `--raiz-sessao=${AREA_SESSAO}`, `--pasta-do-cache-por-prefixo=${PASTA_PREFIXO}`], {
      cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { codigo: 0, saida, erro: '' };
  } catch (falha) {
    return { codigo: falha.status ?? 1, saida: falha.stdout ?? '', erro: falha.stderr ?? '' };
  }
}

const BOA = `export const receita = {
  meta: { nome: 'Fixture Boa', versao: '1.0.0' },
  MATERIAIS: { aco: { cor: '#2b2f33', metalicidade: 0.72, aspereza: 0.44 } },
  PASSOS: [
    ['cubo', { origemId: 1, larg: 0.1, alt: 0.1, prof: 0.1 }],
    ['parte', { nome: 'bloco', sel: { origem: { op: 'cubo', id: 1 } } }],
    ['material', { usa: 'aco', sel: { grupo: 'bloco' } }],
  ],
};
`;

/* O defeito exato do caso real: caminho em X com referência em X. */
const QUEBRADA = `export const receita = {
  meta: { nome: 'Fixture Quebrada', versao: '1.0.0' },
  MATERIAIS: { aco: { cor: '#2b2f33', metalicidade: 0.72, aspereza: 0.44 } },
  PASSOS: [
    ['cubo', { origemId: 1, larg: 0.1, alt: 0.1, prof: 0.1 }],
    ['loft', { origemId: 2, lados: 8, orientacao: [1, 0, 0], secoes: [
      { pos: [0, 0, 0], raio: 0.01 },
      { pos: [0.1, 0, 0], raio: 0.01 },
    ] }],
    ['parte', { nome: 'bloco', sel: { origem: { op: 'cubo', id: 1 } } }],
    ['parte', { nome: 'fita', sel: { origem: { op: 'loft', id: 2 } } }],
    ['material', { usa: 'aco', sel: { grupo: 'bloco' } }],
  ],
};
`;

afterAll(() => {
  for (const caminho of temporarias) rmSync(caminho, { force: true });
  rmSync(AREA, { recursive: true, force: true });
  try { for (const f of readdirSync(PASTA_DO_CACHE)) if (f.startsWith('_teste-cache-')) rmSync(join(PASTA_DO_CACHE, f), { force: true }); } catch { /* sem pasta, nada a limpar */ }
  rmSync(AREA_SESSAO, { recursive: true, force: true });
});

describe('ativar-bancada: grito do motor é recusa', () => {
  it('ativa e escreve a sessão quando a receita é boa', () => {
    const resultado = ativar(receitaTemporaria('boa', BOA));
    expect(resultado.codigo).toBe(0);
    expect(resultado.saida).toContain('✓');
    expect(existsSync(SESSAO)).toBe(true);
    const payload = JSON.parse(readFileSync(SESSAO, 'utf8'));
    expect(payload.alvo.nome).toBe('Fixture Boa');
    /* Ativar não declara intenção: o checklist do painel é de ciclo de
       modelagem, e enchê-lo com os nomes das partes repetia a lista de
       Componentes marcando como pendente o que já está na cena. */
    expect(payload.intencaoIA.checklist).toEqual([]);
    expect(payload.referencias.criterios[0]).toEqual({
      texto: 'Sem faces órfãs',
      status: 'aprovado',
    });
  });

  it('RECUSA e sai com código 1 quando o motor grita', () => {
    const resultado = ativar(receitaTemporaria('quebrada', QUEBRADA));
    expect(resultado.codigo).toBe(1);
    expect(resultado.erro).toContain('NÃO ativada');
    /* Nunca as duas coisas: dizer que recusou e escrever ✓ no mesmo relato. */
    expect(resultado.saida).not.toContain('✓');
  });

  it('PRESERVA a sessão anterior em vez de trocá-la por uma que não desenha', () => {
    ativar(receitaTemporaria('boa2', BOA));
    const antes = readFileSync(SESSAO, 'utf8');
    ativar(receitaTemporaria('quebrada2', QUEBRADA));
    expect(readFileSync(SESSAO, 'utf8')).toBe(antes);
  });

  it('nomeia o passo e o motivo, para o autor não ter de adivinhar', () => {
    const { erro } = ativar(receitaTemporaria('quebrada3', QUEBRADA));
    expect(erro).toMatch(/passo \d+ \(loft\)/);
    expect(erro).toContain('paralela à tangente');
  });

  /* Nome curto só tem sentido contra o ACERVO: é o resolvedor procurando em
     `procedural/{pecas,maquinas}/`. Uma fixture temporária mora
     fora dessas pastas de propósito — usá-la aqui provaria o resolvedor com a
     pasta errada. Por isso o caso do nome curto usa peça real, e o caso do
     caminho, logo abaixo, usa a fixture.

     A peça é LIDA do acervo, e não escrita aqui: escrever no acervo durante o
     teste é o que o comentário do topo recusa, e nomear uma peça faz este caso
     morrer junto com ela. Quando o acervo está sem peça — estado que
     `guarda:acervo` só aceita declarado —, não existe nome curto para resolver
     e o caso não tem sujeito; ele volta sozinho com a próxima peça. */
  const [PECA_DO_ACERVO] = pecasDoAcervo();
  it.skipIf(!PECA_DO_ACERVO)('aceita argumento posicional com nome curto de peça do acervo', () => {
    const proc = execFileSync('node', [ATIVAR, PECA_DO_ACERVO, `--raiz-sessao=${AREA_SESSAO}`, `--pasta-do-cache-por-prefixo=${PASTA_PREFIXO}`], {
      cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    });
    expect(proc).toContain('✓');
    /* O id sai do caminho da receita, e a parte de um objeto mora em
       `<objeto>/partes/<parte>`: compara-se com o caminho resolvido, e não com
       o nome curto. */
    const semExtensao = relative(REPO, resolverCaminhoReceita(PECA_DO_ACERVO)).replace(/\.js$/, '');
    expect(JSON.parse(readFileSync(SESSAO, 'utf8')).alvo.id).toContain(semExtensao.replace(/[\\/]/g, '-'));
  });

  it('aceita argumento posicional com caminho relativo à raiz', () => {
    const caminho = receitaTemporaria('posicional', BOA);
    const proc = execFileSync('node', [ATIVAR, caminho, `--raiz-sessao=${AREA_SESSAO}`, `--pasta-do-cache-por-prefixo=${PASTA_PREFIXO}`], {
      cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    });
    expect(proc).toContain('✓');
    expect(JSON.parse(readFileSync(SESSAO, 'utf8')).alvo.nome).toBe('Fixture Boa');
  });
});

describe('perfil não vaza entre ativações no mesmo processo', () => {
  /* O importador guarda o módulo por URL, então o objeto da receita é o mesmo
     entre chamadas. Enquanto o perfil era escrito nele, ativar com perfil e
     depois sem perfil devolvia o perfil da chamada anterior — invisível numa
     CLI, que morre a cada execução, e permanente no servidor MCP, que não. */
  it('ativa com perfil e depois sem perfil, e a segunda não herda a primeira', async () => {
    /* Entrada mínima: só precisa de PARAMS.perfil, que é o único campo que
       `ativar-bancada.mjs` lê para decidir o perfil quando nenhum é passado. */
    const COM_PERFIL = `export const receita = {
  meta: { nome: 'Fixture Perfil', versao: '1.0.0' },
  PARAMS: { perfil: 'jogo' },
  MATERIAIS: { aco: { cor: '#2b2f33', metalicidade: 0.72, aspereza: 0.44 } },
  PASSOS: [
    ['cubo', { origemId: 1, larg: 0.1, alt: 0.1, prof: 0.1 }],
    ['parte', { nome: 'bloco', sel: { origem: { op: 'cubo', id: 1 } } }],
    ['material', { usa: 'aco', sel: { grupo: 'bloco' } }],
  ],
};
`;
    const alvo = receitaTemporaria('perfil', COM_PERFIL);
    const comPerfil = await ativarReceitaBancada({ alvo, perfil: 'marcenaria', raizSessao: AREA_SESSAO, pastaDoCachePorPrefixo: PASTA_PREFIXO });
    expect(comPerfil.payload.alvo.perfil).toBe('marcenaria');

    const semPerfil = await ativarReceitaBancada({ alvo, raizSessao: AREA_SESSAO, pastaDoCachePorPrefixo: PASTA_PREFIXO });
    expect(semPerfil.payload.alvo.perfil).not.toBe('marcenaria');
  });
});

describe('a sessão própria de uma captura', () => {
  /* A bancada lê a peça de `sessao-ativa.json`, um arquivo só por repositório. Duas capturas de peças diferentes ao mesmo tempo se
     pisavam, e a imagem de uma saía com a peça da outra. Com `arquivoDaSessao` a ativação grava só no arquivo pedido. */
  const OUTRA = BOA.replace('Fixture Boa', 'Fixture Do Trabalho');

  it('grava a peça só no arquivo pedido, e a sessão ativa de quem trabalha fica como estava', async () => {
    await ativarReceitaBancada({ alvo: receitaTemporaria('trabalho', OUTRA), raizSessao: AREA_SESSAO, pastaDoCachePorPrefixo: PASTA_PREFIXO });
    const antesPublica = readFileSync(SESSAO, 'utf8');
    const antesRaiz = readFileSync(join(AREA_SESSAO, 'sessao-ativa.json'), 'utf8');

    const propria = join(AREA_SESSAO, 'sessoes', 'captura-1.json');
    const r = await ativarReceitaBancada({ alvo: receitaTemporaria('captura', BOA), raizSessao: AREA_SESSAO, pastaDoCachePorPrefixo: PASTA_PREFIXO, arquivoDaSessao: propria });

    expect(r.arquivoDaSessao).toBe(propria);
    expect(JSON.parse(readFileSync(propria, 'utf8')).alvo.nome).toBe('Fixture Boa');
    expect(readFileSync(SESSAO, 'utf8')).toBe(antesPublica);
    expect(readFileSync(join(AREA_SESSAO, 'sessao-ativa.json'), 'utf8')).toBe(antesRaiz);
    expect(JSON.parse(antesPublica).alvo.nome).toBe('Fixture Do Trabalho');
  });

  it('duas sessões próprias de peças diferentes convivem, cada uma com a peça dela', async () => {
    const a = join(AREA_SESSAO, 'sessoes', 'a.json');
    const b = join(AREA_SESSAO, 'sessoes', 'b.json');
    await Promise.all([
      ativarReceitaBancada({ alvo: receitaTemporaria('par-a', BOA), raizSessao: AREA_SESSAO, pastaDoCachePorPrefixo: PASTA_PREFIXO, arquivoDaSessao: a }),
      ativarReceitaBancada({ alvo: receitaTemporaria('par-b', OUTRA), raizSessao: AREA_SESSAO, pastaDoCachePorPrefixo: PASTA_PREFIXO, arquivoDaSessao: b }),
    ]);
    expect(JSON.parse(readFileSync(a, 'utf8')).alvo.nome).toBe('Fixture Boa');
    expect(JSON.parse(readFileSync(b, 'utf8')).alvo.nome).toBe('Fixture Do Trabalho');
  });

  it('sem o arquivo próprio nada muda: grava a sessão ativa, a pública e a da raiz', async () => {
    const r = await ativarReceitaBancada({ alvo: receitaTemporaria('padrao', BOA), raizSessao: AREA_SESSAO, pastaDoCachePorPrefixo: PASTA_PREFIXO });
    expect(r.arquivoDaSessao).toBeNull();
    expect(JSON.parse(readFileSync(SESSAO, 'utf8')).alvo.nome).toBe('Fixture Boa');
    expect(JSON.parse(readFileSync(join(AREA_SESSAO, 'sessao-ativa.json'), 'utf8')).alvo.nome).toBe('Fixture Boa');
  });
});

describe('ativar-bancada: a execução da receita vem do cache quando nada mudou', () => {
  const sessao = join(AREA_SESSAO, 'sessoes', 'cache.json');
  const ativarDe = (alvo, extra = {}) => ativarReceitaBancada({ alvo, raizSessao: AREA_SESSAO, pastaDoCachePorPrefixo: PASTA_PREFIXO, arquivoDaSessao: sessao, ...extra });

  it('não executa a receita na segunda vez, executa quando ela muda, com --sem-cache e com perfil', async () => {
    const alvo = receitaTemporaria('cache-a', BOA);
    const primeira = await ativarDe(alvo);
    const segunda = await ativarDe(alvo);
    expect(primeira.doCache).toBe(false);
    expect(segunda.doCache).toBe(true);
    /* o que se grava na sessão é o mesmo, venha a execução do cache ou não */
    expect(segunda.partesNomes).toEqual(primeira.partesNomes);
    expect(segunda.payload.referencias.criterios).toEqual(primeira.payload.referencias.criterios);
    expect((await ativarDe(alvo, { cache: false })).doCache).toBe(false);
    expect((await ativarDe(alvo, { perfil: 'marcenaria' })).doCache).toBe(false);
    /* a receita mudou: outra execução */
    writeFileSync(resolve(REPO, alvo), BOA.replace('Fixture Boa', 'Fixture Mudada').replace('larg: 0.1', 'larg: 0.2'), 'utf8');
    const mudada = await ativarDe(alvo);
    expect(mudada.doCache).toBe(false);
    expect(mudada.nomeAlvo).toBe('Fixture Mudada');
    expect((await ativarDe(alvo)).doCache).toBe(true);
  });
});

describe('ativar-bancada: o cache por prefixo e --sem-cache', () => {
  const sessao = join(AREA_SESSAO, 'sessoes', 'prefixo.json');
  const guardados = (pasta) => (existsSync(pasta) ? readdirSync(pasta).filter((n) => n.includes('-ponto-')) : []);

  it('guarda pontos na pasta pedida, e com cache e cachePorPrefixo desligados (--sem-cache) não toca nela', async () => {
    const alvo = receitaTemporaria('prefixo', BOA);
    const pasta = mkdtempSync(join(tmpdir(), 'prefixo-'));
    try {
      await ativarReceitaBancada({ alvo, raizSessao: AREA_SESSAO, arquivoDaSessao: sessao, cache: false, cachePorPrefixo: false, pastaDoCachePorPrefixo: pasta });
      expect(existsSync(pasta) ? readdirSync(pasta) : []).toEqual([]);
      await ativarReceitaBancada({ alvo, raizSessao: AREA_SESSAO, arquivoDaSessao: sessao, cache: false, pastaDoCachePorPrefixo: pasta });
      expect(guardados(pasta).length).toBeGreaterThan(0);
    } finally {
      rmSync(pasta, { recursive: true, force: true });
    }
  });
});

describe('ativar-bancada: o neutro ao lado da sessão', () => {
  const sessao = join(AREA_SESSAO, 'sessoes', 'neutro.json');
  const ativarNeutro = (alvo, extra = {}) => ativarReceitaBancada({ alvo, raizSessao: AREA_SESSAO, arquivoDaSessao: sessao, pastaDoCachePorPrefixo: PASTA_PREFIXO, ...extra });

  it('grava o neutro com a impressão da receita da sessão, e a página pode conferi-la', async () => {
    const r = await ativarNeutro(receitaTemporaria('neutro-a', BOA));
    expect(r.avisos).toEqual([]);
    const lido = lerNeutroEmTexto(readFileSync(arquivoDoNeutroDaSessao(sessao), 'utf8'));
    const naSessao = JSON.parse(readFileSync(sessao, 'utf8'));
    expect(lido.impressao).toBe(impressaoDaReceita(naSessao.receita));
    expect(naSessao.neutro.arquivo).toMatch(/neutro\.neutro\.json$/);
  });

  it('a falha de gravação do neutro vira aviso, tira o neutro velho de ao lado e deixa a sessão sem o campo `neutro`', async () => {
    const alvo = receitaTemporaria('neutro-b', BOA);
    await ativarNeutro(alvo);
    expect(existsSync(arquivoDoNeutroDaSessao(sessao))).toBe(true);
    /* uma pasta no lugar do arquivo do neutro faz a troca do arquivo parcial falhar */
    const outra = join(AREA_SESSAO, 'sessoes', 'bloqueada.json');
    mkdirSync(arquivoDoNeutroDaSessao(outra), { recursive: true });
    const r = await ativarNeutro(alvo, { arquivoDaSessao: outra });
    expect(r.avisos).toHaveLength(1);
    expect(r.avisos[0]).toMatch(/o neutro não foi gravado ao lado da sessão/);
    expect(JSON.parse(readFileSync(outra, 'utf8')).neutro).toBeUndefined();
    expect(r.payload.neutro).toBeUndefined();
  });

  it('defeito plantado: a ativação por partes deixa a pasta das partes no teto, com as partes da cabeça que acabou de gravar', async () => {
    const pasta = join(AREA_SESSAO, 'sessoes-teto');
    rmSync(pasta, { recursive: true, force: true });
    const daSessao = join(pasta, 'viva.json');
    const ativar = (alvo) => ativarNeutro(alvo, { arquivoDaSessao: daSessao, neutroPorPartes: true, tetoDaPastaDasPartes: 1 });
    await ativar(receitaTemporaria('teto-a', BOA));
    const primeiras = readdirSync(join(pasta, 'partes')).sort();
    await ativar(receitaTemporaria('teto-b', BOA.replace("larg: 0.1", "larg: 0.2")));
    const segundas = readdirSync(join(pasta, 'partes')).sort();
    /* só as da cabeça viva ficam: as da versão anterior saíram, mesmo recentes */
    const citadas = JSON.parse(readFileSync(daSessao, 'utf8')).neutro;
    expect(citadas.formato).toBe('mecanifica.neutro-por-partes@1');
    const daCabeca = [...new Set(chavesDaCabeca(readFileSync(join(AREA_SESSAO, citadas.arquivo))))].map((k) => `${k}.bin`).sort();
    expect(segundas).toEqual(daCabeca);
    expect(primeiras.filter((n) => !segundas.includes(n)).length).toBeGreaterThan(0);
    rmSync(pasta, { recursive: true, force: true });
  });

  it('o arquivo da sessão que não termina em .json não tem neutro ao lado: a função recusa, e a ativação avisa e segue', async () => {
    expect(arquivoDoNeutroDaSessao('/x/s.json')).toBe('/x/s.neutro.json');
    expect(() => arquivoDoNeutroDaSessao('/x/s.txt')).toThrow(/.json/);
    expect(() => arquivoDoNeutroDaSessao('/x/s')).toThrow(/.json/);
    expect(() => arquivoDoNeutroDaSessao('/x/s.neutro.json')).toThrow(/.json/);
    const semExtensao = join(AREA_SESSAO, 'sessoes', 'sem-extensao');
    const r = await ativarNeutro(receitaTemporaria('neutro-c', BOA), { arquivoDaSessao: semExtensao });
    expect(r.avisos).toHaveLength(1);
    expect(JSON.parse(readFileSync(semExtensao, 'utf8')).alvo.nome).toBe('Fixture Boa');
  });

  it('a varredura apaga a sessão e o neutro velhos de uma captura morta, e deixa os recentes e os que estão em uso', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'varredura-'));
    try {
      const antigo = (Date.now() - IDADE_DA_SESSAO_ABANDONADA_MS - 3_600_000) / 1000;
      const gravar = (nome, velho) => { const f = join(pasta, nome); writeFileSync(f, '{}'); if (velho) utimesSync(f, antigo, antigo); return f; };
      gravar('morta.json', true); gravar('morta.neutro.json', true);
      gravar('recente.json', false); gravar('recente.neutro.json', false);
      const emUso = gravar('em-uso.json', true); gravar('em-uso.neutro.json', true);
      const apagados = varrerSessoesAbandonadas(pasta, { emUso: [emUso] });
      expect(apagados.sort()).toEqual(['morta.json', 'morta.neutro.json']);
      expect(readdirSync(pasta).sort()).toEqual(['em-uso.json', 'em-uso.neutro.json', 'recente.json', 'recente.neutro.json']);
      expect(varrerSessoesAbandonadas(join(pasta, 'nao-existe'))).toEqual([]);
    } finally {
      rmSync(pasta, { recursive: true, force: true });
    }
  });

  /* a cabeça de verdade, que cita as partes `chaves` */
  const cabecaQueCita = (chaves) => dividirNeutro({ V: new Map([[1, [0, 0, 0]]]), F: new Map() }).cabeca(chaves, []);

  it('defeito plantado: a pasta das partes volta ao teto tirando as de uso mais antigo, e nunca as que a cabeça de uma sessão viva cita', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'teto-das-partes-'));
    try {
      mkdirSync(join(pasta, 'partes'));
      const parte = (chave, minutosAtras) => {
        const f = join(pasta, 'partes', `${chave}.bin`);
        writeFileSync(f, Buffer.alloc(1000));
        const t = (Date.now() - minutosAtras * 60_000) / 1000;
        utimesSync(f, t, t);
      };
      /* a mais antiga é a da sessão viva; depois, duas soltas, e a mais nova */
      parte('viva', 50); parte('velha', 40); parte('media', 30); parte('nova', 1);
      writeFileSync(join(pasta, 'residente.json'), '{}');
      writeFileSync(join(pasta, 'residente.neutro.bin'), cabecaQueCita(['viva']));
      expect(limitarPastaDasPartes(pasta, { teto: 10_000 })).toEqual([]);
      expect(limitarPastaDasPartes(pasta, { teto: 2_500 })).toEqual(['partes/velha.bin', 'partes/media.bin']);
      expect(readdirSync(join(pasta, 'partes')).sort()).toEqual(['nova.bin', 'viva.bin']);
      /* acima do teto só com a citada, ela fica */
      expect(limitarPastaDasPartes(pasta, { teto: 500 })).toEqual(['partes/nova.bin']);
      expect(readdirSync(join(pasta, 'partes'))).toEqual(['viva.bin']);
    } finally {
      rmSync(pasta, { recursive: true, force: true });
    }
  });

  it('defeito plantado: a varredura tira a cabeça e o neutro órfãos, e a parte velha que uma cabeça viva cita fica', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'orfaos-'));
    try {
      mkdirSync(join(pasta, 'partes'));
      const vinteMinutos = (Date.now() - 20 * 60_000) / 1000;
      const muitoAntigo = (Date.now() - IDADE_DA_SESSAO_ABANDONADA_MS - 3_600_000) / 1000;
      const gravar = (nome, dado, quando = null) => { const f = join(pasta, nome); writeFileSync(f, dado); if (quando) utimesSync(f, quando, quando); return f; };
      gravar('fechada.neutro.bin', cabecaQueCita(['solta']), vinteMinutos);
      gravar('fechada2.neutro.json', '{}', vinteMinutos);
      /* a cabeça recém-gravada, cuja sessão a ativação ainda vai gravar, fica */
      gravar('gravando.neutro.bin', cabecaQueCita(['nova']));
      const viva = gravar('viva.json', '{}');
      gravar('viva.neutro.bin', cabecaQueCita(['antiga-da-viva']), vinteMinutos);
      gravar('partes/antiga-da-viva.bin', 'x', muitoAntigo);
      gravar('partes/solta.bin', 'x', muitoAntigo);
      const apagados = varrerSessoesAbandonadas(pasta, { emUso: [viva] });
      expect(apagados.sort()).toEqual(['fechada.neutro.bin', 'fechada2.neutro.json', 'partes/solta.bin']);
      expect(readdirSync(pasta).sort()).toEqual(['gravando.neutro.bin', 'partes', 'viva.json', 'viva.neutro.bin']);
      expect(readdirSync(join(pasta, 'partes'))).toEqual(['antiga-da-viva.bin']);
    } finally {
      rmSync(pasta, { recursive: true, force: true });
    }
  });
});

/* OS PASSOS LIDOS UMA VEZ POR PROCESSO. A receita do acervo gera os passos a cada leitura de `PASSOS` (`get PASSOS() { return
   gerarPassos(this.PARAMS); }`), e na lataria do carro cada leitura levava de 12 a 22 s: a abertura da bancada lia cinco vezes e a guarda
   do acervo onze (análise do custo das rodadas do carro, 2026-11-30). A receita de ensaio conta as próprias leituras num contador global,
   por rótulo, e os testes prendem uma leitura por processo na ativação e na guarda. */
describe('os passos da receita lidos uma vez por processo', () => {
  const leituras = (rotulo) => globalThis.__leiturasDosPassos?.[rotulo] ?? 0;
  const CONTADA = (rotulo) => `const PARAMS = { lado: 0.4 };
function gerarPassos(p) {
  const contador = (globalThis.__leiturasDosPassos ??= {});
  contador['${rotulo}'] = (contador['${rotulo}'] ?? 0) + 1;
  return [
    ['cubo', { origemId: 1, larg: p.lado, alt: p.lado, prof: p.lado }],
    ['parte', { nome: 'bloco', sel: { origem: { op: 'cubo', id: 1 } } }],
    ['material', { usa: 'aco', sel: { grupo: 'bloco' } }],
  ];
}
export default {
  meta: { nome: 'Fixture Contada', versao: '1.0.0' },
  MATERIAIS: { aco: { cor: '#2b2f33', metalicidade: 0.72, aspereza: 0.44 } },
  PLANO: {
    objeto: 'bloco de ensaio que conta as leituras dos passos',
    referencias: ['docs/modelar/usar/REFERENCIA-E-CRITICA-VISUAL.md'],
    escala: { medida: 'lado do cubo', milimetros: 400 },
    partes: [{ nome: 'bloco', forma: 'cubo de quatrocentos milimetros de lado', tecnica: 'cubo' }],
    criteriosDeReprovacao: ['bloco com outro lado'],
  },
  PARAMS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
`;

  it('a ativação lê os passos uma vez, executando ou lendo do cache, e a segunda ativação no mesmo processo não lê de novo', async () => {
    const sessao = join(AREA_SESSAO, 'sessoes', 'contada.json');
    const alvo = receitaTemporaria('contada-ativar', CONTADA('ativar'));
    const primeira = await ativarReceitaBancada({ alvo, raizSessao: AREA_SESSAO, pastaDoCachePorPrefixo: PASTA_PREFIXO, arquivoDaSessao: sessao });
    expect(primeira.doCache).toBe(false);
    expect(primeira.avisos).toEqual([]);
    expect(leituras('ativar')).toBe(1);
    const segunda = await ativarReceitaBancada({ alvo, raizSessao: AREA_SESSAO, pastaDoCachePorPrefixo: PASTA_PREFIXO, arquivoDaSessao: sessao });
    expect(segunda.doCache).toBe(true);
    expect(leituras('ativar')).toBe(1);
    /* a sessão leva os passos como dado, e a impressão do neutro é a da receita da sessão */
    const naSessao = JSON.parse(readFileSync(sessao, 'utf8'));
    expect(naSessao.receita.PASSOS).toHaveLength(3);
    expect(lerNeutroEmTexto(readFileSync(arquivoDoNeutroDaSessao(sessao), 'utf8')).impressao).toBe(impressaoDaReceita(naSessao.receita));
  });

  it('a guarda do acervo, com o descrever e a execução dele, lê os passos uma vez', async () => {
    const pasta = join(AREA, '_teste-contada-guarda');
    mkdirSync(pasta, { recursive: true });
    writeFileSync(join(pasta, 'receita.js'), CONTADA('guarda'), 'utf8');
    const { conferirPeca } = await import('./guardas/guarda-acervo.mjs');
    const r = await conferirPeca(relative(REPO, pasta).replace(/\\/g, '/'));
    expect(r.reprovadas).toEqual([]);
    expect(leituras('guarda')).toBe(1);
  }, 60_000);

  it('a receita lida guarda o descritor do original, sai igual em JSON e gera de novo quando PARAMS muda', async () => {
    const { importarReceita, receitaDoModulo, receitaLida } = await import('./importar-receita.mjs');
    const { receitaComParams } = await import('./entrada-de-medida.mjs');
    const alvo = receitaTemporaria('contada-lida', CONTADA('lida'));
    const modulo = await importarReceita(resolve(REPO, alvo));
    /* só quem pede a leitura única a recebe; depois do pedido, `receitaDoModulo` devolve a cópia lida (é como o descrever da guarda a recebe) */
    expect(receitaDoModulo(modulo)).toBe(modulo.default);
    const lida = receitaLida(modulo.default);
    expect(receitaDoModulo(modulo)).toBe(lida);
    expect(receitaLida(lida)).toBe(lida);
    expect(typeof Object.getOwnPropertyDescriptor(modulo.default, 'PASSOS').get).toBe('function');
    expect(typeof Object.getOwnPropertyDescriptor(lida, 'PASSOS').get).toBe('function');
    expect(Object.keys(lida)).toEqual(Object.keys(modulo.default));
    expect(JSON.stringify(lida)).toBe(JSON.stringify(modulo.default));
    const lidasAntes = leituras('lida');
    expect(lida.PASSOS).toBe(lida.PASSOS);
    expect(leituras('lida')).toBe(lidasAntes);
    /* a cópia com outra tabela gera os passos dela, uma vez, e a original continua com os seus */
    const variante = receitaComParams(lida, { lado: 0.2 });
    expect(variante.PASSOS[0][1].larg).toBe(0.2);
    expect(variante.PASSOS).toBe(variante.PASSOS);
    expect(lida.PASSOS[0][1].larg).toBe(0.4);
    expect(leituras('lida')).toBe(lidasAntes + 1);
    /* a tabela mudada no lugar também gera de novo */
    variante.PARAMS.lado = 0.3;
    expect(variante.PASSOS[0][1].larg).toBe(0.3);
    expect(leituras('lida')).toBe(lidasAntes + 2);
    /* receita sem getter (passos como lista) volta como está */
    const fixa = { PASSOS: [] };
    expect(receitaLida(fixa)).toBe(fixa);
  });
});

/* A LEITURA ÚNICA NÃO VALE ONDE OS PASSOS DEPENDEM DO ESTADO DA REDE. O getter dos passos da chapa monta a rede por `gaiolaPorRede`, que lê
   o estado de `procedural/nucleo/gaiola-captura.js`: a captura das gaiolas, a fixação das divisões (o alisamento) e as alterações de
   teste (os vincos). Com a cópia lida entregue a toda ferramenta, os vincos e o alisamento releram os passos velhos dentro desses
   contextos, e a conferência do vinco passou sem conferir (revisão adversarial da fatia 4, 2026-11-30). */
describe('a leitura única e o estado da rede', () => {
  const nota = (k) => ((k * 7 + 3) % 11) / 11 - 0.5;
  const reta = (altura, x0, z0, x1, z1, n) => Array.from({ length: n + 1 }, (_, k) => {
    const t = k / n; const x = x0 + (x1 - x0) * t; const z = z0 + (z1 - z0) * t;
    return [Math.round((x + nota(k + 2) * 0.4) * 100) / 100, Math.round((altura(x, z) + nota(k)) * 100) / 100, z];
  });
  const h = (x) => JSON.stringify(x, (k, v) => (v instanceof Map ? [...v] : v));

  it('a linha de comando dos vincos e do alisamento recebe a receita do módulo, e a cópia lida dá o mesmo vinco que a crua', async () => {
    const { receitaDoModulo, receitaLida } = await import('./importar-receita.mjs');
    const { vincosDasLinhas } = await import('./vincos-das-linhas.mjs');
    const { altura } = await import('../../procedural/nucleo/fixtures/gaiola-por-rede-prova.js');
    const { receitaDeProva } = await import('./fixtures/alisar-rede-prova.js');
    /* o que `principal` de vincos-das-linhas.mjs e de alisar-a-superficie.mjs entrega: `receitaDoModulo` do módulo importado */
    const doModulo = receitaDeProva({ dobra: true }).receita;
    expect(receitaDoModulo({ default: doModulo })).toBe(doModulo);
    const linhas = { polilinhas_3d: [{ pontos_mm: reta(altura, 40, 250, 960, 250, 230), angulo_graus: 10 }] };
    const vinco = (receita) => vincosDasLinhas(receita, linhas).superficies[0].vincos[0];
    const crua = vinco(receitaDeProva({ dobra: true }).receita);
    const lida = vinco(receitaLida(receitaDeProva({ dobra: true }).receita));
    expect(crua.comVinco.diedroGraus.mediana).toBeGreaterThan(1);
    expect(h(lida)).toBe(h(crua));
  }, 30_000);

  it('a cópia lida gera os passos de novo com as divisões fixas e com a tabela mexida, como o alisamento relê', async () => {
    const { receitaLida } = await import('./importar-receita.mjs');
    const { capturarGaiolas, comDivisoesFixas, divisoesDasRedes } = await import('../../procedural/nucleo/gaiola-captura.js');
    const { receitaDeProva } = await import('./fixtures/alisar-rede-prova.js');
    const medir = (receita, TABELA) => {
      const fixas = divisoesDasRedes(capturarGaiolas(() => receita.TOPO).gaiolas);
      const antes = h(receita.PASSOS);
      for (const c of Object.keys(TABELA)) if (Array.isArray(TABELA[c])) TABELA[c] = TABELA[c].map((x) => x * 1.6);
      return { fixas: fixas.size, antes, fixo: h(comDivisoesFixas(fixas, () => receita.PASSOS)), livre: h(receita.PASSOS) };
    };
    const c = receitaDeProva({}); const crua = medir(c.receita, c.TABELA);
    const l = receitaDeProva({}); const lida = medir(receitaLida(l.receita), l.TABELA);
    expect(crua.fixo).not.toBe(crua.livre);
    expect(lida).toEqual(crua);
  });

  it('a captura em volta de uma releitura da cópia lida registra a gaiola, e a alteração de teste muda os passos', async () => {
    const { receitaLida } = await import('./importar-receita.mjs');
    const { capturarGaiolas, comAlteracoesNaRede, redeEmContexto } = await import('../../procedural/nucleo/gaiola-captura.js');
    const { receitaDeProva } = await import('./fixtures/alisar-rede-prova.js');
    const lida = receitaLida(receitaDeProva({ dobra: true }).receita);
    const fora = h(lida.PASSOS);
    expect(redeEmContexto()).toBe(false);
    const captura = capturarGaiolas(() => { expect(redeEmContexto()).toBe(true); return lida.PASSOS; });
    expect(captura.gaiolas.length).toBeGreaterThan(0);
    expect(h(captura.resultado)).toBe(fora);
    const comVinco = capturarGaiolas(() => comAlteracoesNaRede({ vincos: { cintura: 'viva' }, cantos: [] }, () => lida.PASSOS));
    expect(comVinco.gaiolas.length).toBe(captura.gaiolas.length);
    expect(h(comVinco.resultado)).not.toBe(fora);
    expect(h(lida.PASSOS)).toBe(fora);
  });
});
