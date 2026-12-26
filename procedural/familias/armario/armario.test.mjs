/* A família `armario`: as peças do jogo refeitas por perfil, com medida, triângulos, malha, apoio, pedido errado recusado, extremos e o .glb.
 * ---
 * defeito: peça fora da medida ou pesada demais, frente aberta, parte que entra em outra ou flutua, porta ou gaveta sem nome próprio, contrato que aceita um
 *   extremo que constrói forma impossível, ou duas gerações com bytes diferentes
 * escopo: [procedural/familias/armario/armario.js, procedural/familias/armario/composicoes.js, procedural/familias/armario/derivar.js, procedural/familias/armario/extensao.js, procedural/familias/armario/familia.json, procedural/familias/armario/index.js]
 * camada: rapido
 * teto: 20
 * origem: fatia 2 do plano de armário, estante e cadeira, 2026-12-25
 * prova: procedural/familias/armario/armario.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { exportarGltf } from '../../../modulos/exportador-gltf/src/index.js';
import { chamar, conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import * as ARMARIOS from '../../../tools/fixtures/armario-estante-e-cadeira/armarios.receita.js';
import { criarRegistroDeFamilias } from '../index.js';
import { volume } from '../estofado/formas.js';
import { facesQueSeAtravessam } from '../tecido/queda.js';
import { armario } from './armario.js';
import { PARTES_NO_MAXIMO } from './composicoes.js';
import { ARMARIO } from './index.js';

/* a linha de base do banco de provas: medida de fora e triângulos do móvel da peça do jogo. No `rack-moderno` a base, que a linha de base deixou de fora
   junto com o pé do abajur de outra peça, entra na medida: 445 mm do chão ao tampo e 72 triângulos */
const DO_JOGO = {
  'armario-alto': [[1350, 700, 348], 60], armarios: [[1800, 1900, 500], 372], 'armario-remedios': [[900, 1900, 394], 132], arquivo: [[1000, 1400, 400], 472],
  'arquivo-moderno': [[1000, 1400, 400], 120], criado: [[400, 500, 400], 228], 'criado-hospital': [[470, 766, 454], 316], 'criado-moderno': [[440, 460, 386], 68],
  'gavetas-cofre': [[1600, 1800, 450], 780], 'gavetas-frias': [[2400, 2000, 900], 540], 'gaveteiro-parafusos': [[1400, 1850, 400], 1044],
  'guarda-roupa': [[1800, 2000, 600], 536], 'guarda-roupa-pequeno': [[1400, 2000, 550], 424], 'guarda-roupa-moderno': [[1400, 2000, 550], 84],
  sapateira: [[950, 1000, 350], 228], 'rack-moderno': [[1150, 445, 400], 72], 'aparador-moderno': [[1400, 790, 380], 108], 'estante-executiva': [[1400, 2100, 400], 108],
};
const PERFIS = Object.keys(ARMARIO.contrato.perfis);
const completos = (extra) => conferirParametros(ARMARIO.contrato, extra);
const limites = (q) => [0, 1, 2].map((e) => { const v = q.vertices.map((p) => p[e]); return [Math.min(...v), Math.max(...v)]; });
const cruza = (a, b, folga) => a.every(([x0, x1], e) => Math.min(x1, b[e][1]) - Math.max(x0, b[e][0]) > folga);
const recusa = (parametros) => { try { chamar(ARMARIO, 'peca', parametros); } catch (e) { return e.restricao; } return null; };

/* cada parte fechada e de volume positivo, nenhuma entra em outra, nada flutua, o móvel se apoia no chão e tem a medida pedida */
function conferirForma(p, rotulo) {
  const partes = armario(p); const L = partes.map(limites);
  expect(new Set(partes.map((q) => q.nome)).size, rotulo).toBe(partes.length); expect(partes.length, rotulo).toBeLessThanOrEqual(PARTES_NO_MAXIMO);
  [p.largura, p.altura, p.profundidade].forEach((m, e) => expect(Math.abs(Math.max(...L.map((l) => l[e][1])) - Math.min(...L.map((l) => l[e][0])) - m), `${rotulo}: eixo ${e}`).toBeLessThan(5));
  expect(Math.min(...L.map((l) => l[1][0])), rotulo).toBe(0);
  partes.forEach((q, i) => {
    const arestas = new Set(q.faces.flatMap(([a, b, c]) => [`${a}>${b}`, `${b}>${c}`, `${c}>${a}`]));
    expect(arestas.size, q.nome).toBe(3 * q.faces.length); expect([...arestas].every((a) => arestas.has(a.split('>').reverse().join('>'))), q.nome).toBe(true);
    expect(volume(q), `${rotulo}: ${q.nome}`).toBeGreaterThan(0); expect(facesQueSeAtravessam(q), `${rotulo}: ${q.nome}`).toEqual([]);
    for (let j = i + 1; j < partes.length; j += 1) if (cruza(L[i], L[j], 1e-6)) expect.fail(`${rotulo}: ${q.nome} entra em ${partes[j].nome}`);
  });
  const presas = new Set(partes.map((_, i) => i).filter((i) => L[i][1][0] === 0));
  for (let n = 0; n !== presas.size;) { n = presas.size; partes.forEach((_, i) => { if (!presas.has(i) && [...presas].some((j) => cruza(L[i], L[j], -1e-6))) presas.add(i); }); }
  expect(partes.filter((_, i) => !presas.has(i)).map((q) => q.nome), rotulo).toEqual([]);
  return partes;
}

