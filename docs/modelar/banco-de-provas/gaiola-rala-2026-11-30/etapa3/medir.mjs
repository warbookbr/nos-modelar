#!/usr/bin/env node
/* medir.mjs — a medida da etapa 3: o furgão atual com a junção dos filhos coplanares em todo passo `subdivisao`, uma execução por processo.
 *
 *   node medir.mjs --lado=<lado> [--tol=1e-6] [--friso=simulado|nucleo] [--exigir] [--so=1,50] [--saida=nome.json] [--guardar=/caminho/malha.gz] [--peca=furgao-realista] [--ate=<n>]
 *
 * Lados: normal (o registro como está), identidade (os passos envolvidos e nada juntado: o custo de sair do caminho rápido do executor),
 * juncao (os filhos coplanares juntos, com todos os vértices da borda), tirando (a junção e, depois, o vértice de duas faces que fica reto nas duas sai)
 * semduas (a junção e, depois, todo vértice que só duas faces juntadas usam sai das duas, reto ou não) e nofim (a receita roda na malha uniforme e a
 * junção com a regra de `semduas` acontece depois do último passo, só onde nenhum passo tocou os filhos: `juntar-no-fim.mjs`).
 * `--tol` é a distância ao plano, em milímetros, até a qual os filhos contam como coplanares. `--exigir` só entrega o polígono que a `triangularFace`
 * do núcleo parte certo. Rodado dentro da cópia do núcleo com o ensaio (`copia-do-nucleo.sh`), mede o núcleo do ensaio; aqui, mede o núcleo como está.
 * A saída diz as recusas agrupadas por operação e motivo, os triângulos por parte (cantos menos dois por face), o tempo por operação e a casca. */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = process.env.ETAPA3_NUCLEO ? resolve(process.env.ETAPA3_NUCLEO) : resolve(AQUI, '../../../../..');
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const LADOS = { normal: null, identidade: { juntar: false }, juncao: {}, tirando: { tirarAlinhados: true }, semduas: { tirarDeDuasFaces: true }, nofim: null };

const lado = ARGS.lado ?? 'normal'; if (!(lado in LADOS)) throw new Error(`--lado=${lado} não é um de ${Object.keys(LADOS).join(', ')}`);
const { REGISTRO_DA_RECEITA, executarReceita } = await imp('src/autoria/executar-receita.js');
const { registroCronometrado } = await imp('tools/modelar/descrever-peca.mjs');
const { resumirPerfil } = await imp('procedural/nucleo/planejador/leitura-escrita.js');
const { importarReceita, receitaDoModulo } = await imp('tools/modelar/importar-receita.mjs');
const { resolverCaminhoReceita } = await imp('tools/modelar/resolver-caminho-receita.mjs');
const { triangularFace } = await imp('procedural/nucleo/triangulacao-face.js');
const { registroComJuncaoGeral, triangulacaoServe } = await import('./juntar.mjs');
const { cantosAlinhados } = await import('../../chapa-plana-2026-11-30/juntar-coplanares.mjs');

const inteira = receitaDoModulo(await importarReceita(resolverCaminhoReceita(ARGS.peca ?? 'furgao-realista', { raiz: REPO })));
/* `--ate=<n>` roda só os n primeiros passos, para achar o passo em que a malha juntada se afasta da normal */
const receita = ARGS.ate ? { ...inteira, PASSOS: inteira.PASSOS.slice(0, Number(ARGS.ate)) } : inteira;
const opcoes = LADOS[lado];
let registro = REGISTRO_DA_RECEITA;
let capturas = null;
if (lado === 'nofim') { const { capturar } = await import('./juntar-no-fim.mjs'); const c = capturar(REGISTRO_DA_RECEITA, receita.PASSOS); registro = c.registro; capturas = c.capturas; }
if (opcoes) {
  registro = registroComJuncaoGeral(REGISTRO_DA_RECEITA, {
    ...opcoes, passos: receita.PASSOS, friso: ARGS.friso ?? 'simulado', tolMm: Number(ARGS.tol ?? 1e-6),
    exigirTriangulacao: ARGS.exigir ? triangularFace : null, so: ARGS.so ? String(ARGS.so).split(',').map(Number) : null,
  });
}
const tempos = new Map();
const cron = registroCronometrado(registro, { total: receita.PASSOS.length, tempos, aoPasso: null });
const t0 = performance.now(); let neutro, erro = null;
try { ({ neutro } = executarReceita(receita, { registroOperacoes: cron.registro })); } catch (e) { erro = `${e.stack}`.slice(0, 1200); }
const totalMs = performance.now() - t0;
cron.fechar(receita.PASSOS);

