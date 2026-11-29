#!/usr/bin/env node
/* volume-das-booleanas.mjs — o volume do que cada booleana entrega, contra o da Manifold direta sobre os mesmos operandos.
 *
 * POR QUE EXISTE. A booleana do núcleo corta pela Manifold e corrige a saída dela. Nenhuma conferência olhava o volume do que ela
 * aceitava (linha "Booleana que aceita forma errada sem recusa" do backlog). Esta ferramenta mede, para cada passo `unir`,
 * `subtrair` e `intersectar` do acervo e para os casos conhecidos em `tools/fixtures/booleana-por-volume/`, o volume entregue e o
 * esperado, e diz onde a diferença passa do limite. Ela só mede: não recusa, não muda a malha e não decide o que fazer com a peça.
 *
 * COMO OBTÉM OS OPERANDOS. Sem tocar na booleana: a ferramenta roda a receita até o passo (prefixo da lista de passos) com as três
 * funções estáticas da Manifold (`union`, `difference`, `intersection`) embrulhadas, e guarda a malha de cada operando que o núcleo
 * entregou a elas, na referência local e na grade que a booleana usa. O volume esperado é o da `volumeEsperadoPelaManifold` do
 * núcleo sobre essas mesmas malhas, e o entregue é o volume com sinal das faces que o passo publicou na origem dele.
 *
 * Uso: node tools/modelar/volume-das-booleanas.mjs [--peca=<nome>] [--casos] [--sem-acervo] [--json] [--saida=<arquivo>]
 *      [--limite=<relativo>] [--so-divergentes]
 * Sem opção mede o acervo inteiro e os casos. Sai 0 e imprime a tabela; sai 2 em argumento ruim. A divergência não muda o código de
 * saída: o plano da booleana conferida por volume decide o que a recusa faz. */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { criarMemoriaDeExecucao } from '../../procedural/nucleo/entrada.js';
import { manifoldCarregada } from '../../procedural/nucleo/manifold.js';
import {
  OPERACOES_DA_BOOLEANA, diferencaDeVolume, volumeEsperadoPelaManifold, volumeDaMalha,
} from '../../procedural/nucleo/volume-da-booleana.js';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const ACERVO = join(REPO, 'procedural/pecas');
const FIXTURES = join(REPO, 'tools/fixtures/booleana-por-volume');
export const LIMITE_PADRAO = 1e-6;
const DEGRAU_DO_PERCENTUAL = 0.01;

const AJUDA = `volume-das-booleanas — o volume que cada booleana entrega contra o da Manifold direta

Uso: node tools/modelar/volume-das-booleanas.mjs [opções]

  --peca=<nome>      só a peça do acervo com este nome (o caminho sob procedural/pecas, como em "furgao" ou "braco-robotico/partes/ombro")
  --casos            só os casos de tools/fixtures/booleana-por-volume/
  --exceto=<a,b>     pula estas peças do acervo (nomes separados por vírgula)
  --passo=<n,m>      só estes passos da lista (exige --peca); cada um roda a receita só até ele, sem passar pelas outras booleanas, e é a conferência por prefixo de um passo do --final
  --final            mede cada peça com UMA execução só: o entregue é lido do estado final da peça (as faces que o passo publicou e que ainda existem), o que é aproximado quando um passo seguinte corta ou move essas faces; serve às peças em que o prefixo por passo é caro demais
  --sem-acervo       não mede o acervo (mede só os casos)
  --so-divergentes   imprime só os passos acima do limite, recusados ou sem captura
  --limite=<n>       limite de diferença relativa que marca divergência (padrão ${LIMITE_PADRAO})
  --progresso        escreve em stderr cada peça medida, com os passos e o tempo
  --json             imprime o JSON em vez da tabela
  --saida=<arquivo>  grava também o JSON neste arquivo
  --ajuda            este texto

Cada linha da tabela é um passo de booleana: peça, passo, operação, volume entregue, esperado, diferença absoluta e relativa, e a
situação (ok, divergente, recusada pelo núcleo ou sem captura). A ferramenta só mede.`;

