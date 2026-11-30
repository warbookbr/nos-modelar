#!/usr/bin/env node
/* autoteste.mjs — a conferência da própria medida da raleação (regra 12 dos agentes): o controle, uma forma certa e uma forma sabidamente errada.
 *
 *   node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/autoteste.mjs
 *
 * 1. controle: a superfície da gaiola contra ela mesma dá desvio 0 e normal 0 (a medida não inventa desvio);
 * 2. forma certa: a raleação só em pontos da cobertura do teto, que é plana, com a tolerância de 0,5 mm: a medida dá desvio abaixo dela;
 * 3. forma errada: a raleação sem recusar nada (aceite enorme e filtro de planura desligado) nos anéis do ombro e dos vãos, que são curvos: a medida acusa desvio acima
 *    de 0,5 mm, e o ponto do pior desvio cai longe dos pontos que a raleação tirou (no meio da superfície refinada, e não num ponto da gaiola). */
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gaiolaDoFurgao } from './gaiola-do-furgao.mjs';
import { medir, ralear, superficie } from './ralear-prototipo.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const { gaiolaDoPasso } = await import(pathToFileURL(resolve(REPO, 'procedural/nucleo/operacoes/subdivisao.js')).href);
const { gaiola, citados } = await gaiolaDoFurgao();
const g0 = gaiolaDoPasso({ vertices: gaiola.vertices, faces: gaiola.faces, vincos: gaiola.vincos, cantos: gaiola.cantos }, { vec: (n) => gaiola.posicoes.get(n), num: (x) => x }).gaiola;
const S0 = superficie(g0.vertices, g0.faces, g0.vincos, g0.cantos);
const todos = [{ nucleo: g0.vertices.map((p) => p.map((x) => x * 1000)) }];
const saida = {};

saida.controle = medir(S0, S0, todos)[0];

function raleada(so, aceite, tolMm, alfa) {
  const r = ralear(gaiola, { tolMm, graus: 90, citados, aceite, so, maximoDeRodadas: 6, alfa });
  const idx = new Map(gaiola.vertices.map((n, i) => [n, i]));
  const faces = r.gaiola.faces.map((f) => f.map((n) => idx.get(n)));
  const tirados = gaiola.vertices.filter((n) => !r.gaiola.vertices.includes(n)).map((n) => gaiola.posicoes.get(n).map((x) => x * 1000));
  return { r, S: superficie(g0.vertices, faces, g0.vincos, g0.cantos), tirados };
}
const certa = raleada((n) => /^cobertura/.test(n), 0.8, 0.5, 2);
saida.formaCerta = { facesDaGaiola: certa.r.facesDepois, pontosTirados: certa.tirados.length, ...medir(S0, certa.S, todos)[0] };
const errada = raleada((n) => /^(ombro\d*|paraBrisaBase\d*|paraBrisaTopo\d*|cinturaCima\d*|boca\d*)_/.test(n), 1e9, 0.5, 1e9);
const m = medir(S0, errada.S, todos)[0];
const dist = errada.tirados.length ? Math.min(...errada.tirados.map((p) => Math.hypot(p[0] - m.onde[0], p[1] - m.onde[1], p[2] - m.onde[2]))) : null;
saida.formaErrada = { facesDaGaiola: errada.r.facesDepois, pontosTirados: errada.tirados.length, ...m, distanciaDoPiorAoPontoTirado: dist === null ? null : +dist.toFixed(1) };
saida.veredito = {
  controleZero: saida.controle.desvioMm < 1e-9 && saida.controle.normalGraus < 1e-6,
  formaCertaPassa: saida.formaCerta.desvioMm <= 0.5,
  formaErradaAcusada: saida.formaErrada.desvioMm > 0.5,
  piorForaDosPontosTirados: dist !== null && dist > 1,
};
console.log(JSON.stringify(saida, null, 1));
process.exit(Object.values(saida.veredito).every(Boolean) ? 0 : 1);
