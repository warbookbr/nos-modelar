#!/usr/bin/env node
/* resumo.mjs (fatia 6) — a folha-resumo: uma linha por folha de `folhas/` (carroceria de três quartos, furgão inteiro, para-choque dianteiro, saias presas), empilhadas, em `folhas/resumo.png`. */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const AQUI = dirname(fileURLToPath(import.meta.url));
const NOMES = ['carroceria-tresquartos', 'furgao-tresquartos', 'parachoque-dianteiro-tresquartos', 'saias-presas-tresquartos'];
const L = 1600;
const quadros = [];
for (const n of NOMES) quadros.push(await sharp(resolve(AQUI, 'folhas', `${n}.png`)).resize({ width: L }).png().toBuffer({ resolveWithObject: true }));
let y = 0;
const camadas = quadros.map((q) => { const c = { input: q.data, left: 0, top: y }; y += q.info.height + 6; return c; });
await sharp({ create: { width: L, height: y, channels: 4, background: { r: 40, g: 44, b: 52, alpha: 1 } } }).composite(camadas).png().toFile(resolve(AQUI, 'folhas', 'resumo.png'));
console.log('resumo.png', L, 'x', y);
