#!/usr/bin/env node
/* antes-e-depois.mjs — a peça, ou os perfis de uma família, em dois commits, lado a lado numa imagem, com a mesma câmera.
 *
 * Uso: npm run antes-e-depois -- <peça> --antes=<commit> [--depois=<commit>] [--vista=<v>] [--saida=<png>]
 *      npm run antes-e-depois -- --familia=<id> --perfis=<a,b> --antes=<commit> [...]
 *
 * CADA LADO PELO CÓDIGO DO SEU COMMIT. A receita de antes expandida pelo código de hoje dá a forma de hoje: em 2026-12-26 a imagem dos
 * quatro perfis do carro que mudaram saiu com o depois nos dois lados. Aqui a árvore do commit é tirada com `git archive` para uma pasta
 * temporária do sistema, com as `node_modules` desta ligadas por atalho, e um processo separado (este arquivo com `--lado`) importa de lá
 * a receita, o executor e a família, e grava a malha em texto. Sem `--depois`, o segundo lado é a árvore de trabalho, lida do mesmo jeito.
 * A bancada desenha a malha que chegou, sem executar receita nenhuma (`malhaPronta` de `capturarLadoALado`, em `esboco-nucleo.mjs`).
 *
 * O painel com o mesmo hash nos dois lados é recusado, com todos os outros, antes de a bancada abrir. O `git archive` não registra nada no
 * repositório, e a pasta temporária sai ao fim das malhas, na recusa, no erro e na interrupção. */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { lerNeutroEmTexto, neutroEmTexto } from '../../procedural/nucleo/planejador/neutro-em-texto.js';
import { VISTAS_BANCADA } from '../../src/autoria/vistas-da-bancada.js';
import { raizPrincipalDe } from './resolucao-da-raiz.mjs';

const ESTE = fileURLToPath(import.meta.url);
const REPO = resolve(ESTE, '../../..');
/* o que a execução de uma receita não lê, e que soma três quartos do tamanho do repositório */
const FORA_DA_ARVORE = [':(exclude)docs', ':(exclude).claude'];

export const AJUDA = `npm run antes-e-depois -- <peça> --antes=<commit> [opções]
npm run antes-e-depois -- --familia=<id> --perfis=<a,b> --antes=<commit> [opções]
A peça, ou cada perfil da família, em dois commits, lado a lado com a mesma câmera; cada lado sai do código do seu commit.

  --antes=<commit>   o commit do lado esquerdo (obrigatório)
  --depois=<commit>  o commit do lado direito (padrão: a árvore de trabalho, com o que ainda não foi gravado em commit)
  --familia=<id>     a família, no lugar da peça
  --perfis=<a,b>     os perfis da família, um par de painéis por linha
  --vista=<v>        ${Object.keys(VISTAS_BANCADA).join(', ')} (padrão: isometrica)
  --saida=<png>      onde gravar a imagem (padrão: tools/bancadas/out/antes-e-depois-<nome>.png)
  --ajuda            esta mensagem

Imprime as faces e o hash de cada lado; o do perfil é o do aprovacao.json. O que não mudou entre os dois lados é recusado, sem imagem.
Precisa do Chromium do Playwright.
`;

/** O que a ferramenta recusa, com o conserto na mensagem. */
export class Recusa extends Error {}

const COM_VALOR = ['antes', 'depois', 'familia', 'perfis', 'vista', 'saida'];

