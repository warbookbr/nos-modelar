#!/usr/bin/env node
/* reconstruir.mjs — a ferramenta de reconstrução do plano da reconstrução rápida (docs/modelar/planos/2026-12-03-reconstrucao-rapida.md).
 *
 * Nesta primeira entrega (fatia 1 do plano) ela faz só a execução do zero, sem cache nenhum, e serve de linha de base e de portão de
 * regressão: refaz cada alvo sem memória de passos (cada peça pedida e cada receita do `--acervo` no mesmo processo, uma depois da
 * outra; o módulo de uma receita já importada fica em memória, e o estado que ele guarda entre leituras vale para quem o importar
 * de novo no processo), separa o tempo de carregar o módulo, o de gerar os passos (a leitura
 * de `PASSOS`, que é onde a receita de getter roda o gerador) e o de executar no núcleo, e imprime a impressão do neutro (sha256 do
 * texto de `impressaoDoNeutro`, a mesma comparação bit a bit do cache por passo). O reaproveitamento por chave de conteúdo chega na
 * fatia 3, e até lá a ferramenta recusa rodar sem `--do-zero`, para ninguém achar que ela reaproveita.
 *
 *   node tools/modelar/reconstruir.mjs <peça> [<peça>...] --do-zero [--json]
 *   node tools/modelar/reconstruir.mjs --acervo --do-zero --gravar=<arquivo>     grava a impressão de cada receita do acervo
 *   node tools/modelar/reconstruir.mjs --acervo --do-zero --comparar=<arquivo>   refaz e sai com 1 se alguma impressão mudou
 *   node tools/modelar/reconstruir.mjs <peça> --do-zero --perfil=<pasta>         perfil de CPU por passo e por função, da geração e da execução
 *
 * A peça é o nome curto (`bicicleta-urbana`, `carro-fastback/lataria`) ou o caminho de uma receita dentro do repositório em que a
 * ferramenta está. O acervo são as receitas de `procedural/pecas/<objeto>/receita.js` e `procedural/pecas/<objeto>/partes/<parte>/receita.js`.
 * O tempo nunca entra na comparação. */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Session } from 'node:inspector/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import { lerArgumentos } from './argumentos.mjs';
import { importarReceita, receitaDoModulo } from './importar-receita.mjs';
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';
import { REGISTRO_DA_RECEITA, entradaDaReceita } from '../../src/autoria/executar-receita.js';
import { nucleo } from '../../procedural/nucleo/entrada.js';
import { impressaoDoNeutro } from '../../procedural/nucleo/planejador/impressao-do-neutro.js';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const FORMATO = 'modelar.impressao-do-acervo@1';

const AJUDA = `uso: node tools/modelar/reconstruir.mjs <peça> [<peça>...] --do-zero [--json] [--perfil=<pasta>]
     node tools/modelar/reconstruir.mjs --acervo --do-zero [--gravar=<arquivo>] [--comparar=<arquivo>] [--json]
  --do-zero          refaz cada alvo sem cache nenhum (o único modo desta entrega)
  --acervo           todas as receitas de procedural/pecas, em ordem
  --gravar=<arq>     grava a impressão do neutro de cada alvo (sem tempos) em JSON
  --continuar        com --gravar, pula os alvos que o arquivo já tem (retoma uma gravação interrompida)
  --comparar=<arq>   refaz e compara com o gravado; sai com 1 se uma impressão mudou, sumiu ou passou a falhar
  --perfil=<pasta>   grava, por alvo, o tempo por passo e por operação e o perfil de CPU por função da geração e da execução
  --topo=N           quantas funções e passos listar no perfil (padrão 40)
  --json             saída em JSON`;

/** As receitas do acervo, pelo caminho relativo à raiz, na ordem do nome. */
export function receitasDoAcervo(raiz = REPO) {
  const pecas = join(raiz, 'procedural/pecas');
  const saida = [];
  for (const d of readdirSync(pecas, { withFileTypes: true }).filter((x) => x.isDirectory()).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (existsSync(join(pecas, d.name, 'receita.js'))) saida.push(`procedural/pecas/${d.name}/receita.js`);
    const partes = join(pecas, d.name, 'partes');
    if (existsSync(partes)) {
      for (const p of readdirSync(partes).sort()) if (existsSync(join(partes, p, 'receita.js'))) saida.push(`procedural/pecas/${d.name}/partes/${p}/receita.js`);
    }
  }
  return saida;
}

/** sha256 da impressão do neutro, campo a campo. `sem` são campos deixados de fora (a mudança só de porta, de `mudanca-so-de-porta.mjs`,
    compara sem `portas` e `facesDasPortas`); sem ele é a impressão do portão. */
