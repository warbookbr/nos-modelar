#!/usr/bin/env node
/* orcamento.mjs — o orçamento de triângulos do furgão por parte, numa tolerância do redutor (tools/modelar/reduzir-malha.mjs), com a conferência
 * independente (docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/conferir-reducao.mjs) e a luz rasante do furgão inteiro e de duas regiões.
 *
 *   node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/orcamento.mjs --tol=0.05 --graus=2 [--sem-conferir] [--sem-imagens]
 *
 * Escreve `orcamento-<tol>-<graus>.json` e as imagens `imagens/<tol>-<graus>/<recorte>-<vista>-<azimute>-{original,reduzida,diferenca-x8}.png`.
 * Os recortes: `furgao` (inteiro, vistas lado e tresquartos), `painel` (a lateral esquerda da cabine e da carga, vista de lado) e `ombro` (o ombro curvo
 * esquerdo, vista de três quartos). O recorte é de posição: a face entra se o centro dela cai na caixa, em milímetro. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AQUI, '../../../..');
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const tol = Number(ARGS.tol ?? 0.05); const graus = Number(ARGS.graus ?? 2);
const etiqueta = `${String(tol).replace('.', 'p')}-${graus}`;
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);
const { executarReceita } = await imp('src/autoria/executar-receita.js');
const { receitaDoModulo } = await imp('tools/modelar/importar-receita.mjs');
const { carregarManifold } = await imp('procedural/nucleo/manifold.js');
const { reduzirMalha } = await imp('tools/modelar/reduzir-malha.mjs');
const { conferirReducao } = await import('../reduzir-poligonos-2026-11-27/conferir-reducao.mjs');
const { luzRasante } = await import('../reduzir-poligonos-2026-11-27/luz-rasante.mjs');
await carregarManifold();

/* o recorte de um triângulo da reduzida segue o centro da face de origem dele, para a borda do recorte ser a mesma nas duas malhas.
   as caixas dos recortes, em milímetro (x para a esquerda do veículo, y para cima, z para a frente) */
export const RECORTES = {
  painel: { vista: 'lado', caixa: { x: [0, 1e9], y: [400, 1500], z: [-2000, 1000] } },
  ombro: { vista: 'tresquartos', caixa: { x: [0, 1e9], y: [2100, 2520], z: [-1500, 300] } },
};

const relatorio = { toleranciaMm: tol, normalGraus: graus };
let t = performance.now();
const { neutro } = executarReceita(receitaDoModulo(await imp('procedural/pecas/furgao-realista/receita.js')));
relatorio.executarReceitaMs = Math.round(performance.now() - t);
relatorio.facesDaMalha = neutro.F.size;
t = performance.now();
const r = reduzirMalha(neutro, { toleranciaMm: tol, normalGraus: graus });
relatorio.reduzirMs = Math.round(performance.now() - t);
relatorio.estatisticas = r.estatisticas;
const porParte = new Map();
const contar = (n, k, b) => { const o = porParte.get(n) ?? { parte: n, antes: 0, depois: 0 }; o[k] += b; porParte.set(n, o); };
for (const f of r.F.values()) contar(f.parte ?? '(sem parte)', 'depois', 1);

if (ARGS['so-imagens']) { /* só as imagens */ } else if (!ARGS['sem-conferir']) {
  t = performance.now();
  const c = conferirReducao(neutro, r, { toleranciaMm: tol, normalGraus: graus });
  relatorio.conferirMs = Math.round(performance.now() - t);
  relatorio.conferencia = { ok: c.ok, todos: c.todos, problemas: c.problemas.slice(0, 20) };
  relatorio.partes = c.partes.map((p) => ({ parte: p.parte, antes: p.triangulosOriginal, depois: p.triangulosReduzida, desvioMaxMm: +p.desvioMaxMm.toFixed(4), normalMaxGraus: +p.normalMaxGraus.toFixed(2), fechada: [p.fechadaOriginal, p.fechadaReduzida] })).sort((a, b) => b.antes - a.antes);
} else {
  relatorio.partes = [...porParte.values()].sort((a, b) => b.depois - a.depois);
}

if (!ARGS['sem-imagens']) {
  const pasta = resolve(AQUI, 'imagens', etiqueta); mkdirSync(pasta, { recursive: true });
  const centro = (f) => { const c = [0, 0, 0]; for (const v of f.vs) { const p = neutro.V.get(v); c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; } return c.map((x) => (x / f.vs.length) * 1000); };
  relatorio.imagens = [];
  for (const vista of ['lado', 'tresquartos']) relatorio.imagens.push(...luzRasante(neutro, r, resolve(pasta, 'furgao'), { vista, largura: 1400 }));
  for (const [nome, { vista, caixa }] of Object.entries(RECORTES)) {
    const dentro = (f0) => { const f = f0.origem !== undefined ? neutro.F.get(f0.origem) : f0; const c = centro(f); return c[0] >= caixa.x[0] && c[0] <= caixa.x[1] && c[1] >= caixa.y[0] && c[1] <= caixa.y[1] && c[2] >= caixa.z[0] && c[2] <= caixa.z[1]; };
    relatorio.imagens.push(...luzRasante(neutro, r, resolve(pasta, nome), { vista, largura: 1400, recortar: dentro }));
  }
}
if (!ARGS['so-imagens']) writeFileSync(resolve(AQUI, `orcamento-${etiqueta}.json`), `${JSON.stringify(relatorio, null, 1)}\n`);
if (!ARGS['so-imagens']) console.log(JSON.stringify({ ...relatorio, partes: undefined, imagens: relatorio.imagens?.length, conferencia: relatorio.conferencia && { ok: relatorio.conferencia.ok, ...relatorio.conferencia.todos } }, null, 1));
