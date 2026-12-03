#!/usr/bin/env node
/* regioes.mjs — ESTIMATIVA (conta, não malha) do que a junção de regiões planas inteiras daria na saída de cada passo `subdivisao` do furgão,
 * para comparar com a junção por face da gaiola. Roda só os passos `subdivisao` da receita, sem juntar nada, e conta sobre a malha uniforme.
 *
 *   node regioes.mjs [--tol=1e-6]   (escreve regioes.json)
 *
 * Região: faces da gaiola de filhos coplanares (o critério de `coplanares`, por pele), vizinhas por aresta da gaiola e no mesmo plano (a `tol`).
 * Triângulos da região: cantos que ficam na borda menos dois, mais dois por laço de furo. O canto fica quando a borda dobra nele ou quando uma
 * face de fora de toda região o usa. Não confere se o polígono é simples nem se as operações seguintes o aceitam: é o teto da ideia. */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { coplanares, normalDeNewell, bordaDaUniao } from '../../chapa-plana-2026-11-30/juntar-coplanares.mjs';
const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AQUI, '../../../../..');
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const tolMm = Number(ARGS.tol ?? 1e-6);
const { REGISTRO_DA_RECEITA, executarReceita } = await imp('src/autoria/executar-receita.js');
const { importarReceita, receitaDoModulo } = await imp('tools/modelar/importar-receita.mjs');
const { resolverCaminhoReceita } = await imp('tools/modelar/resolver-caminho-receita.mjs');
const receita = receitaDoModulo(await importarReceita(resolverCaminhoReceita('furgao-realista', { raiz: REPO })));
const SO = { ...receita, PASSOS: receita.PASSOS.filter((p) => p[0] === 'subdivisao') };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const linhas = [];
function contar(st, args, passo) {
  const chapa = st.chapas.at(-1); const registro = st.origens.get(args.origemId)?.[0];
  if (!registro?.espessura || chapa.niveis !== 1) return;
  const dono = chapa.faces.flatMap((f, k) => f.map(() => k));
  const aresta = new Map();
  chapa.faces.forEach((f, k) => f.forEach((a, j) => { const b = f[(j + 1) % f.length]; const c = a < b ? `${a},${b}` : `${b},${a}`; (aresta.get(c) ?? aresta.set(c, []).get(c)).push(k); }));
  const idsDoPasso = new Set(registro.faces);
  const linha = { passo, origemId: args.origemId, triUniforme: registro.faces.reduce((s, id) => s + st.F.get(id).vs.length - 2, 0), triPorFace: 0, triPorRegiao: 0, regioes: 0, comFuro: 0 };
  let ganhoFace = 0, ganhoRegiao = 0;
  const usoFora = new Map(); // quantas faces NÃO juntáveis usam o vértice (as duas peles e a borda)
  const planos = {};
  for (const nome of ['externa', 'interna']) {
    const grupos = new Map(); registro[nome].forEach((id, j) => { const g = grupos.get(dono[j]) ?? []; g.push(id); grupos.set(dono[j], g); });
    const plano = new Map();
    for (const [g, ids] of grupos) {
      if (ids.length < 2) continue;
      const listas = ids.map((id) => st.F.get(id).vs.map((v) => st.V.get(v)));
      if (!coplanares(listas, tolMm) || !bordaDaUniao(ids.map((id) => st.F.get(id).vs))) continue;
      const N = normalDeNewell(listas[0]); const l = Math.hypot(...N); plano.set(g, { n: N.map((x) => x / l), p: listas[0][0], ids });
    }
    planos[nome] = { grupos, plano };
  }
  const juntavel = new Set(); for (const nome of ['externa', 'interna']) for (const { ids } of planos[nome].plano.values()) for (const id of ids) juntavel.add(id);
  for (const id of idsDoPasso) if (!juntavel.has(id)) for (const v of st.F.get(id).vs) usoFora.set(v, (usoFora.get(v) ?? 0) + 1);
  for (const nome of ['externa', 'interna']) {
    const { plano } = planos[nome];
    const pai = new Map([...plano.keys()].map((g) => [g, g])); const raiz = (x) => { while (pai.get(x) !== x) { pai.set(x, pai.get(pai.get(x))); x = pai.get(x); } return x; };
    for (const ks of aresta.values()) {
      if (ks.length !== 2 || !plano.has(ks[0]) || !plano.has(ks[1])) continue;
      const A = plano.get(ks[0]), B = plano.get(ks[1]);
      if (dot(A.n, B.n) > 1 - 1e-12 && Math.abs(dot(sub(B.p, A.p), A.n)) * 1000 <= Math.max(tolMm, 1e-6)) pai.set(raiz(ks[0]), raiz(ks[1]));
    }
    const regioes = new Map(); for (const g of plano.keys()) { const r = raiz(g); (regioes.get(r) ?? regioes.set(r, []).get(r)).push(g); }
    /* por face da gaiola: o polígono com todos os vértices da borda (cantos - 2), e sem os de duas faces (tirados os que só faces juntáveis usam, dois triângulos cada, contados uma vez por vértice) */
    for (const { ids } of plano.values()) {
      const laco = bordaDaUniao(ids.map((id) => st.F.get(id).vs));
      linha.triPorFace += laco.length - 2; ganhoFace += ids.reduce((s, id) => s + st.F.get(id).vs.length - 2, 0) - (laco.length - 2);
    }
    for (const gs of regioes.values()) {
      const faces = gs.flatMap((g) => plano.get(g).ids.map((id) => st.F.get(id).vs));
      const dirigidas = new Set(); for (const f of faces) for (let k = 0; k < f.length; k++) dirigidas.add(`${f[k]}>${f[(k + 1) % f.length]}`);
      const prox = new Map(); const ant = new Map();
      for (const f of faces) for (let k = 0; k < f.length; k++) { const a = f[k], b = f[(k + 1) % f.length]; if (!dirigidas.has(`${b}>${a}`)) { prox.set(a, b); ant.set(b, a); } }
      let lacos = 0; const vistos = new Set(); let cantos = 0;
      for (const v0 of prox.keys()) {
        if (vistos.has(v0)) continue; lacos++;
        for (let v = v0; !vistos.has(v); v = prox.get(v)) {
          vistos.add(v);
          const a = st.V.get(ant.get(v)), p = st.V.get(v), b = st.V.get(prox.get(v));
          const u = sub(p, a), w = sub(b, p); const reto = dot(u, w) / (Math.hypot(...u) * Math.hypot(...w)) >= 1 - 1e-9;
          if (!reto || usoFora.has(v)) cantos++;
        }
      }
      linha.regioes++; if (lacos > 1) linha.comFuro++;
      const tri = Math.max(1, cantos - 2 + 2 * (lacos - 1));
      linha.triPorRegiao += tri; ganhoRegiao += faces.reduce((s, f) => s + f.length - 2, 0) - tri;
    }
  }
  linha.triPorFace = linha.triUniforme - ganhoFace; linha.triPorRegiao = linha.triUniforme - ganhoRegiao;
  linhas.push(linha);
}
const registro = { ...REGISTRO_DA_RECEITA, resolver(nome, ...resto) { const r = REGISTRO_DA_RECEITA.resolver(nome, ...resto); if (!r || r.nome !== 'subdivisao') return r; return Object.freeze({ ...r, executar: (st, a, i) => { const n = st.orfaos.length; r.executar(st, a, i); if (st.orfaos.length === n && a.origemId != null) contar(st, a, i); } }); } };
executarReceita(SO, { registroOperacoes: registro });
const total = (k) => linhas.reduce((s, l) => s + l[k], 0);
const saida = { tolMm, nota: 'estimativa por conta, na saída dos passos subdivisao, antes dos cortes; triPorFace é a junção por face com todos os vértices da borda', totais: { triUniforme: total('triUniforme'), triPorFace: total('triPorFace'), triPorRegiao: total('triPorRegiao'), regioes: total('regioes'), comFuro: total('comFuro') }, passos: linhas };
writeFileSync(resolve(AQUI, `regioes${tolMm === 1e-6 ? '' : `-${tolMm}`}.json`), `${JSON.stringify(saida, null, 1)}\n`);
console.log(JSON.stringify(saida.totais)); console.log(JSON.stringify(linhas[0]));
