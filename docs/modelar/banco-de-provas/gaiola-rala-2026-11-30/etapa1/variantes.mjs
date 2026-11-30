/* variantes.mjs — a busca da etapa 1: para cada variante (um objeto de valores da TABELA do furgão, mudados em memória), executa a receita, e mede só as partes pedidas contra a malha ORIGINAL
 * pela conferência independente. Uma variante por execução da receita (uns 40 s), sem escrever a receita.
 *
 *   node variantes.mjs --original=/caminho/original.gz --partes=a,b --variantes='[{"pisca_lateral_grau":18},{"pisca_lateral_grau":24}]' */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { REPO, carregar, contarPorParte, triangular } from './base.mjs';
import { executarReceita } from '../../../../../src/autoria/executar-receita.js';
import { receitaDoModulo } from '../../../../../tools/modelar/importar-receita.mjs';
const { conferirReducao } = await import(pathToFileURL(resolve(REPO, 'docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/conferir-reducao.mjs')).href);
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const mod = await import(pathToFileURL(resolve(REPO, 'procedural/pecas/furgao-realista/receita.js')).href);
const base = { ...mod.TABELA };
const original = carregar(ARGS.original);
const partes = ARGS.partes.split(','); const conj = new Set(partes);
const filtrar = (m) => { const F = new Map([...m.F].filter(([, f]) => conj.has(f.parte ?? '(sem parte)'))); const usados = new Set([...F.values()].flatMap((f) => f.vs)); return { V: new Map([...m.V].filter(([id]) => usados.has(id))), F }; };
const O = filtrar(original); const antes = contarPorParte(original);
for (const v of JSON.parse(ARGS.variantes)) {
  Object.assign(mod.TABELA, base, v);
  const nova = executarReceita(receitaDoModulo(mod)).neutro;
  const depois = contarPorParte(nova);
  const c = conferirReducao(O, triangular(filtrar(nova), 'n:'), { toleranciaMm: 0.5, normalGraus: 90 });
  console.log(JSON.stringify(v));
  for (const n of partes) { const p = c.partes.find((x) => x.parte === n); console.log(`   ${n.padEnd(30)} ${antes[n]} -> ${depois[n]}  desvio ${p.desvioMaxMm.toFixed(4)}  normal ${p.normalMaxGraus.toFixed(1)}  fechada ${p.fechadaReduzida}`); }
}