export function hashDaImpressao(neutro, { sem = [] } = {}) {
  const h = createHash('sha256');
  const fora = new Set(sem);
  for (const [campo, texto] of impressaoDoNeutro(neutro)) if (!fora.has(campo)) h.update(campo).update('\u0000').update(texto).update('\u0000');
  return h.digest('hex');
}

/* O perfil de CPU de um trecho, resumido por função: o tempo próprio (amostras em que a função está no topo) e o inclusivo (amostras em
   que ela está em qualquer ponto da pilha, contada uma vez por amostra). */
export function resumoDoPerfilDeCpu(perfil, { topo = 40 } = {}) {
  const nos = new Map(perfil.nodes.map((n) => [n.id, n]));
  const pai = new Map();
  for (const n of perfil.nodes) for (const f of n.children ?? []) pai.set(f, n.id);
  const chave = (n) => {
    const { functionName, url, lineNumber } = n.callFrame;
    const arquivo = url ? relative(REPO, url.startsWith('file:') ? fileURLToPath(url.replace(/\?.*$/, '')) : url) : '';
    return `${functionName || '(anônima)'}${arquivo ? ` ${arquivo}:${lineNumber + 1}` : ''}`;
  };
  const proprio = new Map(), inclusivo = new Map();
  let total = 0;
  const deltas = perfil.timeDeltas ?? [];
  perfil.samples.forEach((id, k) => {
    const ms = (deltas[k + 1] ?? deltas[k] ?? 0) / 1000;
    total += ms;
    const n = nos.get(id);
    proprio.set(chave(n), (proprio.get(chave(n)) ?? 0) + ms);
    const vistas = new Set();
    for (let x = id; x != null; x = pai.get(x)) vistas.add(chave(nos.get(x)));
    for (const c of vistas) inclusivo.set(c, (inclusivo.get(c) ?? 0) + ms);
  });
  const lista = (m) => [...m].map(([funcao, ms]) => ({ funcao, ms: Math.round(ms), parte: total > 0 ? Math.round((ms / total) * 1000) / 1000 : 0 }))
    .sort((a, b) => b.ms - a.ms || (a.funcao < b.funcao ? -1 : 1)).slice(0, topo);
  return { totalMs: Math.round(total), proprio: lista(proprio), inclusivo: lista(inclusivo) };
}

async function comPerfil(sessao, fn) {
  if (!sessao) return { valor: await fn(), perfil: null };
  await sessao.post('Profiler.start');
  const valor = await fn();
  const { profile } = await sessao.post('Profiler.stop');
  return { valor, perfil: profile };
}

/* O cronômetro por passo: um registro que só embrulha `resolver`, o mesmo do `descrever` e do `perfil:execucao`. */
function registroCronometrado(base, tempos) {
  const voltas = [];
  const fecharAnterior = (agora) => {
    const k = voltas.length - 1;
    if (k < 0 || voltas[k].ms != null) return;
    voltas[k].ms = agora - voltas[k].t0;
    tempos.set(k, { op: voltas[k].op, ms: voltas[k].ms });
  };
  return {
    registro: { ...base, resolver(...a) { fecharAnterior(performance.now()); const r = base.resolver(...a); voltas.push({ op: r?.nome ?? a[0], t0: performance.now(), ms: null }); return r; } },
    fechar: () => fecharAnterior(performance.now()),
  };
}

/** Refaz um alvo do zero e devolve os tempos de carga, geração e execução, a contagem e a impressão. Com `perfil`, mede também por passo
    e por função (o perfilador custa uns poucos por cento, e por isso o tempo para comparar vem da execução sem ele). */
