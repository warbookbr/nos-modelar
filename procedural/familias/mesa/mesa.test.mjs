/* A família `mesa`: as mesas e escrivaninhas do jogo refeitas por perfil, com medida, triângulos, malha, ligação ao chão, nomes e o .glb.
 * ---
 * defeito: peça fora da medida ou pesada demais, corpo aberto ou que se atravessa, parte flutuando, sem nome ou trocada, conjunto de partes sem composição,
 *   a mesma entrada dando bytes diferentes, ou pedido que constrói forma impossível em vez de recusar
 * escopo: [procedural/familias/mesa/mesa.js, procedural/familias/mesa/composicoes.js, procedural/familias/mesa/derivar.js, procedural/familias/mesa/extensao.js, procedural/familias/mesa/familia.json, procedural/familias/mesa/index.js]
 * camada: rapido
 * teto: 20
 * origem: fatia 4 do plano das famílias do jogo, 2026-12-25
 * prova: procedural/familias/mesa/mesa.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { exportarGltf } from '../../../modulos/exportador-gltf/src/index.js';
import { chamar, conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import * as TRABALHO from '../../../tools/fixtures/familias-do-jogo/mesa-de-trabalho.receita.js';
import { criarRegistroDeFamilias } from '../index.js';
import { facesQueSeAtravessam } from '../tecido/queda.js';
import { volume } from '../estofado/formas.js';
import { COMPOSICOES, combinacoes, idDaMesa } from './composicoes.js';
import { MESA } from './index.js';
import { mesa } from './mesa.js';

/* a linha de base do banco de provas `familias-do-jogo-2026-12-25`: largura, altura, profundidade e triângulos do móvel do jogo */
const DO_JOGO = {
  'mesa-de-jantar': [[1400, 750, 800], 268], 'mesa-de-jantar-moderna': [[1400, 750, 800], 116], 'mesa-de-centro-redonda': [[760, 380, 752], 288],
  'mesa-de-reuniao': [[1200, 745, 760], 60], 'mesa-quadrada': [[700, 750, 700], 100], 'mesa-quadrada-escura': [[980, 720, 980], 460],
  'mesa-alta': [[700, 995, 700], 192], 'mesa-baixa': [[1000, 400, 550], 128], 'mesa-de-trabalho': [[1800, 900, 700], 128],
  escrivaninha: [[1200, 750, 600], 292], 'escrivaninha-moderna': [[1200, 730, 600], 132],
};
const PERFIS = Object.keys(MESA.contrato.perfis);
const completos = (extra) => conferirParametros(MESA.contrato, extra);
const limites = (V) => [0, 1, 2].map((e) => { const v = V.map((q) => q[e]); return [Math.min(...v), Math.max(...v)]; });
const juntas = (a, b) => ({ vertices: [...a.vertices, ...b.vertices], faces: [...a.faces, ...b.faces.map((f) => f.map((v) => v + a.vertices.length))] });

function conferirPartes(p, rotulo) {
  const partes = mesa(p); const caixas = partes.map((q) => limites(q.vertices));
  for (const q of partes) {
    const arestas = new Set(q.faces.flatMap(([a, b, c]) => [`${a}>${b}`, `${b}>${c}`, `${c}>${a}`]));
    expect(arestas.size, `${rotulo} ${q.nome}`).toBe(3 * q.faces.length); expect([...arestas].every((a) => arestas.has(a.split('>').reverse().join('>'))), `${rotulo} ${q.nome}`).toBe(true);
    expect(volume(q), `${rotulo} ${q.nome}`).toBeGreaterThan(0); expect(facesQueSeAtravessam(q), `${rotulo} ${q.nome}`).toEqual([]);
  }
  for (let i = 0; i < partes.length; i += 1) for (let j = i + 1; j < partes.length; j += 1) expect(facesQueSeAtravessam(juntas(partes[i], partes[j])), `${rotulo} ${partes[i].nome}+${partes[j].nome}`).toEqual([]);
  /* nada flutua: do chão, de caixa encostada em caixa, chega-se a todas as partes */
  const ligadas = new Set(caixas.flatMap((c, i) => (Math.abs(c[1][0]) < 1e-6 ? [i] : [])));
  for (const i of ligadas) caixas.forEach((c, j) => { if (c.every(([a, b], e) => a <= caixas[i][e][1] + 1e-6 && b >= caixas[i][e][0] - 1e-6)) ligadas.add(j); });
  expect(partes.filter((_, i) => !ligadas.has(i)).map((q) => q.nome), rotulo).toEqual([]);
  expect(Math.min(...caixas.map((c) => c[1][0])), rotulo).toBeCloseTo(0, 6);
}

