#!/usr/bin/env node
/* medir-raleacao.mjs — a raleação da gaiola da chapa do furgão, medida de ponta a ponta numa tolerância (fora do núcleo; nada da receita muda).
 *
 *   node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/medir-raleacao.mjs --tol=0.5 --graus=10 [--so-chapa] [--sem-conferir-furgao] [--imagens]
 *
 * 1. ralear (ralear-prototipo.mjs) a gaiola nomeada do passo `subdivisao` da chapa (origem 1) pela tolerância;
 * 2. executar só o passo da chapa com a gaiola uniforme e com a raleada (o registro de operações envolve o passo e troca `vertices` e `faces`), contar as faces
 *    e conferir a superfície por código que não é o da raleação (`conferirReducao`, com os ids da raleada deslocados de 2^50 para nenhum triângulo contar como igual);
 * 3. executar o furgão inteiro com a gaiola raleada: faces, triângulos por parte, recusas dos passos seguintes (aberturas, booleanas, frisos, divisão por contorno,
 *    limpeza de lascas) contra as do furgão de sempre, e a conferência da superfície do furgão inteiro;
 * 4. com `--imagens`, a luz rasante da chapa original e da raleada (painel e ombro). */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gaiolaDoFurgao } from './gaiola-do-furgao.mjs';
import { ralear, regularidade } from './ralear-prototipo.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AQUI, '../../../..');
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const tol = Number(ARGS.tol ?? 0.5); const graus = Number(ARGS.graus ?? 10);
const etiqueta = `${String(tol).replace('.', 'p')}-${graus}`;
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);
const { REGISTRO_DA_RECEITA, executarReceita } = await imp('src/autoria/executar-receita.js');
const { triangularFace } = await imp('procedural/nucleo/triangulacao-face.js');
const { carregarManifold } = await imp('procedural/nucleo/manifold.js');
const { conferirReducao } = await import('../reduzir-poligonos-2026-11-27/conferir-reducao.mjs');
await carregarManifold();
const DESLOCO = 2 ** 50;

/** O registro de operações com o passo da chapa trocando a gaiola pela raleada. `passos` são os da receita, para só envolver o passo certo. */
export function registroComRaleacao(base, gaiola, { origemId = 1, passos }) {
  let volta = -1;
  return {
    ...base,
    resolver(nome, ...resto) {
      const r = base.resolver(nome, ...resto); volta++;
      const p = passos[volta];
      if (!p || p[0] !== nome) throw new Error(`registroComRaleacao: o resolver foi chamado para '${nome}' na volta ${volta}, e o passo ${volta} é '${p?.[0]}'`);
      if (!r || nome !== 'subdivisao' || p[1].origemId !== origemId) return r;
      return Object.freeze({ ...r, executar: (st, args, i) => r.executar(st, { ...args, vertices: gaiola.vertices, faces: gaiola.faces }, i) });
    },
  };
}

function contagem(neutro) {
  const porParte = {}; let triangulos = 0; let lascas = 0;
  for (const f of neutro.F.values()) {
    if (f.vs.some((v) => !neutro.V.has(v))) continue;
    const pts = f.vs.map((v) => neutro.V.get(v)); const n = f.vs.length === 3 ? 1 : triangularFace(pts).length;
    triangulos += n; const k = f.parte ?? '(sem parte)'; porParte[k] = (porParte[k] ?? 0) + n;
    let maior = 0; const w = [0, 0, 0];
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; w[0] += (a[1] - b[1]) * (a[2] + b[2]); w[1] += (a[2] - b[2]) * (a[0] + b[0]); w[2] += (a[0] - b[0]) * (a[1] + b[1]); maior = Math.max(maior, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
    if (Math.hypot(...w) / 2 < 1e-3 * maior * maior) lascas++;
  }
  return { faces: neutro.F.size, vertices: neutro.V.size, triangulos, lascas, recusas: neutro.orfaos.length, porParte };
}

/** A malha em triângulos, com os ids deslocados e `origem` apontando uma face da outra malha (a conferência a exige). */
function emTriangulos(m, outra) {
  const V = new Map([...m.V].map(([id, p]) => [id + DESLOCO, p])); const F = new Map(); const primeira = [...outra.F.keys()][0]; let degenerados = 0;
  for (const [id, f] of m.F) {
    const pts = f.vs.map((v) => m.V.get(v));
    (f.vs.length === 3 ? [[0, 1, 2]] : triangularFace(pts)).forEach((t, k) => {
      const [a, b, c] = t.map((x) => pts[x]); const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const area2 = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]);
      if (!(area2 > 1e-9 * Math.max(Math.hypot(...u), Math.hypot(...w)) ** 2)) { degenerados++; return; }
      const nid = id + DESLOCO + k * 2 ** 44; F.set(nid, { ...f, id: nid, vs: t.map((x) => f.vs[x] + DESLOCO), origem: outra.F.has(id) ? id : primeira });
    });
  }
  return { V, F, degenerados };
}

