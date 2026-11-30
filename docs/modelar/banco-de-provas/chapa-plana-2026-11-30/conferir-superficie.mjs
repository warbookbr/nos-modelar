#!/usr/bin/env node
/* conferir-superficie.mjs — a superfície da chapa juntada contra a uniforme, logo depois do passo `subdivisao`, por código que não é o da junção.
 *
 *   node docs/modelar/banco-de-provas/chapa-plana-2026-11-30/conferir-superficie.mjs [--lados=juncao,transicao,tirando] [--ensaio]
 *
 * A distância nos dois sentidos, a normal e a contagem de aresta saem de `conferirReducao` (docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/),
 * que não importa nada da junção. As duas malhas vêm de execuções separadas do passo e a da juntada leva os ids deslocados de 2^50, de modo que nenhum
 * triângulo é "igual" pelo id e pulado como distância 0. As faces com mais de três cantos viram triângulos pela triangulação do núcleo, a que o adaptador
 * desenha. Cada pele (externa, interna, borda) é uma parte: a casca de 2 mm não deixa a parede de trás contar como a mais perto.
 *
 * Duas conferências do próprio medidor (regra 12 dos agentes), com a junção deliberadamente errada: uma tolerância de 5 mm, que junta faces que não são
 * planas (o desvio fica DENTRO do polígono, longe de qualquer vértice que a junção fixa), e um vértice deslocado de 0,01 mm. As duas têm de reprovar. */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AQUI, '../../../..');
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const DESLOCO = 2 ** 50;

const { importarReceita, receitaDoModulo } = await import('../../../../tools/modelar/importar-receita.mjs');
const { resolverCaminhoReceita } = await import('../../../../tools/modelar/resolver-caminho-receita.mjs');
const { REGISTRO_DA_RECEITA, executarReceita } = await import('../../../../src/autoria/executar-receita.js');
const { triangularFace } = await import('../../../../procedural/nucleo/triangulacao-face.js');
const { conferirReducao } = await import('../reduzir-poligonos-2026-11-27/conferir-reducao.mjs');
const { registroComJuncao, triangularSemAlinhados, normalDeNewell } = await import('./juntar-coplanares.mjs');
/* `--triangulacao=nucleo` usa a triangulação que o adaptador desenha; o padrão, `orelhas`, corta orelhas no plano da face, só nos polígonos de mais de quatro cantos (os da junção, planos); o quadrilátero fica com a diagonal do núcleo nos dois lados, que num quadrilátero torto muda a superfície */
const TRIANGULACAO = ARGS.triangulacao ?? 'orelhas';

const receita = receitaDoModulo(await importarReceita(resolverCaminhoReceita('furgao-realista', { raiz: REPO })));
const SO_A_CHAPA = { ...receita, PASSOS: receita.PASSOS.slice(0, 1) };

/** Executa só o passo da chapa e devolve { V, F } com a pele de cada face em `parte`. */
function chapa(registro) {
  const listas = {};
  const capturador = {
    ...registro,
    resolver(nome, ...resto) {
      const r = registro.resolver(nome, ...resto);
      if (!r || r.nome !== 'subdivisao') return r;
      return Object.freeze({ ...r, executar: (st, a, i) => { r.executar(st, a, i); const o = st.origens.get(1)?.[0]; if (o) for (const k of ['externa', 'interna', 'borda']) listas[k] = [...o[k]]; } });
    },
  };
  const { neutro } = executarReceita(SO_A_CHAPA, { registroOperacoes: capturador });
  const parteDe = new Map(); for (const [k, ids] of Object.entries(listas)) for (const id of ids) parteDe.set(id, k);
  const F = new Map([...neutro.F].map(([id, f]) => [id, { ...f, parte: parteDe.get(id) ?? 'sem pele' }]));
  return { V: neutro.V, F, orfaos: neutro.orfaos.length };
}

/** A malha juntada em triângulos, com os ids deslocados e `origem` apontando uma face da uniforme (a conferência a exige; o campo `parte` é o que conta). */
let degenerados = 0;
function emTriangulos(juntada, uniforme) {
  const V = new Map([...juntada.V].map(([id, p]) => [id + DESLOCO, p]));
  const F = new Map(); const primeira = [...uniforme.F.keys()][0];
  for (const [id, f] of juntada.F) {
    const pts = f.vs.map((v) => juntada.V.get(v));
    const tris = f.vs.length === 3 ? [[0, 1, 2]] : (TRIANGULACAO === 'orelhas' && f.vs.length > 4 && triangularSemAlinhados(pts)) || triangularFace(pts);
    tris.forEach((t, k) => {
      /* a triangulação do núcleo parte o polígono com canto alinhado em triângulos de área zero (a, meio, b); eles não somam superfície e a medida os pula, contados em `degenerados` */
      const [a, b, c] = t.map((x) => pts[x]); const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const area2 = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]);
      if (!(area2 > 1e-9 * Math.max(Math.hypot(...u), Math.hypot(...w)) ** 2)) { degenerados++; return; } const nid = id + DESLOCO + k * 2 ** 44; F.set(nid, { ...f, id: nid, vs: t.map((x) => f.vs[x] + DESLOCO), origem: uniforme.F.has(id) ? id : primeira }); });
  }
  return { V, F };
}