describe('a família armario', () => {
  it.each(Object.entries(DO_JOGO))('%s tem a medida da peça do jogo e não pesa mais que 110% dela', (perfil, [medida, triangulos]) => {
    const partes = armario(completos({ perfil })); const V = { vertices: partes.flatMap((q) => q.vertices) };
    limites(V).forEach(([a, b], e) => expect(Math.abs(b - a - medida[e])).toBeLessThanOrEqual(5)); expect(partes.reduce((s, q) => s + q.faces.length, 0)).toBeLessThanOrEqual(1.1 * triangulos);
  });

  it.each(PERFIS)('%s: partes fechadas, sem uma entrar na outra, sem flutuar, apoiadas no chão', (perfil) => { conferirForma(completos({ perfil }), perfil); });

  it('o armário de oito portas tem oito portas, cada uma parte própria com o seu puxador, e o gaveteiro tem 42 gavetas', () => {
    const nomes = (perfil, padrao) => armario(completos({ perfil })).map((q) => q.nome).filter((n) => padrao.test(n));
    expect(nomes('armario-de-oito-portas', /^porta\d/)).toHaveLength(8); expect(nomes('armario-de-oito-portas', /^puxadorPorta/)).toHaveLength(8);
    expect(nomes('gaveteiro-parafusos', /^gaveta\d/)).toHaveLength(42);
  });

  it('cada parâmetro nos dois extremos da faixa e em cada opção constrói a forma na medida ou é recusado por restrição declarada', () => {
    let construidos = 0; const ids = new Set(ARMARIO.contrato.restricoes.map((r) => r.id));
    for (const perfil of ['armario-remedios', 'gaveteiro-parafusos', 'guarda-roupa', 'guarda-roupa-moderno', 'armarios', 'criado-moderno']) {
      for (const [nome, q] of Object.entries(ARMARIO.contrato.parametros)) {
        for (const valor of q.tipo === 'escolha' ? q.opcoes : [q.minimo, q.maximo]) {
          let p; try { p = completos({ perfil, [nome]: valor }); } catch (e) { expect(ids.has(e.restricao), e.message).toBe(true); continue; }
          conferirForma(p, `${perfil} ${nome}=${valor}`); construidos += 1;
        }
      }
    }
    expect(construidos).toBeGreaterThan(150);
  });

  it('recusa o pedido errado dizendo a restrição e o valor que serve', () => {
    expect(recusa({ largura: 300, colunas1: 6 })).toBe('frentes-com-largura-1'); expect(recusa({ altura: 600, linhas1: 8, tipo1: 'gavetas' })).toBe('frentes-com-altura-1');
    expect(recusa({ tipo2: 'aberta', altura1: 1700 })).toBe('sobra-da-segunda'); expect(recusa({ tipo1: 'aberta' })).toBe('sem-coluna-1');
    expect(recusa({ porta: 'correr' })).toBe('moldura-sem-margem-lateral'); expect(recusa({ puxador: 'nenhum', espessuraDoTampo: 0 })).toBe('profundidade-sem-puxador');
    expect(recusa({ profundidade: 300, espessuraDaFrente: 250 })).toBe('corpo-inteiro-ou-nenhum');
    expect(() => chamar(ARMARIO, 'peca', { largura: 300, colunas1: 6 })).toThrow(/colunas1 4/);
  });

  it('na receita, cada parte sai com o nome e o material do jogo, e a mesma entrada dá os mesmos bytes', () => {
    const { registroOperacoes } = criarRegistroDeFamilias({ familias: [ARMARIO] });
    const gerar = () => {
      const { neutro } = executarReceita({ PASSOS: ARMARIOS.PASSOS, MATERIAIS: ARMARIOS.MATERIAIS, PARAMS: {}, TOPO: {}, ALIASES: [] }, { registroOperacoes });
      return { neutro, ...exportarGltf({ nome: 'armarios', neutro, materiais: ARMARIOS.MATERIAIS }) };
    };
    const um = gerar(); expect(um.neutro.orfaos ?? []).toEqual([]);
    expect([...um.neutro.F.values()].filter((f) => !f.parte)).toEqual([]);
    const material = (nome) => um.json.materials[um.json.meshes[um.json.nodes.find((n) => n.name === nome).mesh].primitives[0].material].name;
    expect([material('corpo'), material('porta0'), material('fresta50'), material('puxador5')]).toEqual(['cela', 'tecido-azul', 'metal-escuro', 'metal-claro']);
    const bytes = (r) => Buffer.from(r.bytes); expect(bytes(gerar()).equals(bytes(um))).toBe(true);
  });
});
