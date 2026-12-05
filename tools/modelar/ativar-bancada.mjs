/* ativar-bancada.mjs — ativa qualquer peca ou montagem procedural na sessao ativa da bancada 3D. */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { caixasPorParte, portasPublicadas } from '../../src/autoria/descrever-partes.js';
import { executarReceitaGuardada } from './entrada-de-medida.mjs';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { memoriaDoHost } from '../../procedural/nucleo/planejador/armazem-em-pasta.mjs';
import { FORMATO_DO_NEUTRO_EM_TEXTO, impressaoDaReceita, neutroEmTexto } from '../../procedural/nucleo/planejador/neutro-em-texto.js';
import { FORMATO_DO_NEUTRO_POR_PARTES, chavesDaCabeca, dividirNeutro } from '../../src/bancada/sessao/neutro-por-partes.js';

/* O arquivo do neutro executado, ao lado do arquivo da sessão de uma captura: `<sessão sem .json>.neutro.json`. Quem apaga a sessão apaga
   este também. O arquivo da sessão que não termina em `.json` não tem neutro: devolver o próprio nome faria o neutro gravado por cima da
   sessão, e a função recusa. */
export function arquivoDoNeutroDaSessao(arquivoDaSessao) {
  if (typeof arquivoDaSessao !== 'string' || !arquivoDaSessao.endsWith('.json') || arquivoDaSessao.endsWith('.neutro.json')) {
    throw new TypeError(`o arquivo da sessão precisa terminar em .json (e não em .neutro.json) para ter o neutro ao lado: ${JSON.stringify(arquivoDaSessao)}`);
  }
  return `${arquivoDaSessao.slice(0, -'.json'.length)}.neutro.json`;
}

/** A cabeça do neutro por partes ao lado da sessão: `<sessão sem .json>.neutro.bin`. */
export function cabecaDaSessao(arquivoDaSessao) {
  return `${arquivoDoNeutroDaSessao(arquivoDaSessao).slice(0, -'.json'.length)}.bin`;
}

/** A pasta das partes do neutro por partes, uma por pasta de sessões: as partes iguais de duas sessões são o mesmo arquivo. */
export function pastaDasPartesDaSessao(arquivoDaSessao) {
  return join(dirname(arquivoDaSessao), 'partes');
}

/* A sessão e o neutro de uma captura que morreu (Ctrl-C, `kill`, o prazo de quem a chamou) ficam na pasta das sessões: o neutro de um
   furgão passa de megabytes. A varredura apaga o que é mais velho que isto e que este processo não usa; uma captura leva minutos, e as
   horas de folga deixam de fora o arquivo de qualquer sessão em curso, de outro processo inclusive. */
export const IDADE_DA_SESSAO_ABANDONADA_MS = 6 * 3_600_000;
/* o neutro ou a cabeça sem sessão ao lado é de uma captura que fechou sem apagá-lo; a folga cobre a ativação, que grava a cabeça antes da sessão */
const IDADE_DO_ORFAO_MS = 10 * 60_000;

/* O TETO DA PASTA DAS PARTES (plano da reconstrução rápida, a malha por diferença). Cada versão da lataria do carro deixa na pasta umas
   dezenas de megabytes de partes e campos novos, e a varredura pela idade só as tirava depois de seis horas: um laço de modelagem
   enchia o disco antes disso. Passou do teto, saem as partes de uso mais antigo (a data é renovada a cada ativação que as usa), como no
   cache por prefixo, e nunca as que uma cabeça na pasta cita: a da sessão viva do residente ou de uma captura em curso. A página que
   pedir uma parte que outro processo apagou cai para executar a receita (`neutroGravadoDaSessao`, em `carregar-sessao.js`). */
export const TETO_DA_PASTA_DAS_PARTES = 512 * 1024 * 1024;

/* as chaves citadas pelas cabeças na pasta das sessões; a cabeça ilegível não protege nada, e a varredura pela idade a leva */
function chavesCitadas(pasta, nomes) {
  const citadas = new Set();
  for (const nome of nomes) {
    if (!nome.endsWith('.neutro.bin')) continue;
    try { for (const chave of chavesDaCabeca(readFileSync(join(pasta, nome)))) citadas.add(chave); } catch { /* apagada por outro processo, ou de formato velho */ }
  }
  return citadas;
}

