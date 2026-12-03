#!/usr/bin/env node
/* tempo.mjs — resume os `tempo-<lado>-<k>.json` que o `tempo.sh` grava: o total, as operações que leem a chapa e os dois cortes grandes das janelas. */
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const pasta = process.argv[2];
const OPS = ['aberturaPorContorno', 'subtrair', 'unir', 'intersectar', 'limparLascas', 'friso', 'subdivisao', 'parte', 'material'];
const lados = {};
for (const a of readdirSync(pasta).filter((x) => /^tempo-.*-\d+\.json$/.test(x)).sort()) {
  const r = JSON.parse(readFileSync(resolve(pasta, a))); const lado = a.replace(/^tempo-(.*)-\d+\.json$/, '$1');
  const l = (lados[lado] ??= { execucoesS: [], faces: r.faces, triangulos: r.triangulos, recusas: r.recusas, porOperacaoS: {}, maisCarosS: [] });
  l.execucoesS.push(+(r.totalMs / 1000).toFixed(1));
  for (const op of OPS) { const o = r.perfil.porOperacao.find((x) => x.op === op); (l.porOperacaoS[op] ??= []).push(o ? +(o.ms / 1000).toFixed(2) : 0); }
  l.maisCarosS.push((r.perfil.maisCaros ?? []).slice(0, 5).map((p) => `${p.i}:${p.op} ${(p.ms / 1000).toFixed(2)}`));
}
for (const l of Object.values(lados)) { l.mediaS = +(l.execucoesS.reduce((a, b) => a + b, 0) / l.execucoesS.length).toFixed(1); for (const op of OPS) l.porOperacaoS[op] = +(l.porOperacaoS[op].reduce((a, b) => a + b, 0) / l.porOperacaoS[op].length).toFixed(2); }
console.log(JSON.stringify(lados, null, 1));
