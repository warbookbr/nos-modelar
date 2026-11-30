#!/usr/bin/env node
/* folhas.mjs — monta as folhas de comparação da luz rasante: para cada recorte e vista, uma imagem só com a ORIGINAL e as três tolerâncias lado a lado, com rótulo em cada
 * quadro e a legenda da cor da diferença.
 *
 *   node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/folhas.mjs
 *
 * Cada folha (`folhas/<recorte>-<vista>-<azimute>.png`) tem duas linhas e quatro colunas:
 *   linha de cima: original | 0,05 mm / 2° | 0,2 mm / 5° | 0,5 mm / 10°  (a luz rasante da malha)
 *   linha de baixo: (vazio) | diferença da 0,05 | diferença da 0,2 | diferença da 0,5
 * A diferença é, em cada pixel, a luz da original menos a da reduzida, multiplicada por 8 e mostrada em cinza (preto: igual; quanto mais claro, maior a diferença); o magenta é o
 * pixel que só uma das duas malhas cobre. Os recortes de perto (painel e ombro) são desenhados com a malha inteira e cortados no mesmo retângulo de pixels nas quatro imagens,
 * de modo que as quatro mostram exatamente a mesma região. */
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const AQUI = dirname(fileURLToPath(import.meta.url));
const TOLS = [['0p05-2', '0,05 mm / 2°'], ['0p2-5', '0,2 mm / 5°'], ['0p5-10', '0,5 mm / 10°']];
const LARGURA = 700; const ALTURA_ROTULO = 34; const ALTURA_LEGENDA = 40; const GAP = 8;
const FUNDO = { r: 40, g: 44, b: 52, alpha: 1 };
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const texto = (t, w, h, { tamanho = 20, cor = '#e8ecf2', alinhar = 'start' } = {}) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><text x="${alinhar === 'middle' ? w / 2 : 8}" y="${h - 10}" font-family="DejaVu Sans, sans-serif" font-size="${tamanho}" fill="${cor}" text-anchor="${alinhar}">${esc(t)}</text></svg>`);

const pasta = resolve(AQUI, 'folhas'); mkdirSync(pasta, { recursive: true });
const recortes = [['furgao', 'lado', 20], ['furgao', 'lado', 160], ['furgao', 'tresquartos', 20], ['furgao', 'tresquartos', 160], ['painel', 'lado', 20], ['painel', 'lado', 160], ['ombro', 'tresquartos', 20], ['ombro', 'tresquartos', 160]];
const NOME = { furgao: 'furgão inteiro', painel: 'painel lateral', ombro: 'ombro curvo' };
const reduzir = (f) => sharp(f).resize({ width: LARGURA, kernel: 'lanczos3' }).png().toBuffer({ resolveWithObject: true });

for (const [rec, vista, az] of recortes) {
  const nome = `${rec}-${vista}-${az}`;
  const orig = await reduzir(resolve(AQUI, 'imagens', TOLS[0][0], `${nome}-original.png`));
  const h = orig.info.height;
  const red = await Promise.all(TOLS.map(([t]) => reduzir(resolve(AQUI, 'imagens', t, `${nome}-reduzida.png`))));
  const dif = await Promise.all(TOLS.map(([t]) => reduzir(resolve(AQUI, 'imagens', t, `${nome}-diferenca-x8.png`))));
  const W = 4 * LARGURA + 5 * GAP; const H = ALTURA_LEGENDA + 2 * (ALTURA_ROTULO + h) + 3 * GAP;
  const x = (c) => GAP + c * (LARGURA + GAP); const yRot = (l) => ALTURA_LEGENDA + GAP + l * (ALTURA_ROTULO + h + GAP); const yImg = (l) => yRot(l) + ALTURA_ROTULO;
  const camadas = [
    { input: texto(`${NOME[rec]}, luz rasante a ${az}° (vista ${vista === 'lado' ? 'de lado' : 'de três quartos'}); a original e as três reduções mostram a mesma região`, W, ALTURA_LEGENDA, { tamanho: 18 }), left: 0, top: 0 },
    { input: texto('original', LARGURA, ALTURA_ROTULO), left: x(0), top: yRot(0) }, { input: orig.data, left: x(0), top: yImg(0) },
  ];
  TOLS.forEach(([, rot], k) => {
    camadas.push({ input: texto(rot, LARGURA, ALTURA_ROTULO), left: x(k + 1), top: yRot(0) }, { input: red[k].data, left: x(k + 1), top: yImg(0) });
    camadas.push({ input: texto(`diferença x8, ${rot}`, LARGURA, ALTURA_ROTULO), left: x(k + 1), top: yRot(1) }, { input: dif[k].data, left: x(k + 1), top: yImg(1) });
  });
  const linhas = ['cor da diferença:', 'preto = a luz é igual à da original;', 'cinza = a luz difere (8 vezes a diferença real);', 'magenta = pixel que só uma das duas', 'malhas cobre (a silhueta mudou).'];
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${LARGURA}" height="${ALTURA_ROTULO + h}">${linhas.map((l, i) => `<text x="8" y="${30 + i * 26}" font-family="DejaVu Sans, sans-serif" font-size="17" fill="${i === 0 ? '#e8ecf2' : '#c9a6ff'}">${esc(l)}</text>`).join('')}</svg>`);
  camadas.push({ input: svg, left: x(0), top: yRot(1) });
  await sharp({ create: { width: W, height: H, channels: 4, background: FUNDO } }).composite(camadas).png().toFile(resolve(pasta, `${nome}.png`));
}
console.log(`${recortes.length} folhas em ${pasta}`);
