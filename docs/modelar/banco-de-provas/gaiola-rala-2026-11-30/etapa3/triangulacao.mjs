#!/usr/bin/env node
/* triangulacao.mjs — o que a `triangularFace` do núcleo faz com as faces de uma malha guardada (`medir.mjs --guardar`): quantas faces saem com um
 * triângulo virado (área negativa sobre a normal de Newell da face), quantas com um triângulo sem área, e a área que os virados põem fora do polígono.
 * `--ensaio` repete com a mudança mínima ensaiada: o leque do canto 0 só vale quando todos os triângulos giram com a face (hoje ele vale sem essa
 * conferência), e conta em quantas faces a triangulação muda.
 *   node triangulacao.mjs /caminho/malha.gz [--ensaio] */
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { triangularFace, triangularSemDegenerado, triangularConvexa } from '../../../../../procedural/nucleo/triangulacao-face.js';
import { normalDeNewell } from '../../chapa-plana-2026-11-30/juntar-coplanares.mjs';
const arq = process.argv[2]; const ensaio = process.argv.includes('--ensaio');
const o = JSON.parse(gunzipSync(readFileSync(arq))); const V = new Map(o.V);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/* o ensaio: o mesmo caminho de `triangularFace`, com o leque do canto 0 conferido pelo giro */
function comGiro(pts) {
  const n = pts.length; if (n === 3) return triangularFace(pts);
  const conv = triangularConvexa(pts); if (conv) return conv;
  const N = normalDeNewell(pts);
  const zero = []; for (let k = 1; k < n - 1; k++) zero.push([0, k, k + 1]);
  let maior = 0; for (let k = 0; k < n; k++) maior = Math.max(maior, Math.hypot(...sub(pts[(k + 1) % n], pts[k])));
  const bom = zero.every(([i, j, k]) => { const x = cruz(sub(pts[j], pts[i]), sub(pts[k], pts[i])); return Math.hypot(...x) / 2 > 1e-12 * maior * maior && dot(x, N) > 0; });
  if (bom) return zero;
  /* gira o polígono para o canto 0 deixar de ser a primeira escolha: `triangularSemDegenerado` aceita o leque do canto 0 sem o giro e os outros com ele */
  for (let c = 1; c < n; c++) {
    const t = []; for (let k = 1; k < n - 1; k++) t.push([c, (c + k) % n, (c + k + 1) % n]);
    if (t.every(([i, j, k]) => { const x = cruz(sub(pts[j], pts[i]), sub(pts[k], pts[i])); return Math.hypot(...x) / 2 > 1e-12 * maior * maior && dot(x, N) > 0; })) return t;
  }
  /* as orelhas e os outros caminhos do núcleo: pede-se com um critério de degenerado que reprova o leque do canto 0 de propósito */
  let primeiro = true;
  const r = triangularSemDegenerado(pts, (a, b, c) => { if (primeiro && a === pts[0]) { primeiro = false; return true; } return Math.hypot(...cruz(sub(b, a), sub(c, a))) / 2 <= 1e-12 * maior * maior; });
  return r ?? zero;
}
const medir = (fn) => {
  let viradas = 0, semArea = 0, areaFora = 0, poligonos = 0, mudou = 0; const porParte = {};
  for (const [, f] of o.F) {
    if (f.vs.length < 4) continue; poligonos++;
    const pts = f.vs.map((v) => V.get(v)); const N = normalDeNewell(pts); const lN = Math.hypot(...N); if (!(lN > 0)) continue;
    let maior = 0; for (let k = 0; k < pts.length; k++) maior = Math.max(maior, Math.hypot(...sub(pts[(k + 1) % pts.length], pts[k])));
    const tri = fn(pts); let v = false, z = false;
    for (const [i, j, k] of tri) { const A = dot(cruz(sub(pts[j], pts[i]), sub(pts[k], pts[i])), N) / lN / 2; if (A < -1e-9 * lN / 2) { v = true; areaFora += -A; } else if (Math.abs(A) <= 1e-12 * maior * maior) z = true; }
    if (v) { viradas++; const p = f.parte ?? '(sem parte)'; porParte[p] = (porParte[p] ?? 0) + 1; } else if (z) semArea++;
    if (fn !== triangularFace && JSON.stringify(tri) !== JSON.stringify(triangularFace(pts))) mudou++;
  }
  return { facesDeQuatroOuMais: poligonos, comTrianguloVirado: viradas, soComTrianguloSemArea: semArea, areaViradaMm2: +(areaFora * 1e6).toFixed(3), facesEmQueATriangulacaoMuda: fn === triangularFace ? 0 : mudou, viradasPorParte: Object.fromEntries(Object.entries(porParte).sort((a, b) => b[1] - a[1]).slice(0, 8)) };
};
console.log(JSON.stringify({ malha: arq, nucleo: medir(triangularFace), ...(ensaio ? { ensaio: medir(comGiro) } : {}) }, null, 1));