/** Os argumentos lidos e conferidos: `{ peca, familia, perfis, antes, depois, vista, saida }`. */
export function lerArgumentos(argv) {
  const o = { peca: null, familia: null, perfis: [], antes: null, depois: null, vista: 'isometrica', saida: null };
  const pecas = argv.filter((a) => !a.startsWith('--'));
  for (const arg of argv.filter((a) => a.startsWith('--'))) {
    const [, nome, valor] = /^--([^=]*)=?(.*)$/s.exec(arg);
    if (!COM_VALOR.includes(nome)) throw new Recusa(`opção desconhecida ${arg}; as válidas são ${COM_VALOR.map((n) => `--${n}=`).join(', ')} e --ajuda`);
    if (!valor) throw new Recusa(`a opção --${nome} veio sem valor; escreva --${nome}=<valor>, com o sinal de igual`);
    o[nome] = nome === 'perfis' ? [...new Set(valor.split(',').map((p) => p.trim()).filter(Boolean))] : valor;
  }
  if (pecas.length > 1) throw new Recusa(`vieram ${pecas.length} peças (${pecas.join(', ')}), e o comando compara uma por vez`);
  o.peca = pecas[0] ?? null;
  if (Boolean(o.peca) === Boolean(o.familia)) throw new Recusa(`${o.peca ? `vieram a peça ${o.peca} e a família ${o.familia}` : 'não veio peça nem família'}; dê a peça, ou --familia=<id> --perfis=<a,b>`);
  if (o.familia && !o.perfis.length) throw new Recusa(`falta dizer os perfis da família ${o.familia}: --perfis=<a,b> (npm run familia -- ver lista os de cada uma)`);
  if (o.peca && o.perfis.length) throw new Recusa('--perfis só vale com --familia=<id>');
  if (!o.antes) throw new Recusa('falta o commit do lado esquerdo: --antes=<commit>');
  if (!VISTAS_BANCADA[o.vista]) throw new Recusa(`a vista "${o.vista}" não existe; as da bancada são ${Object.keys(VISTAS_BANCADA).join(', ')}`);
  return o;
}

/* ---------- o processo de um lado: roda este arquivo com `--lado`, e importa tudo da árvore pedida ---------- */

async function malhasDaArvore({ raiz, peca, familia, perfis, saida }) {
  const daArvore = (caminho) => import(pathToFileURL(join(raiz, caminho)).href);
  const { executarReceita } = await daArvore('src/autoria/executar-receita.js');
  const gravar = (i, { neutro, materiais = {} }) => writeFileSync(join(saida, `${i}.json`), JSON.stringify({ materiais, neutro: neutroEmTexto(neutro) }));
  if (peca) {
    const { importarReceita, receitaDoModulo } = await daArvore('tools/modelar/importar-receita.mjs');
    const { resolverCaminhoReceita } = await daArvore('tools/modelar/resolver-caminho-receita.mjs');
    const receita = receitaDoModulo(await importarReceita(resolverCaminhoReceita(peca, { raiz })));
    gravar(0, { neutro: executarReceita(receita).neutro, materiais: receita.MATERIAIS });
    return;
  }
  const { FAMILIAS } = await daArvore('procedural/familias/index.js');
  const { expandirChamadasDeComposicao } = await daArvore('procedural/nucleo/composicoes.js');
  const { MATERIAL_NEUTRO, ambienteDaExecucao, pontosDosPerfis, receitaDaFamilia } = await daArvore('tools/modelar/aprovacao-da-familia.mjs');
  const achada = FAMILIAS.find((f) => f.contrato.id === familia);
  if (!achada) throw new Error(`a família '${familia}' não existe neste lado; as registradas são ${FAMILIAS.map((f) => f.contrato.id).join(', ')}`);
  const pontos = pontosDosPerfis(achada.contrato);
  const faltam = perfis.filter((p) => !pontos[p]);
  if (faltam.length) throw new Error(`a família '${familia}' não tem neste lado o perfil ${faltam.join(', ')}; os perfis são ${Object.keys(pontos).join(', ') || 'nenhum'}`);
  /* o mesmo caminho da aprovação (`executar`), com o material neutro em cada nome que a composição usa: ele entra no neutro, e com isso o
     hash é o do aprovacao.json */
  perfis.forEach((perfil, i) => {
    const { execucao } = ambienteDaExecucao(achada, { medir: false });
    const receita = receitaDaFamilia(achada, pontos[perfil]);
    const { passos } = expandirChamadasDeComposicao(execucao.registroComposicoes, receita.CHAMADAS_COMPOSICOES);
    receita.MATERIAIS = Object.fromEntries(passos.filter(([op, args]) => op === 'material' && typeof args?.usa === 'string').map(([, args]) => [args.usa, MATERIAL_NEUTRO]));
    gravar(i, { neutro: executarReceita(receita, execucao).neutro, materiais: receita.MATERIAIS });
  });
}

