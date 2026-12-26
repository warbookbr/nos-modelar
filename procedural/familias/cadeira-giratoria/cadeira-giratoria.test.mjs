/* A família `cadeira-giratoria`: as cadeiras de coluna do jogo refeitas por perfil, com medida, triângulos, malha, apoio e ligação.
 * ---
 * defeito: peça fora da medida ou pesada demais, corpo aberto ou que se atravessa, roda no ar, encosto, braço ou aro soltos, parte sem nome
 *   ou trocada, segundo tom em face errada, ou extremo que constrói forma impossível em vez de recusar
 * escopo: [procedural/familias/cadeira-giratoria/formas.js, procedural/familias/cadeira-giratoria/cadeira-giratoria.js, procedural/familias/cadeira-giratoria/composicoes.js, procedural/familias/cadeira-giratoria/derivar.js, procedural/familias/cadeira-giratoria/extensao.js, procedural/familias/cadeira-giratoria/familia.json, procedural/familias/cadeira-giratoria/index.js]
 * camada: rapido
 * teto: 20
 * origem: fatia 4 do plano de armário, estante e cadeira, 2026-12-25
 * prova: procedural/familias/cadeira-giratoria/cadeira-giratoria.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { exportarGltf } from '../../../modulos/exportador-gltf/src/index.js';
import { chamar, conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { receitaDaCadeira } from '../../../tools/fixtures/armario-estante-e-cadeira/cadeira-giratoria-do-jogo.js';
import { facesQueSeAtravessam } from '../tecido/queda.js';
import { volume } from '../estofado/formas.js';
import { criarRegistroDeFamilias } from '../index.js';
import { cadeiraGiratoria, partesDaCadeira } from './cadeira-giratoria.js';
import { CADEIRA_GIRATORIA } from './index.js';

/* a linha de base do banco de provas `armario-estante-e-cadeira-2026-12-25`: medida de fora e triângulos da peça do jogo */
const DO_JOGO = {
  'cadeira-escritorio': [[391, 898, 398], 744], 'cadeira-giratoria': [[459, 943, 447], 1008],
  'cadeira-executiva': [[459, 1123, 447], 1008], banqueta: [[343, 620, 352], 468],
};
const PERFIS = Object.keys(CADEIRA_GIRATORIA.contrato.perfis);
const completos = (extra) => conferirParametros(CADEIRA_GIRATORIA.contrato, extra);
const lados = (partes) => [0, 1, 2].map((e) => { const v = partes.flatMap((p) => p.vertices.map((q) => q[e])); return Math.max(...v) - Math.min(...v); });
/* só as faces que chegam à caixa comum das duas partes, para a conta não crescer com a peça */
const caixaDe = (pontos) => [0, 1, 2].map((e) => [Math.min(...pontos.map((v) => v[e])), Math.max(...pontos.map((v) => v[e]))]);
const atravessa = (a, b) => {
  const [A, B] = [caixaDe(a.vertices), caixaDe(b.vertices)];
  const comum = A.map(([de, ate], e) => [Math.max(de, B[e][0]), Math.min(ate, B[e][1])]);
  if (comum.some(([de, ate]) => de > ate)) return false;
  const perto = (q) => q.faces.filter((f) => caixaDe(f.map((k) => q.vertices[k])).every(([de, ate], e) => de <= comum[e][1] && ate >= comum[e][0]));
  return facesQueSeAtravessam({ vertices: [...a.vertices, ...b.vertices], faces: [...perto(a), ...perto(b).map((f) => f.map((k) => k + a.vertices.length))] }).length > 0;
};
/* as partes que se alcançam a partir da primeira, de uma que entra na outra */
function ligadas(partes) {
  const vistas = new Set([partes[0]]);
  for (const de of vistas) for (const q of partes) if (!vistas.has(q) && atravessa(de, q)) vistas.add(q);
  return vistas;
}

