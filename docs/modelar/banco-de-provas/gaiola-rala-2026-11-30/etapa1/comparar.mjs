/* comparar.mjs — a etapa 1: executa a receita do furgão (a atual ou --receita=<arquivo>), compara com a malha ORIGINAL guardada (--original=<gz>, de linha-de-base.mjs) por parte e
 * mede o desvio pela conferência independente (docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/conferir-reducao.mjs), com ids distintos dos dois lados (a nova leva o
 * prefixo `n:` e é triangulada antes). Só as partes cuja contagem ou cujo hash de vértices mudou (ou as de --partes=a,b), e acusa a parte sumida ou nova, entram na conferência de desvio.
 *
 *   node comparar.mjs --original=/caminho/original.gz [--receita=caminho.js] [--partes=a,b] [--saida=nome.json] [--guardar=/caminho/nova.gz]
 *
 * A tolerância de cada parte: 0,2 mm nas curvas e brilhantes (carroceria, refletores, copos, vidros curvos), 0,5 mm nas demais (decisão da pessoa, plano gaiola-rala-na-origem). */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { AQUI, executar, triangular, contarPorParte, carregar, salvar } from './base.mjs';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
const { conferirReducao } = await import(pathToFileURL(resolve(AQUI, '../../reduzir-poligonos-2026-11-27/conferir-reducao.mjs')).href);
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
export const CURVAS = /^(carroceria|refletor|copo|vidro|lampada|lente|farol|luzDeCanto|lanterna|aro)/;
export const tolerancia = (parte) => (CURVAS.test(parte) ? 0.2 : 0.5);

const original = carregar(ARGS.original);
const nova = await executar(ARGS.receita);
if (ARGS.guardar) salvar(nova, ARGS.guardar);
const antes = contarPorParte(original); const depois = contarPorParte(nova);
const nomes = [...new Set([...Object.keys(antes), ...Object.keys(depois)])].sort();
/* a assinatura de uma parte: o hash das posições dos vértices das faces dela (sem os ids), para pegar a parte que muda de forma sem mudar de contagem */
const assinaturas = (m) => {
  const por = new Map();
  for (const f of m.F.values()) { const n = f.parte ?? '(sem parte)'; const l = por.get(n) ?? new Set(); f.vs.forEach((v) => l.add(m.V.get(v).map((c) => c.toFixed(9)).join(','))); por.set(n, l); }
  return new Map([...por].map(([n, l]) => [n, createHash('sha256').update([...l].sort().join(';')).digest('hex').slice(0, 16)]));
};
const sigA = assinaturas(original); const sigD = assinaturas(nova);
const sumidas = nomes.filter((n) => !(n in depois)); const novas = nomes.filter((n) => !(n in antes));
const mudadas = ARGS.partes ? ARGS.partes.split(',') : nomes.filter((n) => antes[n] !== depois[n] || sigA.get(n) !== sigD.get(n));
const filtrar = (m, conjunto) => { const F = new Map([...m.F].filter(([, f]) => conjunto.has(f.parte ?? '(sem parte)'))); const usados = new Set([...F.values()].flatMap((f) => f.vs)); return { V: new Map([...m.V].filter(([id]) => usados.has(id))), F }; };
const conj = new Set(mudadas);
const O = filtrar(original, conj); const N = triangular(filtrar(nova, conj), 'n:');
const t0 = performance.now();
const c = mudadas.length ? conferirReducao(O, N, { toleranciaMm: 0.5, normalGraus: 90 }) : { partes: [] };
const linhas = mudadas.map((n) => {
  const p = c.partes.find((x) => x.parte === n);
  const tol = tolerancia(n);
  return { parte: n, antes: antes[n] ?? 0, depois: depois[n] ?? 0, toleranciaMm: tol, desvioMm: p ? +p.desvioMaxMm.toFixed(4) : null, normalGraus: p ? +p.normalMaxGraus.toFixed(2) : null, fechada: p ? [p.fechadaOriginal, p.fechadaReduzida] : null, dentro: p ? p.desvioMaxMm <= tol && !sumidas.includes(n) && !novas.includes(n) : false };
});
const total = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const r = { sumidas, novas, faces: nova.F.size, triangulosAntes: total(antes), triangulosDepois: total(depois), conferirMs: Math.round(performance.now() - t0), partes: linhas };
if (ARGS.saida) writeFileSync(resolve(AQUI, ARGS.saida), `${JSON.stringify(r, null, 1)}\n`);
if (sumidas.length || novas.length) console.log(`ATENÇÃO: partes sumidas ${sumidas.join(', ') || '-'}; partes novas ${novas.join(', ') || '-'}`);
console.log(`faces ${r.faces}, triângulos ${r.triangulosAntes} -> ${r.triangulosDepois}`);
for (const l of linhas) console.log(`${l.dentro ? 'ok ' : 'FORA'} ${l.parte.padEnd(32)} ${String(l.antes).padStart(6)} -> ${String(l.depois).padStart(6)}  desvio ${l.desvioMm} (tol ${l.toleranciaMm})  normal ${l.normalGraus}  fechada ${l.fechada}`);
