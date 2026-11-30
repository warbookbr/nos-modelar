#!/usr/bin/env node
/* medir.mjs — a medida da fatia 1 do plano da chapa plana: o furgão com a chapa uniforme contra o furgão com a chapa juntada.
 *
 *   node .../medir.mjs --lado=<lado> --modo=tempo|contar [--peca=furgao-realista]   uma execução, em JSON numa linha
 *   node .../medir.mjs --tudo [--execucoes=2]                                       todas as medidas, uma por processo, e o resumo
 *
 * Lados: normal (o registro como está), identidade (a `subdivisao` envolvida e nada juntado: o custo de o passo sair do caminho rápido do
 * executor), juncao (polígonos juntados), transicao (a face de transição em triângulos) e todas (todo polígono com canto alinhado em triângulos).
 * `--modo=tempo` perfila por passo e por operação com o cronômetro do `descrever`; `--modo=contar` envolve toda operação e conta, passo a passo,
 * o que acontece com as faces de canto alinhado que a junção deixou (consumidas ou repartidas, alteradas), as recusas novas, as lascas. */
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AQUI, '../../../..');
const LADOS = ['normal', 'identidade', 'juncao', 'transicao', 'todas', 'tirando', 'tirandoSo'];
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));

export const opcoesDoLado = (lado) => ({
  normal: null, identidade: { juntar: false }, juncao: { triangulos: 'nenhuma' }, transicao: { triangulos: 'transicao' }, todas: { triangulos: 'todas' },
  tirando: { triangulos: 'transicao', tirarAlinhados: true }, tirandoSo: { triangulos: 'nenhuma', tirarAlinhados: true },
})[lado];

function areaEPior(pts) {
  const n = [0, 0, 0]; let maior = 0;
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k], q = pts[(k + 1) % pts.length];
    n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]);
    maior = Math.max(maior, Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]));
  }
  return { area: Math.hypot(...n) / 2, maior };
}

async function carregar() {
  const { importarReceita, receitaDoModulo } = await import('../../../../tools/modelar/importar-receita.mjs');
  const { resolverCaminhoReceita } = await import('../../../../tools/modelar/resolver-caminho-receita.mjs');
  return receitaDoModulo(await importarReceita(resolverCaminhoReceita(ARGS.peca ?? 'furgao-realista', { raiz: REPO })));
}

/* as operações que cortam, unem, limpam ou leem a chapa; as outras (material, parte, lathe...) não a tocam e ficam no caminho rápido do executor */
const QUE_LEEM_A_CHAPA = new Set(['subdivisao', 'aberturaPorContorno', 'subtrair', 'unir', 'intersectar', 'limparLascas', 'friso', 'divisaoPorContorno', 'arredondarCostura']);

/** Envolve as operações que leem a chapa para contar o destino das faces de canto alinhado. `resultado` recebe o que se contou. */
function registroContador(base, resultado, { origemId = 1 } = {}) {
  const alinhadas = new Map(); let ligado = false; const porPasso = [];
  const assinatura = (f) => f.vs.join(',');
  return {
    ...base,
    resolver(nome, ...resto) {
      const r = base.resolver(nome, ...resto);
      if (!r || !QUE_LEEM_A_CHAPA.has(r.nome)) return r;
      const executar = (st, args, i) => {
        const orfaos0 = st.orfaos.length; const faces0 = st.F.size;
        r.executar(st, args, i);
        if (!ligado) {
          if (r.nome === 'subdivisao' && args.origemId === origemId) {
            ligado = true;
            for (const [id, f] of st.F) if (f.vs.length >= 4 && cantosAlinhados(f.vs.map((v) => st.V.get(v))) > 0) alinhadas.set(id, assinatura(f));
            resultado.alinhadasNoComeco = alinhadas.size; resultado.facesNaChapa = st.F.size;
          }
          return;
        }
        const linha = { i, op: r.nome, consumidas: 0, alteradas: 0, resolvidas: 0, orfaosNovos: st.orfaos.length - orfaos0, facesAntes: faces0, facesDepois: st.F.size };
        for (const [id, sig] of alinhadas) {
          const f = st.F.get(id);
          if (!f) { linha.consumidas++; alinhadas.delete(id); continue; }
          const nova = assinatura(f);
          if (nova === sig) continue;
          linha.alteradas++;
          if (f.vs.length < 4 || cantosAlinhados(f.vs.map((v) => st.V.get(v))) === 0) { linha.resolvidas++; alinhadas.delete(id); } else alinhadas.set(id, nova);
        }
        if (linha.consumidas || linha.alteradas || linha.orfaosNovos) porPasso.push(linha);
      };
      return Object.freeze({ ...r, executar });
    },
    porPasso,
  };
}

import { cantosAlinhados } from './juntar-coplanares.mjs';