/** Tira de `<pasta>/partes` as partes de uso mais antigo até a pasta caber em `teto`, poupando as citadas por uma cabeça. Devolve os nomes apagados. */
export function limitarPastaDasPartes(pasta, { teto = TETO_DA_PASTA_DAS_PARTES } = {}) {
  const apagados = [];
  let nomes = [];
  let daPasta = [];
  try { nomes = readdirSync(pasta); daPasta = readdirSync(join(pasta, 'partes')); } catch { return apagados; }
  const arquivos = [];
  let soma = 0;
  for (const nome of daPasta) {
    try { const s = statSync(join(pasta, 'partes', nome)); arquivos.push({ nome, tamanho: s.size, uso: s.mtimeMs }); soma += s.size; } catch { /* apagada no meio */ }
  }
  if (soma <= teto) return apagados;
  const citadas = chavesCitadas(pasta, nomes);
  arquivos.sort((a, b) => a.uso - b.uso || (a.nome < b.nome ? -1 : 1));
  for (const { nome, tamanho } of arquivos) {
    if (soma <= teto) break;
    if (nome.endsWith('.bin') && citadas.has(nome.slice(0, -'.bin'.length))) continue;
    try { rmSync(join(pasta, 'partes', nome), { force: true }); soma -= tamanho; apagados.push(`partes/${nome}`); } catch { /* outro processo */ }
  }
  return apagados;
}

/**
 * Apaga de `pasta` as sessões, os neutros e as cabeças mais velhos que `idadeMaximaMs` e fora de `emUso`, as cabeças e os neutros sem a
 * sessão deles (os órfãos de uma captura que fechou sem apagá-los), as partes velhas que nenhuma cabeça cita, e o que passar do teto da
 * pasta das partes. Devolve os nomes apagados.
 */
export function varrerSessoesAbandonadas(pasta, { idadeMaximaMs = IDADE_DA_SESSAO_ABANDONADA_MS, emUso = [], agora = Date.now(), teto = TETO_DA_PASTA_DAS_PARTES } = {}) {
  const protegidos = new Set(emUso.flatMap((a) => { try { return [resolve(a), resolve(arquivoDoNeutroDaSessao(a)), resolve(cabecaDaSessao(a))]; } catch { return [resolve(a)]; } }));
  const apagados = [];
  let nomes = [];
  try { nomes = readdirSync(pasta); } catch { return apagados; }
  const presentes = new Set(nomes);
  /* a sessão de uma cabeça ou de um neutro: `x.neutro.bin` e `x.neutro.json` são de `x.json` */
  const sessaoDe = (nome) => (nome.endsWith('.neutro.bin') ? `${nome.slice(0, -'.neutro.bin'.length)}.json` : nome.endsWith('.neutro.json') ? `${nome.slice(0, -'.neutro.json'.length)}.json` : null);
  for (const nome of nomes) {
    if (!nome.endsWith('.json') && !nome.endsWith('.neutro.bin')) continue;
    const arquivo = join(pasta, nome);
    if (protegidos.has(resolve(arquivo))) continue;
    try {
      /* o órfão sai já, salvo o recém-gravado: a ativação grava a cabeça antes da sessão */
      const orfao = sessaoDe(nome) !== null && !presentes.has(sessaoDe(nome)) && agora - statSync(arquivo).mtimeMs > IDADE_DO_ORFAO_MS;
      if (!orfao && agora - statSync(arquivo).mtimeMs <= idadeMaximaMs) continue;
      rmSync(arquivo, { force: true });
      apagados.push(nome);
    } catch { /* outro processo pode tê-lo apagado */ }
  }
  /* as partes saem pela idade (a data é renovada a cada ativação que as usa), menos as que uma cabeça que ficou cita */
  let restantes = [];
  try { restantes = readdirSync(pasta); } catch { /* a pasta sumiu */ }
  const citadas = chavesCitadas(pasta, restantes);
  try {
    for (const nome of readdirSync(join(pasta, 'partes'))) {
      if (nome.endsWith('.bin') && citadas.has(nome.slice(0, -'.bin'.length))) continue;
      const arquivo = join(pasta, 'partes', nome);
      try { if (agora - statSync(arquivo).mtimeMs > idadeMaximaMs) { rmSync(arquivo, { force: true }); apagados.push(`partes/${nome}`); } } catch { /* outro processo pode tê-lo apagado */ }
    }
  } catch { /* sem pasta de partes */ }
  apagados.push(...limitarPastaDasPartes(pasta, { teto }));
  return apagados;
}
import { lerArgumentos } from './argumentos.mjs';
import { importarReceita, receitaLida } from './importar-receita.mjs';
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';
import { iniciarRegistro } from './diario.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO = resolve(HERE, '../..');

