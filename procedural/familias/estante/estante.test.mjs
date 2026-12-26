/* A família `estante`: as estantes e prateleiras do jogo refeitas por perfil, com medida, triângulos, alturas dos níveis, malha, apoio,
 * nomes e o .glb.
 * ---
 * defeito: peça fora da medida ou pesada demais, nível em outra altura, corpo aberto ou que se atravessa, parte flutuando, sem nome ou
 *   trocada, a mesma entrada dando bytes diferentes, ou pedido que constrói forma impossível em vez de recusar
 * escopo: [procedural/familias/estante/estante.js, procedural/familias/estante/composicoes.js, procedural/familias/estante/derivar.js, procedural/familias/estante/extensao.js, procedural/familias/estante/familia.json, procedural/familias/estante/index.js]
 * camada: rapido
 * teto: 20
 * origem: fatia 3 do plano de armário, estante e cadeira, 2026-12-25
 * prova: procedural/familias/estante/estante.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { exportarGltf } from '../../../modulos/exportador-gltf/src/index.js';
import { chamar, conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import * as MODERNA from '../../../tools/fixtures/armario-estante-e-cadeira/estante-moderna.receita.js';
import * as PAES from '../../../tools/fixtures/armario-estante-e-cadeira/estante-paes.receita.js';
import { volume } from '../estofado/formas.js';
import { criarRegistroDeFamilias } from '../index.js';
import { facesQueSeAtravessam } from '../tecido/queda.js';
import { alturasDosNiveis, estante } from './estante.js';
import { ESTANTE } from './index.js';

/* a linha de base do banco de provas `armario-estante-e-cadeira-2026-12-25`: largura, altura, profundidade e triângulos do móvel do
   jogo, e o alto de cada nível lido do .glb dele */
const DO_JOGO = {
  estante: [[1200, 1900, 350], 120, [105, 465, 825, 1185, 1545]],
  'estante-moderna': [[1200, 1900, 350], 120, [135, 595, 1055, 1515]],
  'estante-de-garrafas': [[1600, 2000, 400], 96, [150, 620, 1090, 1560]],
  'estante-de-lencois': [[1600, 2000, 500], 96, [175, 645, 1115, 1585]],
  'estante-de-paes': [[1600, 1800, 450], 188, [350, 730, 1090, 1410]],
  prateleira: [[1600, 2000, 400], 200, [120, 480, 840, 1200, 1560]],
  'prateleira-baixa': [[1200, 1400, 350], 108, [200, 600, 1000]],
  'prateleira-de-conservas': [[1500, 1850, 380], 84, [95, 595, 1015, 1435]],
  'prateleira-de-metal': [[1500, 2000, 500], 96, [150, 710, 1270, 1830]],
};
const PERFIS = Object.keys(ESTANTE.contrato.perfis);
const completos = (extra) => conferirParametros(ESTANTE.contrato, extra);
const limites = (V) => [0, 1, 2].map((e) => { const v = V.map((q) => q[e]); return [Math.min(...v), Math.max(...v)]; });

function conferirPartes(p, rotulo) {
  const partes = estante(p); const caixas = partes.map((q) => limites(q.vertices));
  expect(new Set(partes.map((q) => q.nome)).size, rotulo).toBe(partes.length);
  for (const q of partes) {
    const arestas = new Set(q.faces.flatMap(([a, b, c]) => [`${a}>${b}`, `${b}>${c}`, `${c}>${a}`]));
    expect(arestas.size, `${rotulo} ${q.nome}`).toBe(3 * q.faces.length); expect([...arestas].every((a) => arestas.has(a.split('>').reverse().join('>'))), `${rotulo} ${q.nome}`).toBe(true);
    expect(volume(q), `${rotulo} ${q.nome}`).toBeGreaterThan(0); expect(facesQueSeAtravessam(q), `${rotulo} ${q.nome}`).toEqual([]);
  }
  /* as partes são caixas convexas: duas só se atravessam quando as caixas delas têm volume em comum */
  const comuns = [];
  for (let i = 0; i < partes.length; i += 1) for (let j = i + 1; j < partes.length; j += 1) {
    if (caixas[i].every(([a, b], e) => Math.min(b, caixas[j][e][1]) - Math.max(a, caixas[j][e][0]) > 1e-6)) comuns.push(`${partes[i].nome}+${partes[j].nome}`);
  }
  expect(comuns, rotulo).toEqual([]);
  /* nada flutua: do chão, de caixa encostada em caixa, chega-se a todas as partes */
  const ligadas = new Set(caixas.flatMap((c, i) => (Math.abs(c[1][0]) < 1e-6 ? [i] : [])));
  for (const i of ligadas) caixas.forEach((c, j) => { if (c.every(([a, b], e) => a <= caixas[i][e][1] + 1e-6 && b >= caixas[i][e][0] - 1e-6)) ligadas.add(j); });
  expect(partes.filter((_, i) => !ligadas.has(i)).map((q) => q.nome), rotulo).toEqual([]);
  expect(Math.min(...caixas.map((c) => c[1][0])), rotulo).toBeCloseTo(0, 6);
}