export async function reconstruirDoZero(caminho, { perfil = false, topo = 40, raiz = REPO } = {}) {
  const sessao = perfil ? new Session() : null;
  if (sessao) { sessao.connect(); await sessao.post('Profiler.enable'); await sessao.post('Profiler.setSamplingInterval', { interval: 200 }); }
  try {
    const t0 = performance.now();
    const carga = await comPerfil(sessao, () => importarReceita(caminho));
    const receita = receitaDoModulo(carga.valor);
    const t1 = performance.now();
    const geracao = await comPerfil(sessao, () => entradaDaReceita(receita));
    const entrada = geracao.valor;
    const t2 = performance.now();
    const tempos = new Map();
    const cronometro = perfil ? registroCronometrado(REGISTRO_DA_RECEITA, tempos) : null;
    const execucao = await comPerfil(sessao, () => nucleo(entrada.PASSOS, entrada.PARAMS, entrada.TOPO, entrada.MATERIAIS, entrada.ESQUELETO, entrada.ALIASES,
      { registroOperacoes: cronometro ? cronometro.registro : REGISTRO_DA_RECEITA }));
    cronometro?.fechar();
    const neutro = execucao.valor;
    const t3 = performance.now();
    const saida = {
      alvo: relative(raiz, caminho), passos: entrada.PASSOS.length, faces: neutro.F.size,
      cargaMs: Math.round(t1 - t0), geracaoMs: Math.round(t2 - t1), execucaoMs: Math.round(t3 - t2), impressao: hashDaImpressao(neutro),
    };
    if (perfil) {
      const lista = [...tempos].map(([i, t]) => ({ i, op: t.op, ms: t.ms }));
      const porOp = new Map();
      for (const p of lista) { const r = porOp.get(p.op) ?? { op: p.op, passos: 0, ms: 0 }; r.passos += 1; r.ms += p.ms; porOp.set(p.op, r); }
      const somaPassos = lista.reduce((s, p) => s + p.ms, 0);
      saida.perfil = {
        porOperacao: [...porOp.values()].map((r) => ({ ...r, ms: Math.round(r.ms), parte: Math.round((r.ms / somaPassos) * 1000) / 1000 })).sort((a, b) => b.ms - a.ms),
        passosMaisCaros: lista.sort((a, b) => b.ms - a.ms || a.i - b.i).slice(0, topo).map((p) => ({ ...p, ms: Math.round(p.ms) })),
        carga: resumoDoPerfilDeCpu(carga.perfil, { topo }),
        geracao: resumoDoPerfilDeCpu(geracao.perfil, { topo }),
        execucao: resumoDoPerfilDeCpu(execucao.perfil, { topo }),
      };
    }
    return saida;
  } finally {
    sessao?.disconnect();
  }
}

/** As diferenças entre duas listas de impressão (gravada e de agora), por alvo. */
export function compararImpressoes(gravado, agora) {
  const antes = new Map(gravado.map((x) => [x.alvo, x]));
  const depois = new Map(agora.map((x) => [x.alvo, x]));
  const problemas = [];
  for (const [alvo, a] of antes) {
    const d = depois.get(alvo);
    if (!d) problemas.push(`${alvo}: sumiu`);
    else if (d.erro && !a.erro) problemas.push(`${alvo}: passou a falhar (${d.erro})`);
    else if (d.erro && a.erro !== d.erro) problemas.push(`${alvo}: falha com outra mensagem (antes: ${a.erro}; agora: ${d.erro})`);
    else if (!d.erro && a.erro) problemas.push(`${alvo}: falhava e passou a executar (${a.erro})`);
    else if (d.impressao !== a.impressao) problemas.push(`${alvo}: a impressão mudou (${a.impressao?.slice(0, 12)} -> ${d.impressao?.slice(0, 12)})`);
  }
  for (const alvo of depois.keys()) if (!antes.has(alvo)) problemas.push(`${alvo}: novo, sem impressão gravada`);
  return problemas;
}

/** Lê um arquivo de impressões: { alvos } ou { erro } com o que estava errado. */
export function lerImpressoes(arquivo) {
  if (!existsSync(arquivo)) return { erro: `'${arquivo}' não existe` };
  let lido;
  try { lido = JSON.parse(readFileSync(arquivo, 'utf8')); } catch (e) { return { erro: `'${arquivo}' não lê como JSON (${e.message})` }; }
  if (lido?.formato !== FORMATO || !Array.isArray(lido.alvos)) return { erro: `'${arquivo}' não é ${FORMATO} com a lista 'alvos' (formato recebido: ${JSON.stringify(lido?.formato ?? null)})` };
  return { alvos: lido.alvos };
}

const segundos = (ms) => `${(ms / 1000).toFixed(2).replace('.', ',')} s`;

