/* A família `estofado`: as peças do jogo refeitas por perfil, com medida, triângulos, malha, apoio da almofada e o .glb.
 * ---
 * defeito: peça fora da medida ou pesada demais, corpo aberto ou que se atravessa, almofada flutuando ou de costas para o encosto, parte sem nome ou trocada,
 *   estofado facetado no .glb, ou extremo que constrói forma impossível em vez de recusar
 * escopo: [procedural/familias/estofado/formas.js, procedural/familias/estofado/estofado.js, procedural/familias/estofado/composicoes.js, procedural/familias/estofado/derivar.js, procedural/familias/estofado/extensao.js, procedural/familias/estofado/familia.json, procedural/familias/estofado/index.js]
 * camada: rapido
 * teto: 20
 * origem: fatia 2 do plano das famílias do jogo, 2026-12-25
 * prova: procedural/familias/estofado/estofado.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { exportarGltf } from '../../../modulos/exportador-gltf/src/index.js';
import { chamar, conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import * as SOFA from '../../../tools/fixtures/familias-do-jogo/sofa.receita.js';
import { assentar } from '../tecido/apoio.js';
import { facesQueSeAtravessam } from '../tecido/queda.js';
import { AFUNDA, estofado, partesDoEstofado } from './estofado.js';
import { volume } from './formas.js';
import { ESTOFADO } from './index.js';

/* a linha de base do banco de provas `familias-do-jogo-2026-12-25`: medida de fora e triângulos da peça do jogo */
const DO_JOGO = {
  sofa: [[1998, 807, 850], 956], 'sofa-pequeno': [[1599, 797, 850], 956], 'sofa-de-pe-fino': [[1599, 807, 850], 764], poltrona: [[778, 787, 780], 668],
  'banco-de-espera': [[1982, 800, 506], 1020], 'banco-de-espera-moderno': [[1955, 800, 490], 1020], 'almofada-de-chao': [[444, 69, 444], 306],
};
const PERFIS = Object.keys(ESTOFADO.contrato.perfis);
const completos = (extra) => conferirParametros(ESTOFADO.contrato, extra);
const lados = (partes) => [0, 1, 2].map((e) => { const v = partes.flatMap((p) => p.vertices.map((q) => q[e])); return Math.max(...v) - Math.min(...v); });

describe('a família estofado', () => {
  it.each(Object.entries(DO_JOGO))('%s tem a medida e o peso da peça do jogo', (perfil, [medida, triangulos]) => {
    const partes = estofado(completos({ perfil }));
    lados(partes).forEach((v, e) => expect(Math.abs(v - medida[e])).toBeLessThan(5)); expect(partes.reduce((s, p) => s + p.faces.length, 0)).toBeLessThanOrEqual(1.1 * triangulos);
  });

  it.each(PERFIS)('%s: cada parte é fechada, virada para fora, não se atravessa e nada fica abaixo do chão', (perfil) => {
    const p = completos({ perfil }); const partes = estofado(p); expect(partes.map((q) => q.nome)).toEqual(partesDoEstofado(p));
    expect(Math.min(...partes.flatMap((q) => q.vertices.map((v) => v[1])))).toBeCloseTo(0, 6);
    for (const q of partes) {
      const arestas = new Set(q.faces.flatMap(([a, b, c]) => [`${a}>${b}`, `${b}>${c}`, `${c}>${a}`]));
      expect(arestas.size, q.nome).toBe(3 * q.faces.length); expect([...arestas].every((a) => arestas.has(a.split('>').reverse().join('>'))), q.nome).toBe(true);
      expect(volume(q), q.nome).toBeGreaterThan(0); expect(facesQueSeAtravessam(q), q.nome).toEqual([]);
    }
  });

  it('a almofada solta pousa no assento, encosta no encosto e tomba para o lado dele', () => {
    const deitar = (Q) => ({ vertices: Q.vertices.map(([x, y, z]) => [x, z, -y]), faces: Q.faces });
    for (const perfil of ['sofa', 'sofa-de-pe-fino', 'poltrona', 'sofa-de-tres-lugares']) {
      const partes = estofado(completos({ perfil })); const de = (r) => partes.filter((q) => r.test(q.nome));
      for (const a of de(/^almofada/)) {
        const solta = { ...a, vertices: a.vertices.map(([x, y, z]) => [x, y + AFUNDA, z + AFUNDA]) };
        /* sem o quanto afunda, ela toca: a folga até o assento, na vertical, e até o encosto, na horizontal */
        expect(Math.abs(assentar(solta, de(/^assento/)).andou[1]), perfil).toBeLessThan(0.5); expect(Math.abs(assentar(deitar(solta), de(/^(costas|encosto)/).map(deitar)).andou[1]), perfil).toBeLessThan(0.5);
        const pe = a.vertices.reduce((m, v) => (v[1] < m[1] ? v : m)); const meio = a.vertices.reduce((s, v) => s + v[2], 0) / a.vertices.length; expect(meio, perfil).toBeLessThan(pe[2]);
      }
      /* o controle: a mesma almofada 20 mm acima não passa por apoiada */
      const [a] = de(/^almofada/); expect(Math.abs(assentar({ ...a, vertices: a.vertices.map(([x, y, z]) => [x, y + 20, z]) }, de(/^assento/)).andou[1])).toBeGreaterThan(10);
    }
  });

  it('na receita, cada parte sai com o nome e a caixa dela, e o .glb leva o estofado macio', () => {
    const { neutro } = executarReceita({ PASSOS: SOFA.PASSOS, MATERIAIS: SOFA.MATERIAIS, PARAMS: {}, TOPO: {}, ALIASES: [] }); expect(neutro.orfaos ?? []).toEqual([]);
    const F = [...neutro.F.values()];
    for (const q of estofado(completos({ perfil: 'sofa' }))) {
      const V = F.filter((f) => f.parte === q.nome).flatMap((f) => f.vs.map((v) => neutro.V.get(v))); expect(F.filter((f) => f.parte === q.nome), q.nome).toHaveLength(q.faces.length);
      for (let e = 0; e < 3; e += 1) expect(Math.max(...V.map((v) => v[e])) * 1000, q.nome).toBeCloseTo(Math.max(...q.vertices.map((v) => v[e])), 6);
    }
    const { json } = exportarGltf({ nome: 'sofa', neutro, materiais: SOFA.MATERIAIS }); const no = json.nodes.find((n) => n.name === 'assento1');
    /* 96 triângulos com canto próprio dariam 288 normais; o macio divide o canto com as vizinhas */
    expect(json.accessors[json.meshes[no.mesh].primitives[0].attributes.NORMAL].count).toBeLessThan(100);
  });

  it('recusa dizendo a restrição: lugar estreito, almofada que não cabe, almofada alta, banco sem poste', () => {
    const recusa = (parametros) => { try { chamar(ESTOFADO, 'peca', parametros); } catch (e) { return e.restricao; } return null; };
    expect(recusa({ lugares: 5 })).toBe('lugar-do-sofa'); expect(recusa({ perfil: 'poltrona', almofadas: 2 })).toBe('almofadas-cabem'); expect(recusa({ perfil: 'almofada-de-chao', altura: 200 })).toBe('almofada-baixa'); expect(recusa({ perfil: 'banco-de-espera', espessuraDoAssento: 240, alturaDoAssento: 380 })).toBe('poste-do-banco');
  });
});
