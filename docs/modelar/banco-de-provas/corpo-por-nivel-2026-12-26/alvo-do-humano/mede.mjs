/* Mede o corpo sem roupa do estudo (o reprovado, de perto) nos vértices: tronco, pernas, cabeça, braço, mão, pé e anéis. `node mede.mjs [saida.json]`. É o ponto de partida do medidor de proporção, a ferramenta 4. */
import * as Me from '../../../../../procedural/familias/corpo/medidas.js';
import { esqueleto, corpo } from '../corpo-reprovado/ler.mjs';
const prep = Me.prepararEsqueleto(esqueleto);
import { writeFileSync } from 'node:fs';
const r1 = (x) => Math.round(x * 10) / 10, r0 = (x) => Math.round(x);
const dom = (p) => { let b = null, w = -1; for (const [o, x] of p) if (x > w) { w = x; b = o; } return b; };
const BRACO = /^(braco|meio-braco|antebraco|mao)\./, PERNA = /^(coxa|canela|pe)\./;
function hull(pts) { const P = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (P.length < 3) return P; const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo.at(-2), lo.at(-1), p) <= 0) lo.pop(); lo.push(p); } for (const p of P.reverse()) { while (up.length >= 2 && cr(up.at(-2), up.at(-1), p) <= 0) up.pop(); up.push(p); } return [...lo.slice(0, -1), ...up.slice(0, -1)]; }
const perim = (h) => h.reduce((s, p, i) => s + Math.hypot(p[0] - h[(i + 1) % h.length][0], p[1] - h[(i + 1) % h.length][1]), 0);
/* corta as faces pelo plano n.p = d; devolve os pontos 3D do corte */
function corte(V, faces, n, d) { const out = []; const f = (p) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] - d;
  for (const t of faces) { const s = t.map((i) => f(V[i])); for (let k = 0; k < 3; k += 1) { const a = s[k], b = s[(k + 1) % 3]; if ((a < 0) !== (b < 0)) { const u = a / (a - b), p = V[t[k]], q = V[t[(k + 1) % 3]]; out.push([0, 1, 2].map((e) => p[e] + (q[e] - p[e]) * u)); } } }
  return out; }
