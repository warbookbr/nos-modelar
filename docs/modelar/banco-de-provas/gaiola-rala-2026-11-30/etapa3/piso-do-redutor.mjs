#!/usr/bin/env node
/* piso-do-redutor.mjs — o piso do redutor (`tools/modelar/reduzir-malha.mjs`) sobre uma malha guardada do furgão de hoje, por parte.
 *   node piso-do-redutor.mjs --malha=/caminho/normal.gz --tol=0.5 --graus=10 --saida=piso-0p5-10.json
 * Só conta: o desvio do redutor nessas tolerâncias já foi conferido na fatia 1 (README do banco de provas, seção 1). */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { reduzirMalha } from '../../../../../tools/modelar/reduzir-malha.mjs';
import { carregarManifold } from '../../../../../procedural/nucleo/manifold.js';
await carregarManifold();
const AQUI = dirname(fileURLToPath(import.meta.url));
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const o = JSON.parse(gunzipSync(readFileSync(ARGS.malha))); const neutro = { V: new Map(o.V), F: new Map(o.F) };
const tol = Number(ARGS.tol ?? 0.5), graus = Number(ARGS.graus ?? 10);
const t0 = performance.now();
const r = reduzirMalha(neutro, { toleranciaMm: tol, normalGraus: graus });
const antes = {}, depois = {};
for (const f of neutro.F.values()) { const n = f.parte ?? '(sem parte)'; antes[n] = (antes[n] ?? 0) + f.vs.length - 2; }
for (const f of r.F.values()) { const n = f.parte ?? '(sem parte)'; depois[n] = (depois[n] ?? 0) + 1; }
const soma = (x) => Object.values(x).reduce((a, b) => a + b, 0);
const saida = { malha: ARGS.malha, toleranciaMm: tol, normalGraus: graus, ms: Math.round(performance.now() - t0), triangulosAntes: soma(antes), triangulosDepois: soma(depois), porParte: Object.fromEntries(Object.keys(antes).sort().map((n) => [n, [antes[n], depois[n] ?? 0]])) };
writeFileSync(resolve(AQUI, String(ARGS.saida)), `${JSON.stringify(saida, null, 1)}\n`);
console.log(tol, graus, saida.triangulosAntes, '->', saida.triangulosDepois, saida.ms, 'ms');
