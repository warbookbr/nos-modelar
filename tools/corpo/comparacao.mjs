/* comparacao.mjs — `npm run corpo -- medir <depois> --contra=<antes>`: de onde vem cada versão do corpo, quem a mede (no máximo duas linhas de execução) e o relatório.
 * As contas são de `procedural/familias/corpo/comparacao.js`.
 *
 * Uma versão é um conjunto de malhas com nome, e sai de:
 *   ficha salva ou arquivo de ficha   `perto` e `longe`, geradas agora
 *   perfil (`neutro`, `zumbi`)        `perto` e `longe`, geradas agora
 *   base 2 (`base2-alto`, `-medio`, `-leve`)  só `perto`, com o esqueleto da versão (`base-2.mjs`)
 *   corpo em ensaio                   arquivo `.json` ou `.json.gz` com `{ "esqueleto": opcional, "malhas": { "<nome>": malha } }`. A malha é
 *                                     `{ "vertices": [[x, y, z]] em milímetro, "faces": [[a, b, c]], "pesos": [...], "aneis": [{ "vs": [...], ... }] }`, e o peso
 *                                     de cada ponto é `{ "<osso>": peso }` ou `{ "mapa": [["<osso>", peso]] }`. Sem `esqueleto`, é o do corpo. O campo opcional
 *                                     `normais` traz, por face, três vetores de comprimento 1, um por canto, no repouso: o desenho usa esses no lugar dos das faces.
 * `arquivo#medio` fica só com as malhas `medio-*` e tira o prefixo, para casar com `perto` e `longe` de uma ficha. `--gravar=<arquivo>` grava qualquer versão nesse
 * formato, e é assim que se guarda o antes de mexer no gerador. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { ESQUELETO_DO_CORPO, corpo } from '../../procedural/familias/corpo/corpo.js';
import { PERFIS } from '../../procedural/familias/corpo/perfis.js';
import { malhaDaFicha } from '../../procedural/familias/corpo/ficha.js';
import { conferirEnsaio, deslocamentoDaForma, MEDIDAS, medirNoMovimento, medirParado, mudancasNoMovimento, peleEmMovimento } from '../../procedural/familias/corpo/comparacao.js';
import { QUADROS_POR_SEGUNDO } from '../../procedural/familias/corpo/conferencia.js';
import { lerClipeDoCorpo, posturaDosGiros, prepararEsqueleto } from '../../procedural/familias/corpo/medidas.js';
import { POSES_EXTREMAS } from '../../procedural/familias/corpo/poses-extremas.js';
import { clipesDoCorpo } from './biblioteca.mjs';
import { NOMES_DA_BASE_2, ehBase2, lerBase2 } from './base-2.mjs';
import { lerFicha, nomesSalvos } from './fichas.mjs';

const DETALHES = ['perto', 'longe'];
export const SELETOR = /^(.*\.json(?:\.gz)?)(?:#([a-z0-9-]+))?$/;
const texto = (x) => JSON.stringify(x, (k, v) => (v instanceof Map ? { mapa: [...v] } : v));
const lerJson = (arquivo) => JSON.parse((arquivo.endsWith('.gz') ? gunzipSync(readFileSync(arquivo)) : readFileSync(arquivo)).toString());

function doEnsaio(arquivo, dado, recorte) {
  const esqueleto = dado.esqueleto ?? ESQUELETO_DO_CORPO;
  const malhas = Object.fromEntries(Object.entries(dado.malhas).flatMap(([nome, m]) => {
    if (recorte && !nome.startsWith(`${recorte}-`)) return [];
    const pesos = m.pesos?.map((w) => new Map(w?.mapa ?? Object.entries(w ?? {}))); const malha = { ...m, pesos }; conferirEnsaio(malha, esqueleto, nome);
    return [[recorte ? nome.slice(recorte.length + 1) : nome, malha]];
  }));
  if (!Object.keys(malhas).length) throw new Error(`corpo: '${arquivo}' não tem malha${recorte ? ` '${recorte}-*'; tem ${Object.keys(dado.malhas).join(', ')}` : ''}`);
  return { esqueleto, malhas };
}

/** Se `qual` é um arquivo de corpo em ensaio, e não ficha nem perfil. */
export const ehEnsaio = (qual) => { if (ehBase2(qual)) return true; const [, arquivo] = SELETOR.exec(qual) ?? []; return Boolean(arquivo) && existsSync(arquivo) && Boolean(lerJson(arquivo).malhas); };
/** A versão que `qual` nomeia: `{ nome, esqueleto, malhas }`. */
export function lerVersao(qual, { transicao = 1 } = {}) {
  const gerada = (de) => ({ nome: qual, esqueleto: ESQUELETO_DO_CORPO, malhas: Object.fromEntries(DETALHES.map((d) => [d, de(d)])) });
  if (ehBase2(qual)) { const { esqueleto, malha } = lerBase2(qual); conferirEnsaio(malha, esqueleto, qual); return { nome: qual, esqueleto, malhas: { perto: malha } }; }
  if (Object.hasOwn(PERFIS, qual)) return gerada((detalhe) => corpo({ corpo: qual, nivel: 1, transicao, ossosPorVertice: 2, detalhe }));
  const [, arquivo, recorte] = SELETOR.exec(qual) ?? [];
  if (arquivo) {
    if (!existsSync(arquivo)) throw new Error(`corpo: o arquivo '${arquivo}' não existe`);
    const dado = lerJson(arquivo); if (dado.malhas) return { nome: qual, ...doEnsaio(arquivo, dado, recorte) };
    if (recorte) throw new Error(`corpo: '#${recorte}' escolhe malhas de um corpo em ensaio, e '${arquivo}' é uma ficha`);
    return gerada((detalhe) => malhaDaFicha(dado, { detalhe, transicao }));
  }
  if (!nomesSalvos().includes(qual)) throw new Error(`corpo: '${qual}' não é ficha salva (${nomesSalvos().join(', ')}), perfil (${Object.keys(PERFIS).join(', ')}), base 2 (${NOMES_DA_BASE_2.join(', ')}) nem arquivo .json ou .json.gz`);
  const ficha = lerFicha(qual); return gerada((detalhe) => malhaDaFicha(ficha, { detalhe, transicao }));
}

