/* A família `cadeira` 1.3.0: as cadeiras do jogo refeitas por perfil, as variantes, a almofada solta, e os perfis antigos sem mudança.
 * ---
 * defeito: perfil antigo com outra geometria, cadeira do jogo fora da medida ou pesada demais, almofada aberta, flutuando ou atravessando o encosto,
 *   parte sem nome, travessa solta sem ripas nem postes, ou extremo que constrói forma impossível em vez de recusar
 * escopo: [procedural/familias/cadeira/geometria.js, procedural/familias/cadeira/composicoes.js, procedural/familias/cadeira/almofada.js, procedural/familias/cadeira/extensao.js, procedural/familias/cadeira/derivar.js, procedural/familias/cadeira/familia.json, procedural/familias/cadeira/index.js]
 * camada: rapido
 * teto: 20
 * origem: fatia 5 do plano de armário, estante e cadeira, 2026-12-25
 * prova: procedural/familias/cadeira/cadeira-do-jogo.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { chamar } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import * as ALTA from '../../../tools/fixtures/armario-estante-e-cadeira/cadeira-alta-almofadada.receita.js';
import * as CAFE from '../../../tools/fixtures/armario-estante-e-cadeira/cadeira-cafe.receita.js';
import * as PEQUENA from '../../../tools/fixtures/armario-estante-e-cadeira/cadeira-pequena.receita.js';
import * as COZINHA from '../../../tools/fixtures/armario-estante-e-cadeira/cadeira.receita.js';
import { neutroCanonico } from '../../nucleo/entrada.js';
import { sha256Hex } from '../../nucleo/sha256.js';
import { facesQueSeAtravessam } from '../tecido/queda.js';
import { geometriaDaCadeira } from './geometria.js';
import { criarRegistroDeFamilias } from '../index.js';
import { CADEIRA, CONTRATO_DA_CADEIRA } from './index.js';

/* os hashes da aprovação mecânica da versão 1.2.0: a ampliação não pode mudar a geometria destes perfis */
const DE_ANTES = {
  'cadeira-branca-de-madeira': 'ff711f346e68ca024a336a76757f57ea0fdd73d6585eb869c87e327aeeff5a66',
  'cadeira-branca-simples': '827415d084001d52cb244b4f164498f12bb4a0b3d8e984e363bd0d6b3882c046',
  'cadeira-de-madeira': 'a5aef8a83b79bbb7bba381c286a85e24f84157fa8ab33eacda68933df32dec54',
  'cadeira-rustica': '087e60c3b3677068bdda4625efb8f3b361ec8fbe8e520627be1ac6179a32b81d',
  'cadeira-trabalhada': '16b762bbcc4845077e2f25fb088695fbd66ab756cc8f71a8e7a0af3844e657fb',
};
/* a linha de base do banco de provas: medida de fora e triângulos das peças do jogo */
const DO_JOGO = { 'jp-cadeira': [COZINHA, [400, 900, 400], 440], 'jp-cadeira-cafe': [CAFE, [400, 900, 400], 496] };
const RECEITAS = { cadeira: COZINHA, 'cadeira-cafe': CAFE, 'cadeira-pequena': PEQUENA, 'cadeira-alta-almofadada': ALTA };

