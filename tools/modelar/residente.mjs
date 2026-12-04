#!/usr/bin/env node
/* residente.mjs — o processo que fica vivo entre os comandos de uma cópia do repositório (plano da reconstrução rápida, fatia 7).
 *
 * Cada `descrever`, guarda e captura da bancada era um processo novo: importava as ferramentas e a receita, lia a execução guardada,
 * subia o servidor do Vite e o Chromium e carregava a página. O residente mantém isso aberto: as receitas importadas, a execução da
 * receita e as medidas na memória (`executarReceitaGuardada`, `armazem-das-medidas.mjs`), e o servidor, o navegador e a página da
 * bancada (`abrirCapturaCompartilhada`). Os três comandos falam com ele por um soquete local quando há um vivo, e rodam no próprio
 * processo quando não há, ou quando ele recusa.
 *
 *   npm run residente -- --iniciar [--ociosidade=<minutos>]   sobe um residente desta cópia, em segundo plano, e espera ele atender
 *   npm run residente -- --parar                              pede ao residente desta cópia que encerre (sem kill)
 *   npm run residente -- --estado                             diz se há um vivo, com a versão, o processo e os pedidos atendidos
 *
 * O QUE NÃO PODE ACONTECER, e como não acontece:
 *   - o residente com código velho: o soquete leva no nome a versão do código (`versaoDoResidente`: este arquivo, as três ferramentas,
 *     `obter-peca.mjs` e tudo o que eles importam, mais o núcleo e as versões das bibliotecas). O comando só fala com o soquete da versão
 *     que ele mesmo calculou, e o residente confere a versão do disco a cada pedido e a cada minuto: mudou, ele recusa o pedido e
 *     encerra, e o comando roda no próprio processo. A receita que importa outro arquivo que mudou depois de o residente a carregar
 *     (o Node não relê o módulo já importado) também é recusada, pela assinatura conferida (`assinaturaConfiavel`);
 *   - duas cópias com o mesmo residente: o soquete leva também o caminho da raiz desta cópia;
 *   - o processo órfão: o residente encerra sozinho depois de `--ociosidade` minutos sem pedido (20 por padrão), quando o código muda e
 *     com `--parar`. Ninguém precisa de kill para pará-lo.
 * `MODELAR_SEM_RESIDENTE=1` faz o comando ignorar o residente. */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createConnection, createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { assinaturaConfiavel, assinaturaDaEntrada, variaveisDeAmbienteDoTexto } from './importar-receita.mjs';
import { esquecerAvisosDeReferencias } from './referencias-do-plano.mjs';
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const PASTA = join(RAIZ, 'tmp', 'residente');
const ARQUIVO_DO_ESTADO = join(PASTA, 'estado.json');
export const OCIOSIDADE_PADRAO_MIN = 20;
export const FERRAMENTAS = ['descrever', 'guarda', 'bancada'];
const CODIGO_DO_RESIDENTE = ['tools/modelar/descrever-peca.mjs', 'tools/modelar/guardas/guarda-acervo.mjs', 'tools/modelar/olhar-bancada.mjs', 'tools/modelar/obter-peca.mjs', 'tools/modelar/ativar-bancada.mjs'];

/** A versão do código do residente: a assinatura deste arquivo, das ferramentas que ele atende e do que elas importam. */
export function versaoDoResidente(raiz = RAIZ) {
  return assinaturaDoResidente(raiz).chave;
}

/* O CÓDIGO DA PÁGINA ENTRA NA VERSÃO (revisão adversarial das fatias 4 e 7). A assinatura seguia só o que o Node importa, e a página da
   bancada (`tools/bancadas/harness-entry.js`, `src/bancada/` e o que eles importam) ficava de fora: com o servidor do Vite aberto sem
   recarga, o residente servia a página do código velho. Entram todos os arquivos de código, estilo e página de `src/` e de
   `tools/bancadas/` (menos os testes e a pasta de saída `out/`), a configuração do Vite e as páginas da raiz. */
