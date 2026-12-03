#!/usr/bin/env node
/* onde-desvia.mjs — onde uma parte da malha nova se afasta da normal (duas malhas guardadas por `medir.mjs --guardar`), em grupos de 60 mm.
 *   node onde-desvia.mjs --original=normal.gz --nova=nova.gz --parte=carroceria [--limite=0.2] [--triangulacao=certo|nucleo]
 * Mede dos vértices e dos centros dos triângulos de cada malha à outra (a grade e a distância são as do protótipo da raleação, `indiceDe`).
 * Para cada grupo diz a face da malha nova mais perto do pior ponto: os cantos, os cantos alinhados e se a triangulação usada a parte certo. */
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { indiceDe } from '../ralear-prototipo.mjs';
import { triangularCerto } from './triangular-certo.mjs';
import { cantosAlinhados, normalDeNewell } from '../../chapa-plana-2026-11-30/juntar-coplanares.mjs';
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const carregar = (arq) => { const o = JSON.parse(gunzipSync(readFileSync(arq))); return { V: new Map(o.V), F: new Map(o.F) }; };
const parte = ARGS.parte ?? 'carroceria'; const limite = Number(ARGS.limite ?? 0.2); const modo = ARGS.triangulacao ?? 'certo';
function malha(n) {
  const ids = new Map(); const P = []; const tris = []; const faceDe = [];
  const no = (v) => { let i = ids.get(v); if (i === undefined) { i = P.length; ids.set(v, i); const p = n.V.get(v); P.push([p[0] * 1000, p[1] * 1000, p[2] * 1000]); } return i; };
  for (const [id, f] of n.F) {
    if ((f.parte ?? '(sem parte)') !== parte) continue; const pts = f.vs.map((v) => n.V.get(v));
    const t = triangularCerto(pts, modo);
    t.forEach(([a, b, c]) => { tris.push([no(f.vs[a]), no(f.vs[b]), no(f.vs[c])]); faceDe.push(id); });
  }
  return { P, tris, faceDe };
}
const O = carregar(ARGS.original), N = carregar(ARGS.nova);
const A = malha(O), B = malha(N); const iA = indiceDe(A), iB = indiceDe(B);
const centros = (m) => m.tris.map(([a, b, c]) => [0, 1, 2].map((k) => (m.P[a][k] + m.P[b][k] + m.P[c][k]) / 3));
const pontos = [];
for (const [de, i, sentido] of [[B, iA, 'nova->normal'], [A, iB, 'normal->nova']]) for (const p of [...de.P, ...centros(de)]) { const { d } = i.maisPerto(p, 30); if (d > limite) pontos.push({ d, p, sentido }); }
pontos.sort((x, y) => y.d - x.d);
const grupos = [];
for (const q of pontos) { const g = grupos.find((x) => Math.hypot(x.p[0] - q.p[0], x.p[1] - q.p[1], x.p[2] - q.p[2]) < 60); if (g) g.n++; else grupos.push({ ...q, n: 1 }); }
const descreve = (m, n, p) => {
  const { t } = iB.maisPerto(p, 60); if (t < 0) return null;
  const f = n.F.get(m.faceDe[t]); const pts = f.vs.map((v) => n.V.get(v)); const Nw = normalDeNewell(pts); const lN = Math.hypot(...Nw);
  const fora = Math.max(...pts.map((q) => Math.abs((q[0] - pts[0][0]) * Nw[0] + (q[1] - pts[0][1]) * Nw[1] + (q[2] - pts[0][2]) * Nw[2]) / lN * 1000));
  return { face: m.faceDe[t], cantos: f.vs.length, cantosAlinhados: cantosAlinhados(pts), foraDoPlanoMm: +fora.toFixed(4), areaMm2: +(lN / 2 * 1e6).toFixed(1) };
};
console.log(JSON.stringify({ parte, limiteMm: limite, triangulacao: modo, triangulos: [A.tris.length, B.tris.length], pontosAcima: pontos.length, grupos: grupos.length, maiores: grupos.slice(0, 14).map((x) => ({ desvioMm: +x.d.toFixed(3), posicaoMm: x.p.map((c) => +c.toFixed(0)), sentido: x.sentido, pontosNoGrupo: x.n, faceNovaMaisPerto: descreve(B, N, x.p) })) }, null, 1));