/** Grava a versão no formato do corpo em ensaio. */
export function gravarVersao(versao, arquivo) {
  if (!/\.json(\.gz)?$/.test(arquivo)) throw new Error(`corpo: --gravar pede um arquivo .json ou .json.gz, e veio '${arquivo}'`);
  const malhas = Object.fromEntries(Object.entries(versao.malhas).map(([k, { vertices, faces, pesos, zonas, vincos, aneis, normais }]) => [k, { vertices, faces, pesos, zonas, vincos, aneis, normais }]));
  const t = texto({ esqueleto: versao.esqueleto, malhas }); mkdirSync(dirname(arquivo), { recursive: true }); writeFileSync(arquivo, arquivo.endsWith('.gz') ? gzipSync(t, { level: 9 }) : t); return arquivo;
}

/** As poses extremas, um quadro cada, e todos os movimentos da biblioteca que são do esqueleto do corpo: o que entra lá entra aqui. */
export function movimentosDoCorpo(prep, { clipes = clipesDoCorpo().map((r) => r.clipe) } = {}) {
  return [
    ...POSES_EXTREMAS.map((p) => ({ id: `pose:${p.id}`, quadros: [0], postura: () => posturaDosGiros(prep, p.giros) })),
    ...clipes.map((c) => { const leitor = lerClipeDoCorpo(prep, c), n = Math.ceil(c.duracao * QUADROS_POR_SEGUNDO); return { id: c.id, quadros: Array.from({ length: n + 1 }, (_, i) => (c.duracao * i) / n), postura: (t) => leitor.postura(t) }; }),
  ];
}

/* uma tarefa mede uma malha, ou compara a pele de duas em movimento */
function executar({ esqueleto, malha, contra }, clipes) {
  const prep = prepararEsqueleto(esqueleto), movimentos = movimentosDoCorpo(prep, { clipes });
  return contra ? peleEmMovimento(contra, malha, prep, movimentos) : medirNoMovimento(malha, prep, movimentos);
}
const LINHAS = 2;
async function emLinhas(tarefas) {
  const saida = new Array(tarefas.length); let proxima = 0;
  const linha = async () => {
    while (proxima < tarefas.length) {
      const i = proxima; proxima += 1;
      saida[i] = await new Promise((ok, erro) => { const w = new Worker(new URL(import.meta.url), { workerData: { comparacao: tarefas[i] } }); w.once('message', ok); w.once('error', erro); w.once('exit', (c) => c && erro(new Error(`corpo: a medida saiu com ${c}`))); });
    }
  };
  await Promise.all(Array.from({ length: LINHAS }, linha)); return saida;
}
if (!isMainThread && workerData?.comparacao) parentPort.postMessage(executar(workerData.comparacao));