const DA_PAGINA = /\.(m?js|ts|css|html|json|glsl|svg)$/;
function arquivosDaPagina(raiz) {
  const saida = [];
  const visitar = (pasta) => {
    let itens = [];
    try { itens = readdirSync(pasta, { withFileTypes: true }); } catch { return; }
    for (const d of itens.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
      const abs = join(pasta, d.name);
      if (d.isDirectory()) { if (!['node_modules', 'out'].includes(d.name)) visitar(abs); } else if (DA_PAGINA.test(d.name) && !/\.test\.[a-z]+$/.test(d.name)) saida.push(abs);
    }
  };
  visitar(join(raiz, 'src'));
  visitar(join(raiz, 'tools', 'bancadas'));
  for (const f of ['vite.config.js', 'bancada.html', 'index.html']) saida.push(join(raiz, f));
  return saida;
}

/** A assinatura do código do residente: este arquivo, as ferramentas que ele atende, a página da bancada e o que eles importam. */
export function assinaturaDoResidente(raiz = RAIZ) {
  return assinaturaDaEntrada(join(raiz, 'tools/modelar/residente.mjs'), [...CODIGO_DO_RESIDENTE.map((f) => join(raiz, f)), ...arquivosDaPagina(raiz)], {});
}

/* As variáveis de ambiente que o texto de cada arquivo lê, para o residente comparar o ambiente de quem pede com o dele. */
export function variaveisLidas(arquivos) {
  const nomes = new Set();
  for (const f of arquivos) {
    if (!/\.(m?js|cjs|ts)$/.test(f)) continue;
    try { for (const n of variaveisDeAmbienteDoTexto(readFileSync(f, 'utf8'))) nomes.add(n); } catch { /* sumiu */ }
  }
  return nomes;
}

/**
 * O motivo de recusar o pedido, ou `null`. Recusa (revisão adversarial das fatias 4 e 7):
 *   - a peça do pedido, qualquer uma (a guarda recebe várias), cuja receita importa um arquivo que mudou depois de este processo
 *     carregá-la (`assinaturaConfiavel`): o Node não relê o módulo já importado;
 *   - o ambiente de quem pede diferente do do residente numa variável que o código do residente ou a receita de uma das peças lê: a
 *     receita que muda de forma por variável montaria a outra forma, e o estado guardado é o do ambiente do residente.
 * `resolver(peca)` dá o caminho da receita, ou lança quando o nome não é de receita.
 */
export function recusaDoPedido(pedido, { variaveisDoCodigo = new Set(), ambienteDoResidente = process.env, resolver = (peca) => resolverCaminhoReceita(peca, { raiz: RAIZ }) } = {}) {
  const argv = pedido.argv ?? [];
  const pecas = [...new Set([...argv.filter((a) => a.startsWith('--peca=')).map((a) => a.slice('--peca='.length)), ...argv.filter((a) => !a.startsWith('-'))])];
  const nomes = new Set(variaveisDoCodigo);
  for (const peca of pecas) {
    let abs;
    try { abs = resolver(peca); } catch { continue; }
    if (!assinaturaConfiavel(abs)) return { motivo: `um arquivo que a receita de '${peca}' importa mudou depois de o residente carregá-la`, encerrar: true };
    for (const n of assinaturaDaEntrada(abs).variaveis) nomes.add(n);
  }
  const deQuemPede = pedido.ambiente ?? {};
  const diferentes = [...nomes].sort().filter((n) => (deQuemPede[n] ?? null) !== (ambienteDoResidente[n] ?? null));
  if (diferentes.length) return { motivo: `o ambiente de quem pede difere do do residente em ${diferentes.join(', ')}`, encerrar: false };
  return null;
}

/** O soquete do residente desta cópia (`raiz`) e desta versão; curto, porque o caminho de um soquete tem limite de tamanho. */
export function soqueteDe(versao, raiz = RAIZ) {
  const id = createHash('sha256').update(`${resolve(raiz)}\n${versao}`).digest('hex').slice(0, 20);
  return join(tmpdir(), `modelar-residente-${id}.sock`);
}

/* uma conversa: manda o pedido em uma linha de JSON e entrega cada linha de JSON da resposta a `aoReceber`, até o soquete fechar */
function conversar(soquete, pedido, aoReceber, { prazoDeConexaoMs = 2000 } = {}) {
  return new Promise((ok, falha) => {
    const conexao = createConnection(soquete);
    let resto = '';
    let conectou = false;
    const prazo = setTimeout(() => { if (!conectou) { conexao.destroy(); falha(new Error('o residente não atendeu')); } }, prazoDeConexaoMs);
    conexao.on('connect', () => { conectou = true; clearTimeout(prazo); conexao.write(`${JSON.stringify(pedido)}\n`); });
    conexao.on('data', (dado) => {
      resto += dado.toString('utf8');
      let i;
      while ((i = resto.indexOf('\n')) >= 0) { const linha = resto.slice(0, i); resto = resto.slice(i + 1); if (linha) aoReceber(JSON.parse(linha)); }
    });
    conexao.on('error', (erro) => { clearTimeout(prazo); falha(erro); });
    conexao.on('close', () => { clearTimeout(prazo); ok(); });
  });
}

