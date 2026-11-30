/* furgao-realista, receita/vidro-plano.js — o cristal plano como um polígono só. O cristal de um vão plano (o para-brisa e as portas traseiras) nasce como o pedaço de
 * superfície que o vão tirou da chapa, com centenas de faces coplanares; subdividido um nível, cada face virava quatro e o interior chato custava 9.408 triângulos no
 * para-brisa. O que dá forma ao cristal é a volta, e a volta depois de um nível de subdivisão não é a da gaiola: o canto é arredondado pela regra da borda. Esta função refina
 * a gaiola do cristal um nível (a mesma função do núcleo que o passo `subdivisao` usa), confere que a superfície refinada é um plano, e devolve a volta refinada, sem os
 * pontos colineares dentro de `ESPACO_COLINEAR_MM`, como a gaiola de uma face só; o passo `subdivisao` com `niveis: 0` e a espessura dá o mesmo cristal. Se a superfície não
 * for plana a função recusa, para a receita não achatar uma curva. Unidade: milímetro. */
import { refinarGaiola } from '../../../nucleo/subdivisao.js';
import { dot, sub, unit } from './geometria.js';

export const PLANICIDADE_MAXIMA_MM = 0.1;
export const ESPACO_COLINEAR_MM = 0.02;

const distanciaAoSegmento = (p, a, b) => {
  const ab = sub(b, a); const t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / dot(ab, ab)));
  const q = [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
};

/** `cristal`: { nome, vertices: [nome], faces: [[nome]], posicoes: Map(nome -> [x, y, z] em mm) }. Devolve o mesmo formato com uma face só. */
export function cristalDeUmaFace(cristal) {
  const nomes = cristal.vertices; const indice = new Map(nomes.map((n, i) => [n, i]));
  const gaiola = refinarGaiola({ vertices: nomes.map((n) => cristal.posicoes.get(n)), faces: cristal.faces.map((f) => f.map((n) => indice.get(n))), vincos: [], cantos: [], borda: 'cantos' });
  const P = gaiola.vertices;
  /* o plano: a normal pela soma das normais de Newell das faces, pelo centro dos pontos */
  let n = [0, 0, 0];
  for (const f of gaiola.faces) for (let k = 0; k < f.length; k += 1) { const a = P[f[k]]; const b = P[f[(k + 1) % f.length]]; n = [n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1])]; }
  n = unit(n);
  const usados = [...new Set(gaiola.faces.flat())]; const c = [0, 1, 2].map((k) => usados.reduce((s, i) => s + P[i][k], 0) / usados.length);
  const desvio = Math.max(...usados.map((i) => Math.abs(dot(sub(P[i], c), n))));
  if (desvio > PLANICIDADE_MAXIMA_MM) throw new Error(`furgao-realista: o cristal ${cristal.nome} não é plano (${desvio.toFixed(3)} mm de afastamento do plano, limite ${PLANICIDADE_MAXIMA_MM}); a face única só serve a cristal plano`);
  /* a volta: as arestas que só uma face tem, no sentido da face */
  const proximo = new Map(); const contagem = new Map();
  const chave = (a, b) => (a < b ? `${a},${b}` : `${b},${a}`);
  for (const f of gaiola.faces) for (let k = 0; k < f.length; k += 1) { const ch = chave(f[k], f[(k + 1) % f.length]); contagem.set(ch, (contagem.get(ch) ?? 0) + 1); }
  for (const f of gaiola.faces) for (let k = 0; k < f.length; k += 1) { const a = f[k]; const b = f[(k + 1) % f.length]; if (contagem.get(chave(a, b)) === 1) { if (proximo.has(a)) throw new Error(`furgao-realista: o cristal ${cristal.nome} tem a volta tocando a si mesma`); proximo.set(a, b); } }
  const inicio = proximo.keys().next().value; const volta = [inicio];
  for (let i = proximo.get(inicio); i !== inicio; i = proximo.get(i)) { if (i === undefined || volta.length > proximo.size) throw new Error(`furgao-realista: a volta do cristal ${cristal.nome} não fecha`); volta.push(i); }
  if (volta.length !== proximo.size) throw new Error(`furgao-realista: o cristal ${cristal.nome} tem mais de uma volta`);
  /* sem os pontos colineares: parte do ponto de maior giro, que fica; cada trecho vai até onde os pontos de dentro dele ficam a ESPACO_COLINEAR_MM da reta */
  const L = volta.length; const pt = (i) => P[volta[i % L]];
  let giroMax = -1; let ini = 0;
  for (let i = 0; i < L; i += 1) { const g = 1 - dot(unit(sub(pt(i), pt(i + L - 1))), unit(sub(pt(i + 1), pt(i)))); if (g > giroMax) { giroMax = g; ini = i; } }
  const mantidos = [ini]; let ultimo = ini;
  for (let j = ini + 1; j < ini + L; j += 1) {
    const dentro = []; for (let q = ultimo + 1; q <= j; q += 1) dentro.push(pt(q));
    if (dentro.some((p) => distanciaAoSegmento(p, pt(ultimo), pt(j + 1)) > ESPACO_COLINEAR_MM)) { mantidos.push(j); ultimo = j; }
  }
  const nomesNovos = mantidos.map((i, k) => `${cristal.nome}_cristalFace${k}`);
  const posicoes = new Map(mantidos.map((i, k) => [nomesNovos[k], pt(i)]));
  return { ...cristal, vertices: [...nomesNovos].sort(), faces: [nomesNovos], posicoes, planificada: { facesAntes: cristal.faces.length, voltaRefinada: L, voltaFinal: mantidos.length } };
}
