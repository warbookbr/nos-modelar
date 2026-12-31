/* volume da junta com a janela (as faces) tirada de outra malha de mesma topologia: a de referencia */
import { prep, E, juntasDaMalha } from './lib.mjs';
import { medirPostura, posturaDosGiros, lerClipeDoCorpo } from '../../procedural/familias/corpo/medidas.js';
const rep = posturaDosGiros(prep, {});
/* a janela e a lista de vertices da referencia: a diagonal de cada quadrilatero muda com a largura, os vertices nao */
function beiras(faces) {
  const beira = new Map(); for (const f of faces) f.forEach((x, i) => { const y = f[(i + 1) % 3]; if (!beira.delete(y + '>' + x)) beira.set(x + '>' + y, [x, y]); });
  const g = new Map(); const raiz = (x) => { let r = x; while (g.get(r) !== r) r = g.get(r); return r; };
  for (const [x, y] of beira.values()) { for (const z of [x, y]) if (!g.has(z)) g.set(z, z); g.set(raiz(x), raiz(y)); }
  const v = new Map(); for (const [x, y] of beira.values()) { const r = raiz(x); if (!v.has(r)) v.set(r, []); v.get(r).push([x, y]); } return [...v.values()];
}
export function juntaFixa(ref, osso) { const j = juntasDaMalha(ref, E).find((x) => x.osso === osso); return { ...j, P: ref.vertices, n: ref.vertices.length, volume: 1, secoes: [], trechos: [] }; }
export function naMalha(m, um) { if (m.vertices.length !== um.n) throw new Error('vertices diferem'); const c = (f) => [0, 1, 2].map((e) => (um.P[f[0]][e] + um.P[f[1]][e] + um.P[f[2]][e]) / 3 - um.pivo[e]); const pedaco = m.faces.filter((f) => Math.hypot(...c(f)) < um.alcance); return { ...um, pedaco, beiras: beiras(pedaco) }; }
/* um giro de 1,5 grau so para a junta entrar na medida; o volume ali e o de repouso ate a quarta casa */
export function volumeFixo(m, um0, clipe, t) {
  const um = naMalha(m, um0);
  const um2 = medirPostura(m, prep, posturaDosGiros(prep, { [um.osso]: { flexao: 1.5 } }), [um], { cruzamento: false }).juntas[0].volume;
  return medirPostura(m, prep, lerClipeDoCorpo(prep, clipe).postura(t), [um], { cruzamento: false }).juntas[0].volume / um2;
}