/**
 * O lado do comando: manda `argv` da `ferramenta` ao residente desta cópia e desta versão do código, e devolve
 * `{ codigo, stdout, stderr, resultado }`, ou `null` quando não há residente, ele recusa ou a conversa cai (quem chama roda no próprio
 * processo). O progresso chega por `aoProgredir`, e o que o residente escreveria na saída de erro, em `stderr`.
 */
export async function pedirAoResidente(ferramenta, argv, { aoProgredir = null, raiz = RAIZ, versao = undefined, soquete: soqueteDado = undefined, escreverAviso = (t) => process.stderr.write(t) } = {}) {
  if (process.env.MODELAR_SEM_RESIDENTE === '1') return null;
  let v = versao;
  let soquete = soqueteDado;
  try { v ??= versaoDoResidente(raiz); soquete ??= soqueteDe(v, raiz); } catch { return null; }
  if (!existsSync(soquete)) return null;
  let fim = null;
  let recusa = null;
  let stderr = '';
  try {
    await conversar(soquete, { tipo: 'comando', ferramenta, argv, versao: v, cwd: process.cwd(), ambiente: { ...process.env } }, (m) => {
      if (m.tipo === 'progresso') aoProgredir?.(m.linha);
      else if (m.tipo === 'saida') stderr += m.texto;
      else if (m.tipo === 'fim') fim = m;
      else if (m.tipo === 'recusa') recusa = m.motivo;
    });
  } catch { return null; }
  if (recusa) { escreverAviso(`residente: recusou o pedido (${recusa}); o comando roda aqui.\n`); return null; }
  if (!fim) return null;
  return { codigo: fim.codigo, ok: fim.codigo === 0, stdout: fim.stdout, stderr: stderr + fim.stderr, resultado: fim.resultado ?? null };
}

/* ---- o lado do residente ---- */

/* o que cada ferramenta devolve ao comando, além do texto: o resumo que o diário de cada uma grava */
function resumoDoResultado(r) {
  const res = r?.resultado;
  if (!res) return null;
  return { arquivos: Array.isArray(res.arquivos) ? res.arquivos : undefined, vistas: Array.isArray(res.vistas) ? res.vistas.map((v) => ({ vista: v?.vista ?? null, arquivo: v?.arquivo ?? null })) : undefined, descricao: res.descricao?.totais ? { totais: res.descricao.totais } : undefined };
}

/**
 * O servidor do residente, sem as ferramentas: escuta em `soquete`, atende um pedido por vez com `atender(pedido, responder)` e encerra
 * sozinho depois de `ociosidadeMs` sem pedido, quando `versaoAgora()` deixa de ser `versao` (conferido a cada pedido e a cada
 * `conferenciaMs`) e com o pedido `parar`. `encerrado` é a promessa do motivo do encerramento.
 */
