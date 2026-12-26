#!/usr/bin/env node
/* corpo.mjs — mede, exporta, fotografa e mostra os corpos da família `corpo` com os movimentos do zumbi. Tudo sai em `tmp/movimento/`, que não é
 * versionado. As medidas são de `procedural/familias/corpo/medidas.js` e informam: só vértice sem peso e malha aberta saem com erro. */
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ESQUELETO_DO_CORPO, corpo } from '../../procedural/familias/corpo/corpo.js';
import { conferirPele, diferencaDePeso, facesCruzadas, juntasDaMalha, medirPostura, posturaDosGiros, prepararEsqueleto } from '../../procedural/familias/corpo/medidas.js';
import { POSES_EXTREMAS } from '../../procedural/familias/corpo/poses-extremas.js';
import { CORPOS, clipesDoZumbi, exportarCorpo } from './biblioteca.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SAIDA = join(REPO, 'tmp/movimento');
export const AJUDA = `node tools/corpo/corpo.mjs <medir|exportar|imagens|pagina> [corpo] [opções]

  medir      volume e seção de cada junta contra o repouso, faces que viram, somem ou se atravessam, e 2 contra 4 ossos por vértice
  exportar   grava corpo-<corpo>.glb e o arquivo de movimentos ao lado
  imagens    grava as poses extremas e as tiras de andar, perseguir e golpear em tmp/movimento/corpo/
  pagina     grava a página que toca os corpos exportados em tmp/movimento/corpo.html

  corpo      neutro ou zumbi (em exportar, também neutro-rigido e zumbi-rigido); sem ele, todos
  --transicao=<n>   em medir: a meia largura da troca de peso, em raios da junta (padrão 1)
  --json            em medir: o resultado inteiro em JSON
  --ajuda           esta mensagem`;

/** As medidas das poses extremas de um corpo, com 2 e com 4 ossos por vértice. */
export function medirCorpo(qual, { transicao = 1 } = {}) {
  const prep = prepararEsqueleto(ESQUELETO_DO_CORPO), [dois, quatro] = [2, 4].map((n) => corpo({ corpo: qual, nivel: 1, transicao, ossosPorVertice: n }));
  conferirPele(dois); conferirPele(quatro); const juntas = juntasDaMalha(dois, ESQUELETO_DO_CORPO);
  return {
    corpo: qual, triangulos: dois.faces.length, vertices: dois.vertices.length, cruzadasEmRepouso: facesCruzadas(dois.vertices, dois.faces).length,
    poses: POSES_EXTREMAS.map((p) => {
      const postura = posturaDosGiros(prep, p.giros); const { vertices: _, ...m } = medirPostura(dois, prep, postura, juntas); const m4 = medirPostura(quatro, prep, postura, juntas); const d = diferencaDePeso(dois, quatro, prep, postura);
      return { pose: p.id, ...m, juntas: m.juntas.map((j) => ({ ...j, com4: { volume: m4.juntas.find((x) => x.osso === j.osso).volume, secao: m4.juntas.find((x) => x.osso === j.osso).secao } })), diferenca2e4: d };
    }),
  };
}
const n2 = (x) => (x === null ? '-' : x.toFixed(2));
export function tabela(m) {
  return [`${m.corpo}: ${m.triangulos} triângulos, ${m.vertices} vértices, ${m.cruzadasEmRepouso} pares cruzados em repouso`, ...m.poses.map((p) => {
    const l = p.juntas.filter((j) => !j.osso.endsWith('.D')).map((j) => `${j.osso} ${j.graus.toFixed(0)}° volume ${n2(j.volume)} (${n2(j.com4.volume)}) seção ${n2(j.secao)} (${n2(j.com4.secao)})`);
    return `  ${p.pose.padEnd(15)} viram ${p.virados.length}, somem ${p.sumidos.length}, cruzam longe ${p.longe.length} e perto ${p.perto}, 2 contra 4 ossos ${p.diferenca2e4.maior.toFixed(1)} mm; ${l.join('; ')}`;
  })].join('\n');
}

const FRENTE = 0, LADO = -Math.PI / 2, TRES = -Math.PI / 4, COSTAS = Math.PI * 0.8;
/** As folhas de fotos de um corpo: o repouso, as poses extremas, cada uma de dois lados, e as tiras dos três clipes. */
export function folhasDoCorpo(qual) {
  const rumo = { frente: [FRENTE, COSTAS], tres: [TRES, FRENTE], lado: [LADO, TRES] };
  return [
    { nome: `${qual}-repouso`, colunas: 4, largura: 420, altura: 620, fotos: [[FRENTE, 'frente'], [TRES, 'três quartos'], [LADO, 'lado'], [Math.PI, 'costas']].map(([r, t]) => ({ corpo: qual, item: null, rumo: r, texto: `repouso, ${t}` })) },
    { nome: `${qual}-poses`, colunas: 5, largura: 400, altura: 440, fotos: [0, 1].flatMap((k) => [0, 5].map((de) => [k, de])).sort((a, b) => a[1] - b[1]).flatMap(([k, de]) => POSES_EXTREMAS.slice(de, de + 5).map((p) => ({ corpo: qual, item: p.id, rumo: rumo[p.vista][k], altura: 0.12, texto: p.id }))) },
    { nome: `${qual}-perto`, colunas: 5, largura: 400, altura: 400, fotos: [
      ['ombro-90', [0.2, 1.42, 0], FRENTE], ['ombro-150', [0.2, 1.48, 0], FRENTE], ['ombro-150', [0.2, 1.45, 0], COSTAS], ['braco-a-frente', [0.18, 1.4, 0.12], TRES], ['braco-a-frente', [0.2, 1.4, 0.1], -LADO],
      ['cotovelo-90', [0.27, 1.22, 0.05], FRENTE], ['cotovelo-130', [0.27, 1.22, 0.05], TRES * -1.6], ['joelho-130', [0.1, 0.62, 0.22], -LADO], ['quadril-90', [0.09, 0.92, 0.08], TRES * -1.2], ['quadril-90', [0.05, 0.9, 0], COSTAS],
    ].map(([item, foco, r]) => ({ corpo: qual, item, foco, rumo: r, altura: 0.1, zoom: 3.2, texto: item })) },
    ...[['arrastado', 'a'], ['perseguir', 'a'], ['golpe', 'c']].map(([item, l]) => ({ nome: `${qual}-${item}-${l}`, colunas: 8, largura: 260, altura: 380, fotos: [LADO, TRES].flatMap((r) => Array.from({ length: 8 }, (_, i) => ({ corpo: qual, item, letra: l.toUpperCase(), t: i / (item === 'golpe' ? 7 : 8), rumo: r, texto: String(i + 1) }))) })),
  ];
}

