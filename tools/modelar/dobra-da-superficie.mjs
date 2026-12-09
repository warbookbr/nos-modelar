#!/usr/bin/env node
/* dobra-da-superficie.mjs — acha onde a superfície de subdivisão de uma receita dobra com diedro agudo fora de vinco declarado, e diz a
 * parte, o lugar e o ângulo.
 *
 * POR QUE ELE EXISTE. A aba torta com uma aresta fina que um trecho some entre dois laços a 0,2 mm deixa (o pé do filete do cotovelo do
 * braço, 2026-11-08) tem as normais das duas faces da aresta a 89 graus uma da outra: a ondulação mede calombo e emenda, e a face
 * virada só passa de 90 graus, de modo que nenhuma das duas régua a vê, nem a medida de contato. Esta lê a malha que a receita entrega,
 * sem referência externa, e dá cada dobra com a parte, a posição, o diedro e o ponto da gaiola que fica mais perto.
 *
 * COMO MEDE. A receita roda como nas ferramentas oficiais e cada passo `subdivisao` tem a superfície refeita como em
 * `ondulacao-da-superficie.mjs`, com as posições que o estado da receita deu aos vértices. Em cada aresta de duas faces que não
 * descende de vinco declarado (nenhuma de nitidez maior que zero) o diedro é 180 graus menos o ângulo entre as normais das duas
 * faces: 180 é a superfície lisa, 90 é uma quina reta, e abaixo disso a superfície se dobra sobre si. A aresta com diedro abaixo de
 * `diedroMinimoGraus` é dobra; as que se tocam formam uma só, com o menor diedro, a posição da pior aresta, a extensão e a parte (a
 * que as faces da aresta declaram). A borda livre e o vinco, de qualquer nitidez, não entram: ali a dobra é da forma.
 *
 * PELO CACHE POR PASSO (plano do laço mais rápido, fatia 1). A linha de comando executa a receita por `executarComCachePorPasso`
 * (`tmp/cache-por-prefixo/`, a memória do `descrever` e da bancada), e `--sem-cache` executa inteira. A superfície de cada passo sai do
 * que o passo `subdivisao` deixou em `neutro.chapas` (a gaiola já ajustada às medidas, os níveis e as faces da pele), que o estado
 * guardado também traz: o ajuste das medidas não é refeito, e o refino roda só pela topologia (as arestas que descendem de vinco), sem
 * o ponto limite, porque as posições vêm do estado da receita. A execução que não traz a chapa do passo refaz a gaiola como antes.
 *
 * Mesma receita, mesma saída: nenhuma conta depende de relógio, acaso ou ordem de mapa. Não é gate: a pessoa decide o limiar e onde ligá-la.
 *
 *   node tools/modelar/dobra-da-superficie.mjs <peça> [--diedro-minimo=120] [--sem-cache]
 *   node tools/modelar/dobra-da-superficie.mjs --ajuda
 */
import { pathToFileURL } from 'node:url';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { criarResolverNumerico } from '../../procedural/nucleo/expressoes.js';
import { idDoPasso } from '../../procedural/nucleo/nucleo.js';
import { gaiolaDoPasso } from '../../procedural/nucleo/operacoes/subdivisao.js';
import { subdividirCatmullClark } from '../../procedural/nucleo/subdivisao.js';
import { aceitasDaReceita, extensaoDaCadeia, separarAceitos } from '../../src/autoria/dobras-aceitas.js';
import { avisoDoCachePorPasso, executarComCachePorPasso } from './entrada-de-medida.mjs';
import { importarReceita, receitaDoModulo } from './importar-receita.mjs';
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';