const registro = criarRegistroDeFamilias({ familias: [CADEIRA] });
const rodar = (parametros) => executarReceita({ get CHAMADAS_COMPOSICOES() { return [chamar(CADEIRA, 'corpo', parametros)]; } }, registro).neutro;
const daReceita = (R) => executarReceita({ PASSOS: R.PASSOS, MATERIAIS: R.MATERIAIS, PARAMS: {}, TOPO: {}, ALIASES: [] }).neutro;
const hash = (neutro) => sha256Hex(JSON.stringify(neutroCanonico(neutro)));
const triangulos = (neutro) => [...neutro.F.values()].reduce((s, f) => s + f.vs.length - 2, 0);
const recusa = (parametros) => { try { rodar(parametros); } catch (e) { return e.restricao; } return null; };
const completos = (perfil) => ({ ...Object.fromEntries(Object.entries(CONTRATO_DA_CADEIRA.parametros).map(([n, p]) => [n, p.padrao])), ...CONTRATO_DA_CADEIRA.perfis[perfil].parametros });
/* a malha de um grupo de faces em triângulos, com os vértices renumerados */
function malha(neutro, escolhe) {
  const ids = new Map(); const vertices = []; const faces = [];
  const id = (v) => { if (!ids.has(v)) ids.set(v, vertices.push(neutro.V.get(v).map((c) => c * 1000)) - 1); return ids.get(v); };
  for (const f of neutro.F.values()) if (escolhe(f)) for (let i = 1; i + 1 < f.vs.length; i += 1) faces.push([id(f.vs[0]), id(f.vs[i]), id(f.vs[i + 1])]);
  return { vertices, faces };
}
const fechada = ({ faces }) => { const m = new Map(); for (const f of faces) f.forEach((a, i) => { const k = `${a}>${f[(i + 1) % 3]}`; m.set(k, (m.get(k) ?? 0) + 1); }); return [...m].every(([k, c]) => c === 1 && m.has(k.split('>').reverse().join('>'))); };
const volume = ({ vertices, faces }) => faces.reduce((s, f) => { const [a, b, c] = f.map((k) => vertices[k]); return s + (a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6; }, 0);

describe('a ampliação não muda o que já existia', () => {
  it('os cinco perfis antigos geram a mesma geometria', () => {
    for (const [perfil, antes] of Object.entries(DE_ANTES)) expect(hash(rodar({ perfil })), perfil).toBe(antes);
  });

  it('os parâmetros novos têm padrão que não muda nada', () => {
    expect(CONTRATO_DA_CADEIRA.parametros.alturaDaAlmofada.padrao).toBe(0);
    expect(Object.keys(CONTRATO_DA_CADEIRA.parametros)).toHaveLength(24);
  });
});

describe('as cadeiras do jogo e as variantes', () => {
  it('cada peça do jogo sai na medida, com no máximo 110% dos triângulos', () => {
    for (const [nome, [R, medida, doJogo]] of Object.entries(DO_JOGO)) {
      const neutro = daReceita(R); const V = [...neutro.V.values()];
      for (let e = 0; e < 3; e += 1) expect(Math.abs((Math.max(...V.map((v) => v[e])) - Math.min(...V.map((v) => v[e]))) * 1000 - medida[e]), nome).toBeLessThanOrEqual(5);
      expect(Math.min(...V.map((v) => v[1])), nome).toBe(0);
      expect(triangulos(neutro), nome).toBeLessThanOrEqual(doJogo * 1.1);
    }
  });

  it('a madeira e a almofada são malhas fechadas, de volume positivo, sem faces se atravessando; toda face tem parte', () => {
    for (const [nome, R] of Object.entries(RECEITAS)) {
      const neutro = daReceita(R);
      expect(neutro.orfaos ?? [], nome).toEqual([]);
      expect([...neutro.F.values()].every((f) => f.parte && f.material), nome).toBe(true);
      for (const corpo of [malha(neutro, (f) => f.parte !== 'almofada'), malha(neutro, (f) => f.parte === 'almofada')]) {
        if (!corpo.faces.length) continue;
        expect(fechada(corpo), nome).toBe(true);
        expect(volume(corpo), nome).toBeGreaterThan(0);
        expect(facesQueSeAtravessam(corpo), nome).toEqual([]);
      }
    }
  });

  it('a mesma entrada dá os mesmos bytes', () => {
    for (const R of Object.values(RECEITAS)) expect(hash(daReceita(R))).toBe(hash(daReceita(R)));
  });

  it('a almofada pousa no assento e não atravessa o encosto nem passa do assento', () => {
    const faixa = (c) => [[c.centro[0] - c.larg / 2, c.centro[0] + c.larg / 2], [c.centro[1], c.centro[1] + c.alt], [c.centro[2] - c.prof / 2, c.centro[2] + c.prof / 2]];
    for (const perfil of ['cadeira-com-almofada', 'cadeira-de-cafe', 'cadeira-alta-almofadada']) {
      const p = completos(perfil); const { almofada, caixas } = geometriaDaCadeira(p); const A = faixa(almofada);
      expect(A[1][0], perfil).toBeCloseTo(p.alturaDoAssento - 6, 9);
      expect(A[1][1], perfil).toBeCloseTo(p.alturaDoAssento + p.alturaDaAlmofada, 9);
      expect(Math.max(-A[0][0], A[0][1]), perfil).toBeLessThan(p.larguraDoAssento / 2);
      expect(Math.max(-A[2][0], A[2][1]), perfil).toBeLessThan(p.profundidadeDoAssento / 2);
      for (const c of caixas.filter((q) => !q.nome.startsWith('assento'))) {
        expect(faixa(c).every(([a, b], e) => Math.min(b, A[e][1]) - Math.max(a, A[e][0]) > 0), `${perfil}: ${c.nome}`).toBe(false);
      }
    }
  });

  it('o encosto de duas tábuas não tem ripas', () => {
    const partes = new Set([...rodar({ perfil: 'cadeira-com-almofada' }).F.values()].map((f) => f.parte));
    expect([...partes].filter((n) => n.startsWith('ripa-'))).toEqual([]);
    for (const nome of ['travessa-alta', 'travessa-baixa', 'poste-esq', 'almofada']) expect(partes.has(nome)).toBe(true);
  });
});

describe('os extremos novos e as recusas', () => {
  it('assento de 340 mm constrói, com e sem almofada', () => {
    for (const alturaDaAlmofada of [0, 35, 90]) expect(rodar({ perfil: 'cadeira-pequena', alturaDaAlmofada }).orfaos ?? []).toEqual([]);
    expect(() => rodar({ perfil: 'cadeira-pequena', larguraDoAssento: 339 })).toThrow(/larguraDoAssento/);
  });

  it('travessa sem ripas nem postes e almofada baixa demais são recusadas', () => {
    expect(recusa({ perfil: 'cadeira-com-almofada', alturaDosPostes: 0 })).toBe('travessas-sem-ripas-precisam-de-postes');
    expect(recusa({ perfil: 'cadeira-de-cafe', alturaDaAlmofada: 20 })).toBe('almofada-alta-ou-nenhuma');
  });
});