/* ---- as receitas do acervo ---- */
export function receitasDoAcervo(pasta = ACERVO) {
  const achadas = [];
  const varrer = (dir) => {
    let entradas;
    try { entradas = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    if (entradas.some((e) => e.isFile() && e.name === 'receita.js')) achadas.push(join(dir, 'receita.js'));
    for (const e of entradas) if (e.isDirectory() && e.name !== 'referencias' && e.name !== 'rodadas') varrer(join(dir, e.name));
  };
  varrer(pasta);
  return achadas.sort().map((arquivo) => ({
    nome: relative(pasta, join(arquivo, '..')).replaceAll('\\', '/').replace(/\/partes\//, '/'),
    arquivo,
  }));
}

/* ---- a captura dos operandos ---- */
/* Embrulha `union`, `difference` e `intersection` da Manifold: cada chamada guarda a malha de cada operando e a operação. Devolve
   `{ chamadas, restaurar }`; `chamadas` cresce na ordem em que o núcleo chama. */
export function instalarCaptura(wasm = manifoldCarregada()) {
  if (!wasm) throw new Error('volume-das-booleanas: a Manifold não carregou');
  const chamadas = [];
  const originais = {};
  for (const [op, nome] of Object.entries(OPERACOES_DA_BOOLEANA)) {
    const original = wasm.Manifold[nome];
    originais[nome] = original;
    wasm.Manifold[nome] = function capturada(lista, ...resto) {
      if (Array.isArray(lista)) {
        try {
          chamadas.push({
            op,
            operandos: lista.map((m) => {
              const malha = m.getMesh();
              /* o `getMesh` separa o vértice quando a propriedade extra difere: a posição igual volta a ser o mesmo vértice */
              const n = malha.numProp, vertices = [], indice = new Map(), remapa = [];
              for (let k = 0; k < malha.vertProperties.length; k += n) {
                const p = [malha.vertProperties[k], malha.vertProperties[k + 1], malha.vertProperties[k + 2]];
                const chave = p.join(',');
                if (!indice.has(chave)) { indice.set(chave, vertices.length); vertices.push(p); }
                remapa.push(indice.get(chave));
              }
              const triangulos = [];
              for (let k = 0; k < malha.triVerts.length; k += 3) triangulos.push([remapa[malha.triVerts[k]], remapa[malha.triVerts[k + 1]], remapa[malha.triVerts[k + 2]]]);
              return { vertices, triangulos };
            }),
          });
        } catch { /* a captura nunca derruba a booleana */ }
      }
      return original.call(this, lista, ...resto);
    };
  }
  return {
    chamadas,
    /* o passo `i` terminou: as chamadas dele são as que vieram depois da marca do passo anterior */
    marcas: new Map(),
    marcar(i) { this.marcas.set(i, chamadas.length); },
    restaurar() { for (const [nome, f] of Object.entries(originais)) wasm.Manifold[nome] = f; },
  };
}

/* ---- a medida de uma lista de passos ---- */
/* Mede cada passo de booleana de `modulo` (`{ PASSOS, PARAMS, ... }`): uma linha por passo. `aoMedir(linha)` recebe cada uma. */
export function medirBooleanasDoModulo(modulo, { limite = LIMITE_PADRAO, aoMedir = null, modo = 'prefixo', soPassos = null } = {}) {
  if (modo === 'final') return medirNoEstadoFinal(modulo, { limite, aoMedir });
  const passos = modulo.PASSOS;
  const linhas = [];
  /* a memória de execução do núcleo guarda o estado depois de cada booleana, e o prefixo seguinte recomeça dali em vez de refazer a
     receita inteira (sem ela o acervo levava mais de 10 minutos). Ela não muda o resultado: é a mesma do núcleo, provada bit a bit. */
  const memoria = criarMemoriaDeExecucao({ maximo: 2 });
  memoria.deveGuardar = (i, { op }) => Boolean(OPERACOES_DA_BOOLEANA[op]);
  for (let i = 0; i < passos.length; i++) {
    const op = passos[i][0];
    if (!OPERACOES_DA_BOOLEANA[op]) continue;
    if (soPassos && !soPassos.includes(i)) continue;
    const origemId = passos[i][1]?.origemId;
    const captura = instalarCaptura();
    let neutro, ms;
    const t0 = performance.now();
    try { ({ neutro } = executarReceita({ ...modulo, PASSOS: passos.slice(0, i + 1) }, { memoria, aoRastrear: (j) => captura.marcar(j) })); }
    catch (erro) {
      captura.restaurar();
      linhas.push({ passo: i, op, origemId, situacao: 'erro', motivo: String(erro?.message ?? erro).slice(0, 160) });
      aoMedir?.(linhas.at(-1));
      continue;
    } finally { captura.restaurar(); }
    ms = performance.now() - t0;
    const registros = (neutro.origens.get(origemId) ?? []).filter((r) => r.op === op && r.passo === i);
    const recusa = neutro.orfaos.find((o) => o.passo === i || o.op === op);
    const doInicio = i > 0 ? (captura.marcas.get(i - 1) ?? 0) : 0;
    const doPasso = captura.chamadas.slice(doInicio).find((c) => c.op === op) ?? null;
    const base = { passo: i, op, origemId, ms: Math.round(ms) };
    let linha;
    if (!registros.length) linha = { ...base, situacao: 'recusada', motivo: String(recusa?.motivo ?? recusa?.texto ?? recusa?.erro ?? 'sem registro de origem').slice(0, 200) };
    else if (!doPasso) linha = { ...base, situacao: 'sem-captura', motivo: 'a Manifold não foi chamada pelo passo' };
    else {
      const faces = registros.flatMap((r) => r.faces).filter((f) => neutro.F.has(f));
      const entregue = volumeDaMalha(neutro, faces);
      const esperado = volumeEsperadoPelaManifold(op, doPasso.operandos);
      const d = diferencaDeVolume(entregue, esperado);
      linha = { ...base, ...d, faces: faces.length, situacao: d.diferencaRelativa > limite ? 'divergente' : 'ok' };
    }
    linhas.push(linha);
    aoMedir?.(linha);
  }
  return linhas;
}


/* O modo `--final`: uma execução só, com a captura ligada do começo ao fim e a marca de cada passo; o entregue de cada booleana é lido
   do estado final, nas faces que o passo publicou e que ainda existem. Se alguma sumiu (um passo seguinte as cortou ou consumiu), o
   volume é de menos e a linha diz `final-parcial`: não vale como prova, só como alerta. */
function medirNoEstadoFinal(modulo, { limite, aoMedir }) {
  const passos = modulo.PASSOS;
  const captura = instalarCaptura();
  let neutro;
  try { ({ neutro } = executarReceita(modulo, { aoRastrear: (j) => captura.marcar(j) })); }
  finally { captura.restaurar(); }
  const linhas = [];
  for (let i = 0; i < passos.length; i++) {
    const op = passos[i][0];
    if (!OPERACOES_DA_BOOLEANA[op]) continue;
    const origemId = passos[i][1]?.origemId;
    const registros = (neutro.origens.get(origemId) ?? []).filter((r) => r.op === op && r.passo === i);
    const doInicio = i > 0 ? (captura.marcas.get(i - 1) ?? 0) : 0;
    const doPasso = captura.chamadas.slice(doInicio, captura.marcas.get(i) ?? undefined).find((c) => c.op === op) ?? null;
    const base = { passo: i, op, origemId };
    let linha;
    if (!registros.length) linha = { ...base, situacao: 'recusada', motivo: 'sem registro de origem no estado final' };
    else if (!doPasso) linha = { ...base, situacao: 'sem-captura', motivo: 'a Manifold não foi chamada pelo passo' };
    else {
      const todas = registros.flatMap((r) => r.faces);
      const faces = todas.filter((f) => neutro.F.has(f));
      const d = diferencaDeVolume(volumeDaMalha(neutro, faces), volumeEsperadoPelaManifold(op, doPasso.operandos));
      const parcial = faces.length < todas.length;
      linha = { ...base, ...d, faces: faces.length, situacao: parcial ? 'final-parcial' : d.diferencaRelativa > limite ? 'divergente' : 'ok', ...(parcial ? { motivo: `${todas.length - faces.length} de ${todas.length} faces do passo não existem mais no estado final` } : {}) };
    }
    linhas.push(linha);
    aoMedir?.(linha);
  }
  return linhas;
}

/* ---- as linhas dos casos e do acervo ---- */
export function lerCasos(pasta = FIXTURES) {
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta).filter((n) => n.endsWith('.json')).sort().map((n) => {
    const j = JSON.parse(readFileSync(join(pasta, n), 'utf8'));
    return { nome: `caso/${n.replace(/\.json$/, '')}`, descricao: j.descricao ?? '', variantes: j.variantes ?? [{ nome: '', passos: j.passos }], arquivo: join(pasta, n) };
  });
}

export async function medirAcervo({ peca = null, limite = LIMITE_PADRAO, aoMedir = null, aoTerminarPeca = null, exceto = [], final = false, soPassos = null } = {}) {
  const saida = [];
  for (const { nome, arquivo } of receitasDoAcervo()) {
    if (peca && nome !== peca) continue;
    if (exceto.includes(nome)) continue;
    let modulo;
    try { const m = await import(pathToFileURL(arquivo).href); modulo = m.default ?? m; } catch (erro) { saida.push({ peca: nome, linhas: [{ passo: -1, op: '-', situacao: 'erro', motivo: `a receita não importou: ${String(erro?.message ?? erro).slice(0, 160)}` }] }); continue; }
    if (!Array.isArray(modulo?.PASSOS)) continue;
    const t0 = performance.now();
    const linhas = medirBooleanasDoModulo(modulo, { limite, modo: final ? 'final' : 'prefixo', soPassos, aoMedir: aoMedir ? (l) => aoMedir(nome, l) : null });
    if (linhas.length) saida.push({ peca: nome, linhas, ms: Math.round(performance.now() - t0) });
    aoTerminarPeca?.(nome, linhas.length, performance.now() - t0);
  }
  return saida;
}

export function medirCasos({ limite = LIMITE_PADRAO, aoMedir = null } = {}) {
  const saida = [];
  for (const caso of lerCasos()) {
    for (const v of caso.variantes) {
      const nome = v.nome ? `${caso.nome}/${v.nome}` : caso.nome;
      const linhas = medirBooleanasDoModulo({ PASSOS: v.passos, PARAMS: {} }, { limite, aoMedir: aoMedir ? (l) => aoMedir(nome, l) : null });
      saida.push({ peca: nome, linhas, descricao: caso.descricao });
    }
  }
  return saida;
}

/* ---- a tabela ---- */
const num = (x) => (Number.isFinite(x) ? x.toPrecision(7) : String(x));
const exp = (x) => (x === 0 ? '0' : Number.isFinite(x) ? x.toExponential(2) : String(x));

export function resumo(grupos, limite = LIMITE_PADRAO) {
  const todas = grupos.flatMap((g) => g.linhas.map((l) => ({ ...l, peca: g.peca })));
  const medidas = todas.filter((l) => l.situacao === 'ok' || l.situacao === 'divergente');
  return {
    pecas: grupos.length,
    booleanas: todas.length,
    medidas: medidas.length,
    divergentes: medidas.filter((l) => l.diferencaRelativa > limite).length,
    parciais: todas.filter((l) => l.situacao === 'final-parcial').length,
    acimaDe1Porcento: medidas.filter((l) => l.diferencaRelativa > DEGRAU_DO_PERCENTUAL).length,
    recusadas: todas.filter((l) => l.situacao === 'recusada').length,
    semCaptura: todas.filter((l) => l.situacao === 'sem-captura').length,
    erros: todas.filter((l) => l.situacao === 'erro').length,
    limite,
  };
}

export function tabela(grupos, { soDivergentes = false } = {}) {
  const linhas = ['| Peça | Passo | Op | Entregue | Esperado | Dif. absoluta | Dif. relativa | Situação |', '| --- | --- | --- | --- | --- | --- | --- | --- |'];
  for (const g of grupos) for (const l of g.linhas) {
    if (soDivergentes && l.situacao === 'ok') continue;
    const medida = l.entregue === undefined ? '| - | - | - | -' : `| ${num(l.entregue)} | ${num(l.esperado)} | ${exp(l.diferencaAbsoluta)} | ${exp(l.diferencaRelativa)}`;
    linhas.push(`| ${g.peca} | ${l.passo} | ${l.op} ${medida} | ${l.situacao}${l.motivo ? `: ${l.motivo}` : ''} |`);
  }
  return linhas.join('\n');
}

/* ---- a linha de comando ---- */
export function lerArgumentos(argv) {
  const o = { peca: null, casos: false, semAcervo: false, exceto: [], passos: null, final: false, soDivergentes: false, progresso: false, json: false, saida: null, limite: LIMITE_PADRAO, ajuda: false };
  for (const a of argv) {
    if (a === '--ajuda' || a === '-h') o.ajuda = true;
    else if (a === '--casos') o.casos = true;
    else if (a === '--sem-acervo') o.semAcervo = true;
    else if (a === '--so-divergentes') o.soDivergentes = true;
    else if (a.startsWith('--passo=')) { o.passos = a.slice(8).split(',').map(Number); if (o.passos.some((n) => !Number.isInteger(n) || n < 0)) throw new Error(`--passo pede inteiros não negativos separados por vírgula, e veio '${a.slice(8)}'`); }
    else if (a === '--final') o.final = true;
    else if (a.startsWith('--exceto=')) o.exceto = a.slice(9).split(',').filter(Boolean);
    else if (a === '--progresso') o.progresso = true;
    else if (a === '--json') o.json = true;
    else if (a.startsWith('--peca=')) o.peca = a.slice(7);
    else if (a.startsWith('--saida=')) o.saida = a.slice(8);
    else if (a.startsWith('--limite=')) { o.limite = Number(a.slice(9)); if (!(o.limite >= 0)) throw new Error(`--limite pede um número não negativo, e veio '${a.slice(9)}'`); }
    else throw new Error(`argumento desconhecido '${a}'; use --ajuda`);
  }
  return o;
}

async function principal() {
  let o;
  try { o = lerArgumentos(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exit(2); }
  if (o.passos && !o.peca) { console.error('--passo exige --peca=<nome>; use --ajuda'); process.exit(2); }
  if (o.passos && o.final) { console.error('--passo e --final não se combinam: --passo é o modo por prefixo; use --ajuda'); process.exit(2); }
  if (o.ajuda) { console.log(AJUDA); return; }
  const t0 = performance.now();
  const grupos = [];
  if (!o.casos && !o.semAcervo) grupos.push(...await medirAcervo({ peca: o.peca, limite: o.limite, exceto: o.exceto, final: o.final, soPassos: o.passos, aoTerminarPeca: o.progresso ? (n, k, ms) => console.error(`${n}: ${k} passos, ${(ms / 1000).toFixed(1)} s`) : null }));
  if (!o.peca) grupos.push(...medirCasos({ limite: o.limite }));
  const tempo = (performance.now() - t0) / 1000;
  const r = resumo(grupos, o.limite);
  const dados = { resumo: r, tempoEmSegundos: Number(tempo.toFixed(1)), grupos };
  if (o.saida) writeFileSync(resolve(o.saida), `${JSON.stringify(dados, null, 2)}\n`);
  if (o.json) { console.log(JSON.stringify(dados, null, 2)); return; }
  console.log(tabela(grupos, { soDivergentes: o.soDivergentes }));
  console.log(`\n${r.booleanas} passos de booleana em ${r.pecas} peças e casos; ${r.medidas} medidos, ${r.divergentes} acima de ${r.limite} relativo, ${r.acimaDe1Porcento} acima de 1%, ${r.recusadas} recusados pelo núcleo, ${r.semCaptura} sem captura, ${r.erros} com erro; ${tempo.toFixed(1)} s.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await principal();
