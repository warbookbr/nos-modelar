#!/usr/bin/env node
/* guarda-camera-livre.mjs — prova real: uma órbita da bancada vira URL e a URL volta igual.
 *
 * ---
 * defeito: órbita da bancada que não vira URL ou URL que não devolve a mesma câmera
 * escopo: [src/bancada]
 * camada: ci
 * teto: 94
 * origem: câmera livre reproduzível, 2026-08-02
 * prova: sem teste de defeito plantado; guarda de navegador
 * --- */
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { abrirNavegador, ARGS_DO_NAVEGADOR, subirVite } from '../../bancadas/ambiente-das-guardas.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AQUI, '../../..');
const SAIDA = join(REPO, 'tools/bancadas/out');
const PLAYWRIGHT = join(REPO, 'node_modules/playwright/index.js');
const falhas = [];
const ok = (nome, condicao, detalhe = '') => {
  console.log(`  ${condicao ? 'ok  ' : 'FALHA'} ${nome}${detalhe ? ` — ${detalhe}` : ''}`);
  if (!condicao) falhas.push(nome);
};
const proximo = (a, b) => Math.abs(a - b) <= 1e-7;
const mesmaCamera = (a, b) => Boolean(a && b)
  && ['posicao', 'alvo', 'acima'].every((chave) => a[chave]?.length === 3
    && b[chave]?.length === 3
    && a[chave].every((valor, indice) => proximo(valor, b[chave][indice])))
  && proximo(a.zoom, b.zoom);

if (!existsSync(PLAYWRIGHT)) {
  console.error('Playwright não encontrado. Rode: npm ci');
  process.exit(1);
}

const vite = await subirVite(REPO);
const { port } = vite;
const pw = (await import(pathToFileURL(PLAYWRIGHT).href)).default;
const browser = await abrirNavegador(pw, { args: ARGS_DO_NAVEGADOR });
mkdirSync(SAIDA, { recursive: true });

async function esperarBancada(page) {
  await page.waitForFunction(
    () => window.__mecanificaBancada?.ready === true || window.__mecanificaBancada?.ready === false,
    { timeout: 30000 },
  );
  return page.evaluate(() => window.__mecanificaBancada.ready === true);
}

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const erros = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  const base = `http://127.0.0.1:${port}/nos-modelar/tools/bancadas/harness.html?peca=fixture-visual&vista=direita&projecao=ortografica`;
  await page.goto(base, { waitUntil: 'load' });
  ok('(a) a bancada sobe pela URL canônica', await esperarBancada(page));

  const caixa = await page.locator('#cenaBancada').boundingBox();
  /* Formas do ponteiro colhidas DURANTE o arrasto. A órbita gira a câmera, e o
     raio que decide a forma do cursor entrava e saía da peça a cada passo: o
     ponteiro piscava entre seta e mão no meio do gesto. Enquanto o botão está
     apertado a forma tem de ser uma só. */
  const formasNoArrasto = [];
  const formaDoCursor = () => page.$eval('#cenaBancada', (el) => el.style.cursor);
  if (caixa) {
    const x = caixa.x + caixa.width * 0.5;
    const y = caixa.y + caixa.height * 0.5;
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let passo = 1; passo <= 8; passo += 1) {
      await page.mouse.move(x + passo * 15, y - passo * 8);
      formasNoArrasto.push(await formaDoCursor());
    }
    await page.mouse.up();
  }
  ok('(a2 ★) o ponteiro não muda de forma durante o arrasto',
    formasNoArrasto.length > 0 && new Set(formasNoArrasto).size === 1 && formasNoArrasto[0] === 'grabbing',
    [...new Set(formasNoArrasto)].join(' | '));
  ok('(a3) ao soltar, o ponteiro volta a responder ao que está sob ele',
    ['grab', 'pointer'].includes(await formaDoCursor()), await formaDoCursor());
  /* A bancada grava a câmera no endereço 200 ms depois do último aviso do giro (ESPERA_DA_CAMERA_MS, em
     gravador-da-camera.js), e o amortecimento continua avisando depois de soltar o botão. A espera fixa de 180 ms que
     estava aqui ficava abaixo disso: a guarda passava ou falhava conforme a máquina (achado de 2026-11-04). Agora ela
     espera a gravação acontecer, com teto de 5 s. */
  await page.waitForFunction(
    () => new URL(window.location.href).searchParams.get('vista') === 'livre',
    { timeout: 5000 },
  ).catch(() => {});
  const urlLivre = page.url();
  const estadoLivre = await page.evaluate(() => window.__mecanificaBancada.estado());
  const params = new URL(urlLivre).searchParams;
  const componentes = params.get('camera')?.split(',').map(Number) ?? [];
  const cameraEsperada = {
    posicao: componentes.slice(0, 3),
    alvo: componentes.slice(3, 6),
    acima: componentes.slice(6, 9),
    zoom: componentes[9],
  };
  ok('(b ★) a órbita escreve vista livre e câmera explícita na URL',
    Boolean(caixa) && params.get('vista') === 'livre' && Boolean(params.get('camera')), urlLivre);
  ok('(c ★) a tela também declara a câmera livre sem depender de UUID',
    estadoLivre.vista === 'livre' && Array.isArray(estadoLivre.cameraLivre?.posicao),
    JSON.stringify(estadoLivre.cameraLivre));

  await page.goto(urlLivre, { waitUntil: 'load' });
  ok('(d) a URL livre recarrega sem erro', await esperarBancada(page));
  const restaurado = await page.evaluate(() => window.__mecanificaBancada.estado());
  ok('(e ★) posição, alvo, acima, zoom e projeção voltam iguais',
    restaurado.vista === 'livre'
      && restaurado.projecao === estadoLivre.projecao
      && mesmaCamera(restaurado.cameraLivre, cameraEsperada),
    `${page.url()} · ${JSON.stringify(restaurado)}`);
  await page.screenshot({ path: join(SAIDA, 'bancada-camera-livre-recarregada.png') });

  await page.goto(`http://127.0.0.1:${port}/nos-modelar/tools/bancadas/harness.html?peca=fixture-visual&vista=livre&camera=NaN`, { waitUntil: 'load' });
  ok('(f) entrada inválida fecha para isométrica sem quebrar a bancada', await esperarBancada(page));
  const invalido = await page.evaluate(() => window.__mecanificaBancada.estado());
  ok('(g ★) entrada inválida não vira câmera parcial',
    invalido.vista === 'isometrica' && invalido.cameraLivre === null, JSON.stringify(invalido));
  ok('(h) nenhuma página emitiu erro', erros.length === 0, erros.join(' | '));
  await page.close();
} catch (erro) {
  ok('a execução chega ao fim sem exceção', false, String(erro?.message || erro));
} finally {
  await browser.close();
  await vite.close();
}

console.log(falhas.length ? `\n${falhas.length} FALHA(S): ${falhas.join(' · ')}` : '\ntudo verde — órbita livre pode ser compartilhada e recarregada');
process.exit(falhas.length ? 1 : 0);