async function uma() {
  const lado = ARGS.lado ?? 'normal'; if (!LADOS.includes(lado)) throw new Error(`--lado=${lado} não é um de ${LADOS.join(', ')}`);
  const modo = ARGS.modo ?? 'tempo';
  const { REGISTRO_DA_RECEITA, executarReceita } = await import('../../../../src/autoria/executar-receita.js');
  const { registroCronometrado } = await import('../../../../tools/modelar/descrever-peca.mjs');
  const { resumirPerfil } = await import('../../../../procedural/nucleo/planejador/leitura-escrita.js');
  const { registroComJuncao } = await import('./juntar-coplanares.mjs');
  const receita = await carregar();
  const opcoes = opcoesDoLado(lado); const juncao = { stats: null, ms: 0 };
  let registro = opcoes ? registroComJuncao(REGISTRO_DA_RECEITA, { ...opcoes, passos: receita.PASSOS }, (s, ms) => { juncao.stats = s; juncao.ms = ms; }) : REGISTRO_DA_RECEITA;
  const contagem = {};
  if (modo === 'contar') registro = Object.assign(registroContador(registro, contagem), {});
  const tempos = new Map();
  const cron = registroCronometrado(registro, { total: receita.PASSOS.length, tempos, aoPasso: null });
  const t0 = performance.now(); let neutro, erro = null;
  try { ({ neutro } = executarReceita(receita, { registroOperacoes: cron.registro })); } catch (e) { erro = `${e.message}`.slice(0, 400); }
  const totalMs = performance.now() - t0;
  cron.fechar(receita.PASSOS);
  const saida = { lado, modo, peca: ARGS.peca ?? 'furgao-realista', totalMs, juncao, contas: registro.contas ?? null, erro };
  if (neutro) {
    saida.faces = neutro.F.size; saida.vertices = neutro.V.size;
    saida.orfaos = neutro.orfaos.map((o) => ({ passo: o.passo, op: o.op, ref: o.ref, motivo: String(o.motivo).slice(0, 200) }));
    saida.perfil = resumirPerfil(tempos, { maisCaros: 10 });
    let area = 0, lascas = 0, alinhadas = 0, tri = 0, quad = 0, outras = 0, comAlinhado = 0;
    for (const f of neutro.F.values()) {
      if (f.vs.some((v) => !neutro.V.has(v))) continue;
      const pts = f.vs.map((v) => neutro.V.get(v)); const { area: a, maior } = areaEPior(pts);
      area += a; if (a < 1e-3 * maior * maior) lascas++;
      if (pts.length === 3) tri++; else if (pts.length === 4) quad++; else outras++;
      const c = cantosAlinhados(pts); alinhadas += c; if (c) comAlinhado++;
    }
    saida.final = { areaM2: area, lascas, cantosAlinhados: alinhadas, facesComCantoAlinhado: comAlinhado, triangulos: tri, quadrilateros: quad, poligonos: outras };
    if (modo === 'contar') saida.contagem = { ...contagem, porPasso: registro.porPasso };
  }
  process.stdout.write(`${JSON.stringify(saida)}\n`);
}

function tudo() {
  const execucoes = Number(ARGS.execucoes ?? 2); const fora = [];
  const lados = String(ARGS.lados ?? LADOS.join(',')).split(',').filter(Boolean); const contar = String(ARGS.contar ?? '').split(',').filter(Boolean);
  for (const l of [...lados, ...contar]) if (!LADOS.includes(l)) throw new Error(`lado '${l}' não é um de ${LADOS.join(', ')}`);
  const rodar = (lado, modo) => {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), `--lado=${lado}`, `--modo=${modo}`, ...(ARGS.peca ? [`--peca=${ARGS.peca}`] : [])], { encoding: 'utf8', maxBuffer: 1 << 28 });
    const linha = r.stdout.trim().split('\n').at(-1);
    try { return JSON.parse(linha); } catch { return { lado, modo, erro: `saída ilegível: ${r.stderr.slice(0, 300)}` }; }
  };
  const guardar = () => writeFileSync(resolve(AQUI, String(ARGS.saida ?? 'resultados.json')), `${JSON.stringify(fora, null, 1)}\n`);
  for (const lado of lados) for (let k = 0; k < execucoes; k++) { const r = rodar(lado, 'tempo'); fora.push(r); guardar(); process.stderr.write(`${lado} #${k + 1}: ${Math.round(r.totalMs)} ms, ${r.faces} faces, ${r.orfaos?.length} recusas${r.erro ? `, ERRO ${r.erro}` : ''}\n`); }
  for (const lado of contar) { const r = rodar(lado, 'contar'); fora.push(r); guardar(); process.stderr.write(`${lado} contar: ${r.faces} faces, ${r.orfaos?.length} recusas\n`); }
}

if (ARGS.tudo) tudo(); else await uma();