export async function ativarReceitaBancada({
  alvo,
  perfil,
  focar,
  modo,
  imagem,
  porta = '5174',
  raiz = REPO,
  /* ONDE a sessão é gravada, separado de ONDE a receita é procurada.
   *
   * Os dois eram o mesmo `raiz`, e por isso todo teste que exercitava esta CLI
   * escrevia no `public/sessao-ativa.json` REAL — o arquivo que diz qual peça
   * está na bancada de quem está trabalhando. Dois arquivos de teste tentaram
   * remediar isso guardando e devolvendo o conteúdo, e não resolve: rodando em
   * paralelo, cada um devolve o que capturou, e vence quem terminar por último.
   * Medido: a sessão saía de `bicicleta-quadro` e voltava como outra peça.
   *
   * Separar os dois deixa o teste apontar a ESCRITA para uma pasta temporária
   * enquanto a BUSCA continua no acervo real, que é o que ele precisa exercitar.
   * Em uso normal os dois continuam iguais, e nada muda. */
  raizSessao = raiz,
  /* A SESSÃO PRÓPRIA DE UMA CAPTURA. A bancada lê a peça de `sessao-ativa.json`, um arquivo só por repositório, e duas capturas
   * headless de peças diferentes no mesmo diretório se pisavam: a segunda a ativar trocava o arquivo, e a página da primeira, que o lê
   * ao subir, mostrava a peça da outra (medido: a imagem de `aviao-motor` saiu com a deriva). Com `arquivoDaSessao` (caminho
   * absoluto) a sessão é gravada só nele, e a página o lê pelo `?sessao=` da URL; `sessao-ativa.json` fica como está, e com ele a peça
   * de quem trabalha na bancada e a de qualquer outra captura. Sem ele nada muda. */
  arquivoDaSessao = null,
  /* A execução da receita em Node é guardada em `tmp/cache-de-medida/` (a mesma das ferramentas de medida, pela assinatura do conteúdo), e a
   * ativação não a refaz quando nada mudou; `cache: false` (`--sem-cache`) executa de novo e regrava. Com `perfil` a receita já não é a do
   * arquivo, e a execução não passa pelo cache. */
  cache = true,
  /* O CACHE POR PREFIXO (plano do cache por passo, fatia 4): a execução que não sai do cache da receita inteira recomeça do estado que
   * o comando anterior guardou para o mesmo prefixo de passos (`tmp/cache-por-prefixo/`). `cachePorPrefixo: false` executa inteira. */
  cachePorPrefixo = true,
  /* a pasta do cache por prefixo; sem ela, `tmp/cache-por-prefixo/` do repositório (os testes apontam para uma pasta temporária) */
  pastaDoCachePorPrefixo = undefined,
  /* O NEUTRO PARA A PÁGINA: com `arquivoDaSessao`, o neutro executado aqui é gravado ao lado da sessão e a página o lê em vez de executar
   * a receita de novo. `estadoParaPagina: false` grava só a sessão, e a página executa. A `raiz` dos dois tem de ser a que a página serve. */
  estadoParaPagina = true,
  /* O NEUTRO POR PARTES (plano da reconstrução rápida, a malha por diferença): com `neutroPorPartes`, o neutro vai à página em arquivos
   * binários por parte, com o nome pelo conteúdo (`src/bancada/sessao/neutro-por-partes.js`), numa pasta `partes/` ao lado da sessão,
   * e a página que fica aberta entre capturas (a abertura compartilhada, o residente) lê só as partes de nome novo. Sem ele, o neutro
   * vai em texto, como sempre. */
  neutroPorPartes = false,
  /* o teto da pasta das partes (os testes passam um pequeno) */
  tetoDaPastaDasPartes = TETO_DA_PASTA_DAS_PARTES,
} = {}) {
  if (!alvo) {
    throw new Error('Informe a receita (ex.: peca-de-prova ou --arquivo=<caminho.js>)');
  }

  const caminhoAbsoluto = resolverCaminhoReceita(alvo, { raiz });
  const caminhoRelativo = relative(raiz, caminhoAbsoluto).replace(/\\/g, '/');

  const modulo = await importarReceita(caminhoAbsoluto);
  /* os passos lidos uma vez (`receitaLida`): a conferência logo abaixo, a execução, a impressão da receita e a sessão leem a mesma lista */
  /* com o cache, os passos gerados vêm de `tmp/cache-de-medida/` enquanto as fontes e a tabela não mudam, sob a assinatura das fontes
     tirada na importação (`chaveDasFontes: true`) */
  const original = receitaLida(modulo.default
    ?? Object.values(modulo).find((v) => v && typeof v === 'object' && Array.isArray(v.PASSOS)), { chaveDasFontes: cache ? true : null, arquivo: caminhoAbsoluto });

  if (!original || !Array.isArray(original.PASSOS)) {
    throw new Error('O módulo não exporta uma receita válida com PASSOS.');
  }

  /* O perfil entra numa CÓPIA, nunca no objeto do módulo.
   *
   * `importarReceita` guarda o módulo por URL, então o objeto devolvido é o
   * MESMO entre chamadas do mesmo processo. Escrever `receita.PARAMS.perfil`
   * ali deixava o perfil grudado: numa CLI ninguém via, porque o processo morre
   * a cada execução, mas o servidor MCP é longo — ativar com
   * `--perfil=marcenaria` e depois sem perfil nenhum devolvia a peça ainda em
   * marcenaria, sem erro e sem aviso, e a segunda chamada relatava o perfil da
   * primeira como se fosse dela.
   *
   * A cópia é rasa e cobre exatamente o que muda: a receita continua sendo a
   * mesma lista de PASSOS, e só `PARAMS` ganha um objeto próprio. */
  const receita = perfil && original.PARAMS
    ? { ...original, PARAMS: { ...original.PARAMS, perfil } }
    : original;

  let memoria = null;
  if (cachePorPrefixo) { try { memoria = memoriaDoHost({ rotulo: caminhoAbsoluto, ...(pastaDoCachePorPrefixo ? { pasta: pastaDoCachePorPrefixo } : {}) }).memoria; } catch { memoria = null; } }
  const { executada, doCache } = perfil
    ? { executada: executarReceitaGuardada(caminhoAbsoluto, receita, { cache: false, memoria }).executada, doCache: false }
    : executarReceitaGuardada(caminhoAbsoluto, receita, { cache, memoria });
  const { neutro } = executada;
  const { caixas, facesSemParte } = caixasPorParte(neutro);
  const portas = portasPublicadas(neutro);
  const partesNomes = Array.from(caixas.keys());
  /* o que a ativação não conseguiu fazer e o resultado não mostra: a captura os põe no relato */
  const avisos = [];

  const partesSemMaterial = [];
  for (const nome of caixas.keys()) {
    let temMaterial = false;
    for (const [, f] of (neutro.F instanceof Map ? neutro.F.entries() : Object.entries(neutro.F))) {
      if (f.parte === nome && f.material) { temMaterial = true; break; }
    }
    if (!temMaterial) partesSemMaterial.push(nome);
  }

  const criterios = [
    {
      texto: facesSemParte.length ? `${facesSemParte.length} face(s) sem parte` : 'Sem faces órfãs',
      status: facesSemParte.length ? 'reprovado' : 'aprovado',
    },
    { texto: `${partesNomes.length} corpos identificados`, status: 'aprovado' },
  ];
  if (partesSemMaterial.length) {
    criterios.push({ texto: `sem material: ${partesSemMaterial.join(', ')}`, status: 'pendente' });
  }

  const gritos = neutro.orfaos ?? [];
  if (gritos.length) {
    const detalhes = gritos.map((g) => `passo ${g.passo} (${g.op}) ${g.ref}: ${g.motivo}`).join('; ');
    throw new Error(`Receita NÃO ativada: o motor recusou ${gritos.length} referência(s). ${detalhes}`);
  }

  const nomeAlvo = perfil ? `${receita.meta?.nome ?? 'Peça Ativa'} (${perfil})` : (receita.meta?.nome ?? 'Peça Ativa');
  const idAlvo = caminhoRelativo.replace(/[\/\\]/g, '-').replace(/\.js$/, '');
  const idCurto = caminhoRelativo.replace(/.*[\/\\]/, '').replace(/\.js$/, '');

  const imagensReferencia = [];
  if (imagem) {
    const caminhoImagemAbs = resolve(raiz, imagem);
    if (existsSync(caminhoImagemAbs)) {
      const ext = caminhoImagemAbs.endsWith('.png') ? '.png' : '.jpg';
      const destinoRelativo = `referencias/${idCurto}${ext}`;
      const destinoAbs = resolve(raiz, 'public', destinoRelativo);
      mkdirSync(dirname(destinoAbs), { recursive: true });
      copyFileSync(caminhoImagemAbs, destinoAbs);
      imagensReferencia.push({
        url: `./${destinoRelativo}`,
        rotulo: `Referência Fotográfica: ${receita.meta?.nome ?? idCurto}`,
        descricao: 'Imagem de referência fotorrealista para critérios e anatomia.',
      });
    }
  } else {
    for (const ext of ['.jpg', '.png', '.jpeg', '.webp']) {
      const candidata = `referencias/${idCurto}${ext}`;
      if (existsSync(resolve(raiz, 'public', candidata))) {
        imagensReferencia.push({
          url: `./${candidata}`,
          rotulo: `Referência Fotográfica: ${receita.meta?.nome ?? idCurto}`,
          descricao: 'Imagem de referência fotorrealista para critérios e anatomia.',
        });
        break;
      }
    }
  }

  const payload = {
    status: 'conectado',
    alvo: {
      id: idAlvo,
      tipo: 'peca',
      nome: nomeAlvo,
      perfil: perfil ?? receita.PARAMS?.perfil ?? 'jogo',
      versao: receita.meta?.versao ?? '1.0.0',
      atualizadoEm: new Date().toISOString(),
    },
    intencaoIA: {
      titulo: `Modelagem: ${nomeAlvo}`,
      resumo: `Carregado automaticamente via ativar-bancada a partir de ${caminhoRelativo}.`,
      /* O checklist fica vazio de propósito. Ele existe para um ciclo de
         modelagem dizer o que pretende fazer e o que já fez; preenchê-lo com os
         nomes das partes repetia a lista de Componentes do painel da esquerda e
         ainda marcava como pendente o que já estava na cena. Quem ativa a
         bancada a partir de uma receita pronta não tem intenção nenhuma a
         declarar. */
      checklist: [],
    },
    referencias: {
      pranchas: [],
      imagens: imagensReferencia,
      criterios: criterios,
    },
    receita,
  };

  if (arquivoDaSessao) {
    mkdirSync(dirname(arquivoDaSessao), { recursive: true });
    /* o neutro vai antes da sessão: quando a página lê a sessão, o arquivo que ela cita já está inteiro. O neutro que não se escreve
       (dado que o texto não guarda) fica de fora, e a página executa a receita como antes. */
    if (estadoParaPagina) {
      try {
        /* o neutro do cache da receita inteira (`tmp/cache-de-medida/`) volta da serialização sem os campos que o núcleo deixa fora da
           enumeração (`origens`, `chapas`, `aberturas`...), que a página usa; nesse caso o neutro da página sai do cache por prefixo,
           que recomeça do último ponto da mesma receita */
        const daPagina = Object.getOwnPropertyDescriptor(neutro, 'origens') ? neutro : (memoria ? executarReceita(receita, { memoria }).neutro : null);
        if (!daPagina) throw new Error('sem o neutro completo (veio do cache da receita inteira e não há cache por prefixo)');
        const destino = arquivoDoNeutroDaSessao(arquivoDaSessao);
        const gravarAtomico = (arquivo, dado) => { const parcial = `${arquivo}.${process.pid}.parcial`; writeFileSync(parcial, dado); renameSync(parcial, arquivo); };
        if (neutroPorPartes) {
          const pastaDasPartes = pastaDasPartesDaSessao(arquivoDaSessao);
          mkdirSync(pastaDasPartes, { recursive: true });
          const dividido = dividirNeutro(daPagina, { impressao: impressaoDaReceita(receita) });
          const gravar = ({ bytes }) => {
            const chave = createHash('sha256').update(bytes).digest('hex').slice(0, 32);
            const arquivo = join(pastaDasPartes, `${chave}.bin`);
            /* o nome é o conteúdo: a parte que já está na pasta não se grava de novo, e a data dela é renovada para a varredura */
            if (existsSync(arquivo)) { const agora = new Date(); try { utimesSync(arquivo, agora, agora); } catch { /* outro processo a apagou */ } }
            if (!existsSync(arquivo)) gravarAtomico(arquivo, bytes);
            return chave;
          };
          const chaves = dividido.partes.map(gravar);
          const chavesDosCampos = dividido.campos.map(gravar);
          const cabeca = cabecaDaSessao(arquivoDaSessao);
          gravarAtomico(cabeca, dividido.cabeca(chaves, chavesDosCampos));
          rmSync(destino, { force: true });
          /* gravada a cabeça, que protege as partes dela, a pasta volta ao teto */
          limitarPastaDasPartes(dirname(arquivoDaSessao), { teto: tetoDaPastaDasPartes });
          payload.neutro = { formato: FORMATO_DO_NEUTRO_POR_PARTES, arquivo: relative(raizSessao, cabeca).replace(/\\/g, '/'), partes: relative(raizSessao, pastaDasPartes).replace(/\\/g, '/') };
        } else {
          gravarAtomico(destino, neutroEmTexto(daPagina, { impressao: impressaoDaReceita(receita) }));
          rmSync(cabecaDaSessao(arquivoDaSessao), { force: true });
          payload.neutro = { formato: FORMATO_DO_NEUTRO_EM_TEXTO, arquivo: relative(raizSessao, destino).replace(/\\/g, '/') };
        }
      } catch (erro) {
        /* o neutro de uma ativação anterior que ficou ao lado do mesmo arquivo de sessão não serve a esta */
        try { rmSync(arquivoDoNeutroDaSessao(arquivoDaSessao), { force: true }); rmSync(cabecaDaSessao(arquivoDaSessao), { force: true }); } catch { /* sem neutro ao lado, nada a apagar */ }
        avisos.push(`o neutro não foi gravado ao lado da sessão (${erro?.message ?? erro}); a página executa a receita.`);
      }
    }
    /* gravada de uma vez: a página aberta relê a sessão a cada 1,5 s, e o arquivo pela metade seria lido como sessão quebrada */
    const parcialDaSessao = `${arquivoDaSessao}.${process.pid}.parcial`;
    writeFileSync(parcialDaSessao, JSON.stringify(payload, null, 2), 'utf8');
    renameSync(parcialDaSessao, arquivoDaSessao);
  } else {
    mkdirSync(resolve(raizSessao, 'public'), { recursive: true });
    writeFileSync(resolve(raizSessao, 'public/sessao-ativa.json'), JSON.stringify(payload, null, 2), 'utf8');
    writeFileSync(resolve(raizSessao, 'sessao-ativa.json'), JSON.stringify(payload, null, 2), 'utf8');
  }

  const modoEfetivo = modo ?? (focar ? 'isolar' : 'todas');
  let query = '';
  if (focar) {
    query = `?selecionadas=${encodeURIComponent(focar)}&modo=${encodeURIComponent(modoEfetivo)}&focar=true`;
  }

  const url = `http://localhost:${porta}/nos-modelar/bancada.html${query}`;

  return {
    ok: true,
    caminhoAbsoluto,
    caminhoRelativo,
    nomeAlvo,
    partesNomes,
    facesSemParte,
    partesSemMaterial,
    porta,
    query,
    url,
    payload,
    arquivoDaSessao,
    doCache,
    avisos,
  };
}