/** Quantos polígonos de mais de quatro cantos a triangulação do núcleo parte com um triângulo de área negativa (um triângulo para fora do polígono). */
function triangulacaoDoNucleo(juntada) {
  let poligonos = 0, invertidos = 0;
  for (const f of juntada.F.values()) {
    if (f.vs.length <= 4) continue;
    poligonos++;
    const pts = f.vs.map((v) => juntada.V.get(v)); const N = normalDeNewell(pts); const A = Math.hypot(...N) / 2; const lN = Math.hypot(...N);
    const ruim = triangularFace(pts).some(([i, j, k]) => {
      const [a, b, c] = [pts[i], pts[j], pts[k]]; const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      return (x[0] * N[0] + x[1] * N[1] + x[2] * N[2]) / lN < -1e-9 * A;
    });
    if (ruim) invertidos++;
  }
  return { poligonos, comTrianguloInvertido: invertidos };
}

function conferir(uniforme, juntada) {
  degenerados = 0;
  const r = conferirReducao(uniforme, emTriangulos(juntada, uniforme), { toleranciaMm: 1e-6, normalGraus: 1e-3, divisoesOriginal: 2, divisoesReduzida: 3, divisoesNormal: 4 });
  return {
    triangulacaoDoNucleo: triangulacaoDoNucleo(juntada), triangulosDegenerados: degenerados, desvioMaxMm: r.todos.desvioMaxMm, normalMaxGraus: r.todos.normalMaxGraus, triangulosUniforme: r.todos.triangulosOriginal, triangulosJuntada: r.todos.triangulosReduzida,
    fechada: r.todos.fechada, multiplas: r.todos.multiplas, invertidas: r.todos.invertidas,
    partes: r.partes.map((p) => ({ parte: p.parte, desvioIdaMm: p.desvioIdaMm, desvioVoltaMm: p.desvioVoltaMm, normalMaxGraus: p.normalMaxGraus, fechadaJuntada: p.fechadaReduzida, fechadaUniforme: p.fechadaOriginal, degeneradosJuntada: p.degeneradosReduzida, piorNormal: p.piorNormal, empatesDescartados: p.empatesDescartados })),
  };
}

const uniforme = chapa(REGISTRO_DA_RECEITA);
const saida = { triangulacao: TRIANGULACAO, uniforme: { faces: uniforme.F.size, vertices: uniforme.V.size }, lados: {}, ensaios: {} };

/* o ensaio do medidor: a uniforme contra a uniforme de outra execução (tem de dar zero) */
if (ARGS.ensaio !== 'nao') {
  saida.ensaios.controleUniformeContraUniforme = conferir(uniforme, chapa(REGISTRO_DA_RECEITA));
  const errada = chapa(registroComJuncao(REGISTRO_DA_RECEITA, { tolMm: 5, passos: SO_A_CHAPA.PASSOS }));
  saida.ensaios.toleranciaDe5mm = { faces: errada.F.size, ...conferir(uniforme, errada) };
  const deslocada = chapa(registroComJuncao(REGISTRO_DA_RECEITA, { passos: SO_A_CHAPA.PASSOS }));
  const [v0] = [...deslocada.V.keys()].filter((v) => deslocada.F.size && [...deslocada.F.values()].some((f) => f.vs.length > 4 && f.vs.includes(v))).slice(0, 1);
  const p = deslocada.V.get(v0); deslocada.V.set(v0, [p[0] + 1e-5, p[1], p[2]]); // 0,01 mm
  saida.ensaios.verticeDeslocado0_01mm = conferir(uniforme, deslocada);
}

const lados = String(ARGS.lados ?? 'juncao,transicao,tirando').split(',').filter(Boolean);
const OPCOES = { juncao: {}, transicao: { triangulos: 'transicao' }, tirando: { triangulos: 'transicao', tirarAlinhados: true }, todas: { triangulos: 'todas' } };
for (const lado of lados) {
  const j = chapa(registroComJuncao(REGISTRO_DA_RECEITA, { ...OPCOES[lado], passos: SO_A_CHAPA.PASSOS }));
  saida.lados[lado] = { faces: j.F.size, vertices: j.V.size, ...conferir(uniforme, j) };
  process.stderr.write(`${lado}: desvio ${saida.lados[lado].desvioMaxMm} mm, normal ${saida.lados[lado].normalMaxGraus} graus\n`);
}
writeFileSync(resolve(AQUI, `conferencia-superficie-${TRIANGULACAO}.json`), `${JSON.stringify(saida, null, 1)}\n`);
process.stdout.write(`${JSON.stringify({ uniforme: saida.uniforme, ensaios: Object.fromEntries(Object.entries(saida.ensaios).map(([k, v]) => [k, { desvioMaxMm: v.desvioMaxMm, normalMaxGraus: v.normalMaxGraus }])), lados: Object.fromEntries(Object.entries(saida.lados).map(([k, v]) => [k, { faces: v.faces, desvioMaxMm: v.desvioMaxMm, normalMaxGraus: v.normalMaxGraus, fechada: v.fechada }])) }, null, 1)}\n`);
