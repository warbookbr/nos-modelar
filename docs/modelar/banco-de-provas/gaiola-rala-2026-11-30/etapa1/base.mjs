/* base.mjs — o que a etapa 1 usa em comum: executar a receita do furgão (a atual ou uma cópia), contar triângulos por parte, e triangular a malha com ids de prefixo. */
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync, gunzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
export const AQUI = dirname(fileURLToPath(import.meta.url));
export const REPO = resolve(AQUI, '../../../../..');
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);
const { executarReceita } = await imp('src/autoria/executar-receita.js');
const { receitaDoModulo } = await imp('tools/modelar/importar-receita.mjs');
const { carregarManifold } = await imp('procedural/nucleo/manifold.js');
const { triangularFace } = await imp('procedural/nucleo/triangulacao-face.js');
await carregarManifold();
export async function executar(caminho = 'procedural/pecas/furgao-realista/receita.js') {
  return executarReceita(receitaDoModulo(await imp(caminho))).neutro;
}
/** malha triangulada: ids com prefixo, para as duas malhas da conferência não dividirem id. */
export function triangular(neutro, prefixo = '') {
  const V = new Map([...neutro.V].map(([id, p]) => [prefixo + id, p])); const F = new Map();
  for (const [fid, f] of neutro.F) {
    triangularFace(f.vs.map((v) => neutro.V.get(v))).forEach(([a, b, c], k) => F.set(prefixo + (k === 0 ? fid : `${fid}#${k}`), { ...f, vs: [prefixo + f.vs[a], prefixo + f.vs[b], prefixo + f.vs[c]] }));
  }
  return { V, F };
}
export function contarPorParte(neutro) {
  const m = new Map();
  for (const f of neutro.F.values()) { const n = f.parte ?? '(sem parte)'; m.set(n, (m.get(n) ?? 0) + Math.max(0, f.vs.length - 2)); }
  return Object.fromEntries([...m].sort());
}
export const salvar = (neutro, arq) => writeFileSync(arq, gzipSync(JSON.stringify({ V: [...neutro.V], F: [...neutro.F] })));
export const carregar = (arq) => { const o = JSON.parse(gunzipSync(readFileSync(arq))); return { V: new Map(o.V), F: new Map(o.F) }; };
