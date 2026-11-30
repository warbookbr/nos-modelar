/* medir-pecas-pequenas.mjs — a medida da fatia 3: as peças pequenas densas do furgão reduzidas na receita.
 * Executa a receita e (1) `--salvar=<json>` grava a contagem por parte e os polígonos das partes escolhidas (a original, de antes da mudança), ou
 * (2) `--comparar=<json>` mede cada parte escolhida contra essa original com `conferir-reducao.mjs` (código independente da receita): desvio de
 * posição nos dois sentidos e de normal. Opções: `--partes=a,b` (padrão: refletorPiscaLateral*, copoPosicaoFarol*, pneu*, saia*), `--saida=<json>`, `--tabela='{"campo":valor}'` (sobrepõe campos da TABELA só nesta execução).
 * Uso: node .../medir-pecas-pequenas.mjs --salvar=original.json | --comparar=original.json --saida=depois.json */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AQUI, '../../../..');
const arg = (n) => process.argv.slice(2).find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);
const { executarReceita } = await imp('src/autoria/executar-receita.js');
const { receitaDoModulo } = await imp('tools/modelar/importar-receita.mjs');
const { carregarManifold } = await imp('procedural/nucleo/manifold.js');
const { triangularFace } = await imp('procedural/nucleo/triangulacao-face.js');
const { conferirReducao } = await import('./conferir-reducao.mjs');
await carregarManifold();

const escolhida = arg('partes') ? new Set(arg('partes').split(',')) : null;
const padrao = (n) => /^(refletorPiscaLateral|copoPosicaoFarol|pneu|saia)/.test(n);
const t0 = performance.now();
const receita = receitaDoModulo(await imp('procedural/pecas/furgao-realista/receita.js'));
if (arg('tabela')) receita.PARAMS = { ...receita.PARAMS, ...JSON.parse(arg('tabela')) }; /* o ensaio de valores da TABELA sem editar a receita */
const { neutro } = executarReceita(receita);
const ms = Math.round(performance.now() - t0);

const contagem = {}; const poligonos = {};
for (const f of neutro.F.values()) {
  const p = f.parte ?? '(sem parte)';
  contagem[p] = (contagem[p] ?? 0) + 1;
  if (escolhida ? escolhida.has(p) : padrao(p)) (poligonos[p] ??= []).push(f.vs.map((v) => neutro.V.get(v)));
}
const total = neutro.F.size;

if (arg('salvar')) {
  writeFileSync(arg('salvar'), JSON.stringify({ ms, total, contagem, poligonos }));
  console.log(JSON.stringify({ ms, faces: total, partes: Object.keys(poligonos).length }));
} else {
  const orig = JSON.parse(readFileSync(arg('comparar'), 'utf8'));
  /* a conferência trata cada face da malha 'reduzida' como triângulo: a derivada sai já triangulada pela triangulação do núcleo (a mesma que ela aplica à original) */
  const monta = (pol, triangulada) => { /* os ids dos dois lados não podem coincidir: a conferência salta o triângulo da outra malha que tem os mesmos ids de vértice */
    const pre = triangulada ? 'n' : 'o';
    const V = new Map(); const F = new Map(); let n = 0;
    for (const [parte, lista] of Object.entries(pol)) for (const vs of lista) {
      const ids = vs.map((p) => { const id = `${pre}v${V.size}`; V.set(id, p); return id; });
      if (!triangulada || vs.length === 3) { F.set(`${pre}f${n++}`, { vs: ids, parte }); continue; }
      for (const [a, b, c] of triangularFace(vs)) { const id = `${pre}f${n++}`; F.set(id, { vs: [ids[a], ids[b], ids[c]], parte }); }
    }
    return { V, F };
  };
  const nomes = Object.keys(orig.poligonos).filter((n) => !escolhida || escolhida.has(n));
  const c = conferirReducao(monta(Object.fromEntries(nomes.map((n) => [n, orig.poligonos[n]]))), monta(Object.fromEntries(nomes.map((n) => [n, poligonos[n] ?? []])), true), {});
  const saida = {
    ms, facesAntes: orig.total, facesDepois: total, msAntes: orig.ms,
    partes: c.partes.map((p) => ({ parte: p.parte, facesAntes: orig.contagem[p.parte], facesDepois: contagem[p.parte], desvioMaxMm: +p.desvioMaxMm.toFixed(4), idaMm: +p.desvioIdaMm.toFixed(4), voltaMm: +p.desvioVoltaMm.toFixed(4), normalMaxGraus: +p.normalMaxGraus.toFixed(2), normalP99Graus: +p.normalP99Graus.toFixed(2), piorNormal: p.piorNormal.centroMm })),
  };
  if (arg('saida')) writeFileSync(arg('saida'), `${JSON.stringify(saida, null, 1)}\n`);
  console.log(JSON.stringify(saida, null, 1));
}