export function criarResidente({ versao, versaoAgora = () => versao, soquete, ociosidadeMs, conferenciaMs = 60_000, atender, aoEncerrar = async () => {}, log = () => {} }) {
  let pedidos = 0;
  let fila = Promise.resolve();
  let encerrando = false;
  let ocioso = null;
  let avisarEncerrado;
  const encerrado = new Promise((ok) => { avisarEncerrado = ok; });
  const desde = new Date().toISOString();
  const codigoMudou = () => { try { return versaoAgora() !== versao; } catch { return true; } };
  const conferencia = setInterval(() => { if (codigoMudou()) encerrar('o código do residente mudou no disco'); }, conferenciaMs);
  conferencia.unref();
  async function encerrar(motivo) {
    if (encerrando) return;
    encerrando = true;
    log(`encerrando: ${motivo}`);
    clearInterval(conferencia);
    clearTimeout(ocioso);
    servidor.close();
    try { await aoEncerrar(); } catch { /* o navegador já caiu */ }
    rmSync(soquete, { force: true });
    avisarEncerrado(motivo);
  }
  const rearmar = () => { clearTimeout(ocioso); ocioso = setTimeout(() => { encerrar(`${Math.round(ociosidadeMs / 60_000 * 10) / 10} min sem pedido`); }, ociosidadeMs); };
  async function atenderUm(pedido, responder) {
    if (pedido.tipo === 'estado') { responder({ tipo: 'fim', codigo: 0, stdout: `${JSON.stringify({ versao, pid: process.pid, desde, pedidos, raiz: RAIZ })}\n`, stderr: '' }); return; }
    if (pedido.tipo === 'parar') { responder({ tipo: 'fim', codigo: 0, stdout: 'residente: encerrando\n', stderr: '' }); setImmediate(() => encerrar('pedido de parada')); return; }
    if (pedido.tipo !== 'comando' || !FERRAMENTAS.includes(pedido.ferramenta)) { responder({ tipo: 'recusa', motivo: `pedido desconhecido: ${JSON.stringify(pedido.tipo)}` }); return; }
    if (pedido.versao !== versao || codigoMudou()) {
      responder({ tipo: 'recusa', motivo: 'o código do residente mudou desde que ele subiu' });
      setImmediate(() => encerrar('o código do residente mudou no disco'));
      return;
    }
    pedidos += 1;
    await atender(pedido, responder, encerrar);
  }
  const servidor = createServer((conexao) => {
    let resto = '';
    conexao.on('data', (dado) => {
      resto += dado.toString('utf8');
      const i = resto.indexOf('\n');
      if (i < 0) return;
      const linha = resto.slice(0, i);
      resto = '';
      let pedido;
      try { pedido = JSON.parse(linha); } catch { conexao.end(); return; }
      rearmar();
      const responder = (m) => { if (!conexao.destroyed) conexao.write(`${JSON.stringify(m)}\n`); };
      /* um pedido por vez: as ferramentas dividem a memória e a página */
      fila = fila.then(() => (encerrando ? responder({ tipo: 'recusa', motivo: 'o residente está encerrando' }) : atenderUm(pedido, responder)))
        .catch((erro) => responder({ tipo: 'fim', codigo: 1, stdout: '', stderr: `residente: ${erro?.stack ?? erro}\n` }))
        .finally(() => { conexao.end(); if (!encerrando) rearmar(); });
    });
    conexao.on('error', () => {});
  });
  return {
    encerrado,
    encerrar,
    get pedidos() { return pedidos; },
    async escutar() {
      rmSync(soquete, { force: true });
      await new Promise((ok, falha) => { servidor.once('error', falha); servidor.listen(soquete, ok); });
      rearmar();
    },
  };
}

