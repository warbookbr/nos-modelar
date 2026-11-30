#!/usr/bin/env node
/* folhas.mjs — monta as folhas de comparação da luz rasante: para cada recorte e vista, uma imagem só com a ORIGINAL e as três tolerâncias lado a lado.
 *
 *   node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/folhas.mjs
 *
 * Cada folha (`folhas/<recorte>-<vista>-<azimute>.png`) tem duas linhas e quatro colunas, da esquerda para a direita:
 *   linha de cima: original | 0,05 mm e 2 graus | 0,2 mm e 5 graus | 0,5 mm e 10 graus
 *   linha de baixo: (vazio)  | diferença x8 da 0,05 | diferença x8 da 0,2 | diferença x8 da 0,5
 * Cada quadro é reduzido a 700 px de largura pela média da caixa. A diferença x8 é a diferença por pixel entre a original e a reduzida, multiplicada por oito, em cinza;
 * o magenta é o pixel que está só numa das duas. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const TOLS = ['0p05-2', '0p2-5', '0p5-10'];
const LARGURA = 700;
const ler = (f) => PNG.sync.read(readFileSync(f));

function reduzir(png, largura) {
  const esc = png.width / largura; const h = Math.max(1, Math.round(png.height / esc)); const out = new PNG({ width: largura, height: h });
  for (let y = 0; y < h; y++) for (let x = 0; x < largura; x++) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let yy = Math.floor(y * esc); yy < Math.min(png.height, Math.ceil((y + 1) * esc)); yy++) for (let xx = Math.floor(x * esc); xx < Math.min(png.width, Math.ceil((x + 1) * esc)); xx++) { const i = (yy * png.width + xx) * 4; r += png.data[i]; g += png.data[i + 1]; b += png.data[i + 2]; n++; }
    const o = (y * largura + x) * 4; out.data[o] = r / n; out.data[o + 1] = g / n; out.data[o + 2] = b / n; out.data[o + 3] = 255;
  }
  return out;
}

const pasta = resolve(AQUI, 'folhas'); mkdirSync(pasta, { recursive: true });
const recortes = [['furgao', 'lado', 20], ['furgao', 'lado', 160], ['furgao', 'tresquartos', 20], ['furgao', 'tresquartos', 160], ['painel', 'lado', 20], ['painel', 'lado', 160], ['ombro', 'tresquartos', 20], ['ombro', 'tresquartos', 160]];
for (const [rec, vista, az] of recortes) {
  const nome = `${rec}-${vista}-${az}`;
  const orig = reduzir(ler(resolve(AQUI, 'imagens', TOLS[0], `${nome}-original.png`)), LARGURA);
  const red = TOLS.map((t) => reduzir(ler(resolve(AQUI, 'imagens', t, `${nome}-reduzida.png`)), LARGURA));
  const dif = TOLS.map((t) => reduzir(ler(resolve(AQUI, 'imagens', t, `${nome}-diferenca-x8.png`)), LARGURA));
  const h = orig.height; const folha = new PNG({ width: 4 * LARGURA + 5 * 8, height: 2 * h + 3 * 8 });
  for (let i = 0; i < folha.data.length; i += 4) { folha.data[i] = 40; folha.data[i + 1] = 44; folha.data[i + 2] = 52; folha.data[i + 3] = 255; }
  const colar = (img, c, l) => { for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) { const o = ((8 + l * (h + 8) + y) * folha.width + 8 + c * (LARGURA + 8) + x) * 4; const i = (y * img.width + x) * 4; folha.data[o] = img.data[i]; folha.data[o + 1] = img.data[i + 1]; folha.data[o + 2] = img.data[i + 2]; folha.data[o + 3] = 255; } };
  colar(orig, 0, 0); red.forEach((im, k) => colar(im, k + 1, 0)); dif.forEach((im, k) => colar(im, k + 1, 1));
  writeFileSync(resolve(pasta, `${nome}.png`), PNG.sync.write(folha));
}
console.log(`${recortes.length} folhas em ${pasta}`);