async function main() {
  const args = lerArgumentos(process.argv.slice(2), {
    opcoes: ['arquivo', 'peca', 'porta', 'focar', 'modo', 'perfil', 'imagem', 'raiz-sessao', 'pasta-do-cache-por-prefixo'],
    bandeiras: ['ajuda', 'h'],
    posicional: { nome: 'a receita', obrigatorio: false },
  });

  if (args.bandeira('ajuda') || args.bandeira('h')) {
    console.log(`
Uso:
  npm run ativar:bancada -- <peca>
  npm run ativar:bancada -- --arquivo=procedural/.../montagem.js

Opcoes:
  --arquivo=<path>   Caminho ou nome da receita
  --peca=<path>      Alias para --arquivo
  --porta=<num>      Porta do Vite (padrao: 5174 ou 5173)
  --focar=<nome>     Nome da parte para focar imediatamente na URL
  --modo=<modo>      Modo de visualizacao: todas, contexto, isolar
  --perfil=<nome>    Perfil de aplicacao da receita (ex: jogo, marcenaria)
  --imagem=<path>    Imagem de referencia visual vinculada a sessao
  --raiz-sessao=<d>  Onde gravar sessao-ativa.json (padrao: raiz do repo).
                     Existe para teste escrever fora da sessao de trabalho.
  --pasta-do-cache-por-prefixo=<d>
                     Onde guardar o cache por prefixo (padrao: tmp/cache-por-prefixo/).
`);
    process.exit(0);
  }

  const alvo = args.opcao('arquivo') ?? args.opcao('peca') ?? args.posicional;
  if (!alvo) {
    console.error('Erro: informe a receita (ex.: npm run ativar:bancada -- <peca> ou --arquivo=<caminho.js>)');
    process.exit(1);
  }

  const fechar = iniciarRegistro('ativar-bancada', alvo);
  try {
    const res = await ativarReceitaBancada({
      alvo,
      perfil: args.opcao('perfil'),
      focar: args.opcao('focar'),
      modo: args.opcao('modo'),
      imagem: args.opcao('imagem'),
      porta: args.opcao('porta') ?? '5174',
      raizSessao: args.opcao('raiz-sessao') ?? REPO,
      pastaDoCachePorPrefixo: args.opcao('pasta-do-cache-por-prefixo'),
    });

    console.log(`\n✓ Receita ativada na Bancada com sucesso!`);
    console.log(`  Alvo: ${res.nomeAlvo} (${res.partesNomes.length} corpos, ${res.facesSemParte.length} faces órfãs)`);
    if (res.facesSemParte.length) {
      console.log(`  ! faces sem parte: ${res.facesSemParte.slice(0, 8).join(', ')}${res.facesSemParte.length > 8 ? '…' : ''}`);
      console.log('    lembre que {op:\'cilindro\',id} seleciona só as laterais; as tampas pedem tampa:\'fundo\' e tampa:\'topo\'.');
    }
    if (res.partesSemMaterial.length) console.log(`  ! partes sem material (renderizam cinza): ${res.partesSemMaterial.join(', ')}`);
    for (const aviso of res.avisos) console.log(`  ! ${aviso}`);
    console.log(`  Arquivo de sessão: public/sessao-ativa.json`);
    console.log(`\nURL da Bancada:`);
    console.log(`  ${res.url}`);
    if (res.porta !== '5173') {
      console.log(`  (Se a porta 5174 estiver ocupada, tente http://localhost:5173/nos-modelar/bancada.html${res.query})`);
    }
    fechar({
      codigo: 0,
      prometeu: [resolve(REPO, 'public/sessao-ativa.json')],
      medidas: {
        corpos: res.partesNomes.length,
        facesSemParte: res.facesSemParte.length,
        partesSemMaterial: res.partesSemMaterial.length,
      },
    });
  } catch (erro) {
    console.error(`\n✗ ${erro.message}`);
    /* A rodada que estourou é a que mais interessa: recusa do motor aqui é o
       sinal mais direto de que a receita mudou para pior. */
    fechar({ codigo: 1, erro: erro.message });
    process.exit(1);
  }
}

const executadoComoCLI = process.argv[1]
  && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (executadoComoCLI) {
  main();
}
