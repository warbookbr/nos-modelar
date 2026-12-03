#!/usr/bin/env node
/* tabela.mjs — a tabela por parte de várias saídas do `medir.mjs`: node tabela.mjs normal.json a.json b.json [--min=500]
 * Lista as partes em que alguma coluna difere da primeira em pelo menos `--min` triângulos, o resto somado, e o total. */
import { readFileSync } from 'node:fs';
const arqs = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const min = Number((process.argv.find((a) => a.startsWith('--min=')) ?? '--min=300').split('=')[1]);
const rs = arqs.map((a) => JSON.parse(readFileSync(a)));
const nomes = [...new Set(rs.flatMap((r) => Object.keys(r.porParte)))];
const linhas = nomes.map((n) => [n, ...rs.map((r) => r.porParte[n] ?? 0)]);
const grandes = linhas.filter((l) => l.slice(2).some((x) => Math.abs(x - l[1]) >= min)).sort((a, b) => b[1] - a[1]);
const resto = linhas.filter((l) => !grandes.includes(l));
const fmt = (x) => String(x).padStart(8);
console.log(['parte'.padEnd(34), ...arqs.map((a) => a.replace(/^.*\//, '').replace(/\.json$/, '').slice(-16).padStart(17))].join(''));
for (const l of grandes) console.log(l[0].padEnd(34) + l.slice(1).map((x, k) => (k ? `${fmt(x)} ${(`${Math.round((x / l[1] - 1) * 100)}%`).padStart(5)}   ` : `${fmt(x)}         `)).join(''));
const soma = (ls, k) => ls.reduce((s, l) => s + l[k], 0);
console.log(`outras ${resto.length} partes`.padEnd(34) + rs.map((_, k) => `${fmt(soma(resto, k + 1))}         `).join(''));
console.log('total'.padEnd(34) + rs.map((r, k) => `${fmt(r.triangulos)} ${k ? `${Math.round((r.triangulos / rs[0].triangulos - 1) * 1000) / 10}%` : ''}`.padEnd(17)).join(''));
console.log('recusas'.padEnd(34) + rs.map((r) => `${fmt(r.recusas)}         `).join(''));