/* Diedro (graus) abaixo do qual a aresta fora de vinco é dobra. 120 é uma virada de 60 graus entre as normais. */
export const PADROES = Object.freeze({ diedroMinimoGraus: 120 });
const MM = 1000;
const arred = (x, casas = 2) => { const f = 10 ** casas; const r = Math.round(x * f) / f; return Object.is(r, -0) ? 0 : r; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const operacaoDe = (passo) => (Array.isArray(passo) ? passo[0] : passo?.op);
const argumentosDe = (passo) => (Array.isArray(passo) ? passo[1] ?? {} : passo ?? {});

function newell(pts) {
  const n = [0, 0, 0];
  for (let k = 0; k < pts.length; k++) {
    const a = pts[k]; const b = pts[(k + 1) % pts.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  }
  return n;
}

/* A superfície refinada do passo `i`, pelo que a execução guardou em `neutro.chapas`: a gaiola (já ajustada às medidas), os nomes dos
   pontos, as faces da pele e a contagem dos vértices dela. O refino roda sem o ponto limite: as faces e as arestas de vinco são só
   topologia, e as posições quem dá é o estado. Devolve null, e quem chama refaz a gaiola pela conta direta, quando a execução não traz
   a chapa do passo ou a chapa vem sem um dos campos que o refino lê: os vincos, os cantos e a borda não ganham valor suposto aqui,
   porque a chapa sem vinco declarado mediria como dobra o que a receita declarou vinco. */
function superficieGuardada(chapa, niveis) {
  if (!chapa?.pele || !Array.isArray(chapa.vertices) || !Array.isArray(chapa.faces) || !Array.isArray(chapa.declarados) || chapa.niveis !== niveis) return null;
  if (!Array.isArray(chapa.vincos) || !Array.isArray(chapa.cantos) || typeof chapa.borda !== 'string') return null;
  const gaiola = { vertices: chapa.vertices, faces: chapa.faces, vincos: chapa.vincos, cantos: chapa.cantos, ...(chapa.imagem ? { imagem: chapa.imagem } : {}) };
  const r = subdividirCatmullClark({ vertices: gaiola.vertices, faces: gaiola.faces, vincos: gaiola.vincos, cantos: gaiola.cantos, niveis, borda: chapa.borda, aoLimite: false, comVincos: true });
  if (r.vertices.length !== chapa.pele.vertices.length || r.faces.length !== chapa.pele.faces.length) return null;
  return { gaiola, declarados: chapa.declarados, r };
}

/* As superfícies dos passos `subdivisao` da receita: vértices em metro, faces, arestas de vinco, a parte de cada vértice e o ponto da gaiola.
   `guardada: false` refaz a gaiola e o refino de cada passo, sem ler `neutro.chapas` (a conta de antes, para a prova de igualdade). Cada
   superfície diz em `daExecucaoGuardada` por qual dos dois caminhos saiu; o campo não entra na saída das réguas. */
export function superficiesDaReceita(receita, executada = null, { guardada = true } = {}) {
  const { entrada, neutro } = executada ?? executarReceita(receita);
  const dict = { ...entrada.PARAMS, ...entrada.TOPO };
  const { num } = criarResolverNumerico(dict);
  const vec = (a) => (typeof a === 'string' ? dict[a] : a).map(num);
  const partesDoId = new Map();
  for (const face of neutro.F.values()) {
    if (typeof face.parte !== 'string') continue;
    for (const v of face.vs) { if (!partesDoId.has(v)) partesDoId.set(v, new Set()); partesDoId.get(v).add(face.parte); }
  }
  const lista = [];
  (entrada.PASSOS ?? []).forEach((passo, i) => {
    const args = argumentosDe(passo);
    if (operacaoDe(passo) !== 'subdivisao') return;
    const niveis = Math.trunc(num(args.niveis ?? 2));
    let lida = guardada ? superficieGuardada((neutro.chapas ?? []).find((c) => c.passo === i), niveis) : null;
    const daExecucaoGuardada = Boolean(lida);
    if (!lida) {
      const resolvida = gaiolaDoPasso(args, { vec, num });
      if (resolvida.erro) throw new Error(`dobra: o passo ${i} (subdivisao) não resolve a gaiola: ${resolvida.erro[1]}`);
      lida = { gaiola: resolvida.gaiola, declarados: resolvida.declarados, r: subdividirCatmullClark({ ...resolvida.gaiola, niveis, borda: args.borda ?? 'suave', aoLimite: args.medidas != null, comVincos: true }) };
    }
    const { gaiola, declarados, r } = lida;
    /* o vértice que um passo posterior tirou (uma booleana, um corte) deixa a face dele de fora da medida: ali a malha entregue é outra */
    const vertices = []; const partes = [];
    r.vertices.forEach((_, k) => {
      const id = idDoPasso(i, k);
      const p = neutro.V.get(id) ?? neutro.chapas?.find((c) => c.passo === i)?.juncao?.tirados?.[id]; // o vértice que a junção tirou volta pela posição guardada
      vertices.push(p ? [...p] : null); partes.push(partesDoId.get(id) ?? new Set());
    });
    const inteira = (f) => f.every((v) => vertices[v]);
    const faces = r.faces.filter(inteira);
    const origem = gaiola.vertices.map((_, k) => k);
    if (gaiola.imagem) gaiola.imagem.forEach((k, j) => { origem[k] = j; });
    const nomeDe = (j) => { const d = declarados[origem[j]]; return typeof d === 'string' ? d : null; };
    lista.push({ passo: i, niveis, daExecucaoGuardada, vertices, faces, facesTiradas: r.faces.length - faces.length, vincos: r.vincos, partes, gaiola, nomeDe });
  });
  return lista;
}

/* A CHAVE DE CADA SUPERFÍCIE, SEM SUBDIVIDIR (plano da reconstrução rápida, as réguas na memória das medidas): o passo, os níveis, a gaiola
   guardada em `neutro.chapas` (vértices, faces, vincos, cantos, borda, imagem, nomes e o tamanho da pele) e, de cada vértice da pele, a posição
   no estado e as partes que o usam. É tudo o que a superfície lida dá às réguas; a superfície sem chapa guardada fica sem chave, e a régua
   roda como sempre. `hash` é o do armazém das medidas. */
export function chavesDasSuperficies(entrada, neutro, hash) {
  const partesDoId = new Map();
  for (const face of neutro.F.values()) {
    if (typeof face.parte !== 'string') continue;
    for (const v of face.vs) { if (!partesDoId.has(v)) partesDoId.set(v, new Set()); partesDoId.get(v).add(face.parte); }
  }
  const dict = { ...entrada.PARAMS, ...entrada.TOPO };
  const { num } = criarResolverNumerico(dict);
  const chaves = new Map();
  (entrada.PASSOS ?? []).forEach((passo, i) => {
    if (operacaoDe(passo) !== 'subdivisao') return;
    const niveis = Math.trunc(num(argumentosDe(passo).niveis ?? 2));
    const chapa = (neutro.chapas ?? []).find((c) => c.passo === i);
    /* as mesmas condições de `superficieGuardada`: a chapa que ela não lê fica sem chave */
    if (!chapa?.pele || !Array.isArray(chapa.pele.vertices) || !Array.isArray(chapa.pele.faces) || !Array.isArray(chapa.vertices) || !Array.isArray(chapa.faces)
      || !Array.isArray(chapa.declarados) || chapa.niveis !== niveis || !Array.isArray(chapa.vincos) || !Array.isArray(chapa.cantos) || typeof chapa.borda !== 'string') { chaves.set(i, null); return; }
    const n = chapa.pele.vertices.length;
    const posicoes = new Float64Array(4 * n);
    const partes = [];
    for (let k = 0; k < n; k += 1) {
      const id = idDoPasso(i, k);
      const p = neutro.V.get(id);
      posicoes[4 * k] = p ? 1 : 0;
      if (p) { posicoes[4 * k + 1] = p[0]; posicoes[4 * k + 2] = p[1]; posicoes[4 * k + 3] = p[2]; }
      const ps = partesDoId.get(id);
      if (ps?.size) partes.push(`${k}:${[...ps].sort().join('+')}`);
    }
    const gaiola = JSON.stringify([i, niveis, chapa.niveis, chapa.vertices, chapa.faces, chapa.vincos ?? null, chapa.cantos ?? null, chapa.borda ?? null, chapa.imagem ?? null, chapa.declarados ?? null, n, chapa.pele.faces.length]);
    chaves.set(i, `${hash(gaiola)}.${hash(posicoes)}.${hash(partes.join('\n'))}`);
  });
  return chaves;
}

/** dobraDaSuperficie(sup, opcoes) -> { arestas, dobras: [{ parte, posicaoMm, diedroGraus, arestas, extensaoMm, pertoDe }] }, a pior primeiro */
export function dobraDaSuperficie(sup, opcoes = {}) {
  const o = { ...PADROES, ...opcoes };
  const V = sup.vertices; const F = sup.faces; const nV = V.length;
  const chave = (a, b) => (a < b ? a * nV + b : b * nV + a);
  const declarada = new Set(sup.vincos.map(([a, b]) => chave(a, b)));
  const arestas = new Map();
  F.forEach((f, fi) => f.forEach((a, k) => {
    const b = f[(k + 1) % f.length]; const c = chave(a, b);
    if (!arestas.has(c)) arestas.set(c, { a: Math.min(a, b), b: Math.max(a, b), faces: [] });
    arestas.get(c).faces.push(fi);
  }));
  const normais = F.map((f) => newell(f.map((v) => V[v])));
  const modulo = normais.map((n) => Math.hypot(...n));
  const achadas = [];
  for (const [c, e] of [...arestas].sort((x, y) => x[0] - y[0])) {
    if (declarada.has(c) || e.faces.length !== 2) continue;
    const [f, g] = e.faces;
    if (modulo[f] < 1e-18 || modulo[g] < 1e-18) continue;
    const cos = (normais[f][0] * normais[g][0] + normais[f][1] * normais[g][1] + normais[f][2] * normais[g][2]) / (modulo[f] * modulo[g]);
    const diedro = 180 - (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
    if (diedro < o.diedroMinimoGraus) achadas.push({ e, diedro });
  }
  /* as arestas que se tocam formam uma dobra só */
  const porVertice = new Map();
  achadas.forEach((x, k) => { for (const v of [x.e.a, x.e.b]) { if (!porVertice.has(v)) porVertice.set(v, []); porVertice.get(v).push(k); } });
  const visto = new Uint8Array(achadas.length);
  const dobras = [];
  for (let k0 = 0; k0 < achadas.length; k0++) {
    if (visto[k0]) continue;
    const fila = [k0]; visto[k0] = 1;
    for (let q = 0; q < fila.length; q++) for (const v of [achadas[fila[q]].e.a, achadas[fila[q]].e.b]) for (const k of porVertice.get(v)) if (!visto[k]) { visto[k] = 1; fila.push(k); }
    const pior = fila.reduce((m, k) => (achadas[k].diedro < achadas[m].diedro ? k : m), fila[0]);
    const { e } = achadas[pior];
    const meio = [0, 1, 2].map((j) => (V[e.a][j] + V[e.b][j]) / 2);
    const partes = new Set(); for (const v of [e.a, e.b]) for (const p of sup.partes[v]) partes.add(p);
    let perto = null; let menor = Infinity;
    sup.gaiola.vertices.forEach((p, j) => { const d = dist(p, meio); const nome = sup.nomeDe(j); if (nome && d < menor) { menor = d; perto = nome; } });
    dobras.push({
      parte: [...partes].sort().join('+') || null,
      posicaoMm: meio.map((x) => arred(x * MM, 1)),
      diedroGraus: arred(achadas[pior].diedro),
      arestas: fila.length,
      extensaoMm: arred(fila.reduce((s, k) => s + dist(V[achadas[k].e.a], V[achadas[k].e.b]), 0) * MM, 1),
      pertoDe: perto,
      ...extensaoDaCadeia([...new Set(fila.flatMap((k) => [achadas[k].e.a, achadas[k].e.b]))].map((v) => V[v])),
    });
  }
  dobras.sort((x, y) => x.diedroGraus - y.diedroGraus || x.posicaoMm[0] - y.posicaoMm[0] || x.posicaoMm[1] - y.posicaoMm[1] || x.posicaoMm[2] - y.posicaoMm[2]);
  return { arestas: arestas.size, dobras };
}

/** dobraDaReceita(receita, opcoes, executada?) -> { opcoes, superficies: [{ passo, ...dobraDaSuperficie, aceitas }], dobras, aceitas }; a dobra que `PLANO.dobrasAceitas`
 *  cobre sai de `dobras` e entra em `aceitas`, com o motivo. `executada` é o resultado de `executarReceita`, quando quem chama já o tem. */
export function dobraDaReceita(receita, opcoes = {}, executada = null, { armazem = null } = {}) {
  const o = { ...PADROES, ...opcoes };
  const aceitas = aceitasDaReceita(receita);
  /* com o armazém das medidas, a régua de cada superfície fica guardada pela chave dela, e a superfície que não mudou não é subdividida de novo */
  const lista = armazem && executada ? superficiesNaMemoria(receita, executada, armazem) : superficiesDaReceita(receita, executada).map((sup) => ({ passo: sup.passo, chave: null, sup: () => sup }));
  const superficies = lista.map((item) => {
    const r = lembrarDaSuperficie(armazem, item.chave ? `dobra|${item.chave}|${JSON.stringify(o)}` : null, item, (sup) => ({ facesTiradas: sup.facesTiradas, ...dobraDaSuperficie(sup, o) }));
    const sup = { passo: item.passo, facesTiradas: r.facesTiradas };
    const { aceitos, restantes } = separarAceitos(aceitas, r.dobras.map((d) => ({ ...d, tipo: 'dobra' })));
    const sem = ({ tipo, ...resto }) => resto;
    return { passo: sup.passo, facesTiradas: sup.facesTiradas, ...r, dobras: restantes.map(sem), aceitas: aceitos.map(sem) };
  });
  return { opcoes: o, superficies, dobras: superficies.reduce((s, x) => s + x.dobras.length, 0), aceitas: superficies.reduce((s, x) => s + x.aceitas.length, 0) };
}

/** O valor da régua de uma superfície da memória, sob `chave` e a versão do código (como `lembrar`). A superfície que o refino da chapa não
 *  reproduz (a contagem não bate, e ela sai pela gaiola da receita, que a chave não lê) é medida e não é guardada. */
export function lembrarDaSuperficie(armazem, chave, item, calcular) {
  if (!armazem || !chave) return calcular(item.sup());
  const completa = `${armazem.versao}|${chave}`;
  const guardado = armazem.ler(completa);
  if (guardado !== undefined) return guardado.valor;
  const sup = item.sup();
  const valor = calcular(sup);
  if (sup.daExecucaoGuardada) armazem.gravar(completa, { valor });
  return valor;
}

/* as superfícies da receita com a chave de cada uma e a superfície lida só quando a régua precisa dela (uma vez por superfície) */
export function superficiesNaMemoria(receita, executada, armazem) {
  const chaves = chavesDasSuperficies(executada.entrada, executada.neutro, armazem.hash);
  let todas = null;
  /* uma superfície sem chave (sem chapa guardada) e a lista toda roda como sempre, na mesma ordem */
  if ([...chaves.values()].some((c) => !c)) return superficiesDaReceita(receita, executada).map((sup) => ({ passo: sup.passo, chave: null, sup: () => sup }));
  const daLista = (passo) => { todas ??= superficiesDaReceita(receita, executada); return todas.find((x) => x.passo === passo); };
  return [...chaves].map(([passo, chave]) => ({ passo, chave, sup: () => daLista(passo) }));
}

/** A frase de cada dobra, para o relato de quem chama. */
export function textoDaDobra(d) {
  return `dobra na parte ${d.parte ?? 'sem parte'}, em [${d.posicaoMm.join('; ')}] mm, perto do ponto ${d.pertoDe ?? 'sem nome'} da gaiola: diedro de ${String(d.diedroGraus).replace('.', ',')} graus em ${d.arestas} aresta(s), ${String(d.extensaoMm).replace('.', ',')} mm${d.pontasMm ? `, de [${d.pontasMm[0].join('; ')}] a [${d.pontasMm[1].join('; ')}] mm` : ''}`;
}

export const AJUDA = `dobra-da-superficie: onde a superfície de subdivisão de uma receita dobra com diedro agudo fora de vinco declarado.

  node tools/modelar/dobra-da-superficie.mjs <peça> [--diedro-minimo=${PADROES.diedroMinimoGraus}] [--sem-cache]
      imprime em JSON cada dobra, com a parte, a posição em mm, o diedro em graus e o ponto da gaiola mais perto
  node tools/modelar/dobra-da-superficie.mjs --ajuda
      este texto

A peça é <objeto>/<peça> ou o nome dela. --diedro-minimo=<graus> é o diedro abaixo do qual a aresta fora de vinco é dobra.
--sem-cache executa a receita inteira, sem a memória por passo de tmp/cache-por-prefixo/. Não é gate: a pessoa decide o limiar.`;

function lerOpcoes(args) {
  const o = {};
  for (const a of args) {
    if (a === '--sem-cache') continue;
    const m = /^--diedro-minimo=(.+)$/.exec(a);
    if (!m || !Number.isFinite(Number(m[1]))) throw new Error(`argumento recebido: ${a}; esperado --diedro-minimo=<graus>, --sem-cache ou --ajuda. O uso sai com \`node tools/modelar/dobra-da-superficie.mjs --ajuda\`.`);
    o.diedroMinimoGraus = Number(m[1]);
  }
  return o;
}

async function principal(argv) {
  const [alvo, ...resto] = argv.slice(2);
  if (argv.slice(2).some((a) => a === '--ajuda' || a === '--help')) { process.stdout.write(`${AJUDA}\n`); return 0; }
  if (!alvo) { process.stderr.write(`recebido sem a peça; esperado o nome dela.\n\n${AJUDA}\n`); return 2; }
  const caminho = resolverCaminhoReceita(alvo);
  if (!caminho) { process.stderr.write(`dobra: não achei a receita '${alvo}'.\n`); return 2; }
  const opcoes = lerOpcoes(resto);
  const receita = receitaDoModulo(await importarReceita(caminho));
  const execucao = await executarComCachePorPasso(caminho, receita, { cache: !resto.includes('--sem-cache') });
  process.stderr.write(avisoDoCachePorPasso(execucao, 'dobra'));
  const resultado = dobraDaReceita(receita, opcoes, execucao.executada);
  process.stdout.write(`${JSON.stringify({ peca: alvo, ...resultado }, null, 2)}\n`);
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  principal(process.argv).then((codigo) => { process.exitCode = codigo; }, (erro) => { process.stderr.write(`${erro.message}\n`); process.exitCode = 1; });
}