/* ---------- o processo que conduz ---------- */

const git = (raiz, args) => execFileSync('git', args, { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

function commitDe(raiz, nome) {
  try { return git(raiz, ['rev-parse', '--verify', '--quiet', '--end-of-options', `${nome}^{commit}`]); } catch {
    throw new Recusa(`o commit "${nome}" não existe neste repositório; confira com git log, ou traga-o com git fetch`);
  }
}

function arvoreDoCommit(raiz, commit, pasta) {
  const arvore = join(pasta, 'arvore');
  const pacote = join(pasta, 'arvore.tar');
  mkdirSync(arvore);
  git(raiz, ['archive', '--format=tar', '-o', pacote, commit, '--', '.', ...FORA_DA_ARVORE]);
  execFileSync('tar', ['-x', '-f', pacote, '-C', arvore]);
  rmSync(pacote);
  const pacotes = [REPO, raizPrincipalDe(REPO)].filter(Boolean).map((r) => join(r, 'node_modules')).find((p) => existsSync(p));
  if (!pacotes) throw new Recusa('esta árvore não tem node_modules; rode npm ci');
  symlinkSync(pacotes, join(arvore, 'node_modules'), 'dir');
  return arvore;
}

/** As malhas dos dois lados: `[{ nome, antes: { neutro, materiais }, depois: {...} }]` e os rótulos. `temporarios` é onde a pasta nasce. */
export function malhasDosDoisLados({ peca, familia, perfis, antes, depois }, { raiz = REPO, temporarios = tmpdir() } = {}) {
  const nomes = peca ? [peca] : perfis;
  const lados = [['antes', antes], ['depois', depois]].map(([lado, nome]) => ({ lado, commit: nome ? commitDe(raiz, nome) : null }));
  const pasta = mkdtempSync(join(temporarios, 'antes-e-depois-'));
  const desfazer = () => rmSync(pasta, { recursive: true, force: true });
  /* o `finally` não roda quando o processo é interrompido: o sinal vira saída, e a saída desfaz a pasta */
  const interromper = () => process.exit(130);
  process.once('exit', desfazer);
  process.once('SIGINT', interromper);
  process.once('SIGTERM', interromper);
  try {
    for (const l of lados) {
      l.rotulo = l.commit ? l.commit.slice(0, 9) : 'a árvore de trabalho';
      const saida = join(pasta, l.lado);
      mkdirSync(saida);
      const arvore = l.commit ? arvoreDoCommit(raiz, l.commit, saida) : raiz;
      const pedido = JSON.stringify({ raiz: arvore, peca, familia, perfis, saida });
      const r = spawnSync(process.execPath, ['--import', pathToFileURL(join(REPO, 'tools/modelar/resolucao-da-raiz.mjs')).href, ESTE, '--lado', pedido], { cwd: arvore, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
      if (r.status !== 0) throw new Recusa(`o lado ${l.lado} (${l.rotulo}) não deu a malha com o código dele e as dependências instaladas aqui: ${(r.error?.message ?? r.stderr).trim().slice(-1200)}\nCorrija o pedido, ou escolha outro commit em --${l.lado}=; a ferramenta não troca o código dele pelo de outro.`);
      l.malhas = nomes.map((_, i) => {
        const { materiais, neutro } = JSON.parse(readFileSync(join(saida, `${i}.json`), 'utf8'));
        return { materiais, neutro: lerNeutroEmTexto(neutro).neutro };
      });
    }
  } finally {
    desfazer();
    process.off('exit', desfazer);
    process.off('SIGINT', interromper);
    process.off('SIGTERM', interromper);
  }
  return { rotulos: lados.map((l) => l.rotulo), pares: nomes.map((nome, i) => ({ nome, antes: lados[0].malhas[i], depois: lados[1].malhas[i] })) };
}

/** Os painéis para a captura, em pares; recusa todos quando algum par tem a mesma malha. */
export function paineisDosPares({ rotulos, pares }, hashDe) {
  const paineis = pares.flatMap(({ nome, antes, depois }) => [antes, depois].map(({ neutro, materiais }, k) => {
    const hash = hashDe(neutro);
    return {
      titulo: `${nome}, ${['antes', 'depois'][k]}`,
      nota: `${neutro.F.size} faces, ${hash.slice(0, 19)}, ${rotulos[k]}`,
      hash,
      neutro,
      receita: { meta: { nome }, PASSOS: [], MATERIAIS: materiais },
    };
  }));
  const iguais = pares.flatMap(({ nome }, i) => (paineis[2 * i].hash === paineis[2 * i + 1].hash ? [{ nome, hash: paineis[2 * i].hash }] : []));
  if (iguais.length) {
    const sobram = pares.map(({ nome }) => nome).filter((nome) => !iguais.some((x) => x.nome === nome));
    throw new Recusa(`${iguais.map(({ nome, hash }) => `'${nome}' tem a mesma malha nos dois lados (${rotulos[0]} ${hash.slice(0, 19)}, ${rotulos[1]} ${hash.slice(0, 19)})`).join('; ')}. Nenhuma imagem foi gravada. ${sobram.length ? `Peça só o que mudou, com --perfis=${sobram.join(',')}, ou aponte` : 'Aponte'} em --antes= um commit anterior à mudança.`);
  }
  return paineis;
}

export async function antesEDepois(argv, { raiz = REPO, temporarios = tmpdir(), capturar = null, log = console.log } = {}) {
  const pedido = lerArgumentos(argv);
  const lados = malhasDosDoisLados(pedido, { raiz, temporarios });
  const { hashDe } = await import('./aprovacao-da-familia.mjs');
  const paineis = paineisDosPares(lados, hashDe);
  for (const p of paineis) log(`  ${p.titulo}: ${p.nota}`);
  const { capturarLadoALado, diferencaDeCamera } = await import('./esboco-nucleo.mjs');
  const nome = (pedido.peca ?? `${pedido.familia}-${pedido.perfis.join('-')}`).replace(/\.js$/, '').replace(/[^\w-]+/g, '-');
  const res = await (capturar ?? capturarLadoALado)({
    paineis, vista: pedido.vista, saida: resolve(pedido.saida ?? join(REPO, 'tools/bancadas/out', `antes-e-depois-${nome}.png`)), malhaPronta: true, colunas: 2,
    titulo: `${pedido.peca ?? pedido.familia}: ${lados.rotulos[0]} e ${lados.rotulos[1]}`,
    rodape: `Mesma câmera em todos os painéis: vista ${pedido.vista}, ortográfica, centrada na caixa que junta as malhas. Cada lado saiu do código do seu commit (npm run antes-e-depois).`,
  });
  log(`mesma câmera: a caixa comum difere no máximo ${diferencaDeCamera(res.telas).toExponential(2)} do quadro entre as capturas`);
  log(`imagem: ${res.saida} (${res.largura}x${res.altura})`);
  return res;
}

async function principal(argv) {
  if (argv[0] === '--lado') { await malhasDaArvore(JSON.parse(argv[1])); return 0; }
  if (argv.includes('--ajuda') || !argv.length) { process.stdout.write(AJUDA); return argv.length ? 0 : 2; }
  await antesEDepois(argv);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === ESTE) {
  principal(process.argv.slice(2)).then((codigo) => { process.exitCode = codigo; }, (e) => {
    console.error(process.argv[2] === '--lado' ? e.message : `antes-e-depois: ${e.message}`);
    process.exitCode = e instanceof Recusa ? 1 : 2;
  });
}