const saida = { lado, tol: Number(ARGS.tol ?? 1e-6), friso: ARGS.friso ?? 'simulado', exigir: !!ARGS.exigir, nucleo: REPO, totalMs: Math.round(totalMs), erro, contas: registro.contas ?? null };
if (neutro && capturas) { const { juntarNoFim } = await import('./juntar-no-fim.mjs'); const t1 = performance.now(); saida.noFim = juntarNoFim(neutro, capturas, { tolMm: Number(ARGS.tol ?? 1e-6) }); saida.noFim.ms = Math.round(performance.now() - t1); }
if (neutro) {
  saida.faces = neutro.F.size; saida.vertices = neutro.V.size;
  /* as recusas, agrupadas por operação e pelo começo do motivo (os números trocados por #) */
  const grupos = new Map();
  for (const o of neutro.orfaos) {
    const chave = `${o.op} | ${String(o.motivo).replace(/-?\d+([.,]\d+)?(e-?\d+)?/g, '#').slice(0, 160)}`;
    const g = grupos.get(chave) ?? { n: 0, passos: [], exemplo: String(o.motivo).slice(0, 400) }; g.n++; if (g.passos.length < 12) g.passos.push(o.passo); grupos.set(chave, g);
  }
  saida.recusas = neutro.orfaos.length; saida.recusasPorMotivo = Object.fromEntries(grupos);
  saida.perfil = resumirPerfil(tempos, { maisCaros: 12 });
  const porParte = {}; let tri = 0, lascas = 0, alinhadas = 0, comAlinhado = 0, poligonos = 0, triRuim = 0;
  const incidencia = new Map(); const dirigidas = new Map();
  for (const f of neutro.F.values()) {
    if (f.vs.some((v) => !neutro.V.has(v))) { saida.faceSemVertice = (saida.faceSemVertice ?? 0) + 1; continue; }
    const n = f.parte ?? '(sem parte)'; porParte[n] = (porParte[n] ?? 0) + f.vs.length - 2; tri += f.vs.length - 2;
    const pts = f.vs.map((v) => neutro.V.get(v));
    const N = [0, 0, 0]; let maior = 0;
    for (let k = 0; k < pts.length; k++) { const p = pts[k], q = pts[(k + 1) % pts.length]; N[0] += (p[1] - q[1]) * (p[2] + q[2]); N[1] += (p[2] - q[2]) * (p[0] + q[0]); N[2] += (p[0] - q[0]) * (p[1] + q[1]); maior = Math.max(maior, Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])); }
    if (Math.hypot(...N) / 2 < 1e-3 * maior * maior) lascas++;
    if (pts.length > 4) poligonos++;
    const c = cantosAlinhados(pts); alinhadas += c; if (c) comAlinhado++;
    if (pts.length > 3 && !triangulacaoServe(triangularFace, pts)) triRuim++;
    for (let k = 0; k < f.vs.length; k++) { const a = f.vs[k], b = f.vs[(k + 1) % f.vs.length]; incidencia.set(a, (incidencia.get(a) ?? 0) + 1); const ch = `${a}>${b}`; dirigidas.set(ch, (dirigidas.get(ch) ?? 0) + 1); }
  }
  let semPar = 0; for (const [ch, n] of dirigidas) { const [a, b] = ch.split('>'); if (n !== 1 || dirigidas.get(`${b}>${a}`) !== 1) semPar++; }
  let duas = 0; for (const n of incidencia.values()) if (n === 2) duas++;
  saida.triangulos = tri; saida.porParte = Object.fromEntries(Object.entries(porParte).sort());
  saida.final = { lascas, cantosAlinhados: alinhadas, facesComCantoAlinhado: comAlinhado, poligonosDeMaisDeQuatro: poligonos, facesQueATriangulacaoDoNucleoParteErrado: triRuim, verticesDeDuasFaces: duas, arestasDirigidasSemPar: semPar };
  if (ARGS.guardar) writeFileSync(ARGS.guardar, gzipSync(JSON.stringify({ V: [...neutro.V], F: [...neutro.F] })));
}
if (ARGS.saida) writeFileSync(resolve(AQUI, String(ARGS.saida)), `${JSON.stringify(saida, null, 1)}\n`);
const r = saida;
console.log(`${lado} tol ${r.tol}: ${r.totalMs} ms, ${r.faces} faces, ${r.triangulos} triângulos, ${r.recusas} recusas${erro ? `, ERRO ${erro}` : ''}`);
for (const [k, g] of Object.entries(r.recusasPorMotivo ?? {})) console.log(`  ${g.n}x ${k} [passos ${g.passos.join(',')}]`);
if (r.final) console.log(' ', JSON.stringify(r.final));
