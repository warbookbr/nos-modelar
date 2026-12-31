/* a medida do quadril na pose, vista no corte da pele pelos planos que contem o eixo da coxa.
   quina: a maior virada do contorno de tras, da nadega ate debaixo da coxa, de uma quina so (JANELA mm de contorno). O arco redondo repartido em quatro pontos da uns 25 graus em cada; a caixa da mais de 50 num so.
   chanfro: o menor raio desse contorno em volta do pivo, em fracao do menor entre o raio da bacia atras e o da coxa embaixo; 1 e redondo, menos e corte reto por dentro.
   virilha: a altura media do contorno da frente da coxa, junto da barriga, em fracao da altura no repouso no mesmo lugar da coxa; menos que 1 e a ponta de tubo que desce antes de encostar.
   So na metade de fora da frente (15 a 45 graus): junto do meio do corpo o vinco e fundo e o numero salta sem nada que se veja.
   volta: o mesmo para os lados de fora e de dentro da coxa. */
import * as Me from './base/procedural/familias/corpo/medidas.js';
import { cinematicaDireta } from './base/modulos/movimento/src/index.js';
import { girar } from './base/modulos/movimento/src/vetor.js';
import { prep } from './mj.mjs';
const sub = (a, b) => a.map((x, i) => x - b[i]), add = (a, b, k = 1) => a.map((x, i) => x + k * b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], un = (a) => { const t = Math.hypot(...a) || 1; return a.map((x) => x / t); };
export const JANELA = 8, CORDA = 14;
/* o corte da malha pelo plano (o, e1, e2): segmentos em coordenadas do plano */
function corte(V, faces, o, e1, e2) {
  const n = cr(e1, e2), S = [];
  for (const f of faces) { const P = f.map((v) => sub(V[v], o)), d = P.map((p) => dot(p, n)); const q = []; for (let i = 0; i < 3; i += 1) { const j = (i + 1) % 3; if ((d[i] < 0) === (d[j] < 0)) continue; const u = d[i] / (d[i] - d[j]), p = add(P[i], sub(P[j], P[i]), u); q.push([dot(p, e1), dot(p, e2)]); } if (q.length === 2) S.push(q); }
  return S;
}
/* o ponto mais longe do segmento na semi-reta que sai de (x0,y0) na direcao (dx,dy) */
function longe(S, x0, y0, dx, dy, max = 400) {
  let r = 0; for (const [a, b] of S) { const ex = b[0] - a[0], ey = b[1] - a[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue; const ax = a[0] - x0, ay = a[1] - y0, t = (ax * ey - ay * ex) / den, u = (ax * dy - ay * dx) / den; if (u >= -1e-9 && u <= 1 + 1e-9 && t > r && t < max) r = t; } return r;
}
const girado = (q, v) => girar(q, v);
export function quadril(m, postura, lado = 'E') {
  const V = m.vertices, D = Me.deformar(m, prep, postura); const c = cinematicaDireta(prep, postura); const i = prep.indice.get(`coxa.${lado}`), j = prep.indice.get('quadril');
  const o0 = prep.esqueleto.ossos[i].pivo.map((x) => x * 1000), o = c.posicoes[i].map((x) => x * 1000), qc = c.orientacoes[i], qb = c.orientacoes[j]; const doLado = lado === 'E' ? 1 : -1;
  /* so a pele da bacia, da barriga e desta coxa: a outra perna e os bracos ficam fora */
  const outro = lado === 'E' ? 'D' : 'E'; const serve = (v) => { for (const [n, w] of m.pesos[v]) if (w > 0.01 && (/braco|ombro|mao|cabeca|pescoco|^pe|canela/.test(n) || (n === `coxa.${outro}` && w > 0.5))) return false; return true; };
  const faces = m.faces.filter((f) => f.every(serve));
  const baixo = girado(qc, [0, -1, 0]), frente = girado(qc, [0, 0, 1]); const tras = girado(qb, [0, 0, -1]); const fundoCoxa = girado(qc, [0, 0, -1]);
  /* 1. atras: o corte pelo plano da dobra, em tres lugares da largura; da direcao de tras da bacia a de baixo da coxa */
  let quina = 0, chanfro = 9; const x = girado(qb, [1, 0, 0]);
  for (const dx of [-25, 0, 25]) {
    const S = corte(D, faces, add(o, x, dx), tras, un(cr(x, tras))); const e2 = un(cr(x, tras)); const f = [dot(fundoCoxa, tras), dot(fundoCoxa, e2)]; let ate = Math.atan2(f[1], f[0]); if (Math.abs(ate) < 0.35) continue;
    const s = Math.sign(ate), N = 90, P = []; for (let k = -30; k <= N + 30; k += 1) { const w = ate * k / N, r = longe(S, 0, 0, Math.cos(w), Math.sin(w)); P.push({ w: k / N, r, p: [r * Math.cos(w), r * Math.sin(w)] }); } void s;
    const raio = (w) => P.reduce((a, b) => (Math.abs(b.w - w) < Math.abs(a.w - w) ? b : a)).r; const base = Math.min(raio(0), raio(1)); for (const q of P) if (q.w >= 0 && q.w <= 1) chanfro = Math.min(chanfro, q.r / base);
    /* a virada em JANELA mm de contorno, com a direcao tomada em CORDA mm de cada lado */
    const A = [0]; for (let k = 1; k < P.length; k += 1) A.push(A[k - 1] + Math.hypot(P[k].p[0] - P[k - 1].p[0], P[k].p[1] - P[k - 1].p[1])); const em = (a) => { let k = A.findIndex((y) => y >= a); if (k < 0) k = A.length - 1; if (k === 0) k = 1; const u = (a - A[k - 1]) / (A[k] - A[k - 1] || 1); return [0, 1].map((e) => P[k - 1].p[e] + (P[k].p[e] - P[k - 1].p[e]) * u); };
    for (let a = CORDA; a + JANELA + CORDA <= A.at(-1); a += 2) { const u = sub(em(a), em(a - CORDA)), w = sub(em(a + JANELA + CORDA), em(a + JANELA)); const g = Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w) || 1)))) * 180 / Math.PI; quina = Math.max(quina, g); }
  }
  /* 2. a coxa em volta do eixo dela, de 40 a 170 mm do pivo: a frente (virilha) e os lados */
  const lados = girado(qc, [doLado, 0, 0]); const altura = (VV, oo, bx, dir, d) => longe(corteG(VV, oo, bx, dir), d, 0, 0, 1, 2000);
  const guarda = new Map(); function corteG(VV, oo, bx, dir) { const k = (VV === D ? 'd' : 'r') + dir.map((q) => q.toFixed(5)); if (!guarda.has(k)) guarda.set(k, corte(VV, faces, oo, bx, dir)); return guarda.get(k); }
  /* a parte da altura do repouso que a pele guarda, em media, dos 40 aos 170 mm */
  const guarda2 = (graus) => { const l = []; for (const g of graus) { const a = g * Math.PI / 180; const dir = un(add(frente.map((q) => q * Math.cos(a)), lados, Math.sin(a))), dir0 = [doLado * Math.sin(a), 0, Math.cos(a)]; for (let d = 40; d <= 170; d += 5) { const h0 = altura(V, o0, [0, -1, 0], dir0, d), h = altura(D, o, baixo, dir, d); if (h0 > 10) l.push(Math.min(1, h / h0)); } } return l.reduce((x, y) => x + y, 0) / l.length; };
  return { quina: +quina.toFixed(1), chanfro: +chanfro.toFixed(3), virilha: +guarda2([15, 30, 45]).toFixed(3), volta: +guarda2([60, 75, 90, 120]).toFixed(3) };
}
const g = (o) => Me.posturaDosGiros(prep, o);
export const POSES = { 'coxa-30': g({ 'coxa.E': { flexao: -30 } }), 'coxa-60': g({ 'coxa.E': { flexao: -60 } }), erguida: g({ 'coxa.E': { flexao: -90 }, 'canela.E': { flexao: 80 } }), agachado: g({ 'coxa.E': { flexao: -100 }, 'coxa.D': { flexao: -100 }, 'canela.E': { flexao: 120 }, 'canela.D': { flexao: 120 }, 'pe.E': { flexao: -20 }, 'pe.D': { flexao: -20 }, lombar: { flexao: 25 } }) };
