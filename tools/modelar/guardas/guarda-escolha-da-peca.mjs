#!/usr/bin/env node
/**
 * guarda-escolha-da-peca.mjs — a escolha de quem está na bancada não é desfeita
 * pelo relógio.
 *
 * Por que existe: a bancada relê `sessao-ativa.json` a cada segundo e meio, e
 * qualquer leitura trocava o modelo em cena. Quem abria uma peça em `Abrir` a
 * via ser substituída pela peça do arquivo sem ter tocado em nada, levando
 * junto a seleção, o enquadramento e os parâmetros em prévia. O defeito era
 * invisível enquanto as duas peças tinham o mesmo nome, que é o caso comum de
 * quem trabalha numa peça só.
 *
 * A afirmação é sobre a TELA depois do tempo passar: escolhi, esperei mais do
 * que o intervalo de leitura, e continua sendo a minha peça; a entrega da
 * sessão fica oferecida e carrega quando eu clico.
 *
 *   npm run guarda:escolha
 *
 * Roda sobre o pacote construído, servindo um `sessao-ativa.json` com o nome
 * trocado: sem nomes distintos a prova passaria sem provar nada.
 *
 * A SESSÃO É FABRICADA AQUI, e não lida de `dist/`. Antes a guarda exigia
 * `dist/sessao-ativa.json`, que só existe quando quem construiu tinha uma peça
 * aberta na bancada — arquivo não versionado. Na máquina de quem trabalha ele
 * está lá e a guarda passa; no CI nunca esteve, e ela saía com código 1 sem que
 * nada no repositório estivesse errado. Guarda que depende de estado local não
 * mede o repositório, mede quem a rodou. A sessão nasce da peça de prova, pela
 * mesma CLI que a bancada usa, numa pasta temporária.
 *
 * ---
 * defeito: peça escolhida na bancada trocada sozinha pela releitura da sessão
 * escopo: [src/bancada]
 * camada: ci
 * teto: 35
 * origem: a leitura periódica da sessão desfazia a escolha da peça, 2026-09-11
 * prova: sem teste de defeito plantado; guarda de navegador
 * --- */
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { abrirNavegador } from '../../bancadas/ambiente-das-guardas.mjs';
import { ativarReceitaBancada } from '../ativar-bancada.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../../..');
const DIST = join(REPO, 'dist');
const BASE = '/nos-modelar/';
const NOME_DO_ARQUIVO = 'PEÇA DA SESSÃO';
const RECEITA_DA_SESSAO = 'tools/fixtures/acervo/peca-de-prova/receita.js';
const INTERVALO_DE_LEITURA = 1500;

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.webp': 'image/webp',
};

const falhas = [];
const ok = (nome, cond, detalhe = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FALHA'} ${nome}${detalhe ? ` — ${detalhe}` : ''}`);
  if (!cond) falhas.push(nome);
};

if (!existsSync(join(DIST, 'bancada.html'))) {
  console.error('guarda:escolha — `dist/` não existe. Rode `npm run build` antes.');
  process.exit(1);
}
const PW = join(REPO, 'node_modules/playwright/index.js');
if (!existsSync(PW)) { console.error('Playwright não encontrado. Rode: npm ci'); process.exit(1); }

const AREA_SESSAO = mkdtempSync(join(tmpdir(), 'guarda-escolha-'));
await ativarReceitaBancada({ alvo: RECEITA_DA_SESSAO, raizSessao: AREA_SESSAO });
const ARQUIVO_DE_SESSAO = join(AREA_SESSAO, 'public/sessao-ativa.json');
if (!existsSync(ARQUIVO_DE_SESSAO)) {
  console.error(`guarda:escolha — ativar-bancada não gravou a sessão em ${ARQUIVO_DE_SESSAO}.`);
  process.exit(1);
}

const servidor = createServer((req, res) => {
  const pedido = decodeURIComponent(req.url.split('?')[0]).replace(BASE, '/');
  const caminho = join(DIST, pedido.replace(/^\//, '') || 'bancada.html');
  /* A sessão não vem de `dist/`: ela é servida da pasta temporária logo abaixo,
     então não passa por esta checagem de existência. */
  if (!pedido.endsWith('sessao-ativa.json')
    && (!caminho.startsWith(DIST) || !existsSync(caminho))) { res.writeHead(404); res.end(); return; }
  if (pedido.endsWith('sessao-ativa.json')) {
    const dados = JSON.parse(readFileSync(ARQUIVO_DE_SESSAO, 'utf8'));
    dados.alvo.nome = NOME_DO_ARQUIVO;
    dados.receita.meta.nome = NOME_DO_ARQUIVO;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(dados));
    return;
  }
  res.writeHead(200, { 'Content-Type': TIPOS[extname(caminho)] ?? 'application/octet-stream' });
  res.end(readFileSync(caminho));
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const { port } = servidor.address();

const pw = (await import(pathToFileURL(PW).href)).default;
const navegador = await abrirNavegador(pw);
const pagina = await navegador.newPage({ viewport: { width: 1280, height: 760 } });
const naTela = () => pagina.$eval('#fixtureAtual', (el) => el.textContent.trim());

try {
  await pagina.goto(`http://127.0.0.1:${port}${BASE}bancada.html`, { waitUntil: 'load' });
  await pagina.waitForTimeout(2500);
  ok('sem escolha, a peça da sessão sobe sozinha', (await naTela()) === NOME_DO_ARQUIVO, await naTela());

  await pagina.click('#btnMenuAbrir');
  const entradas = await pagina.$$eval('#listaAcervo [data-receita]', (els) => els.map((e) => e.dataset.receita));
  if (entradas.length === 0) { console.error('guarda:escolha — acervo vazio, nada a escolher.'); process.exit(1); }
  await pagina.click(`#listaAcervo [data-receita="${entradas[0]}"]`);
  await pagina.waitForTimeout(1200);
  const escolhida = await naTela();
  ok('a peça escolhida entra em cena', escolhida !== NOME_DO_ARQUIVO, escolhida);

  /* Duas voltas inteiras do relógio de leitura: uma só poderia passar por
     coincidência de tempo. */
  await pagina.waitForTimeout(INTERVALO_DE_LEITURA * 2 + 500);
  ok('a escolha continua em cena depois de duas leituras do arquivo', (await naTela()) === escolhida, await naTela());

  const oferta = pagina.locator('#avisoSessaoNova');
  /* Sem espera implícita: quando a oferta NÃO aparece, o que interessa é a
     linha de falha, e não uma exceção de tempo esgotado sem nome. */
  const ofertaVisivel = await oferta.isVisible();
  ok('a entrega da sessão aparece como oferta', ofertaVisivel,
    ofertaVisivel ? (await oferta.textContent()) : 'nenhuma oferta na tela');

  if (ofertaVisivel) {
    await oferta.click();
    await pagina.waitForTimeout(1200);
    ok('aceitar a oferta troca a peça em cena', (await naTela()) === NOME_DO_ARQUIVO, await naTela());
    ok('a oferta some depois de aceita', !(await oferta.isVisible()));
  }
} finally {
  await navegador.close();
  servidor.close();
  rmSync(AREA_SESSAO, { recursive: true, force: true });
}

if (falhas.length) {
  console.error(`guarda:escolha FALHOU — ${falhas.length}: ${falhas.join(', ')}`);
  process.exit(1);
}
console.log('guarda:escolha ok — a leitura periódica não desfaz a escolha de quem está na bancada.');
