#!/usr/bin/env node
/* curvatura-comum.mjs (fatia 6) — a curvatura da carroceria nos vértices que a malha de antes e a juntada têm em comum.
 *
 *   node curvatura-comum.mjs [--saida=curvatura-comum.json]
 *
 * Roda o furgão duas vezes na mesma execução (sem a chave `juntar` e como está) e mede a curvatura sobre `malhaDoNeutro`, que desde a
 * fatia 6 refaz a malha de antes da junção pelo registro da chapa: o lado juntado é medido sobre a malha refeita, e o resultado tem de ser
 * igual ao do lado sem a opção (escala e H por vértice). Com `--entregue` o lado juntado é medido sobre a malha entregue, sem refazer (o
 * defeito que a fatia 6 achou).
 *
 * A escala da vista é um percentil de |H| sobre os vértices da lataria, e a junção tira vértices de zona plana: o percentil muda sem que a curvatura
 * de nenhum vértice mude. Por isso aqui a escala é fixa nos dois lados (a de antes) e o que se compara é a curvatura H, vértice a vértice, nos
 * vértices de mesmo id, com a lataria da carroceria (a que a receita declara) e sem vincos. */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AQUI, '../../../../..');
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const { curvaturaDaLataria, malhaDoNeutro } = await import(pathToFileURL(resolve(REPO, 'src/autoria/curvatura-da-lataria.js')).href);
const { executarReceita } = await import(pathToFileURL(resolve(REPO, 'src/autoria/executar-receita.js')).href);
const { importarReceita, receitaDoModulo } = await import(pathToFileURL(resolve(REPO, 'tools/modelar/importar-receita.mjs')).href);
const { resolverCaminhoReceita } = await import(pathToFileURL(resolve(REPO, 'tools/modelar/resolver-caminho-receita.mjs')).href);
const inteira = receitaDoModulo(await importarReceita(resolverCaminhoReceita('furgao-realista', { raiz: REPO })));
const semJuntar = { ...inteira, PASSOS: inteira.PASSOS.map((p) => (p[0] === 'subdivisao' && p[1].juntar ? [p[0], Object.fromEntries(Object.entries(p[1]).filter(([k]) => k !== 'juntar'))] : p)) };
const executar = (receita, entregue = false) => { const n = executarReceita(receita).neutro; return entregue ? { V: n.V, F: n.F } : n; };
const medir = (neutro, escala) => {
  const m = malhaDoNeutro(neutro);
  const r = curvaturaDaLataria({ posicoes: m.posicoes, triangulos: m.triangulos, partes: m.partes, lataria: ['carroceria'], ...(escala ? { escala } : {}) });
  return { m, r };
};
const neutroSem = executar(semJuntar), neutroCom = executar(inteira, !!ARGS.entregue);
const A = medir(neutroSem); const B = medir(neutroCom, A.r.escala);
const H = (x) => new Map(x.m.ids.map((id, i) => [id, x.r.curvatura[i]]));
const ha = H(A), hb = H(B);
let comuns = 0, comValor = 0, semDadoDiferente = 0, maxAbs = 0, maxRel = 0, idMax = null; const dif = [];
for (const [id, b] of hb) {
  if (!ha.has(id)) continue; comuns++;
  const a = ha.get(id); const na = Number.isFinite(a), nb = Number.isFinite(b);
  if (na !== nb) { semDadoDiferente++; continue; }
  if (!na) continue; comValor++;
  const d = Math.abs(a - b); dif.push(d); if (d > maxAbs) { maxAbs = d; idMax = id; }
  maxRel = Math.max(maxRel, d / A.r.escala);
}
const limite5 = 0.05 * A.r.escala; const acima = []; for (const [id, b] of hb) { const a = ha.get(id); if (a === undefined || !Number.isFinite(a) || !Number.isFinite(b)) continue; if (Math.abs(a - b) > limite5) acima.push({ id, a: +a.toFixed(3), b: +b.toFixed(3), pos: B.m.ids.indexOf(id) }); }
dif.sort((x, y) => x - y);
const q = (p) => dif[Math.min(dif.length - 1, Math.floor(p * dif.length))];
const saida = { escalaFixa: A.r.escala, escalaSozinhaDepois: medir(neutroCom).r.escala, contagens: { antes: A.r.contagens, depois: B.r.contagens }, verticesComunsNaCarroceria: comuns, comValorNosDois: comValor, valorEmUmSoEmOutroNao: semDadoDiferente, diferencaDeCurvaturaPorM: { p50: q(0.5), p99: q(0.99), maximo: maxAbs, idDoMaximo: idMax }, maximoComoFracaoDaEscala: maxRel, acimaDe5PorCentoDaEscala: { limite: limite5, vertices: acima.length, exemplos: acima.slice(0, 8) } };
if (ARGS.saida) writeFileSync(resolve(AQUI, String(ARGS.saida)), `${JSON.stringify(saida, null, 1)}\n`);
console.log(JSON.stringify(saida, null, 1));
