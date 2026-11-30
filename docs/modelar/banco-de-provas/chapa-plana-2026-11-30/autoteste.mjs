#!/usr/bin/env node
/* autoteste.mjs — as medidas do protótipo acusam o defeito plantado (regra 12 dos agentes). `node .../autoteste.mjs`; sai com código 1 se alguma falha.
 *
 * Cada caso tem a forma certa e a errada: o que a medida diz da certa e o que diz da errada, e as duas têm de diferir. */
import { bordaDaUniao, cantosAlinhados, coplanares, triangularSemAlinhados } from './juntar-coplanares.mjs';

let falhas = 0;
const confere = (nome, ok) => { if (!ok) falhas++; console.log(`${ok ? 'ok   ' : 'FALHA'} ${nome}`); };

/* um quadrado de 2 por 2 de gaiola com 4 filhos: os vértices 0..8 numa grade 3 por 3, em metro */
const grade = (z = (i, j) => 0) => { const P = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) P.push([i, j, z(i, j)]); return P; };
const filhos = [[0, 1, 4, 3], [1, 2, 5, 4], [3, 4, 7, 6], [4, 5, 8, 7]];

/* cantos alinhados: o octógono do quadrado juntado tem quatro (o meio de cada lado); o meio puxado para fora de uma aresta deixa de ser alinhado */
const P = grade(); const oct = [0, 1, 2, 5, 8, 7, 6, 3].map((v) => P[v]);
confere('canto alinhado: o octógono juntado tem 4', cantosAlinhados(oct) === 4);
const torto = oct.map((p, k) => (k === 1 ? [p[0], p[1] - 1e-3, p[2]] : p));
confere('canto alinhado: o meio puxado 1 mm deixa de contar (3)', cantosAlinhados(torto) === 3);
confere('canto alinhado: o quadrado simples tem 0', cantosAlinhados([P[0], P[2], P[8], P[6]]) === 0);

/* coplanaridade a 1e-6 mm: plana passa, 1e-7 mm passa, 1e-5 mm de degrau reprova, e o desvio no centro (longe da borda) também reprova */
const lista = (Pt) => filhos.map((f) => f.map((v) => Pt[v]));
confere('coplanares: grade plana passa', coplanares(lista(grade()), 1e-6));
confere('coplanares: degrau de 1e-7 mm passa', coplanares(lista(grade((i, j) => (i === 1 && j === 1 ? 1e-10 : 0))), 1e-6));
confere('coplanares: degrau de 1e-5 mm no centro reprova', !coplanares(lista(grade((i, j) => (i === 1 && j === 1 ? 1e-8 : 0))), 1e-6));
confere('coplanares: filho virado ao contrário reprova', !coplanares([filhos[0].map((v) => P[v]), [...filhos[1]].reverse().map((v) => P[v])], 1e-6));

/* borda da união: um laço de 8 para os 4 filhos; dois quadrados que só se tocam num vértice não formam laço */
const laco = bordaDaUniao(filhos);
confere('borda da união: laço de 8 vértices', laco?.length === 8 && !laco.includes(4));
confere('borda da união: dois filhos que só tocam num vértice (pinça) dão null', bordaDaUniao([filhos[0], filhos[3]]) === null);

/* triangulação sem alinhados: 6 triângulos do octógono, sem área zero, a mesma área do polígono; três pontos numa reta não se triangulam */
const tri = triangularSemAlinhados(oct);
const area = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; };
confere('triangulação: 6 triângulos', tri?.length === 6);
confere('triangulação: todo triângulo tem área e a soma é a do polígono (4 m2)', tri?.every((t) => area(...t.map((k) => oct[k])) > 1e-6) && Math.abs(tri.reduce((s, t) => s + area(...t.map((k) => oct[k])), 0) - 4) < 1e-9);
confere('triangulação: nenhum canto alinhado nos triângulos', tri?.every((t) => cantosAlinhados(t.map((k) => oct[k])) === 0));
confere('triangulação: três pontos na mesma reta dão null', triangularSemAlinhados([[0, 0, 0], [1, 0, 0], [2, 0, 0]]) === null);

console.log(falhas ? `${falhas} falha(s)` : 'todas as conferências passaram');
process.exit(falhas ? 1 : 0);