export async function principal(argv, { escrever = (t) => process.stdout.write(`${t}\n`), raiz = REPO } = {}) {
  const soltos = argv.filter((a) => !a.startsWith('-'));
  let lido;
  try {
    lido = lerArgumentos(argv.filter((a) => a.startsWith('-')), { opcoes: ['gravar', 'comparar', 'perfil', 'topo'], bandeiras: ['do-zero', 'acervo', 'continuar', 'json', 'ajuda'] });
  } catch (erro) { escrever(erro.message); return 2; }
  if (lido.bandeira('ajuda')) { escrever(AJUDA); return 0; }
  if (!lido.bandeira('do-zero')) { escrever(`esta entrega só refaz do zero: passe --do-zero (o reaproveitamento chega na fatia 3 do plano).\n${AJUDA}`); return 2; }
  if (lido.bandeira('acervo') === soltos.length > 0) { escrever(`diga as peças ou --acervo, um dos dois.\n${AJUDA}`); return 2; }
  const topo = Number(lido.opcao('topo') ?? 40);
  if (!Number.isInteger(topo) || topo < 1) { escrever(`--topo precisa ser inteiro >= 1, recebi '${lido.opcao('topo')}'.`); return 2; }
  let caminhos;
  try { caminhos = lido.bandeira('acervo') ? receitasDoAcervo(raiz).map((r) => join(raiz, r)) : soltos.map((s) => resolverCaminhoReceita(s, { raiz })); } catch (erro) { escrever(erro.message); return 2; }
  const pastaPerfil = lido.opcao('perfil');
  if (pastaPerfil) mkdirSync(resolve(pastaPerfil), { recursive: true });
  const json = lido.bandeira('json');
  const linhas = [];
  /* a gravação vai ao disco a cada alvo, e `--continuar` retoma dela: a do acervo inteiro leva uns dez minutos */
  const gravar = lido.opcao('gravar') ? resolve(lido.opcao('gravar')) : null;
  const comparar = lido.opcao('comparar') ? resolve(lido.opcao('comparar')) : null;
  /* o arquivo comparado é lido e conferido antes de refazer qualquer alvo, e nunca é o mesmo que se grava: a gravação a cada alvo
     o regravaria antes da comparação, que passaria sempre e apagaria o gravado */
  if (gravar && comparar && gravar === comparar) {
    escrever(`--gravar e --comparar apontam para o mesmo arquivo ('${lido.opcao('gravar')}'), e a gravação apagaria o que se quer comparar. Esperava dois arquivos: compare com o gravado e grave noutro, por exemplo --comparar=${lido.opcao('comparar')} --gravar=<outro arquivo>, ou só --comparar=${lido.opcao('comparar')}.`);
    return 2;
  }
  if (lido.bandeira('continuar') && !gravar) { escrever(`--continuar retoma uma gravação e precisa de --gravar=<arquivo>; recebi --continuar sem ele. Rode de novo com --gravar=<o arquivo interrompido> --continuar.`); return 2; }
  if (lido.bandeira('continuar') && comparar) { escrever(`--continuar pula os alvos já gravados, e --comparar precisa de todos refeitos; recebi os dois. Retome a gravação com --gravar=<arquivo> --continuar e compare depois, numa execução só com --comparar.`); return 2; }
  let gravado = null;
  if (comparar) {
    const r = lerImpressoes(comparar);
    if (r.erro) { escrever(`--comparar: ${r.erro}. Esperava o arquivo que --gravar=<arquivo> grava; grave-o antes com npm run reconstruir -- --acervo --do-zero --gravar=<arquivo>.`); return 2; }
    gravado = r.alvos;
  }
  let jaGravados = [];
  if (gravar && lido.bandeira('continuar') && existsSync(gravar)) {
    const r = lerImpressoes(gravar);
    if (r.erro) { escrever(`--continuar: ${r.erro}. Esperava uma gravação interrompida desta ferramenta; para começar do zero, rode sem --continuar ou aponte --gravar para outro arquivo.`); return 2; }
    jaGravados = r.alvos;
  }
  const resumo = ({ alvo, passos, faces, impressao, erro }) => (erro ? { alvo, erro } : { alvo, passos, faces, impressao });
  const gravarAgora = () => { if (gravar) writeFileSync(gravar, `${JSON.stringify({ formato: FORMATO, alvos: [...jaGravados, ...linhas.map(resumo)] }, null, 1)}\n`); };
  for (const caminho of caminhos) {
    if (jaGravados.some((x) => x.alvo === relative(raiz, caminho))) continue;
    let r;
    try { r = await reconstruirDoZero(caminho, { perfil: Boolean(pastaPerfil), topo, raiz }); } catch (erro) { r = { alvo: relative(raiz, caminho), erro: String(erro?.message ?? erro).split('\n')[0] }; }
    if (pastaPerfil && r.perfil) {
      writeFileSync(resolve(pastaPerfil, `${r.alvo.replace(/^procedural\/pecas\//, '').replace(/\/receita\.js$/, '').replace(/[/\\]/g, '--')}.json`), `${JSON.stringify(r, null, 1)}\n`);
      delete r.perfil;
    }
    linhas.push(r);
    gravarAgora();
    if (!json) escrever(r.erro ? `${r.alvo}: falhou (${r.erro})` : `${r.alvo}: ${r.passos} passos, ${r.faces} faces; carga ${segundos(r.cargaMs)}, geração ${segundos(r.geracaoMs)}, execução ${segundos(r.execucaoMs)}; impressão ${r.impressao.slice(0, 16)}`);
  }
  const impressoes = linhas.map(resumo);
  gravarAgora();
  let codigo = 0;
  if (gravado) {
    const problemas = compararImpressoes(gravado, impressoes);
    escrever(problemas.length ? `a impressão divergiu em ${problemas.length} alvo(s):\n  ${problemas.join('\n  ')}` : `as ${impressoes.length} impressões batem com as gravadas.`);
    if (problemas.length) codigo = 1;
  }
  if (json) escrever(JSON.stringify(linhas, null, 1));
  return codigo;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal(process.argv.slice(2)).then((c) => { process.exitCode = c; });
}
