/* A família `cama`: as peças do jogo refeitas por perfil, com medida, triângulos, malha, o colchão escondido pela coberta, o apoio dos
 * travesseiros, pedido recusado e o .glb.
 * ---
 * defeito: peça fora da medida ou pesada demais, corpo aberto ou que se atravessa, travesseiro com um lado no ar, colchão aparecendo através da coberta ou coberta através da faixa,
 *   parte sem nome ou trocada, ou pedido impossível que constrói em vez de recusar
 * escopo: [procedural/familias/cama/cama.js, procedural/familias/cama/composicoes.js, procedural/familias/cama/derivar.js, procedural/familias/cama/extensao.js, procedural/familias/cama/familia.json, procedural/familias/cama/index.js]
 * camada: rapido
 * teto: 20
 * origem: fatia 3 do plano das famílias do jogo, 2026-12-25
 * prova: procedural/familias/cama/cama.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { exportarGltf } from '../../../modulos/exportador-gltf/src/index.js';
import { chamar, conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { criarRegistroDeFamilias } from '../index.js';
import * as CASAL from '../../../tools/fixtures/familias-do-jogo/cama-casal.receita.js';
import { assentar } from '../tecido/apoio.js';
import { facesQueSeAtravessam } from '../tecido/queda.js';
import { volume } from '../estofado/formas.js';
import { AFUNDA, cama, montarCama, partesDaCama, vaoDoColchao } from './cama.js';
import { CAMA } from './index.js';

/* a linha de base do banco de provas `familias-do-jogo-2026-12-25`: medida de fora e triângulos da peça do jogo */
const DO_JOGO = {
  'cama-casal': [[1450, 850, 1997], 752], 'cama-solteiro': [[1000, 600, 1997], 592], 'cama-casal-moderna': [[1452, 847, 2000], 920],
  'cama-moderna': [[1004, 847, 2000], 764], 'cama-de-cela': [[1900, 536, 800], 464],
};
const PERFIS = Object.keys(CAMA.contrato.perfis);
const completos = (extra) => conferirParametros(CAMA.contrato, extra);
const lados = (partes) => [0, 1, 2].map((e) => { const v = partes.flatMap((p) => p.vertices.map((q) => q[e])); return Math.max(...v) - Math.min(...v); });

/* a altura em que a vertical por (x, z) fura a malha, a mais alta */
function alturaEm({ vertices, faces }, x, z) {
  const h = [];
  for (const f of faces) {
    const [a, b, c] = f.map((k) => vertices[k]); const d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (Math.abs(d) < 1e-6) continue;
    const s = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / d; const t = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / d;
    if (s >= -1e-9 && t >= -1e-9 && s + t <= 1 + 1e-9) h.push(a[1] + s * (b[1] - a[1]) + t * (c[1] - a[1]));
  }
  return h.length ? Math.max(...h) : null;
}
/* a distância do ponto à malha pela direção, ou infinito */
function ate({ vertices, faces }, de, dir) {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let perto = Infinity;
  for (const f of faces) {
    const [a, b, c] = f.map((k) => vertices[k]); const [e1, e2] = [sub(b, a), sub(c, a)]; const q = cruz(dir, e2); const det = dot(e1, q); if (Math.abs(det) < 1e-9) continue;
    const s = sub(de, a); const u = dot(s, q) / det; const r = cruz(s, e1); const v = dot(dir, r) / det; if (u < -1e-9 || v < -1e-9 || u + v > 1 + 1e-9) continue;
    const t = dot(e2, r) / det; if (t >= 0 && t < perto) perto = t;
  }
  return perto;
}
const passos = (de, ate, n) => Array.from({ length: n + 1 }, (_, i) => de + (ate - de) * i / n);
/* as camas em z, sem o giro da de cela, para medir na vertical com o comprimento em z */
const emZ = (perfil, extra = {}) => { const p = completos({ perfil, ...extra, eixo: 'z' }); return [p, cama(p), Object.fromEntries(cama(p).map((q) => [q.nome, q]))]; };

