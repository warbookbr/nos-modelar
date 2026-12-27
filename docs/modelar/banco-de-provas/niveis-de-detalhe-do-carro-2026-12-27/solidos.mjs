/* solidos.mjs — as operações do ensaio sobre a Manifold: cada face entra com o material dela e o leva até a malha final.
   Medidas em mm; [x lateral, y altura, z comprimento], frente em +z. Função pura e determinística. */
import { barraDeSecoes } from '../../../../procedural/familias/carro-lowpoly/interior.js';
import { desfazerFinas, trocarDiagonais } from '../../../../procedural/familias/carro-lowpoly/solido.js';
import { manifoldCarregada } from '../../../../procedural/nucleo/manifold.js';

export const wasm = manifoldCarregada();
const materiais = [];

/** Um sólido de faces nomeadas como corpo da Manifold; `material` é o nome dele ou a função que o diz pelos nomes da face. */
export function corpo(solido, material) {
  const base = materiais.length;
  for (const f of solido.faces) materiais.push(typeof material === 'function' ? material(f.nomes) : material);
  const m = new wasm.Manifold(new wasm.Mesh({
    numProp: 3,
    vertProperties: Float32Array.from(solido.vertices.flat()),
    triVerts: Uint32Array.from(solido.triangulos.flat()),
    faceID: Uint32Array.from(solido.faceDoTriangulo.map((k) => base + k)),
  }));
  if (m.status() !== 'NoError') throw new Error(`o corpo não fechou: ${m.status()}`);
  return m;
}
export const unir = (lista) => (lista.length === 1 ? lista[0] : wasm.Manifold.union(lista));

/** O sólido entre seções de mesma contagem de pontos [x, y, z]. */
export const loft = (secoes, material) => corpo(barraDeSecoes('peca', secoes), material);
/** O prisma de um contorno na planta, em [x, z], entre duas alturas; de um contorno do lado, em [z, y], entre dois x; e a caixa. */
export const naPlanta = (pts, [y0, y1], material) => loft([y0, y1].map((y) => pts.map(([x, z]) => [x, y, z])), material);
export const noLado = (pts, [x0, x1], material) => loft([x0, x1].map((x) => pts.map(([z, y]) => [x, y, z])), material);
export const caixa = ([x0, x1], [y0, y1], [z0, z1], material) => noLado([[z0, y0], [z1, y0], [z1, y1], [z0, y1]], [x0, x1], material);
export const espelhar = (m) => m.mirror([1, 0, 0]);

/** A malha de um corpo: vértices soldados, triângulos, o material de cada um e quantas arestas ficaram abertas. Com `limpar`, em mm, os
    triângulos finos que sobram se desfazem como na família. */
export function malha(m, limpar = 0) {
  const g = m.setTolerance(0.01).getMesh();
  const n = g.numProp;
  const total = g.vertProperties.length / n;
  const pai = Array.from({ length: total }, (_, k) => k);
  const raiz = (k) => { let r = k; while (pai[r] !== r) r = pai[r]; return r; };
  for (let k = 0; k < (g.mergeFromVert?.length ?? 0); k += 1) pai[raiz(g.mergeFromVert[k])] = raiz(g.mergeToVert[k]);
  const p = (k) => [0, 1, 2].map((c) => g.vertProperties[k * n + c]);
  for (let a = 0; a < total; a += 1) for (let b = a + 1; b < total; b += 1) if (p(a).every((v, c) => Math.abs(v - p(b)[c]) < 0.02)) { const [ra, rb] = [raiz(a), raiz(b)]; if (ra !== rb) pai[Math.max(ra, rb)] = Math.min(ra, rb); }
  const novo = new Map();
  let vertices = [];
  const indice = (k) => { const r = raiz(k); if (!novo.has(r)) { novo.set(r, vertices.length); vertices.push(p(r).map((v) => Math.round(v * 1e4) / 1e4)); } return novo.get(r); };
  let triangulos = [];
  let ids = [];
  for (let t = 0; t < g.triVerts.length / 3; t += 1) {
    const tri = [0, 1, 2].map((c) => indice(g.triVerts[3 * t + c]));
    if (new Set(tri).size < 3) continue;
    triangulos.push(tri); ids.push(g.faceID[t]);
  }
  if (limpar) {
    trocarDiagonais(vertices, triangulos, ids);
    ({ vertices, triangulos, faceDoTriangulo: ids } = desfazerFinas(vertices, triangulos, ids, limpar));
  }
  const arestas = new Map();
  for (const t of triangulos) t.forEach((a, k) => { const c = `${a},${t[(k + 1) % 3]}`; arestas.set(c, (arestas.get(c) ?? 0) + 1); });
  const abertas = [...arestas].filter(([c, q]) => q !== 1 || arestas.get(c.split(',').reverse().join(',')) !== 1).length;
  return { vertices, triangulos, materiais: ids.map((id) => materiais[id]), abertas };
}
