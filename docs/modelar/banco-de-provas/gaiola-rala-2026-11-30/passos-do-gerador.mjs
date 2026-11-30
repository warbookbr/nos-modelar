#!/usr/bin/env node
/* passos-do-gerador.mjs — a outra via, medida só para comparar: a gaiola mais rala porque a receita pede menos anéis e colunas (os campos `passo_anel`, `passo_perfil`, `passo_lado`
 * da TABELA), sem raleação. Mede as faces da gaiola e o desvio do refino de um nível contra o da gaiola de sempre, pela mesma `medir` do protótipo (as duas gaiolas
 * têm nomes e topologia diferentes, então a comparação é só pela superfície). Não escreve na receita.
 *   node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/passos-do-gerador.mjs */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { medir, superficie } from './ralear-prototipo.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url)); const REPO = resolve(AQUI, '../../../..');
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);
const { receitaDoModulo } = await imp('tools/modelar/importar-receita.mjs');
const receita = receitaDoModulo(await imp('procedural/pecas/furgao-realista/receita.js'));
const { derivar } = await imp('procedural/pecas/furgao-realista/receita/gaiola.js');
const { gaiolaDoPasso } = await imp('procedural/nucleo/operacoes/subdivisao.js');
const T0 = receita.PARAMS;

function gaiolaDe(T) {
  const d = derivar(T); const passo = d.passo;
  const g = gaiolaDoPasso({ vertices: passo.vertices, faces: passo.faces, vincos: passo.vincos, cantos: passo.cantos }, { vec: (n) => d.pontos[n], num: (x) => x });
  if (g.erro) throw new Error(g.erro.join(': '));
  return g.gaiola;
}
const g0 = gaiolaDe(T0); const S0 = superficie(g0.vertices, g0.faces, g0.vincos, g0.cantos);
const regioes = [{ nucleo: g0.vertices.map((p) => p.map((x) => x * 1000)) }];
const variantes = [
  { nome: 'de sempre', mudar: {} },
  { nome: 'passo_lado 130 para 260', mudar: { passo_lado: 260 } },
  { nome: 'passo_anel 150 para 300 e passo_perfil 140 para 280', mudar: { passo_anel: 300, passo_perfil: 280 } },
  { nome: 'os três dobrados', mudar: { passo_lado: 260, passo_anel: 300, passo_perfil: 280 } },
];
const saida = [];
for (const v of variantes) {
  try {
    const g = gaiolaDe({ ...T0, ...v.mudar }); const S = superficie(g.vertices, g.faces, g.vincos, g.cantos);
    const m = medir(S0, S, regioes)[0];
    saida.push({ variante: v.nome, faces: g.faces.length, desvioMm: +m.desvioMm.toFixed(3), normalGraus: +m.normalGraus.toFixed(1), onde: m.onde });
  } catch (e) { saida.push({ variante: v.nome, erro: String(e.message).slice(0, 200) }); }
  process.stderr.write(`${JSON.stringify(saida.at(-1))}\n`);
}
writeFileSync(resolve(AQUI, 'passos-do-gerador.json'), `${JSON.stringify(saida, null, 1)}\n`);
