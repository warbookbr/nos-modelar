#!/usr/bin/env node
/* conferir.mjs — o desvio de uma malha do furgão (guardada por `medir.mjs --guardar`) contra a malha normal, por parte, pela conferência
 * independente (`reduzir-poligonos-2026-11-27/conferir-reducao.mjs`), que não importa nada da junção.
 *
 *   node conferir.mjs --original=/caminho/normal.gz --nova=/caminho/nova.gz [--triangulacao=certo|nucleo] [--rapida] [--partes=a,b] [--saida=nome.json]
 *
 * As duas malhas viram triângulos pela mesma função (`triangular-certo.mjs`): a triangulação do núcleo quando ela parte a face certo, e o corte de
 * orelhas quando ela deixa um triângulo virado. `--triangulacao=nucleo` usa a `triangularFace` como está nos dois lados, que é o que o adaptador e
 * a exportação desenham hoje. Só entram as partes cuja contagem ou cujas posições mudaram. `--rapida` mede a normal com menos amostras (a posição
 * é medida igual).
 * Tolerância por parte: 0,2 mm nas curvas e brilhantes, 0,5 mm nas demais (decisão da pessoa no plano). */
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { conferirReducao } from '../../reduzir-poligonos-2026-11-27/conferir-reducao.mjs';
import { triangularCerto, contas } from './triangular-certo.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const CURVAS = /^(carroceria|refletor|copo|vidro|lampada|lente|farol|luzDeCanto|lanterna|aro)/;
const tolerancia = (parte) => (CURVAS.test(parte) ? 0.2 : 0.5);
const carregar = (arq) => { const o = JSON.parse(gunzipSync(readFileSync(arq))); return { V: new Map(o.V), F: new Map(o.F) }; };
const SEM = '(sem parte)';

const original = carregar(ARGS.original); const nova = carregar(ARGS.nova);
const contar = (m) => { const por = {}; for (const f of m.F.values()) { const n = f.parte ?? SEM; por[n] = (por[n] ?? 0) + f.vs.length - 2; } return por; };
const assinaturas = (m) => {
  const por = new Map();
  for (const f of m.F.values()) { const n = f.parte ?? SEM; const l = por.get(n) ?? new Set(); f.vs.forEach((v) => l.add(m.V.get(v).map((c) => c.toFixed(9)).join(','))); por.set(n, l); }
  return new Map([...por].map(([n, l]) => [n, createHash('sha256').update([...l].sort().join(';')).digest('hex').slice(0, 16)]));
};
const antes = contar(original), depois = contar(nova); const sigA = assinaturas(original), sigD = assinaturas(nova);
const nomes = [...new Set([...Object.keys(antes), ...Object.keys(depois)])].sort();
const sumidas = nomes.filter((n) => !(n in depois)), novas = nomes.filter((n) => !(n in antes));
const mudadas = ARGS.partes ? String(ARGS.partes).split(',') : nomes.filter((n) => antes[n] !== depois[n] || sigA.get(n) !== sigD.get(n));
const conj = new Set(mudadas);
const filtrar = (m) => { const F = new Map([...m.F].filter(([, f]) => conj.has(f.parte ?? SEM))); const usados = new Set([...F.values()].flatMap((f) => f.vs)); return { V: new Map([...m.V].filter(([id]) => usados.has(id))), F }; };
const modo = ARGS.triangulacao ?? 'certo';
/* as duas malhas viram triângulos pela mesma função; a nova leva o prefixo `n:` nos ids e a original `o:` */
function triangular(m, prefixo) {
  const V = new Map([...m.V].map(([id, p]) => [`${prefixo}${id}`, p])); const F = new Map();
  for (const [fid, f] of m.F) {
    const pts = f.vs.map((v) => m.V.get(v));
    triangularCerto(pts, modo).forEach(([a, b, c], k) => F.set(`${prefixo}${k === 0 ? fid : `${fid}#${k}`}`, { ...f, vs: [`${prefixo}${f.vs[a]}`, `${prefixo}${f.vs[b]}`, `${prefixo}${f.vs[c]}`] }));
  }
  return { V, F };
}
const t0 = performance.now();
const c = mudadas.length ? conferirReducao(triangular(filtrar(original), 'o:'), triangular(filtrar(nova), 'n:'), { toleranciaMm: 0.5, normalGraus: 90, ...(ARGS.rapida ? { divisoesNormal: 2 } : {}) }) : { partes: [] };
const linhas = mudadas.map((n) => {
  const p = c.partes.find((x) => x.parte === n); const tol = tolerancia(n);
  return { parte: n, antes: antes[n] ?? 0, depois: depois[n] ?? 0, toleranciaMm: tol, desvioMm: p ? +p.desvioMaxMm.toPrecision(4) : null, normalGraus: p ? +p.normalMaxGraus.toFixed(2) : null, fechada: p ? [p.fechadaOriginal, p.fechadaReduzida] : null, multiplas: p ? [p.multiplasOriginal, p.multiplasReduzida] : null, invertidas: p ? [p.invertidasOriginal, p.invertidasReduzida] : null, dentro: p ? p.desvioMaxMm <= tol : false };
});
const total = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const r = { original: ARGS.original, nova: ARGS.nova, triangulacao: modo, triangulacoes: { ...contas }, sumidas, novas, triangulosAntes: total(antes), triangulosDepois: total(depois), conferirMs: Math.round(performance.now() - t0), desvioMaxMm: Math.max(0, ...linhas.map((l) => l.desvioMm ?? 0)), partesFora: linhas.filter((l) => !l.dentro).map((l) => l.parte), partes: linhas };
if (ARGS.saida) writeFileSync(resolve(AQUI, String(ARGS.saida)), `${JSON.stringify(r, null, 1)}\n`);
console.log(`triângulos ${r.triangulosAntes} -> ${r.triangulosDepois}; ${mudadas.length} partes mudadas; desvio máximo ${r.desvioMaxMm} mm; fora ${r.partesFora.join(', ') || '-'}; triangulação ${JSON.stringify(contas)}; ${r.conferirMs} ms`);
for (const l of linhas) console.log(`${l.dentro ? 'ok  ' : 'FORA'} ${l.parte.padEnd(30)} ${String(l.antes).padStart(6)} -> ${String(l.depois).padStart(6)}  desvio ${l.desvioMm} (tol ${l.toleranciaMm})  normal ${l.normalGraus}  fechada ${l.fechada} múltiplas ${JSON.stringify(l.multiplas)} invertidas ${JSON.stringify(l.invertidas)}`);