describe('a família mesa', () => {
  it.each(Object.entries(DO_JOGO))('%s tem a medida e o peso da peça do jogo', (perfil, [medida, triangulos]) => {
    const partes = mesa(completos({ perfil }));
    limites(partes.flatMap((p) => p.vertices)).forEach(([a, b], e) => expect(Math.abs(b - a - medida[e])).toBeLessThan(5));
    expect(partes.reduce((s, p) => s + p.faces.length, 0)).toBeLessThanOrEqual(1.1 * triangulos);
  });

  it.each(PERFIS)('%s: cada parte é fechada, virada para fora, não atravessa outra e nada flutua', (perfil) => { conferirPartes(completos({ perfil }), perfil); });

  it('cada conjunto de partes tem uma composição, e os das gavetas e das travessas se constroem sem sobras', () => {
    const ids = combinacoes().map(idDaMesa); expect(new Set(ids).size).toBe(ids.length); expect(COMPOSICOES.map((c) => c.id)).toEqual(ids);
    for (const c of combinacoes()) conferirPartes(c.redondo ? { ...c, profundidade: c.largura } : c, idDaMesa(c));
  });

  it('na receita, cada parte sai com o nome do jogo e a caixa dela, e o .glb repete os bytes', () => {
    const { registroOperacoes } = criarRegistroDeFamilias({ familias: [MESA] });
    const gerar = () => {
      const { neutro } = executarReceita({ PASSOS: TRABALHO.PASSOS, MATERIAIS: TRABALHO.MATERIAIS, PARAMS: {}, TOPO: {}, ALIASES: [] }, { registroOperacoes });
      return { neutro, glb: exportarGltf({ nome: 'mesa', neutro, materiais: TRABALHO.MATERIAIS }) };
    };
    const { neutro, glb } = gerar(); expect(neutro.orfaos ?? []).toEqual([]);
    const F = [...neutro.F.values()]; const nomes = { peEsqTras: 'pe0', peDirTras: 'pe1', peEsqFrente: 'pe2', peDirFrente: 'pe3', travessaEsq: 'travaE', travessaDir: 'travaD', prateleira: 'chapa' };
    for (const q of mesa(completos({ perfil: 'mesa-de-trabalho' }))) {
      const nome = nomes[q.nome] ?? q.nome; const faces = F.filter((f) => f.parte === nome); expect(faces, nome).toHaveLength(q.faces.length);
      const V = faces.flatMap((f) => f.vs.map((v) => neutro.V.get(v)));
      limites(V).forEach(([a, b], e) => { const [x, y] = limites(q.vertices)[e]; expect(a * 1000, nome).toBeCloseTo(x, 6); expect(b * 1000, nome).toBeCloseTo(y, 6); });
    }
    expect(gerar().glb.glb).toEqual(glb.glb);
  });

  it('recusa dizendo a restrição: tampo redondo sobre pés, saia sem perna, gaveteiro sem vão, gaveta na frente do tampo, redondo achatado', () => {
    const recusa = (parametros) => { try { chamar(MESA, 'peca', parametros); } catch (e) { return e.restricao; } return null; };
    expect(recusa({ redondo: 1, largura: 1000, profundidade: 1000 })).toBe('redondo-so-com-coluna'); expect(recusa({ saia: 200, altura: 300 })).toBe('apoio-com-altura');
    expect(recusa({ perfil: 'escrivaninha', largura: 700 })).toBe('vao-das-pernas'); expect(recusa({ perfil: 'escrivaninha', recuoDaFrente: 0 })).toBe('frente-do-gaveteiro');
    expect(recusa({ perfil: 'mesa-alta', profundidade: 500 })).not.toBeNull(); expect(recusa({ perfil: 'mesa-alta' })).toBeNull();
  });
});