/** `medirNoMovimento` de cada malha de `{ nome: malha }`: nas duas linhas de execução com a biblioteca inteira, ou aqui mesmo quando `clipes` recorta. */
export async function medirMalhas(esqueleto, malhas, { clipes } = {}) {
  const tarefas = Object.values(malhas).map((malha) => ({ esqueleto, malha })), feitas = clipes ? tarefas.map((t) => executar(t, clipes)) : await emLinhas(tarefas);
  return Object.fromEntries(Object.keys(malhas).map((k, i) => [k, feitas[i]]));
}

/**
 * Compara `depois` com `antes`, duas versões de `lerVersao`, nas malhas de mesmo nome. Com `clipes`, mede só eles e as poses; sem, a biblioteca inteira.
 * `emParalelo` usa as duas linhas de execução.
 */
export async function compararVersoes(antes, depois, { clipes, emParalelo = false } = {}) {
  if (JSON.stringify(antes.esqueleto) !== JSON.stringify(depois.esqueleto)) throw new Error(`corpo: '${antes.nome}' e '${depois.nome}' têm esqueletos diferentes, e junta e osso não se comparam`);
  const nomes = Object.keys(depois.malhas).filter((k) => Object.hasOwn(antes.malhas, k));
  if (!nomes.length) throw new Error(`corpo: nenhuma malha com o mesmo nome: '${antes.nome}' tem ${Object.keys(antes.malhas).join(', ')}, e '${depois.nome}' tem ${Object.keys(depois.malhas).join(', ')}; use arquivo#prefixo`);
  const semPar = [...Object.keys(antes.malhas), ...Object.keys(depois.malhas)].filter((k) => !nomes.includes(k));
  /* a medida é determinística: a malha que se repete é medida uma vez */
  const tarefas = new Map(); const pedir = (chave, t) => { if (!tarefas.has(chave)) tarefas.set(chave, t); return chave; };
  const pedidos = nomes.map((nome) => {
    const a = antes.malhas[nome], b = depois.malhas[nome], so = ({ vertices, faces, pesos }) => texto([vertices, faces, pesos]), [ta, tb] = [a, b].map((m) => texto([m.vertices, m.faces, m.pesos, m.aneis]));
    const forma = deslocamentoDaForma(a, b, depois.esqueleto);
    return { nome, a, b, forma, ma: pedir(ta, { esqueleto: antes.esqueleto, malha: a }), mb: pedir(tb, { esqueleto: depois.esqueleto, malha: b }), pele: forma.porPonto && so(a) !== so(b) ? pedir(`${so(a)}${so(b)}`, { esqueleto: depois.esqueleto, malha: b, contra: a }) : null };
  });
  const lista = [...tarefas.values()], resultados = emParalelo && !clipes ? await emLinhas(lista) : lista.map((t) => executar(t, clipes)); const de = new Map([...tarefas.keys()].map((k, i) => [k, resultados[i]]));
  const malhas = pedidos.map(({ nome, a, b, forma, ma, mb, pele }) => {
    const detalhe = nome.includes('longe') ? 'longe' : 'perto', repouso = (m) => ({ repouso: medirParado(m, depois.esqueleto, detalhe) });
    /* sem o mesmo triângulo não há ponto correspondente, e `null` diz que a pele não se comparou */
    return { nome, triangulos: [a.faces.length, b.faces.length], forma, parado: mudancasNoMovimento(repouso(a), repouso(b)), mudancas: mudancasNoMovimento(de.get(ma), de.get(mb)), pele: pele === null ? (forma.porPonto ? [] : null) : de.get(pele) };
  });
  return { antes: antes.nome, depois: depois.nome, semPar, movimentos: movimentosDoCorpo(prepararEsqueleto(depois.esqueleto), { clipes }).length, malhas };
}
/** Sem diferença parada nem em movimento. */
export const semDiferenca = (r) => !r.semPar.length && r.malhas.every((m) => !m.forma.pontos && !m.parado.length && !m.mudancas.length && !m.pele?.length);