const ext = (pts, e) => pts.length ? [Math.min(...pts.map((p) => p[e])), Math.max(...pts.map((p) => p[e]))] : [NaN, NaN];
function medir(nome) {
  const m = corpo(nome); const V = m.vertices; const D = m.pesos.map(dom);
  const grupo = (t) => { const c = t.map((i) => D[i]); const nb = c.filter((o) => BRACO.test(o)).length, np = c.filter((o) => PERNA.test(o)).length; return nb >= 2 ? 'braco' : np >= 2 ? 'perna' : 'tronco'; };
  const G = m.faces.map(grupo); const fs = (g) => m.faces.filter((_, i) => g.includes(G[i]));
  const tronco = fs(['tronco']), semBraco = fs(['tronco', 'perna']), braco = fs(['braco']).filter((t) => V[t[0]][0] > 0), perna = fs(['perna']).filter((t) => V[t[0]][0] > 0);
  const R = { nome, triangulos: m.faces.length, altura: r1(Math.max(...V.map((p) => p[1]))) };
  /* tronco e pernas juntas, horizontal */
  const nivel = (faces, y, soDireita = false) => { let c = corte(V, faces, [0, 1, 0], y); if (soDireita) c = c.filter((p) => p[0] > 1); if (!c.length) return null; const [x0, x1] = ext(c, 0), [z0, z1] = ext(c, 2); const meio = c.filter((p) => Math.abs(p[0] - (soDireita ? (x0 + x1) / 2 : 0)) < 12); const [m0, m1] = ext(meio, 2);
    return { y, largura: r0(x1 - x0), x0: r0(x0), x1: r0(x1), frente: r0(z1), tras: r0(z0), prof: r0(z1 - z0), frenteMeio: r0(m1), trasMeio: r0(m0), circ: r0(perim(hull(c.map((p) => [p[0], p[2]])))) }; };
  R.tronco = []; for (let y = 880; y <= 1580; y += 20) R.tronco.push(nivel(y < 1000 ? semBraco : tronco, y));
  R.tudo = []; for (let y = 1300; y <= 1500; y += 20) R.tudo.push(nivel(m.faces, y));
  R.perna = []; for (let y = 20; y <= 900; y += 20) R.perna.push(nivel(perna, y, true));
  /* cabeça: perfil no meio e larguras */
  R.cabeca = []; for (let y = 1500; y <= 1800; y += 10) { const n = nivel(m.faces.filter((t) => t.every((i) => V[i][1] > 1480)), y); if (n) R.cabeca.push(n); }
  /* perfil da frente da cabeça no meio, fino, para achar o queixo */
  const meioV = V.filter((p) => Math.abs(p[0]) < 8 && p[1] > 1500 && p[2] > 0).sort((a, b) => a[1] - b[1]); R.perfilRosto = meioV.map((p) => [r0(p[1]), r0(p[2])]);
  /* virilha: o ponto mais baixo no plano do meio */
  const cm = corte(V, semBraco, [1, 0, 0], 0.01); R.virilha = r0(ext(cm, 1)[0]);
  /* axila: raio ao longo de +x em z, conta cruzamentos */
  const cruza = (y, z) => { let n = 0; for (const t of m.faces) { const [a, b, c] = t.map((i) => V[i]); const s = (p, q, r) => (p[1] - r[1]) * (q[2] - r[2]) - (q[1] - r[1]) * (p[2] - r[2]); const P = [0, y, z]; const d1 = s(P, a, b), d2 = s(P, b, c), d3 = s(P, c, a); if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) { const nn = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])]; if (Math.abs(nn[0]) > 1e-9) { const x = a[0] - (nn[1] * (y - a[1]) + nn[2] * (z - a[2])) / nn[0]; if (x > 0) n += 1; } } } return n; };
  let ax = null; for (let y = 1450; y >= 1200; y -= 2) { if (cruza(y, 3.3) >= 3) { ax = y; break; } } R.axila = ax;
  /* braço: cortes perpendiculares ao osso */
  const piv = (n) => esqueleto.ossos.find((o) => o.nome === n).pivo.map((x) => x * 1000); const sub = (a, b) => a.map((x, i) => x - b[i]); const un = (a) => { const t = Math.hypot(...a); return a.map((x) => x / t); };
  const trecho = (de, ate, nomeT) => { const A = typeof de === 'string' ? piv(de) : de, B = typeof ate === 'string' ? piv(ate) : ate, d = un(sub(B, A)), len = Math.hypot(...sub(B, A)); const lat = un([d[1], -d[0], 0]); const o = [];
    for (const u of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]) { const P = A.map((x, i) => x + d[i] * len * u); const c = corte(V, braco, d, d[0] * P[0] + d[1] * P[1] + d[2] * P[2]).filter((p) => Math.hypot(...sub(p, P)) < 120); if (!c.length) continue; const q = c.map((p) => { const w = sub(p, P); return [w[0] * lat[0] + w[1] * lat[1], w[2]]; });
      o.push({ trecho: nomeT, em: u, mm: r0(len * u), circ: r0(perim(hull(q))), ladoAlado: r0(ext(q, 0)[1] - ext(q, 0)[0]), frenteTras: r0(ext(q, 1)[1] - ext(q, 1)[0]), frente: r0(ext(q, 1)[1]), tras: r0(ext(q, 1)[0]), fora: r0(ext(q, 0)[1]), dentro: r0(ext(q, 0)[0]) }); }
    return o; };
  R.braco = [...trecho('braco.E', 'antebraco.E', 'braco'), ...trecho('antebraco.E', 'mao.E', 'antebraco')];
  /* mão: ao longo do eixo do antebraço */
  const A = piv('mao.E'), d = un(sub(A, piv('antebraco.E'))); const mao = V.filter((p, i) => D[i] === 'mao.E'); const al = mao.map((p) => (p[0] - A[0]) * d[0] + (p[1] - A[1]) * d[1]); R.mao = { comprimento: r0(Math.max(...al)), larguraZ: r0(ext(mao, 2)[1] - ext(mao, 2)[0]) };
  const pe = V.filter((p, i) => D[i] === 'pe.E'); R.pe = { comprimento: r0(ext(pe, 2)[1] - ext(pe, 2)[0]), z: ext(pe, 2).map(r0), largura: r0(ext(pe, 0)[1] - ext(pe, 0)[0]), alto: r0(ext(pe, 1)[1]) };
  /* braços abaixados: largura nos deltoides e altura da ponta dos dedos */
  for (const ab of [45, -45]) { const po = Me.posturaDosGiros(prep, { 'braco.E': { abertura: ab }, 'braco.D': { abertura: ab } }); const W = Me.deformar(m, prep, po); const maoY = Math.min(...W.filter((p, i) => D[i] === 'mao.E').map((p) => p[1])); if (maoY < 800) { const alto = W.filter((p) => p[1] > 1250 && p[1] < 1480); R.bracoBaixo = { abertura: ab, bideltoide: r0(ext(alto, 0)[1] - ext(alto, 0)[0]), pontaDosDedos: r0(maoY), punhoY: r0(Math.min(...W.filter((p, i) => D[i] === 'antebraco.E').map((p) => p[1]))), larguraTotal: r0(ext(W, 0)[1] - ext(W, 0)[0]) }; } }
  /* anéis: centro, meias medidas */
  R.aneis = m.aneis.filter((a) => !a.tubo.includes('*') && !a.tubo.includes('/') && a.vs.length).map((a) => { const P = a.vs.map((i) => V[i]); const c = [0, 1, 2].map((e) => P.reduce((s, p) => s + p[e], 0) / P.length); return { tubo: a.tubo, s: r0(a.s), osso: a.osso, n: P.length, centro: c.map(r0), x: ext(P, 0).map(r0), y: ext(P, 1).map(r0), z: ext(P, 2).map(r0) }; });
  return R;
}
const out = {}; for (const n of ['magro', 'medio', 'forte', 'pesado']) out[n] = medir(n);
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(out));
const m = out.medio; console.log('altura', m.altura, 'tris', m.triangulos, 'virilha', m.virilha, 'axila', m.axila, 'mao', m.mao, 'pe', m.pe, 'bracoBaixo', m.bracoBaixo);
