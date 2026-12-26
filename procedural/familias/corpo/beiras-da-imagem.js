/* beiras-da-imagem.js — a troca de cor entre a roupa, ou o lábio, e o que está ao lado cai na aresta da malha, como na cor lisa. Dentro de uma ilha as duas zonas
   dividiriam o mesmo pixel, e a imagem esticada o borraria; por isso os cantos de cada lado da aresta recuam um pixel para dentro da própria face, e o vão fica
   metade de cada cor. Só mudam coordenadas de imagem: a malha é a mesma. */
import { LADO, PASSOS } from './medidas-da-imagem.js';

/** As zonas cuja beira recua. */
export const DE_BEIRA_DURA = Object.freeze(['camisa', 'calca', 'sapato', 'labio']);
/* o recuo, em pixels da imagem de 512, e o teto dele em fração da altura da face, para a face fina não virar */
const RECUO = 1, TETO = 0.35;

/** `cantos` novos, três [u, v] por face, com as beiras recuadas. A aresta que já é emenda da imagem fica como está. */
export function recuarBeiras({ faces, zonas, cantos, ilhas }) {
  const uv = (i, v) => cantos[i][faces[i].indexOf(v)];
  const arestas = new Map();
  faces.forEach((f, i) => f.forEach((a, e) => { const b = f[(e + 1) % 3], k = a < b ? `${a}-${b}` : `${b}-${a}`; if (!arestas.has(k)) arestas.set(k, []); arestas.get(k).push({ i, a, b }); }));
  const chave = (i, v) => `${v}|${ilhas[i]}|${zonas[i]}|${uv(i, v)}`;
  const empurra = new Map();
  for (const l of arestas.values()) {
    if (l.length !== 2) continue; const [p, q] = l;
    if (zonas[p.i] === zonas[q.i] || ![zonas[p.i], zonas[q.i]].some((z) => DE_BEIRA_DURA.includes(z))) continue;
    if ([p.a, p.b].some((v) => String(uv(p.i, v)) !== String(uv(q.i, v)))) continue;
    for (const { i } of l) {
      const A = uv(i, p.a), B = uv(i, p.b), C = uv(i, faces[i].find((v) => v !== p.a && v !== p.b));
      const dx = B[0] - A[0], dy = B[1] - A[1], t = Math.sqrt(dx * dx + dy * dy); if (!(t > 0)) continue;
      let n = [-dy / t, dx / t]; let altura = (C[0] - A[0]) * n[0] + (C[1] - A[1]) * n[1];
      if (altura < 0) { n = [-n[0], -n[1]]; altura = -altura; }
      const d = Math.min(RECUO / LADO, TETO * altura);
      for (const v of [p.a, p.b]) { const k = chave(i, v); const s = empurra.get(k) ?? { n: [0, 0], d: Infinity }; s.n[0] += n[0]; s.n[1] += n[1]; s.d = Math.min(s.d, d); empurra.set(k, s); }
    }
  }
  const novos = new Map();
  return cantos.map((c, i) => c.map((p, e) => {
    const k = chave(i, faces[i][e]), s = empurra.get(k); if (!s) return p;
    if (!novos.has(k)) { const t = Math.sqrt(s.n[0] * s.n[0] + s.n[1] * s.n[1]) || 1; novos.set(k, p.map((x, j) => Math.round((x + s.n[j] / t * s.d) * PASSOS) / PASSOS)); }
    return novos.get(k);
  }));
}
