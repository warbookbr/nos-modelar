/* A família `corpo`: a malha dos dois corpos nos dois níveis, os pesos, o .glb com movimento e as medidas da deformação, num corpo certo e em corpos com defeito plantado.
 * ---
 * defeito: malha aberta ou que se atravessa em repouso, vértice sem peso ou com ossos demais, triângulos fora do teto, zona ou osso sem parte, e medida da deformação que não acusa o defeito
 * escopo: [procedural/familias/corpo/, procedural/nucleo/nucleo.js]
 * camada: rapido
 * teto: 20
 * origem: plano de corpo com ossos e movimento, fatia 3, 2026-12-26
 * prova: procedural/familias/corpo/corpo.test.mjs, casos "acusa"
 * --- */
import { describe, expect, it } from 'vitest';
import { exportarGltf } from '../../../modulos/exportador-gltf/src/index.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { escolher, resolver } from '../../../tools/movimento/biblioteca.mjs';
import { ESQUELETO_DO_CORPO, corpo } from './corpo.js';
import { conferirPele, deformar, diferencaDePeso, facesCruzadas, juntasDaMalha, medirPostura, posturaDosGiros, prepararEsqueleto } from './medidas.js';
import { PERFIS } from './perfis.js';
import { POSES_EXTREMAS } from './poses-extremas.js';
import { receitaDoCorpo } from './receita.js';
import { corpoContinuo } from './tubos.js';

const prep = prepararEsqueleto(ESQUELETO_DO_CORPO);
const CORPOS = ['neutro', 'zumbi'];
const malha = (qual, extra = {}) => corpo({ corpo: qual, nivel: 1, transicao: 1, ossosPorVertice: 2, ...extra });
const pose = (id) => posturaDosGiros(prep, POSES_EXTREMAS.find((p) => p.id === id).giros);
const junta = (r, osso) => r.juntas.find((j) => j.osso === osso);

describe('a malha', () => {
  it.each(CORPOS)('%s contínuo: fechado, sem cruzar em repouso, de 1.500 a 2.500 triângulos e até 2 ossos por vértice', (qual) => {
    const m = malha(qual); conferirPele(m); expect(facesCruzadas(m.vertices, m.faces)).toEqual([]);
    expect(m.faces.length).toBeGreaterThanOrEqual(1500); expect(m.faces.length).toBeLessThanOrEqual(2500);
    for (const p of m.pesos) { expect(p.size).toBeLessThanOrEqual(2); expect([...p.values()].reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9); }
    const y = m.vertices.map((v) => v[1]); expect(Math.min(...y)).toBeCloseTo(0, 6); expect(Math.max(...y)).toBeGreaterThan(1780); expect(Math.max(...y)).toBeLessThan(1810);
  });
  it.each(CORPOS)('%s em partes: fechado e com um osso só por vértice', (qual) => {
    const m = malha(qual, { nivel: 0 }); conferirPele(m); expect(m.pesos.every((p) => p.size === 1)).toBe(true);
  });
  it('é a mesma em duas construções, e o zumbi é outro corpo', () => {
    const [a, b] = [0, 1].map(() => corpoContinuo(PERFIS.zumbi, ESQUELETO_DO_CORPO)); expect(a).toEqual(b); expect(a.vertices).not.toEqual(malha('neutro').vertices);
  });
});

describe('a receita e o .glb', () => {
  it.each(['neutro', 'zumbi', 'neutro-rigido', 'zumbi-rigido'])('%s sai com pele e movimento', (perfil) => {
    const r = receitaDoCorpo({ perfil }); const { neutro } = executarReceita(r); expect(neutro.orfaos ?? []).toEqual([]);
    const { json } = exportarGltf({ nome: perfil, neutro, materiais: r.MATERIAIS, esqueleto: r.ESQUELETO, clipes: resolver(escolher(['parado', 'golpe-c'])).map((x) => x.clipe) });
    expect(json.skins[0].joints).toHaveLength(ESQUELETO_DO_CORPO.ossos.length); expect(json.animations).toHaveLength(2); expect(json.nodes.filter((n) => n.mesh !== undefined && n.skin === undefined)).toEqual([]);
  });
});