describe('a família cadeira-giratoria', () => {
  it.each(Object.entries(DO_JOGO))('%s tem a medida e o peso da peça do jogo', (perfil, [medida, triangulos]) => {
    const partes = cadeiraGiratoria(completos({ perfil }));
    lados(partes).forEach((v, e) => expect(Math.abs(v - medida[e])).toBeLessThan(5)); expect(partes.reduce((s, p) => s + p.faces.length, 0)).toBeLessThanOrEqual(1.1 * triangulos);
  });

  it.each(PERFIS)('%s: cada parte é fechada e virada para fora, todas se ligam e cada roda ou disco toca o chão', (perfil) => {
    const p = completos({ perfil }); const partes = cadeiraGiratoria(p); expect(partes.map((q) => q.nome)).toEqual(partesDaCadeira(p));
    for (const q of partes) {
      const arestas = new Set(q.faces.flatMap(([a, b, c]) => [`${a}>${b}`, `${b}>${c}`, `${c}>${a}`]));
      expect(arestas.size, q.nome).toBe(3 * q.faces.length); expect([...arestas].every((a) => arestas.has(a.split('>').reverse().join('>'))), q.nome).toBe(true);
      expect(volume(q), q.nome).toBeGreaterThan(0); expect(facesQueSeAtravessam(q), q.nome).toEqual([]);
      const chao = Math.min(...q.vertices.map((v) => v[1]));
      if (/^(roda|rodinha|base)/.test(q.nome)) expect(chao, q.nome).toBeCloseTo(0, 6); else expect(chao, q.nome).toBeGreaterThan(0);
    }
    expect(partes.filter((q) => !ligadas(partes).has(q)).map((q) => q.nome)).toEqual([]);
  });

  it('o mesmo controle acusa o encosto solto', () => {
    const partes = cadeiraGiratoria(completos({ perfil: 'cadeira-giratoria' }));
    const soltas = partes.map((q) => (q.nome === 'encosto' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x, y, z - 60]) } : q));
    expect(soltas.filter((q) => !ligadas(soltas).has(q)).map((q) => q.nome)).toEqual(['encosto']);
  });

  it('na receita, cada parte sai com o nome dela, o segundo tom fica nas faces marcadas e duas gerações dão os mesmos bytes', () => {
    const { registroOperacoes } = criarRegistroDeFamilias({ familias: [CADEIRA_GIRATORIA] });
    const gerar = () => {
      const { PASSOS, MATERIAIS } = receitaDaCadeira({ perfil: 'cadeira-giratoria' }, { '': 'mod-grafite' }, 'mod-azul');
      const { neutro } = executarReceita({ PASSOS, MATERIAIS, PARAMS: {}, TOPO: {}, ALIASES: [] }, { registroOperacoes });
      return { neutro, bytes: exportarGltf({ nome: 'cadeira', neutro, materiais: MATERIAIS }).bytes };
    };
    const { neutro, bytes } = gerar(); expect(neutro.orfaos ?? []).toEqual([]); expect(Buffer.from(gerar().bytes).equals(Buffer.from(bytes))).toBe(true);
    const F = [...neutro.F.values()];
    for (const q of cadeiraGiratoria(completos({ perfil: 'cadeira-giratoria' }))) expect(F.filter((f) => f.parte === q.nome), q.nome).toHaveLength(q.faces.length);
    const azuis = (parte) => F.filter((f) => f.parte === parte && f.material === 'mod-azul').length;
    expect([azuis('assento'), azuis('encosto'), F.filter((f) => f.material === 'mod-azul').length]).toEqual([98, 42, 140]);
  });

  it('cada extremo de cada parâmetro constrói ou é recusado por restrição declarada', () => {
    const declaradas = CADEIRA_GIRATORIA.contrato.restricoes.map((r) => r.id);
    for (const perfil of PERFIS) for (const [nome, d] of Object.entries(CADEIRA_GIRATORIA.contrato.parametros)) for (const valor of d.opcoes ?? [d.minimo, d.maximo]) {
      let partes; try { partes = cadeiraGiratoria(completos({ perfil, [nome]: valor })); } catch (e) { expect(declaradas, `${perfil} ${nome}=${valor}: ${e.message}`).toContain(e.restricao); continue; }
      for (const q of partes) expect(volume(q), `${perfil} ${nome}=${valor} ${q.nome}`).toBeGreaterThan(0);
    }
  });

  it('recusa dizendo a restrição: braços no assento, encosto no assento, poste atravessando, aro alto', () => {
    const recusa = (parametros) => { try { chamar(CADEIRA_GIRATORIA, 'peca', parametros); } catch (e) { return e.restricao; } return null; };
    expect(recusa({ vaoDosBracos: 400 })).toBe('bracos-fora-do-assento'); expect(recusa({ altura: 800 })).toBe('encosto-acima-do-assento');
    expect(recusa({ fundoDoAssento: 480, avancoDoAssento: 0 })).toBe('poste-atras-do-assento-tela'); expect(recusa({ perfil: 'banqueta', alturaDoAro: 400, alturaDoAssento: 500 })).toBe('aro-abaixo-do-assento');
  });
});
