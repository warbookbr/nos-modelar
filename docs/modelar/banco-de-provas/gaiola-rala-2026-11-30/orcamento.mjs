#!/usr/bin/env node
/* orcamento.mjs — o orçamento de triângulos do furgão por parte, numa tolerância do redutor (tools/modelar/reduzir-malha.mjs), com a conferência
 * independente (docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/conferir-reducao.mjs) e a luz rasante do furgão inteiro e de duas regiões.
 *
 *   node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/orcamento.mjs --tol=0.05 --graus=2 [--sem-conferir] [--sem-imagens]
 *
 * Escreve `orcamento-<tol>-<graus>.json` e as imagens `imagens/<tol>-<graus>/<recorte>-<vista>-<azimute>-{original,reduzida,diferenca-x8}.png`.
 * Os recortes: `furgao` (inteiro, vistas lado e tresquartos), `painel` (a lateral esquerda da cabine e da carga, vista de lado) e `ombro` (o ombro curvo
 * esquerdo, vista de três quartos). O recorte é de posição: a face entra se o centro dela cai na caixa, em milímetro. */
import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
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
  relatorio.imagens = [];
  for (const vista of ['lado', 'tresquartos']) relatorio.imagens.push(...luzRasante(neutro, r, resolve(pasta, 'furgao'), { vista, largura: 1400 }));
  /* os recortes: a malha inteira é desenhada em escala grande e a imagem é cortada na caixa projetada, de modo que a borda do recorte é a mesma nas duas malhas */
  const OLHOS = { lado: [1, 0, 0], tresquartos: [0.62, 0.42, 0.66] };
  const nz = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const LARG = 3000;
  for (const [nome, { vista, caixa }] of Object.entries(RECORTES)) {
    const w = nz(OLHOS[vista]); const u = nz(cr([0, 1, 0], w)); const v = cr(w, u);
    const mn = [Infinity, Infinity], mx = [-Infinity, -Infinity];
    for (const p of neutro.V.values()) { const q = [p[0] * 1000, p[1] * 1000, p[2] * 1000]; const a = dt(q, u), b = dt(q, v); mn[0] = Math.min(mn[0], a); mx[0] = Math.max(mx[0], a); mn[1] = Math.min(mn[1], b); mx[1] = Math.max(mx[1], b); }
    const esc = (LARG - 20) / (mx[0] - mn[0]); const H = Math.ceil((mx[1] - mn[1]) * esc) + 20;
    const xs = [], ys = [];
    for (const x of [caixa.x[0], Math.min(caixa.x[1], 1100)]) for (const y of caixa.y) for (const z of caixa.z) { const q = [x, y, z]; xs.push((dt(q, u) - mn[0]) * esc + 10); ys.push(H - 10 - (dt(q, v) - mn[1]) * esc); }
    const box = { x0: Math.max(0, Math.floor(Math.min(...xs)) - 6), x1: Math.min(LARG, Math.ceil(Math.max(...xs)) + 6), y0: Math.max(0, Math.floor(Math.min(...ys)) - 6), y1: Math.min(H, Math.ceil(Math.max(...ys)) + 6) };
    const tmp = resolve(pasta, `tmp-${nome}`);
    relatorio.imagens.push(...luzRasante(neutro, r, tmp, { vista, largura: LARG }).map((x) => ({ ...x, recorte: nome, caixaPx: box })));
    for (const az of [20, 160]) for (const k of ['original', 'reduzida', 'diferenca-x8']) {
      const f = `${tmp}-${vista}-${az}-${k}.png`; const png = PNG.sync.read(readFileSync(f));
      const out = new PNG({ width: box.x1 - box.x0, height: box.y1 - box.y0 });
      PNG.bitblt(png, out, box.x0, box.y0, out.width, out.height, 0, 0);
      writeFileSync(resolve(pasta, `${nome}-${vista}-${az}-${k}.png`), PNG.sync.write(out)); unlinkSync(f);
    }
  }
}
if (!ARGS['so-imagens']) writeFileSync(resolve(AQUI, `orcamento-${etiqueta}.json`), `${JSON.stringify(relatorio, null, 1)}\n`);
if (!ARGS['so-imagens']) console.log(JSON.stringify({ ...relatorio, partes: undefined, imagens: relatorio.imagens?.length, conferencia: relatorio.conferencia && { ok: relatorio.conferencia.ok, ...relatorio.conferencia.todos } }, null, 1));