async function montar(quais) {
  const { montarPagina } = await import('./pagina.mjs'), resolvidas = clipesDoZumbi(), prep = prepararEsqueleto(ESQUELETO_DO_CORPO);
  const corpos = CORPOS.filter((c) => quais.includes(c.id)).map((c) => { const { bytes, movimentos } = exportarCorpo(c.id, resolvidas); return { ...c, bytes, movimentos, versao: createHash('sha256').update(bytes).digest('hex').slice(0, 8) }; });
  const poses = POSES_EXTREMAS.map((p) => ({ id: p.id, titulo: p.titulo, vista: p.vista, postura: Object.fromEntries(prep.nomes.map((n, i) => [n, posturaDosGiros(prep, p.giros).giros[i]])) }));
  return { corpos, resolvidas, html: () => montarPagina(REPO, { corpos, poses, resolvidas }) };
}

async function principal(argumentos) {
  const opcoes = Object.fromEntries(argumentos.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; })), [comando, qual] = argumentos.filter((a) => !a.startsWith('--'));
  if (opcoes.ajuda) { console.log(AJUDA); return 0; }
  for (const k of Object.keys(opcoes)) if (!['transicao', 'json'].includes(k)) throw new Error(`opção --${k} não existe; veja node tools/corpo/corpo.mjs --ajuda`);
  if (!['medir', 'exportar', 'imagens', 'pagina'].includes(comando)) throw new Error(`comando "${comando ?? ''}" não existe; use medir, exportar, imagens ou pagina (node tools/corpo/corpo.mjs --ajuda)`);
  const aceitos = comando === 'medir' || comando === 'imagens' ? ['neutro', 'zumbi'] : CORPOS.map((c) => c.id);
  if (qual && !aceitos.includes(qual)) throw new Error(`corpo "${qual}" não existe em ${comando}; existem: ${aceitos.join(', ')}`);
  const quais = qual ? [qual] : aceitos;
  if (comando === 'medir') {
    const m = quais.map((c) => medirCorpo(c, { transicao: Number(opcoes.transicao ?? 1) }));
    console.log(opcoes.json ? JSON.stringify(m, null, 1) : m.map(tabela).join('\n')); return 0;
  }
  const { corpos, html } = await montar(quais); mkdirSync(join(SAIDA, 'corpo'), { recursive: true });
  if (comando === 'exportar') {
    for (const c of corpos) { const base = join(SAIDA, `corpo-${c.id}`); writeFileSync(`${base}.glb`, c.bytes); writeFileSync(`${base}.movimentos.json`, `${JSON.stringify(c.movimentos, null, 1)}\n`); console.log(`${base}.glb (${(c.bytes.length / 1024).toFixed(0)} KB, versão ${c.versao})`); }
    return 0;
  }
  const texto = await html();
  if (comando === 'pagina') { const arquivo = join(SAIDA, 'corpo.html'); writeFileSync(arquivo, texto); console.log(`${arquivo} (${(texto.length / 1e6).toFixed(2)} MB)`); return 0; }
  const { ARGS_DO_NAVEGADOR, abrirNavegador, carregarPlaywright } = await import('../bancadas/ambiente-das-guardas.mjs');
  const playwright = await carregarPlaywright(REPO); if (!playwright) throw new Error('o Playwright não está instalado; rode npm ci e npx playwright install chromium');
  const navegador = await abrirNavegador(playwright, { args: ARGS_DO_NAVEGADOR });
  try {
    const pagina = await navegador.newPage(); pagina.on('pageerror', (e) => console.error(`página: ${e.message}`));
    const arquivo = join(SAIDA, 'corpo', 'para-fotografar.html'); writeFileSync(arquivo, texto); await pagina.goto(pathToFileURL(arquivo).href); await pagina.waitForSelector('body[data-pronto=sim]', { timeout: 60000 });
    for (const { nome, fotos, ...folha } of quais.flatMap(folhasDoCorpo)) {
      const url = await pagina.evaluate(([f, o]) => window.fotografar(f, o), [fotos, folha]); const png = join(SAIDA, 'corpo', `${nome}.png`); writeFileSync(png, Buffer.from(url.split(',')[1], 'base64')); console.log(png);
    }
  } finally { await navegador.close(); }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.message); process.exitCode = 1; });
}
