#!/usr/bin/env node
/* guarda-bancada-vazia.mjs — prova o estado publicado sem catálogo.
 *
 * O teste de contrato consegue dizer que [] é válido, mas não consegue dizer
 * que a aplicação publicada realmente entra nesse estado sem tentar carregar
 * uma receita ou escolher um fallback. Esta guarda sobe a página real, abre-a
 * com o catálogo homologado atual e verifica o estado observável no navegador.
 *
 * ---
 * defeito: aplicação publicada que carrega receita ou escolhe peça sem catálogo
 * escopo: [src/bancada, bancada.html]
 * camada: ci
 * teto: 10
 * origem: gate da bancada sem catálogo, 2026-08-17
 * prova: sem teste de defeito plantado; guarda de navegador
 * --- */
import assert from 'node:assert/strict';
import { existsSync, renameSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { abrirNavegador, ARGS_DO_NAVEGADOR, subirVite } from '../../bancadas/ambiente-das-guardas.mjs';

const REPO = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
const playwright = await import(pathToFileURL(join(REPO, 'node_modules/playwright/index.js')).href);

const arquivosSessao = [
  { real: join(REPO, 'public/sessao-ativa.json'), bak: join(REPO, 'public/sessao-ativa.json.guarda-bak'), tinha: false },
  { real: join(REPO, 'sessao-ativa.json'), bak: join(REPO, 'sessao-ativa.json.guarda-bak'), tinha: false },
];
for (const item of arquivosSessao) {
  if (existsSync(item.real)) {
    renameSync(item.real, item.bak);
    item.tinha = true;
  }
}

let servidor;
let navegador;
try {
  servidor = await subirVite(REPO);
  const { port } = servidor;
  navegador = await abrirNavegador(playwright.default, { args: ARGS_DO_NAVEGADOR });
  const pagina = await navegador.newPage({ viewport: { width: 1280, height: 720 } });
  const erros = [];
  pagina.on('pageerror', (erro) => erros.push(erro.message));

  await pagina.goto(`http://127.0.0.1:${port}/nos-modelar/bancada.html`, { waitUntil: 'load' });
  await pagina.waitForFunction(
    () => typeof window.__mecanificaBancada === 'object' && window.__mecanificaBancada !== null,
    { timeout: 20000 },
  );

  const estado = await pagina.evaluate(() => ({
    bancada: window.__mecanificaBancada,
    vazioVisivel: !document.getElementById('estadoCatalogoVazio').hidden,
    fixture: document.getElementById('fixtureAtual').textContent,
  }));
  /* A bancada com sessão ativa expõe muito mais estado de depuração do que
     antes, então comparar o objeto inteiro compararia forma acidental. O que a
     guarda precisa provar continua o mesmo: subiu pronta, não carregou nada e
     não escolheu peça nenhuma por conta própria. */
  assert.equal(estado.bancada.ready, true);
  assert.equal(estado.bancada.carregado, false);
  assert.equal(estado.bancada.peca ?? null, null);
  assert.deepEqual(estado.bancada.pecasDisponiveis, []);
  assert.deepEqual(estado.bancada.partes, []);
  assert.equal(estado.bancada.estatisticas, null);
  assert.equal(estado.vazioVisivel, true);
  assert.equal(estado.fixture, 'Aguardando modelo…');
  assert.deepEqual(erros, []);
  console.log('✓ bancada:vazia — página publicada entrou em estado vazio sem erro ou fallback');
} finally {
  await navegador?.close();
  await servidor?.close();
  for (const item of arquivosSessao) {
    if (item.tinha && existsSync(item.bak)) {
      renameSync(item.bak, item.real);
    }
  }
}
