#!/usr/bin/env node
/* onde-desvia.mjs — onde uma parte do furgão com a gaiola raleada se afasta da de sempre DEPOIS dos passos seguintes (aberturas, booleanas, frisos).
 *   node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/onde-desvia.mjs --tol=0.05 --graus=2 [--parte=carroceria]
 * Usa a gaiola raleada que `medir-raleacao.mjs` guardou (`raleada-<tol>-<graus>.gaiola.json.gz`). Mede, para cada vértice da malha raleada da parte, a distância à malha de
 * sempre da mesma parte (e o contrário), e lista os grupos de maior desvio, em milímetro, com o ponto nomeado da gaiola mais perto. */
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gaiolaDoFurgao } from './gaiola-do-furgao.mjs';
import { indiceDe } from './ralear-prototipo.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url)); const REPO = resolve(AQUI, '../../../..');
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const tol = ARGS.tol ?? '0.05'; const graus = ARGS.graus ?? '2'; const parte = ARGS.parte ?? 'carroceria';
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);
const { executarReceita } = await imp('src/autoria/executar-receita.js');
const { triangularFace } = await imp('procedural/nucleo/triangulacao-face.js');
const { carregarManifold } = await imp('procedural/nucleo/manifold.js');
await carregarManifold();
const { receita, gaiola } = await gaiolaDoFurgao();
const g = JSON.parse(gunzipSync(readFileSync(resolve(AQUI, `raleada-${String(tol).replace('.', 'p')}-${graus}.gaiola.json.gz`))).toString());
const passosComGaiola = (passos, gai) => passos.map((p) => (p[0] === 'subdivisao' && p[1].origemId === 1 ? [p[0], { ...p[1], vertices: gai.vertices, faces: gai.faces }] : p));
const { neutro: normal } = executarReceita(receita);
const { neutro: ralo } = executarReceita({ ...receita, PASSOS: passosComGaiola(receita.PASSOS, g) });
function malha(n) {
  const ids = new Map(); const P = []; const tris = [];
  const no = (v) => { let i = ids.get(v); if (i === undefined) { i = P.length; ids.set(v, i); const p = n.V.get(v); P.push([p[0] * 1000, p[1] * 1000, p[2] * 1000]); } return i; };
  for (const f of n.F.values()) { if (f.parte !== parte) continue; const pts = f.vs.map((v) => n.V.get(v)); (f.vs.length === 3 ? [[0, 1, 2]] : triangularFace(pts)).forEach(([a, b, c]) => tris.push([no(f.vs[a]), no(f.vs[b]), no(f.vs[c])])); }
  return { P, tris };
}
const A = malha(normal), B = malha(ralo); const iA = indiceDe(A), iB = indiceDe(B);
const pontos = [];
const centros = (m) => m.tris.map(([a, b, c]) => [0, 1, 2].map((k) => (m.P[a][k] + m.P[b][k] + m.P[c][k]) / 3));
for (const [de, i] of [[B, iA], [A, iB]]) for (const p of [...de.P, ...centros(de)]) { const { d } = i.maisPerto(p, 20); if (d > 0.5) pontos.push({ d, p }); }
const { cantosAlinhados } = await import('../chapa-plana-2026-11-30/juntar-coplanares.mjs');
const alinhadas = (n) => { let faces = 0; for (const f of n.F.values()) if (f.parte === parte && f.vs.length >= 4 && cantosAlinhados(f.vs.map((v) => n.V.get(v))) > 0) faces++; return faces; };
const facesComCantoAlinhado = { normal: alinhadas(normal), raleado: alinhadas(ralo) };
pontos.sort((x, y) => y.d - x.d);
const grupos = [];
for (const q of pontos) { const g1 = grupos.find((x) => Math.hypot(x.p[0] - q.p[0], x.p[1] - q.p[1], x.p[2] - q.p[2]) < 60); if (g1) g1.n++; else grupos.push({ ...q, n: 1 }); }
const nomes = gaiola.vertices; const pos = nomes.map((n) => gaiola.posicoes.get(n).map((x) => x * 1000));
const perto = (p) => { let m = Infinity, k = -1; pos.forEach((q, i) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d < m) { m = d; k = i; } }); return { nome: nomes[k], mm: +m.toFixed(1) }; };
const saida = { parte, tol, graus, trianguloNormal: A.tris.length, trianguloRaleado: B.tris.length, facesComCantoAlinhado, pontosAcimaDe0_5mm: pontos.length, grupos: grupos.length, maiores: grupos.slice(0, 15).map((x) => ({ desvioMm: +x.d.toFixed(2), posicaoMm: x.p.map((c) => +c.toFixed(0)), pontosNoGrupo: x.n, pontoDaGaiolaMaisPerto: perto(x.p) })) };
writeFileSync(resolve(AQUI, `onde-desvia-${parte}-${String(tol).replace('.', 'p')}-${graus}.json`), `${JSON.stringify(saida, null, 1)}\n`);
console.log(JSON.stringify(saida, null, 1));
