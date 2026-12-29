/* a quina do calcanhar: a maior virada para fora, em graus, da linha de tras da perna que desce pelo tendao, contorna o calcanhar e segue pela sola ate o meio do pe.
   node calcanhar.mjs imprime a calibracao: antes, depois e os defeitos plantados, e a altura do pe nos clipes de chao */
import * as Me from './base/procedural/familias/corpo/medidas.js'; import { cinematicaDireta } from './base/modulos/movimento/src/index.js'; import { prep, posturas } from './mj.mjs';
const P = posturas(30); const acha = (id, t) => P.filter((p) => p.id === id).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0].q;
/* queda-c dobra o pe para cima (52 graus, 65 com a torcao); esticado de verdade so chega a 33 nos clipes, e a 60 na pose extrema */
export const POSTURAS = { parado: [Me.posturaDosGiros(prep, {})], esticado: [acha('pe-esticado', 0), acha('correr-b', 0.514)], queda: [acha('queda-c', 0.867), acha('queda-c', 1.133)] };
const sub = (a, b) => a.map((x, e) => x - b[e]), cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], esc = (a, b) => a.reduce((s, x, e) => s + x * b[e], 0);
export function linhaDeTras(m, lado) {
  return m.aneis.filter((a) => a.tubo === (lado === 'D' ? 'perna*' : 'perna') && a.vs.length === 12).map((a) => a.vs[6]).filter((v) => m.vertices[v][1] < 160 && m.vertices[v][2] < 140);
}
export function quina(m, q) {
  const D = Me.deformar(m, prep, q); let pior = 0;
  for (const lado of ['E', 'D']) {
    const l = linhaDeTras(m, lado).map((v) => D[v]), o = cinematicaDireta(prep, q).orientacoes[prep.indice.get('pe.' + lado)], [x, y, z, w] = o, eixo = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)];
    /* o ponto que quase coincide com o anterior nao divide a virada: junta-se a ele */
    const p = l.filter((a, i) => i === 0 || Math.hypot(...sub(a, l[i - 1])) >= 4);
    for (let i = 1; i + 1 < p.length; i += 1) { const u = sub(p[i], p[i - 1]), v = sub(p[i + 1], p[i]), c = cruz(u, v); if (esc(c, eixo) > 0) continue; pior = Math.max(pior, Math.atan2(Math.hypot(...c), esc(u, v)) * 180 / Math.PI); }
  }
  return pior;
}
export const quinas = (m) => Object.fromEntries(Object.entries(POSTURAS).map(([k, l]) => [k, Math.max(...l.map((q) => quina(m, q)))]));
/* defeito 1: o calcanhar em bico, com os dois pontos de baixo de cada volta levados ao de cima; defeito 2: o peso antigo, meio a meio no anel que passa pelo calcanhar */
const doLeque = (m) => m.aneis.filter((a) => a.tubo.startsWith('perna') && a.vs.length === 12 && a.osso.startsWith('pe.') && m.vertices[a.vs[6]][2] < 20);
export function emBico(m) { const V = m.vertices.map((p) => [...p]); for (const a of doLeque(m)) for (const k of [5, 6, 7]) V[a.vs[k]] = [V[a.vs[k]][0], m.vertices[a.vs[6]][1] < 40 ? 6 : V[a.vs[k]][1], -46]; return { ...m, vertices: V }; }
export function pesoAntigo(m) { const s = new Map(); for (const a of doLeque(m)) if (m.vertices[a.vs[6]][1] > 15) for (const v of a.vs) s.set(v, a.osso.slice(-2)); return { ...m, pesos: m.pesos.map((w, v) => (s.has(v) ? new Map([['pe' + s.get(v), 0.56], ['canela' + s.get(v), 0.44]]) : w)) }; }
/* a altura do ponto mais baixo dos pes, quadro a quadro, nos clipes em que se anda ou corre: [menor, mediana, maior] */
export function chao(m, ids = P.map((p) => p.id).filter((id, i, l) => l.indexOf(id) === i && /^(arrastado|trote|correr|perseguir)-/.test(id))) {
  const pes = m.pesos.map((w, v) => v).filter((v) => [...m.pesos[v].keys()].some((n) => n.startsWith('pe.')));
  return Object.fromEntries(ids.map((id) => { const y = P.filter((p) => p.id === id).map((p) => { const D = Me.deformar(m, prep, p.q); return Math.min(...pes.map((v) => D[v][1])); }); return [id, y]; }));
}
if (process.argv[1].endsWith('calcanhar.mjs')) {
  const F = await import('./final.mjs'), A = await import('./antigos/joelho.mjs'); const f = (o) => Object.entries(o).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(' ');
  for (const n of ['magro', 'medio', 'forte', 'pesado']) for (const d of ['perto', 'longe']) { const m = F.manequim(F.corpo(n), d), a = A.manequim(A.corpo(n), d); console.log(n, d, '| antes', f(quinas(a)), '| depois', f(quinas(m)), '| em bico', f(quinas(emBico(m))), '| peso antigo', f(quinas(pesoAntigo(m)))); }
  if (process.argv[2] === 'chao') for (const n of ['magro', 'medio', 'forte', 'pesado']) for (const d of ['perto', 'longe']) { const a = chao(A.manequim(A.corpo(n), d)), b = chao(F.manequim(F.corpo(n), d)); for (const id of Object.keys(a)) { const dif = b[id].map((y, i) => y - a[id][i]); console.log(n, d, id, 'antes', Math.min(...a[id]).toFixed(1), Math.max(...a[id]).toFixed(1), 'depois', Math.min(...b[id]).toFixed(1), Math.max(...b[id]).toFixed(1), 'diferenca', Math.min(...dif).toFixed(1), Math.max(...dif).toFixed(1)); } }
}
