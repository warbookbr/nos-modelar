#!/usr/bin/env node
/* reguas.mjs (fatia 6) — as réguas de vinco, ondulação e dobra e a vista de curvatura do furgão, com e sem a opção `juntar: true`, na peça real.
 *
 *   node reguas.mjs [--saida=reguas.json]
 *
 * "Sem" é a mesma receita com a chave `juntar` tirada de todo passo `subdivisao`; "com" é a receita como está. Cada lado roda a receita uma vez e
 * passa o resultado às mesmas funções que o `descrever` e a bancada usam: `vincosDaMalha`, `ondulacaoDaReceita`, `dobraDaReceita` e a calculadora da
 * curvatura com a fonte que a bancada tira da receita (`fonteDaCurvatura`). O que sai é comparado campo a campo; a cor da curvatura é comparada nos
 * vértices que existem nos dois lados (o lado juntado tem menos vértices, e os ids dos que ficam são os mesmos). */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AQUI, '../../../../..');
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const { executarReceita } = await imp('src/autoria/executar-receita.js');
const { importarReceita, receitaDoModulo } = await imp('tools/modelar/importar-receita.mjs');
const { resolverCaminhoReceita } = await imp('tools/modelar/resolver-caminho-receita.mjs');
const { vincosDaMalha } = await imp('src/autoria/vincos-da-malha.js');
const { ondulacaoDaReceita } = await imp('tools/modelar/ondulacao-da-superficie.mjs');
const { dobraDaReceita } = await imp('tools/modelar/dobra-da-superficie.mjs');
const { criarCalculadoraDaCurvatura } = await imp('src/bancada/visoes/calculo-da-curvatura.js');
const { fonteDaCurvatura } = await imp('src/bancada/visoes/fonte-da-curvatura.js');

const inteira = receitaDoModulo(await importarReceita(resolverCaminhoReceita('furgao-realista', { raiz: REPO })));
const semJuntar = { ...inteira, PASSOS: inteira.PASSOS.map((p) => (p[0] === 'subdivisao' && p[1].juntar ? [p[0], Object.fromEntries(Object.entries(p[1]).filter(([k]) => k !== 'juntar'))] : p)) };
const ligadas = (r) => r.PASSOS.filter((p) => p[0] === 'subdivisao' && p[1].juntar).length;

function medir(receita) {
  const t0 = performance.now();
  const executada = executarReceita(receita);
  const { neutro } = executada;
  const lista = vincosDaMalha(receita, executada, { comIds: true });
  const vincos = lista.map((v) => ({ nome: String(v.nome), segmentos: v.segmentos.length, comprimentoMm: +v.segmentos.reduce((s, [a, b]) => s + Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), 0).toPrecision(9) }));
  const ond = ondulacaoDaReceita(receita, { executada });
  const dob = dobraDaReceita(receita, {}, executada);
  const fonte = fonteDaCurvatura(receita, neutro);
  const curv = criarCalculadoraDaCurvatura()({ vincos: fonte.vincos, lataria: fonte.lataria, neutro });
  const cor = new Map(); curv.ids.forEach((id, i) => cor.set(id, [curv.cores[3 * i], curv.cores[3 * i + 1], curv.cores[3 * i + 2]]));
  const parteDoVertice = new Map(); for (const f of neutro.F.values()) for (const v of f.vs) parteDoVertice.set(v, f.parte);
  return {
    s: Math.round((performance.now() - t0) / 1000),
    faces: neutro.F.size, vertices: neutro.V.size,
    vincos,
    ondulacao: { falhas: ond.falhas, foraDasFeicoes: ond.foraDasFeicoes, juntoDasFeicoes: ond.juntoDasFeicoes, superficies: ond.superficies.map((s) => ({ passo: s.passo, vertices: s.vertices, facesViradas: s.facesViradas, falhas: s.falhas?.length ?? s.falhas, desvioMm: s.desvioMm, junto: s.junto })) },
    dobra: { dobras: dob.dobras, aceitas: dob.aceitas, superficies: dob.superficies.map((s) => ({ passo: s.passo, facesTiradas: s.facesTiradas, dobras: s.dobras.length, aceitas: s.aceitas.length })) },
    curvatura: { escala: curv.escala, faixa: curv.faixa, vincos: curv.vincos, contagens: curv.contagens, semLataria: curv.semLataria, lataria: fonte.lataria },
    cor, parteDoVertice,
  };
}

const sem = medir(semJuntar); const com = medir(inteira);
const iguais = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let maxCor = 0, comuns = 0; const porParte = {};
for (const [id, c] of com.cor) {
  const s = sem.cor.get(id); if (!s) continue; comuns++;
  const d = Math.max(Math.abs(c[0] - s[0]), Math.abs(c[1] - s[1]), Math.abs(c[2] - s[2])); maxCor = Math.max(maxCor, d);
  const parte = com.parteDoVertice.get(id) ?? '(sem parte)'; const q = (porParte[parte] ??= { vertices: 0, maxDiferencaDeCor: 0 }); q.vertices++; q.maxDiferencaDeCor = Math.max(q.maxDiferencaDeCor, d);
}
const saida = {
  passosComJuntar: ligadas(inteira), passosComJuntarNoSem: ligadas(semJuntar),
  segundos: { sem: sem.s, com: com.s }, faces: { sem: sem.faces, com: com.faces }, vertices: { sem: sem.vertices, com: com.vertices },
  vinco: { igual: iguais(sem.vincos, com.vincos), sem: sem.vincos, com: com.vincos },
  ondulacao: { igual: iguais(sem.ondulacao, com.ondulacao), sem: sem.ondulacao, com: com.ondulacao },
  dobra: { igual: iguais(sem.dobra, com.dobra), sem: sem.dobra, com: com.dobra },
  curvatura: { igualSemACor: iguais(sem.curvatura, com.curvatura), sem: sem.curvatura, com: com.curvatura, verticesComunsComCor: comuns, maiorDiferencaDeCorNosComuns: maxCor, porParte },
};
if (ARGS.saida) writeFileSync(resolve(AQUI, String(ARGS.saida)), `${JSON.stringify(saida, null, 1)}\n`);
console.log(`vinco igual ${saida.vinco.igual}; ondulação igual ${saida.ondulacao.igual}; dobra igual ${saida.dobra.igual}; curvatura igual (sem a cor) ${saida.curvatura.igualSemACor}; maior diferença de cor nos ${comuns} vértices comuns ${maxCor}`);
console.log(`escala ${sem.curvatura.escala} -> ${com.curvatura.escala}; faixa ${JSON.stringify(sem.curvatura.faixa)} -> ${JSON.stringify(com.curvatura.faixa)}; ${sem.s} s sem, ${com.s} s com`);
