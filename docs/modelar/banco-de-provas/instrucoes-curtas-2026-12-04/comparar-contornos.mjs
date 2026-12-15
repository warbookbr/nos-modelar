#!/usr/bin/env node
/* comparar-contornos.mjs — mede o resultado do ensaio da skill contorno-da-imagem (fatia 3 do plano das instruções curtas):
 * para cada parte do contorno aceito, a diferença de área e o desvio de Hausdorff simétrico, em milímetro, entre o `contornoMm`
 * aceito e o novo, pelos vértices de cada um contra os segmentos do outro. Parte que falta ou sobra aparece como tal.
 * Uso: node docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/comparar-contornos.mjs <aceito.contornos.json> <novo.contornos.json> */
import { readFileSync } from 'node:fs';

const [aceito, novo] = process.argv.slice(2);
if (!aceito || !novo || aceito === '--ajuda') {
  console.log('uso: node comparar-contornos.mjs <aceito.contornos.json> <novo.contornos.json>');
  process.exit(aceito === '--ajuda' ? 0 : 1);
}
const ler = (c) => JSON.parse(readFileSync(c, 'utf8')).regioes ?? {};
const dSeg = ([px, py], [ax, ay], [bx, by]) => {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
};
const dPoli = (p, poli) => poli.reduce((m, a, i) => Math.min(m, dSeg(p, a, poli[(i + 1) % poli.length])), Infinity);
const hausdorff = (a, b) => Math.max(...a.map((p) => dPoli(p, b)), ...b.map((p) => dPoli(p, a)));
const A = ler(aceito), N = ler(novo);
const linhas = [];
for (const nome of new Set([...Object.keys(A), ...Object.keys(N)])) {
  if (!A[nome] || !N[nome]) { linhas.push({ parte: nome, situacao: A[nome] ? 'falta no novo' : 'sobra no novo' }); continue; }
  const a = A[nome].contornoMm, n = N[nome].contornoMm;
  linhas.push({ parte: nome, areaAceitaMm2: A[nome].areaMm2, areaNovaMm2: N[nome].areaMm2,
    difAreaPct: +((100 * (N[nome].areaMm2 - A[nome].areaMm2)) / A[nome].areaMm2).toFixed(1), hausdorffMm: +hausdorff(a, n).toFixed(2) });
}
console.log(JSON.stringify(linhas, null, 1));