describe('a família cama', () => {
  it.each(Object.entries(DO_JOGO))('%s tem a medida e o peso da peça do jogo', (perfil, [medida, triangulos]) => {
    const partes = cama(completos({ perfil }));
    lados(partes).forEach((v, e) => expect(Math.abs(v - medida[e]), `eixo ${e}`).toBeLessThan(5)); expect(partes.reduce((s, p) => s + p.faces.length, 0)).toBeLessThanOrEqual(1.1 * triangulos);
  });

  it.each(PERFIS)('%s: cada parte é fechada, virada para fora, não se atravessa e a cama está no chão', (perfil) => {
    const p = completos({ perfil }); const partes = cama(p); expect(partes.map((q) => q.nome)).toEqual(partesDaCama(p));
    expect(Math.min(...partes.flatMap((q) => q.vertices.map((v) => v[1])))).toBeCloseTo(0, 6);
    for (const q of partes) {
      const arestas = new Set(q.faces.flatMap(([a, b, c]) => [`${a}>${b}`, `${b}>${c}`, `${c}>${a}`]));
      expect(arestas.size, q.nome).toBe(3 * q.faces.length); expect([...arestas].every((a) => arestas.has(a.split('>').reverse().join('>'))), q.nome).toBe(true);
      expect(volume(q), q.nome).toBeGreaterThan(0); expect(facesQueSeAtravessam(q), q.nome).toEqual([]);
    }
  });

  it.each(PERFIS)('%s: cada travesseiro encosta no colchão com a base inteira', (perfil) => {
    const [, partes, por] = emZ(perfil);
    for (const t of partes.filter((q) => q.nome.startsWith('travesseiro'))) {
      expect(Math.abs(assentar({ ...t, vertices: t.vertices.map(([x, y, z]) => [x, y + AFUNDA, z]) }, [por.colchao]).andou[1]), t.nome).toBeLessThan(0.5);
      const base = Math.min(...t.vertices.map((v) => v[1])); const assento = t.vertices.filter((v) => v[1] < base + 0.5); expect(assento.length).toBeGreaterThanOrEqual(8);
      for (const [x, y, z] of assento) expect(y - alturaEm(por.colchao, x, z), t.nome).toBeLessThan(0.5);
    }
  });

  it.each(PERFIS.filter((n) => n !== 'cama-de-cela'))('%s: o colchão não aparece através da coberta, nem a coberta através da faixa', (perfil) => {
    const [p, , por] = emZ(perfil); const h = p.largura / 2; const meia = h - p.folgaDoColchao; const C = p.comprimento; const fim = vaoDoColchao(p)[1];
    const y0 = p.alturaDoColchao - p.caimentoDaCoberta + 1; const y1 = p.alturaDoColchao;
    /* os raios que vêm de fora: de cima, dos dois lados e do pé, sobre a área entre `de` e `ate` do comprimento */
    const raios = (de, ate_, comPe, chao = y0) => [
      ...passos(2 - meia, meia - 2, 24).flatMap((x) => passos(de, ate_, 24).map((z) => [[x, 2000, z], [0, -1, 0]])),
      ...passos(chao, y1, 8).flatMap((y) => passos(de, ate_, 24).flatMap((z) => [-1, 1].map((l) => [[l * (h + 100), y, z], [-l, 0, 0]]))),
      ...(comPe ? passos(y0, y1, 8).flatMap((y) => passos(2 - meia, meia - 2, 24).map((x) => [[x, y, C + 100], [0, 0, -1]])) : []),
    ];
    const escondida = (fora, dentro, lista) => {
      let cobertos = 0;
      for (const [de, dir] of lista) { const d = ate(dentro, de, dir); if (d === Infinity) continue; expect(ate(fora, de, dir), `${de.map(Math.round)}`).toBeLessThan(d); cobertos += 1; }
      expect(cobertos).toBeGreaterThan(100);
    };
    escondida(por.coberta, por.colchao, raios(p.inicioDaCoberta + 80, fim - 2, true));
    const faixa = por.dobra ?? por.manta; if (!faixa) return;
    const z = faixa.vertices.map((v) => v[2]); const [a, b] = [Math.min(...z), Math.max(...z)];
    escondida(faixa, por.coberta, raios(Math.max(a + 0.22 * (b - a), p.inicioDaCoberta + 80), b - 0.22 * (b - a), false, Math.min(...faixa.vertices.map((v) => v[1])) + 1));
  });

  it('a coberta dobrada da cela são dois gomos pousados, e a cela corre em x com a parede em z = 0', () => {
    const [, , por] = emZ('cama-de-cela');
    for (const [de, sobre] of [[por.manta, por.colchao], [por.mantaDobra, por.manta]]) {
      const andou = assentar(de, [sobre]).andou[1]; expect(andou).toBeGreaterThanOrEqual(0); expect(andou).toBeLessThan(10);
    }
    const girada = cama(completos({ perfil: 'cama-de-cela' })); const aba = girada.find((q) => q.nome === 'aba');
    expect(Math.min(...aba.vertices.map((v) => v[2]))).toBeCloseTo(0, 6); expect(Math.max(...aba.vertices.map((v) => v[2]))).toBeCloseTo(20, 6);
    /* a cabeça fica em -x */
    expect(Math.max(...girada.find((q) => q.nome === 'travesseiro').vertices.map((v) => v[0]))).toBeLessThan(0);
  });

  it('a mesma entrada dá os mesmos bytes', () => {
    const p = completos({ perfil: 'cama-casal' }); expect(JSON.stringify(montarCama(p))).toBe(JSON.stringify(montarCama(p)));
  });

  it('na receita, cada parte sai com o nome e a caixa dela, e o .glb leva as partes', () => {
    const { neutro } = executarReceita({ PASSOS: CASAL.PASSOS, MATERIAIS: CASAL.MATERIAIS, PARAMS: {}, TOPO: {}, ALIASES: [] }, { registroOperacoes: criarRegistroDeFamilias({ familias: [CAMA] }).registroOperacoes }); expect(neutro.orfaos ?? []).toEqual([]);
    const F = [...neutro.F.values()];
    for (const q of cama(completos({ perfil: 'cama-casal' }))) {
      const V = F.filter((f) => f.parte === q.nome).flatMap((f) => f.vs.map((v) => neutro.V.get(v))); expect(F.filter((f) => f.parte === q.nome), q.nome).toHaveLength(q.faces.length);
      for (let e = 0; e < 3; e += 1) expect(Math.max(...V.map((v) => v[e])) * 1000, q.nome).toBeCloseTo(Math.max(...q.vertices.map((v) => v[e])), 6);
    }
    const { json } = exportarGltf({ nome: 'cama', neutro, materiais: CASAL.MATERIAIS }); expect(json.nodes.map((n) => n.name)).toEqual(expect.arrayContaining(['coberta', 'dobra', 'travesseiroEsq']));
  });

  it('recusa dizendo a restrição: travesseiro que não cabe, coberta abaixo do estrado, coberta sob o travesseiro, colchão fino', () => {
    const recusa = (parametros) => { try { chamar(CAMA, 'peca', parametros); } catch (e) { return e.restricao; } return null; };
    expect(recusa({ perfil: 'cama-solteiro', travesseiros: 2 })).toBe('travesseiros-cabem'); expect(recusa({ perfil: 'cama-solteiro', caimentoDaCoberta: 180 })).toBe('coberta-acima-do-estrado');
    expect(recusa({ inicioDaCoberta: 550, profundidadeDoTravesseiro: 500 })).toBe('coberta-depois-do-travesseiro'); expect(recusa({ perfil: 'cama-de-cela', alturaDoColchao: 420 })).toBe('colchao-com-altura');
  });
});