function conferir(a, b) {
  const t = performance.now(); const tr = emTriangulos(b, a);
  const r = conferirReducao(a, tr, { toleranciaMm: tol, normalGraus: graus });
  return {
    ms: Math.round(performance.now() - t), desvioMaxMm: +r.todos.desvioMaxMm.toFixed(4), normalMaxGraus: +r.todos.normalMaxGraus.toFixed(3), triangulosBase: r.todos.triangulosOriginal, triangulosRaleada: r.todos.triangulosReduzida,
    fechada: r.todos.fechada, multiplas: r.todos.multiplas, invertidas: r.todos.invertidas, degenerados: tr.degenerados,
    partes: r.partes.map((p) => ({ parte: p.parte, base: p.triangulosOriginal, raleada: p.triangulosReduzida, desvioMaxMm: +p.desvioMaxMm.toFixed(4), normalMaxGraus: +p.normalMaxGraus.toFixed(2), fechada: [p.fechadaOriginal, p.fechadaReduzida] })).sort((x, y) => y.base - x.base),
  };
}

const { receita, gaiola, citados } = await gaiolaDoFurgao();
const saida = { tolMm: tol, graus };

/* 1. a raleação, pelo árbitro da própria operação: a `subdivisao` recusa a gaiola cuja chapa com espessura se dobra, e a recusa nomeia os pontos; os nomes e os pontos a até
   `RAIO_DA_RECUSA` mm deles saem da raleação e a raleação se refaz (a parada é a recusa acabar) */