async function servir({ ociosidadeMin = OCIOSIDADE_PADRAO_MIN } = {}) {
  const assinatura = assinaturaDoResidente();
  const versao = assinatura.chave;
  const variaveisDoCodigo = variaveisLidas(assinatura.marcas.keys());
  const soquete = soqueteDe(versao);
  let compartilhada = null;
  /* a assinatura das fontes de cada peça na sessão da bancada aberta: a peça mudada ativa de novo */
  const fontesDaSessao = new Map();
  const log = (t) => process.stdout.write(`${new Date().toISOString()} ${t}\n`);
  const desde = new Date().toISOString();

  async function atender(pedido, responder, encerrar) {
    if (resolve(pedido.cwd ?? RAIZ) !== RAIZ) { responder({ tipo: 'recusa', motivo: `o comando roda em ${pedido.cwd}, e o residente atende ${RAIZ}` }); return; }
    /* cada peça do pedido com a receita como foi carregada, e o ambiente de quem pede igual ao do residente (`recusaDoPedido`) */
    const recusa = recusaDoPedido(pedido, { variaveisDoCodigo });
    if (recusa) {
      responder({ tipo: 'recusa', motivo: recusa.motivo });
      if (recusa.encerrar) setImmediate(() => encerrar(recusa.motivo));
      return;
    }
    /* o aviso das referências locais ausentes sai em cada pedido, como sairia em cada processo */
    esquecerAvisosDeReferencias();
    const peca = pedido.argv.find((a) => a.startsWith('--peca='))?.slice('--peca='.length) ?? pedido.argv.find((a) => !a.startsWith('-'));
    let abs = null;
    if (peca) { try { abs = resolverCaminhoReceita(peca, { raiz: RAIZ }); } catch { abs = null; } }
    const aoProgredir = (linha) => responder({ tipo: 'progresso', linha });
    /* o que as ferramentas escrevem direto na saída de erro vai ao comando, como iria no processo dele */
    const escreverOriginal = process.stderr.write.bind(process.stderr);
    process.stderr.write = (texto, ...resto) => { responder({ tipo: 'saida', texto: String(texto) }); const fim = resto.find((x) => typeof x === 'function'); if (fim) fim(); return true; };
    let r;
    try {
      if (pedido.ferramenta === 'descrever') r = await (await import('./descrever-peca.mjs')).comoCLI(pedido.argv, { aoProgredir });
      else if (pedido.ferramenta === 'guarda') r = await (await import('./guardas/guarda-acervo.mjs')).guardaDasPedidas(pedido.argv);
      else {
        const bancada = await import('./olhar-bancada.mjs');
        if (pedido.argv.some((a) => a.startsWith('--capturas=') || a === '--analise')) r = await bancada.comoCLI(pedido.argv, { aoProgredir });
        else {
          compartilhada ??= await bancada.abrirCapturaCompartilhada();
          /* a sessão da peça cuja receita mudou não serve: a ativação roda de novo e grava o neutro novo */
          if (peca && abs) {
            const fontes = assinaturaConfiavel(abs)?.chave ?? null;
            if (fontesDaSessao.get(peca) !== fontes) {
              const antiga = compartilhada.sessoes.get(peca);
              if (antiga) { rmSync(antiga.arquivo, { force: true }); compartilhada.sessoes.delete(peca); }
              fontesDaSessao.set(peca, fontes);
            }
          }
          r = await bancada.comoCLI(pedido.argv, { aoProgredir, compartilhada });
        }
      }
    } catch (erro) {
      r = { codigo: 1, stdout: '', stderr: `residente: o pedido falhou: ${erro?.stack ?? erro}\n` };
    } finally {
      process.stderr.write = escreverOriginal;
    }
    responder({ tipo: 'fim', codigo: r?.codigo ?? 1, stdout: r?.stdout ?? '', stderr: r?.stderr ?? '', resultado: resumoDoResultado(r) });
  }

  const residente = criarResidente({
    versao, versaoAgora: () => versaoDoResidente(), soquete, ociosidadeMs: ociosidadeMin * 60_000, atender, log,
    aoEncerrar: async () => {
      if (compartilhada) await compartilhada.fechar();
      try { const estado = JSON.parse(readFileSync(ARQUIVO_DO_ESTADO, 'utf8')); if (estado.pid === process.pid) rmSync(ARQUIVO_DO_ESTADO, { force: true }); } catch { /* sem estado */ }
    },
  });
  for (const sinal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(sinal, () => residente.encerrar(`sinal ${sinal}`));
  await residente.escutar();
  mkdirSync(PASTA, { recursive: true });
  writeFileSync(ARQUIVO_DO_ESTADO, JSON.stringify({ pid: process.pid, versao, soquete, desde, ociosidadeMin }, null, 2));
  log(`residente de ${RAIZ} atendendo em ${soquete} (versão ${versao}, encerra com ${ociosidadeMin} min sem pedido)`);
  residente.encerrado.then(() => { setTimeout(() => process.exit(0), 200).unref(); });
}

/* o residente vivo desta cópia, pelo estado gravado (de qualquer versão), ou null */
function estadoGravado() {
  try { return JSON.parse(readFileSync(ARQUIVO_DO_ESTADO, 'utf8')); } catch { return null; }
}

async function perguntar(soquete, tipo) {
  let fim = null;
  await conversar(soquete, { tipo }, (m) => { if (m.tipo === 'fim') fim = m; });
  return fim;
}

const AJUDA = `npm run residente -- --iniciar | --parar | --estado   (node tools/modelar/residente.mjs)
Mantém vivo, para esta cópia do repositório, o que o \`descrever\`, a guarda com nomes e a captura da bancada pagariam a cada comando:
as receitas importadas, a execução e as medidas na memória, e o servidor, o navegador e a página da bancada. Os comandos falam com ele
quando há um vivo com o código de agora, e rodam no próprio processo quando não há.

  --iniciar              sobe o residente em segundo plano e espera ele atender
  --ociosidade=<min>     com --iniciar: minutos sem pedido até ele encerrar sozinho (padrão ${OCIOSIDADE_PADRAO_MIN})
  --parar                pede a ele que encerre (fecha o navegador e o servidor); não precisa de kill
  --estado               diz se há um vivo, com a versão, o processo e os pedidos atendidos
O residente encerra sozinho quando o código dele muda no disco. MODELAR_SEM_RESIDENTE=1 faz os comandos o ignorarem.
`;

async function main(argv) {
  if (argv.includes('--ajuda') || !argv.length) { process.stdout.write(AJUDA); return 0; }
  const ociosidade = Number(argv.find((a) => a.startsWith('--ociosidade='))?.split('=')[1] ?? OCIOSIDADE_PADRAO_MIN);
  if (!(ociosidade > 0)) { process.stderr.write(`residente: --ociosidade pede minutos maiores que zero; veio ${JSON.stringify(argv.find((a) => a.startsWith('--ociosidade=')))}. Ex.: --ociosidade=20\n`); return 2; }
  if (argv.includes('--servir')) { await servir({ ociosidadeMin: ociosidade }); return null; }
  if (argv.includes('--estado')) {
    const soquete = soqueteDe(versaoDoResidente());
    const fim = existsSync(soquete) ? await perguntar(soquete, 'estado').catch(() => null) : null;
    if (fim) { process.stdout.write(`residente vivo, com o código de agora: ${fim.stdout}`); return 0; }
    const gravado = estadoGravado();
    process.stdout.write(gravado ? `nenhum residente atende com o código de agora; o último gravado foi o processo ${gravado.pid} (versão ${gravado.versao}), que encerra sozinho\n` : 'nenhum residente vivo nesta cópia\n');
    return 0;
  }
  if (argv.includes('--parar')) {
    const gravado = estadoGravado();
    const soquetes = [...new Set([gravado?.soquete, soqueteDe(versaoDoResidente())].filter(Boolean))];
    let parou = false;
    for (const s of soquetes) if (existsSync(s)) { try { await perguntar(s, 'parar'); parou = true; } catch { rmSync(s, { force: true }); } }
    process.stdout.write(parou ? 'residente: pedido de parada entregue\n' : 'residente: nenhum vivo nesta cópia\n');
    return 0;
  }
  if (argv.includes('--iniciar')) {
    const versao = versaoDoResidente();
    const soquete = soqueteDe(versao);
    if (existsSync(soquete) && await perguntar(soquete, 'estado').catch(() => null)) { process.stdout.write(`residente: já há um vivo nesta cópia, com o código de agora (${soquete})\n`); return 0; }
    /* o de outra versão desta cópia sai antes: ele recusaria os pedidos de qualquer jeito */
    const gravado = estadoGravado();
    if (gravado?.soquete && gravado.soquete !== soquete && existsSync(gravado.soquete)) { try { await perguntar(gravado.soquete, 'parar'); } catch { /* já caiu */ } }
    mkdirSync(PASTA, { recursive: true });
    const saida = openSync(join(PASTA, 'residente.log'), 'a');
    const filho = spawn(process.execPath, [fileURLToPath(import.meta.url), '--servir', `--ociosidade=${ociosidade}`], { cwd: RAIZ, detached: true, stdio: ['ignore', saida, saida] });
    filho.unref();
    closeSync(saida);
    const limite = Date.now() + 60_000;
    while (Date.now() < limite) {
      await new Promise((ok) => { setTimeout(ok, 200); });
      if (existsSync(soquete) && await perguntar(soquete, 'estado').catch(() => null)) {
        process.stdout.write(`residente: atendendo nesta cópia (processo ${filho.pid}); encerra sozinho com ${ociosidade} min sem pedido, ou com npm run residente -- --parar\n`);
        return 0;
      }
    }
    process.stderr.write(`residente: não atendeu em 60 s; veja ${join(PASTA, 'residente.log')}\n`);
    return 1;
  }
  process.stderr.write(`residente: opção desconhecida em ${JSON.stringify(argv)}; use --iniciar, --parar ou --estado (--ajuda)\n`);
  return 2;
}

const executadoComoCLI = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (executadoComoCLI) {
  const codigo = await main(process.argv.slice(2));
  if (codigo !== null) process.exitCode = codigo;
}
