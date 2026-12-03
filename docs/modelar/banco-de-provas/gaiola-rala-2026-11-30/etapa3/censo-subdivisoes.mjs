/* censo-subdivisoes.mjs — os passos `subdivisao` do furgão atual: nível, espessura, origem, faces da gaiola e da pele.
 *   node censo-subdivisoes.mjs  (escreve censo-subdivisoes.json) */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AQUI, '../../../../..');
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);
const { executarReceita } = await imp('src/autoria/executar-receita.js');
const { receitaDoModulo } = await imp('tools/modelar/importar-receita.mjs');
const receita = receitaDoModulo(await imp('procedural/pecas/furgao-realista/receita.js'));
const t0 = performance.now();
const { neutro } = executarReceita(receita);
const ms = performance.now() - t0;
const linhas = [];
for (const c of neutro.chapas) {
  const p = receita.PASSOS[c.passo][1];
  linhas.push({ passo: c.passo, origemId: c.origemId, niveis: c.niveis, espessura: c.espessura ?? null, gaiola: c.faces.length, pele: c.pele.faces.length, simetria: !!c.simetria, medidas: p.medidas != null, grupos: p.grupos != null, borda: c.borda });
}
const porParte = {}; let tri = 0;
for (const f of neutro.F.values()) { const n = f.parte ?? '(sem parte)'; porParte[n] = (porParte[n] ?? 0) + f.vs.length - 2; tri += f.vs.length - 2; }
writeFileSync(resolve(AQUI, 'censo-subdivisoes.json'), `${JSON.stringify({ ms: Math.round(ms), faces: neutro.F.size, triangulos: tri, passos: receita.PASSOS.length, subdivisoes: linhas, porParte }, null, 1)}\n`);
console.log(neutro.F.size, tri, Math.round(ms), linhas.length);
console.table(linhas);
