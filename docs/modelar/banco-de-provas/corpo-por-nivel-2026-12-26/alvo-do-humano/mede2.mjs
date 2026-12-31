/* Linha do alto do ombro, flecha da lombar e cabeça do corpo sem roupa do estudo. `node mede2.mjs [saida.json]`. */
import { corpo } from '../corpo-reprovado/ler.mjs';
import { writeFileSync } from 'node:fs';
const out = {};
for (const n of ['magro', 'medio', 'forte', 'pesado']) {
  const m = corpo(n), V = m.vertices; const dom = (p) => { let b = null, w = -1; for (const [o, x] of p) if (x > w) { w = x; b = o; } return b; }; const D = m.pesos.map(dom);
  /* alto do ombro: o y mais alto por faixa de x, cortando as faces pelo plano x = c, só tronco e ombro (y < 1560) */
  const topo = []; for (let x = 50; x <= 260; x += 15) { let y = -1; for (const f of m.faces) { const P = f.map((i) => V[i]); for (let k = 0; k < 3; k += 1) { const a = P[k], b = P[(k + 1) % 3]; if ((a[0] - x) * (b[0] - x) < 0) { const u = (x - a[0]) / (b[0] - a[0]); const yy = a[1] + (b[1] - a[1]) * u; if (yy > y && yy < 1575) y = yy; } } } topo.push([x, Math.round(y)]); }
  /* perfil das costas e da frente no meio (x = 0): z mínimo e máximo por altura */
  const perfil = []; for (let y = 860; y <= 1560; y += 20) { let a = Infinity, b = -Infinity, am = Infinity; for (const f of m.faces) { const P = f.map((i) => V[i]); if (P.some((p) => Math.abs(p[0]) > 400)) continue; const isArm = f.filter((i) => /^(braco|meio-braco|antebraco|mao)\./.test(D[i])).length >= 2; if (isArm) continue; for (let k = 0; k < 3; k += 1) { const p = P[k], q = P[(k + 1) % 3]; if ((p[1] - y) * (q[1] - y) < 0) { const u = (y - p[1]) / (q[1] - p[1]); const z = p[2] + (q[2] - p[2]) * u, x = p[0] + (q[0] - p[0]) * u; a = Math.min(a, z); b = Math.max(b, z); if (Math.abs(x) < 15) am = Math.min(am, z); } } } perfil.push([y, Math.round(a), Math.round(am), Math.round(b)]); }
  /* flecha da lombar: a reta tangente entre o ponto mais atrás acima de 1200 e o mais atrás abaixo de 1000; quanto o ponto mais à frente das costas entre eles fica à frente dela */
  const alto = perfil.filter((p) => p[0] >= 1200 && p[0] <= 1450).reduce((s, p) => (p[1] < s[1] ? p : s)), baixo = perfil.filter((p) => p[0] <= 1000).reduce((s, p) => (p[1] < s[1] ? p : s));
  let flecha = 0, em = 0; for (const p of perfil) if (p[0] > baixo[0] && p[0] < alto[0]) { const r = baixo[1] + (alto[1] - baixo[1]) * (p[0] - baixo[0]) / (alto[0] - baixo[0]); if (p[1] - r > flecha) { flecha = p[1] - r; em = p[0]; } }
  const cab = V.filter((p) => p[1] > 1600); const semOrelha = V.filter((p) => p[1] > 1720 && p[1] < 1760);
  out[n] = { topo, perfil, apiceToracico: alto, nadega: baixo, flechaLombar: Math.round(flecha), flechaEm: em, nadegaAtrasDoApice: alto[1] - baixo[1], cabeca: { topo: Math.max(...V.map((p) => p[1])), larguraComOrelha: Math.round(Math.max(...cab.map((p) => p[0])) * 2), larguraAcimaDaOrelha: Math.round(Math.max(...semOrelha.map((p) => p[0])) * 2), comprimento: Math.round(Math.max(...cab.filter((p) => p[1] > 1680).map((p) => p[2])) - Math.min(...cab.map((p) => p[2]))) } };
  console.log(n, 'topo do ombro', JSON.stringify(topo)); console.log('  apice', alto, 'nadega', baixo, 'flecha lombar', Math.round(flecha), 'em', em, 'cabeca', JSON.stringify(out[n].cabeca));
}
console.log('perfil medio [y, trasMax, trasMeio, frenteMax]', JSON.stringify(out.medio.perfil));
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(out));