const RAIO_DA_RECUSA = 200;
const SO_A_CHAPA = { ...receita, PASSOS: receita.PASSOS.slice(0, 1) };
function chapa(registro) {
  const listas = {};
  const capt = { ...registro, resolver(nome, ...resto) { const x = registro.resolver(nome, ...resto); if (!x || x.nome !== 'subdivisao') return x; return Object.freeze({ ...x, executar: (st, a, i) => { x.executar(st, a, i); const o = st.origens.get(1)?.[0]; if (o) for (const k of ['externa', 'interna', 'borda']) listas[k] = [...o[k]]; } }); } };
  const { neutro } = executarReceita(SO_A_CHAPA, { registroOperacoes: capt });
  const parteDe = new Map(); for (const [k, ids] of Object.entries(listas)) for (const id of ids) parteDe.set(id, k);
  return { V: neutro.V, F: new Map([...neutro.F].map(([id, f]) => [id, { ...f, parte: parteDe.get(id) ?? 'sem pele' }])), orfaos: neutro.orfaos };
}
/** As duas peles da chapa (a de fora e a de dentro) que a operação entrega para uma gaiola raleada, em triângulos e milímetro; lança com `nomes` se a operação recusa. */
function superficieDaChapa(faces) {
  const usados = new Set(faces.flat());
  const g = { vertices: gaiola.vertices.filter((n) => usados.has(n)), faces };
  const c = chapa(registroComRaleacao(REGISTRO_DA_RECEITA, g, { passos: SO_A_CHAPA.PASSOS }));
  if (c.orfaos.length) { const e = new Error(String(c.orfaos[0].motivo)); e.nomes = [...String(c.orfaos[0].motivo).matchAll(/'([^']+)'/g)].map((m) => m[1]); throw e; }
  const saida = [];
  for (const pele of ['externa', 'interna']) {
    const ids = new Map(); const P = []; const tris = [];
    const no = (v) => { let i = ids.get(v); if (i === undefined) { i = P.length; ids.set(v, i); const p = c.V.get(v); P.push([p[0] * 1000, p[1] * 1000, p[2] * 1000]); } return i; };
    for (const f of c.F.values()) { if (f.parte !== pele) continue; const pts = f.vs.map((v) => c.V.get(v)); (f.vs.length === 3 ? [[0, 1, 2]] : triangularFace(pts)).forEach(([a, b, d]) => tris.push([no(f.vs[a]), no(f.vs[b]), no(f.vs[d])])); }
    saida.push({ P, tris });
  }
  return saida;
}
const base = chapa(REGISTRO_DA_RECEITA);
let r; let rala; const bloquear = new Set(); const iteracoes = [];
let t = 0;
for (let it = 0; it < 12; it++) {
  const t0 = performance.now();
  r = ralear(gaiola, { tolMm: tol, graus, citados, maximoDeRodadas: 300, bloquear, aceite: Number(ARGS.aceite ?? 0.8), superficieFn: superficieDaChapa, log: (x) => process.stderr.write(`${x.slice(0, 160)}\n`) });
  rala = chapa(registroComRaleacao(REGISTRO_DA_RECEITA, r.gaiola, { passos: SO_A_CHAPA.PASSOS }));
  iteracoes.push({ iteracao: it + 1, facesDaGaiola: r.facesDepois, recusas: rala.orfaos.length, ms: Math.round(performance.now() - t0), motivo: rala.orfaos[0] ? String(rala.orfaos[0].motivo).slice(0, 300) : null });
  process.stderr.write(`raleação ${it + 1}: gaiola ${r.facesDepois} faces, ${rala.orfaos.length} recusa(s)\n`);
  if (!rala.orfaos.length) break;
  const nomes = [...String(rala.orfaos[0].motivo).matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((n) => gaiola.posicoes.has(n));
  if (!nomes.length) break;
  const alvos = nomes.map((n) => gaiola.posicoes.get(n));
  for (const [n, p] of gaiola.posicoes) if (alvos.some((a) => Math.hypot(a[0] - p[0], a[1] - p[1], a[2] - p[2]) * 1000 <= RAIO_DA_RECUSA)) bloquear.add(n);
}
saida.raleacao = { iteracoes, pontosBloqueadosPelaRecusa: bloquear.size, facesAntes: r.facesAntes, facesDepois: r.facesDepois, pontosAntes: r.pontosAntes, pontosDepois: r.pontosDepois, rodadas: r.historico.length, regularidadeAntes: regularidade(gaiola), regularidadeDepois: regularidade(r.gaiola) };
/* a raleada mantém todo ponto citado e o nome dos que ficam */
const ficam = new Set(r.gaiola.vertices);
saida.raleacao.pontosCitadosQueSumiram = [...citados].filter((n) => gaiola.vertices.includes(n) && !ficam.has(n)).length;
saida.raleacao.nomesNovos = r.gaiola.vertices.filter((n) => !gaiola.posicoes.has(n)).length;

/* 2. a chapa */
t = performance.now();
saida.chapa = { facesUniforme: base.F.size, facesRaleada: rala.F.size, reducaoPct: +(100 * (1 - rala.F.size / base.F.size)).toFixed(1), recusas: rala.orfaos.length, motivosDeRecusa: rala.orfaos.map((o) => ({ passo: o.passo, op: o.op, motivo: String(o.motivo).slice(0, 600) })), ms: 0 };
saida.chapa.conferencia = conferir(base, rala);
process.stderr.write(`chapa: ${base.F.size} -> ${rala.F.size} faces, desvio ${saida.chapa.conferencia.desvioMaxMm} mm, normal ${saida.chapa.conferencia.normalMaxGraus} graus\n`);
writeFileSync(resolve(AQUI, `raleacao-${etiqueta}.json`), `${JSON.stringify(saida, null, 1)}\n`);

/* 3. o furgão inteiro */
if (!ARGS['so-chapa']) {
  t = performance.now();
  const completa = receita;
  const { neutro: normal } = executarReceita(completa);
  const msNormal = Math.round(performance.now() - t); t = performance.now();
  let raleado = null; let erro = null;
  try { ({ neutro: raleado } = executarReceita(completa, { registroOperacoes: registroComRaleacao(REGISTRO_DA_RECEITA, r.gaiola, { passos: completa.PASSOS }) })); } catch (e) { erro = String(e.message).slice(0, 500); }
  const msRaleado = Math.round(performance.now() - t);
  const cn = contagem(normal);
  saida.furgao = { normal: { ...cn, ms: msNormal }, erro };
  if (raleado) {
    const cr = contagem(raleado);
    saida.furgao.raleado = { ...cr, ms: msRaleado };
    saida.furgao.recusasNovas = raleado.orfaos.filter((o) => !normal.orfaos.some((p) => p.passo === o.passo)).map((o) => ({ passo: o.passo, op: o.op, ref: o.ref, motivo: String(o.motivo).slice(0, 240) }));
    saida.furgao.reducaoDeTriangulosPct = +(100 * (1 - cr.triangulos / cn.triangulos)).toFixed(1);
    process.stderr.write(`furgão: ${cn.faces} -> ${cr.faces} faces, ${cn.triangulos} -> ${cr.triangulos} triângulos, recusas ${cn.recusas} -> ${cr.recusas}\n`);
    writeFileSync(resolve(AQUI, `raleacao-${etiqueta}.json`), `${JSON.stringify(saida, null, 1)}\n`);
    if (!ARGS['sem-conferir-furgao']) { saida.furgao.conferencia = conferir(normal, raleado); process.stderr.write(`furgão conferido: desvio ${saida.furgao.conferencia.desvioMaxMm} mm, normal ${saida.furgao.conferencia.normalMaxGraus} graus\n`); }
    if (ARGS.imagens) {
      const { luzRasante } = await import('../reduzir-poligonos-2026-11-27/luz-rasante.mjs');
      const { RECORTES } = await import('./orcamento.mjs');
      const pasta = resolve(AQUI, 'imagens', `raleada-${etiqueta}`); mkdirSync(pasta, { recursive: true });
      saida.imagens = [];
      for (const [nome, { vista, caixa }] of Object.entries(RECORTES)) {
        const centro = (f) => { const c = [0, 0, 0]; for (const v of f.vs) { const p = normal.V.get(v) ?? raleado.V.get(v); c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; } return c.map((x) => (x / f.vs.length) * 1000); };
        const dentro = (f) => { const c = centro(f); return c[0] >= caixa.x[0] && c[0] <= caixa.x[1] && c[1] >= caixa.y[0] && c[1] <= caixa.y[1] && c[2] >= caixa.z[0] && c[2] <= caixa.z[1]; };
        saida.imagens.push(...luzRasante(normal, raleado, resolve(pasta, nome), { vista, largura: 1400, recortar: dentro }));
      }
    }
  }
}
writeFileSync(resolve(AQUI, `raleacao-${etiqueta}.json`), `${JSON.stringify(saida, null, 1)}\n`);
console.log(JSON.stringify({ raleacao: saida.raleacao, chapa: { ...saida.chapa, conferencia: { ...saida.chapa.conferencia, partes: undefined } }, furgao: saida.furgao && { normal: { ...saida.furgao.normal, porParte: undefined }, raleado: saida.furgao.raleado && { ...saida.furgao.raleado, porParte: undefined }, recusasNovas: saida.furgao.recusasNovas?.length, conferencia: saida.furgao.conferencia && { ...saida.furgao.conferencia, partes: undefined } } }, null, 1));
