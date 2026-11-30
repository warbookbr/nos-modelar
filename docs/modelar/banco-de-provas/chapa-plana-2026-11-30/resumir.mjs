#!/usr/bin/env node
/* resumir.mjs — as tabelas do README a partir dos `resultados-*.json` que `medir.mjs --tudo` grava. `node .../resumir.mjs` */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const ler = (n) => JSON.parse(readFileSync(resolve(AQUI, n), 'utf8'));
const atual = ler('resultados-nucleo-atual.json'); const aceita = ler('resultados-conferencia-aceita-valencia-2.json');
const media = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
const s = (ms) => (ms / 1000).toFixed(1).replace('.', ',');
const OPS = ['aberturaPorContorno', 'subtrair', 'subdivisao', 'friso', 'limparLascas', 'lathe', 'extrusao', 'material', 'unir', 'intersectar'];

function bloco(titulo, lista, lados) {
  console.log(`\n## ${titulo}`);
  console.log(`| lado | execuções (s) | média (s) | faces | recusas | ${OPS.join(' | ')} |`); console.log(`|${' --- |'.repeat(5 + OPS.length)}`);
  for (const lado of lados) {
    const rs = lista.filter((r) => r.lado === lado && r.modo === 'tempo'); if (!rs.length) continue;
    const por = (op) => media(rs.map((r) => r.perfil.porOperacao.find((o) => o.op === op)?.ms ?? 0));
    console.log(`| ${lado} | ${rs.map((r) => s(r.totalMs)).join(' e ')} | ${s(media(rs.map((r) => r.totalMs)))} | ${rs[0].faces} | ${rs[0].orfaos.length} | ${OPS.map((o) => s(por(o))).join(' | ')} |`);
  }
}
bloco('Núcleo como está (a conferência de manifold recusa vértice de duas faces)', atual, ['normal', 'identidade', 'juncao', 'transicao']);
bloco('Cópia fora do repositório com a conferência aceitando vértice de duas faces (só para medir)', aceita, ['juncao', 'transicao', 'tirando']);

console.log('\n## A malha logo depois do passo da chapa e o que as operações fizeram com os cantos alinhados');
for (const [nome, lista] of [['núcleo como está', atual], ['conferência aceita valência 2', aceita]]) {
  for (const r of lista.filter((x) => x.modo === 'contar')) {
    const c = r.contagem ?? {}; const por = {};
    for (const p of c.porPasso ?? []) { const o = (por[p.op] ??= { passos: 0, consumidas: 0, alteradas: 0, resolvidas: 0, orfaos: 0 }); o.passos++; o.consumidas += p.consumidas; o.alteradas += p.alteradas; o.resolvidas += p.resolvidas; o.orfaos += p.orfaosNovos; }
    console.log(`\n${nome} / ${r.lado}: faces da chapa ${c.facesNaChapa}, com canto alinhado ao sair da subdivisão ${c.alinhadasNoComeco}; no fim ${r.faces} faces, ${r.final?.facesComCantoAlinhado} com canto alinhado, ${r.final?.lascas} lascas, ${r.orfaos.length} recusas`);
    for (const [op, o] of Object.entries(por)) console.log(`  ${op.padEnd(20)} passos que mexeram ${String(o.passos).padStart(3)}  consumidas/repartidas ${String(o.consumidas).padStart(5)}  alteradas ${String(o.alteradas).padStart(5)}  resolvidas ${String(o.resolvidas).padStart(5)}  recusas novas ${o.orfaos}`);
    const causas = r.orfaos.filter((o) => !/inexistente|seleção vazia|ainda não foi executado/.test(o.motivo));
    for (const o of causas.slice(0, 6)) console.log(`  causa: passo ${o.passo} ${o.op}: ${o.motivo.slice(0, 160)}`);
  }
}
