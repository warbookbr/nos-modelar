#!/usr/bin/env node
/* ralear.mjs — roda o protótipo da raleação sobre a gaiola da chapa do furgão e escreve `raleada-<tol>-<graus>.json` (o resumo e a lista dos pontos que saíram).
 *   node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/ralear.mjs --tol=0.5 --graus=10 [--rodadas=40] [--alfa=2] [--aceite=0.8] */
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gaiolaDoFurgao } from './gaiola-do-furgao.mjs';
import { ralear, regularidade } from './ralear-prototipo.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));

export async function rodar({ tol, graus, rodadas = 40, alfa = 2, aceite = 0.8, profundidade = 2, log = (s) => process.stderr.write(`${s}\n`) }) {
  const { gaiola, citados } = await gaiolaDoFurgao();
  const antes = regularidade(gaiola);
  const t = performance.now();
  const r = ralear(gaiola, { tolMm: tol, graus, citados, alfa, aceite, maximoDeRodadas: rodadas, profundidade, log });
  const ms = Math.round(performance.now() - t);
  const depois = regularidade(r.gaiola);
  return { gaiolaOriginal: gaiola, ...r, ms, regularidadeAntes: antes, regularidadeDepois: depois, tol, graus };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').at(-1))) {
  const tol = Number(ARGS.tol ?? 0.5); const graus = Number(ARGS.graus ?? 10);
  const r = await rodar({ tol, graus, rodadas: Number(ARGS.rodadas ?? 40), alfa: Number(ARGS.alfa ?? 2), aceite: Number(ARGS.aceite ?? 0.8), profundidade: Number(ARGS.profundidade ?? 2) });
  const saida = { tolMm: tol, graus, alfa: Number(ARGS.alfa ?? 2), aceite: Number(ARGS.aceite ?? 0.8), profundidade: Number(ARGS.profundidade ?? 2), ms: r.ms, facesAntes: r.facesAntes, facesDepois: r.facesDepois, pontosAntes: r.pontosAntes, pontosDepois: r.pontosDepois, regularidadeAntes: r.regularidadeAntes, regularidadeDepois: r.regularidadeDepois, historico: r.historico };
  writeFileSync(resolve(AQUI, `raleada-${String(tol).replace('.', 'p')}-${graus}.json`), `${JSON.stringify(saida, null, 1)}\n`);
  console.log(JSON.stringify(saida, null, 1));
}