describe('a família estante', () => {
  it.each(Object.entries(DO_JOGO))('%s tem a medida, o peso e a altura dos níveis da peça do jogo', (perfil, [medida, triangulos, alturas]) => {
    const p = completos({ perfil }); const partes = estante(p);
    limites(partes.flatMap((q) => q.vertices)).forEach(([a, b], e) => expect(Math.abs(b - a - medida[e])).toBeLessThan(5));
    expect(partes.reduce((s, q) => s + q.faces.length, 0)).toBeLessThanOrEqual(1.1 * triangulos);
    expect(alturasDosNiveis(p)).toEqual(alturas);
    expect(partes.filter((q) => /^nivel/.test(q.nome)).map((q) => limites(q.vertices)[1][1])).toEqual(alturas);
  });

  it.each(PERFIS)('%s: cada parte é fechada, virada para fora, não atravessa outra e nada flutua', (perfil) => { conferirPartes(completos({ perfil }), perfil); });

  it('cada apoio, base e borda, com fundo, topo e oito níveis, constrói sem partes soltas e com composição', () => {
    for (const apoio of ['laterais', 'montantes']) for (const base of ['nenhuma', 'rodape', 'fechada']) for (const borda of ['nenhuma', 'trilho', 'ripa-na-frente', 'ripa-em-cima']) {
      const pedido = { apoio, base, borda, niveis: 8, altura: 2600, passo: 280, recuoDaLateral: 0, ligacoes: apoio === 'montantes' ? 1 : 0 };
      const chamada = chamar(ESTANTE, 'peca', pedido); expect(ESTANTE.composicoes.map((c) => c.id)).toContain(chamada.composicao);
      conferirPartes(completos(pedido), `${apoio} ${base} ${borda}`);
    }
  });

  it('na receita, cada parte sai com o nome do jogo, a caixa e o material dela, e o .glb repete os bytes', () => {
    const { registroOperacoes } = criarRegistroDeFamilias({ familias: [ESTANTE] });
    for (const [R, perfil, nomes] of [[PAES, 'estante-de-paes', ['ladoEsq', 'ladoDir', 'testeira', 'costas', 'armario', 'bandeja0', 'ripa0', 'bandeja1', 'ripa1', 'bandeja2', 'ripa2', 'bandeja3', 'ripa3']], [MODERNA, 'estante-moderna', ['pe00', 'pe01', 'liga0', 'pe10', 'pe11', 'liga1', 'tabua0', 'tabua1', 'tabua2', 'tabua3']]]) {
      const gerar = () => {
        const { neutro } = executarReceita({ PASSOS: R.PASSOS, MATERIAIS: R.MATERIAIS, PARAMS: {}, TOPO: {}, ALIASES: [] }, { registroOperacoes });
        return { neutro, glb: exportarGltf({ nome: perfil, neutro, materiais: R.MATERIAIS }) };
      };
      const { neutro, glb } = gerar(); expect(neutro.orfaos ?? []).toEqual([]);
      const F = [...neutro.F.values()]; const partes = estante(completos({ perfil }));
      expect(partes).toHaveLength(nomes.length);
      partes.forEach((q, i) => {
        const faces = F.filter((f) => f.parte === nomes[i]); expect(faces, nomes[i]).toHaveLength(q.faces.length);
        const V = faces.flatMap((f) => f.vs.map((v) => neutro.V.get(v)));
        limites(V).forEach(([a, b], e) => { const [x, y] = limites(q.vertices)[e]; expect(a * 1000, nomes[i]).toBeCloseTo(x, 6); expect(b * 1000, nomes[i]).toBeCloseTo(y, 6); });
      });
      expect(F.filter((f) => !f.parte)).toEqual([]);
      expect(gerar().glb.glb).toEqual(glb.glb);
    }
  });

  it('recusa dizendo a restrição e o valor que serve', () => {
    const recusa = (parametros) => { try { chamar(ESTANTE, 'peca', parametros); } catch (e) { return e; } return null; };
    const casos = [
      [{ ligacoes: 1 }, 'ligacoes-so-com-montantes'], [{ niveis: 8 }, 'niveis-cabem-na-altura'], [{ perfil: 'prateleira', recuoDoNivel: 0 }, 'trilho-cabe-na-frente'],
      [{ perfil: 'estante', recuoDaBase: 0 }, 'base-atras-do-nivel'], [{ perfil: 'prateleira-baixa', recuoPorNivel: 150, profundidade: 300 }, 'nivel-com-profundidade'],
      [{ passo: 120, espessuraDoNivel: 60, niveis: 2 }, null], [{ passo: 120, espessuraDoNivel: 60, borda: 'ripa-em-cima', alturaDaBorda: 60 }, 'passo-livra-a-borda'],
    ];
    for (const [pedido, id] of casos) expect(recusa(pedido)?.restricao ?? null, JSON.stringify(pedido)).toBe(id);
    expect(recusa({ niveis: 8 }).servem.niveis).toBe(5);
  });
});
