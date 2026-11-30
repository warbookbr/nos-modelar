/* gaiola-do-furgao.mjs — a gaiola da chapa do furgão realista na forma nomeada que o protótipo da raleação lê, e os nomes citados. */
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { citacoes } from './censo.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);

export async function gaiolaDoFurgao() {
  const { receitaDoModulo } = await imp('tools/modelar/importar-receita.mjs');
  const receita = receitaDoModulo(await imp('procedural/pecas/furgao-realista/receita.js'));
  const { derivar } = await imp('procedural/pecas/furgao-realista/receita/gaiola.js');
  const d = derivar(receita.PARAMS);
  const passo = d.passo;
  const posicoes = new Map(passo.vertices.map((n) => [n, d.pontos[n]]));
  const citados = new Set(citacoes(receita, d).keys());
  return { receita, derivado: d, citados, gaiola: { vertices: passo.vertices, faces: passo.faces, vincos: passo.vincos, cantos: passo.cantos, posicoes } };
}