const semLado = (l) => l.replace(/\.[ED]$/, '');
const numero = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(2));
const uma = (m) => `${numero(m.antes)} -> ${numero(m.depois)} ${MEDIDAS[m.medida].unidade}${m.onde === null ? '' : ` a ${Math.round(100 * m.onde)}% do osso`} (${m.malha}, ${m.lugar.split(' ')[1]}, ${m.movimento}, ${m.t.toFixed(2)} s)`;
/** Por junta ou osso e medida, os dois lados juntos: quantas vezes piorou e melhorou, a pior piora e a maior melhora. Cada vez é uma malha num movimento. */
export function agrupar(r) {
  const g = new Map();
  for (const x of r.malhas) for (const m of x.mudancas) {
    const chave = `${semLado(m.lugar)} ${m.medida}`, q = g.get(chave) ?? { chave, pioraram: 0, melhoraram: 0, piora: null, melhora: null }, [n, k] = m.piora ? ['pioraram', 'piora'] : ['melhoraram', 'melhora']; const item = { ...m, malha: x.nome };
    q[n] += 1; if (!q[k] || m.peso > q[k].peso) q[k] = item; g.set(chave, q);
  }
  return [...g.values()].sort((a, b) => (b.piora?.peso ?? 0) - (a.piora?.peso ?? 0) || (b.melhora?.peso ?? 0) - (a.melhora?.peso ?? 0) || a.chave.localeCompare(b.chave));
}
/* a mudança numa medida parada: o que não havia surgiu, e o que deixou de haver sumiu */
function doRepouso(m, malha) {
  const M = MEDIDAS[m.medida], estado = m.antes === M.neutro ? 'surgiu' : m.depois === M.neutro ? 'sumiu' : m.piora ? 'piorou' : 'melhorou';
  const valores = m.medida === 'semPeso' || m.medida === 'semDivisao' ? '' : `, ${numero(m.antes)} -> ${numero(m.depois)} ${M.unidade}`;
  return `${estado}: ${M.nome} em ${m.lugar === 'malha inteira' ? m.lugar : m.lugar.split(' ')[1]} (${malha})${valores}`;
}
export function relatorio(r, { linhas = 25 } = {}) {
  const saida = [`de ${r.antes} para ${r.depois}: ${r.malhas.length} malhas, ${r.movimentos} movimentos e poses a ${QUADROS_POR_SEGUNDO} quadros por segundo`];
  if (r.semPar.length) saida.push(`sem par, fora da comparação: ${r.semPar.join(', ')}`);
  saida.push('forma parada:');
  for (const x of r.malhas) {
    const f = x.forma; saida.push(`  ${x.nome}: ${f.pontos ? `deslocou até ${f.maior.toFixed(2)} mm, ${f.pontos} de ${f.de} pontos (${f.porPonto ? 'ponto a ponto' : 'à pele da outra'})` : 'nenhum ponto deslocado'}; triângulos ${x.triangulos.join(' -> ')}`);
    for (const o of f.onde.slice(0, 6)) saida.push(`    ${o.osso}: até ${o.maior.toFixed(2)} mm em (${o.em.join(', ')}), ${o.pontos} pontos`);
  }
  const paradas = r.malhas.flatMap((x) => x.parado.map((m) => ({ ...m, malha: x.nome }))).sort((a, b) => b.piora - a.piora || b.peso - a.peso);
  const [ruins, boas] = [true, false].map((p) => paradas.filter((m) => m.piora === p)); saida.push(`medidas paradas: ${ruins.length} pioras e ${boas.length} melhoras`);
  for (const l of [ruins, boas]) { for (const m of l.slice(0, linhas)) saida.push(`    ${doRepouso(m, m.malha)}`); if (l.length > linhas) saida.push(`    e mais ${l.length - linhas}`); }
  const g = agrupar(r), pioras = g.filter((x) => x.piora), melhoras = g.filter((x) => x.melhora).sort((a, b) => b.melhora.peso - a.melhora.peso);
  const todas = r.malhas.flatMap((x) => x.mudancas); saida.push(`em movimento: ${todas.filter((m) => m.piora).length} pioras e ${todas.filter((m) => !m.piora).length} melhoras`);
  for (const [titulo, l, k, n] of [['piorou', pioras, 'piora', 'pioraram'], ['melhorou', melhoras, 'melhora', 'melhoraram']]) {
    if (!l.length) continue; saida.push(`  ${titulo} (${l.length}${l.length > linhas ? `; os ${linhas} maiores` : ''}):`);
    for (const x of l.slice(0, linhas)) saida.push(`    ${x.chave}: ${x[n]} vezes, a maior ${uma(x[k])}`);
  }
  for (const x of r.malhas) {
    if (x.pele === null) saida.push(`  ${x.nome}: com outros triângulos, a pele em movimento não se compara ponto a ponto`);
    else if (x.pele.length) saida.push(`  ${x.nome}: a pele anda diferente até ${x.pele[0].mm.toFixed(2)} mm (${x.pele.slice(0, 4).map((p) => `${p.osso} ${p.mm.toFixed(2)} mm em ${p.movimento} ${p.t.toFixed(2)} s`).join('; ')})`);
  }
  if (semDiferenca(r)) saida.push(r.malhas.some((x) => x.pele === null) ? 'nenhuma diferença nas medidas, paradas ou em movimento' : 'nenhuma diferença, parada ou em movimento');
  return saida.join('\n');
}