describe('as medidas da deformação', () => {
  it('o corpo certo em repouso não acusa nada, e dobrado perde volume no lado de dentro', () => {
    const m = malha('neutro'); const r = medirPostura(m, prep, posturaDosGiros(prep, {})); expect(r).toMatchObject({ juntas: [], virados: [], sumidos: [], longe: [], perto: 0 });
    deformar(m, prep, posturaDosGiros(prep, {})).forEach((p, v) => p.forEach((c, e) => expect(c).toBeCloseTo(m.vertices[v][e], 6)));
    const j = junta(medirPostura(m, prep, pose('joelho-90')), 'canela.E'); expect(j.graus).toBeCloseTo(90, 6); expect(j.volume).toBeGreaterThan(0.75); expect(j.volume).toBeLessThan(1); expect(j.secao).toBeGreaterThan(0.75);
  });
  it('acusa a junta que estrangula: um anel só no joelho, com metade do peso de cada osso', () => {
    const P = structuredClone(PERFIS.neutro); const perna = P.tubos.find((t) => t.id === 'perna'); const k = perna.secoes.findIndex((s) => s.osso === 'canela.E');
    perna.secoes.splice(k - 1, 2, { ...perna.secoes[k], em: 0, pesos: { 'coxa.E': 0.5, 'canela.E': 0.5 } });
    const [ruim, certo] = [corpoContinuo(P, ESQUELETO_DO_CORPO), malha('neutro')].map((m) => junta(medirPostura(m, prep, pose('joelho-130')), 'canela.E')); expect(ruim.secao).toBeLessThan(0.5); expect(certo.secao).toBeGreaterThan(0.58); expect(ruim.volume).toBeLessThan(certo.volume - 0.05);
  });
  it('acusa a face virada e a que sumiu, plantadas pelo peso de um vértice', () => {
    const m = malha('neutro'); const alvo = m.vertices.findIndex((p, v) => m.pesos[v].get('canela.E') === 1); const pesos = m.pesos.slice(); pesos[alvo] = new Map([['mao.D', 1]]);
    const p = posturaDosGiros(prep, { 'braco.D': { flexao: 90 } }); const r = medirPostura({ ...m, pesos }, prep, p), certo = medirPostura(m, prep, p); expect(r.virados.length).toBeGreaterThan(certo.virados.length);
    /* um triângulo no plano da coxa, com um canto preso a ela: dobrada para um dos lados, o canto cai na reta dos outros dois */
    const [x, y] = ESQUELETO_DO_CORPO.ossos.find((o) => o.nome === 'coxa.E').pivo.map((q) => q * 1000); const preso = (osso) => new Map([[osso, 1]]);
    const t = { vertices: [[x, y, 100], [x, y, 200], [x, y - 100, 0]], faces: [[0, 1, 2]], aneis: [], pesos: [preso('quadril'), preso('quadril'), preso('coxa.E')] };
    expect([0, 90, -90].map((g) => medirPostura(t, prep, posturaDosGiros(prep, { 'coxa.E': { flexao: g } }), []).sumidos.length)).toEqual([0, 1, 1]);
  });
  it('acusa a malha que se atravessa longe da junta: a mão dentro da coxa', () => {
    const r = medirPostura(malha('neutro'), prep, posturaDosGiros(prep, { 'braco.E': { abertura: -60 } })); expect(r.longe.length).toBeGreaterThan(0);
  });
  it('mede a diferença entre 2 e 4 ossos por vértice, que é zero no repouso', () => {
    const [a, b] = [2, 4].map((ossosPorVertice) => malha('neutro', { ossosPorVertice })); expect(diferencaDePeso(a, b, prep, posturaDosGiros(prep, {})).maior).toBeCloseTo(0, 6); expect(diferencaDePeso(a, b, prep, pose('ombro-150')).maior).toBeGreaterThan(5);
  });
  it('recusa vértice sem peso e malha aberta, e só isso', () => {
    const m = malha('neutro'); const pesos = m.pesos.slice(); pesos[7] = new Map(); expect(() => conferirPele({ ...m, pesos })).toThrow(/1 de \d+ vértices sem peso \(o primeiro é o 7\)/);
    expect(() => conferirPele({ ...m, faces: m.faces.slice(1) })).toThrow(/aberta/); expect(juntasDaMalha(m, ESQUELETO_DO_CORPO).length).toBeGreaterThan(12);
  });
});

describe('o que a família pediu ao núcleo', () => {
  it('a extensão que pesa em osso inexistente é recusada, e a zona que não existe também', () => {
    const r = receitaDoCorpo({ perfil: 'neutro' }); const semMao = { ...r.ESQUELETO, ossos: r.ESQUELETO.ossos.filter((o) => o.nome !== 'mao.E') };
    expect(() => { const { neutro } = executarReceita({ ...r, ESQUELETO: semMao }); if (neutro.orfaos?.length) throw new Error(JSON.stringify(neutro.orfaos)); }).toThrow(/mao\.E/);
    const PASSOS = [...r.PASSOS, ['material', { usa: 'pele', sel: { origem: { op: 'corpoDeTubos', id: 1, zona: 'capa' } } }]];
    expect(() => { const { neutro } = executarReceita({ ...r, PASSOS }); if (neutro.orfaos?.length) throw new Error(JSON.stringify(neutro.orfaos)); }).toThrow(/capa/);
  });
});
