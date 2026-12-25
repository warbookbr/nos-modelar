/* A família `tecido` chamada por uma receita: as duas partes saem, em metro, sem cruzar uma com a outra, e a chamada recusa o que não dá.
 * ---
 * defeito: pano que não chega à receita, parte sem face ou trocada, unidade errada, panos do mesmo leito que se cruzam, pano facetado no .glb,
 *   ou perfil da família que dá um pano diferente do que a pessoa aprovou
 * escopo: [procedural/familias/tecido/composicoes.js, procedural/familias/tecido/derivar.js, procedural/familias/tecido/extensao.js, procedural/familias/tecido/familia.json, procedural/familias/tecido/index.js, procedural/familias/tecido/pedido.js]
 * camada: rapido
 * teto: 20
 * origem: fatia 2 do plano de tecido, a família na receita, 2026-12-25
 * prova: procedural/familias/tecido/receita.test.mjs
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { exportarGltf } from '../../../modulos/exportador-gltf/src/index.js';
import * as COBERTOR from '../../../tools/fixtures/tecido/cobertor-do-leito.receita.js';
import * as CORTINA from '../../../tools/fixtures/tecido/cortina-de-leito.receita.js';
import * as ENROLADA from '../../../tools/fixtures/tecido/toalha-enrolada.receita.js';
import { chamar } from '../index.js';
import { TECIDO } from './index.js';
import { pedidoDoTecido } from './pedido.js';
import { facesQueSeAtravessam } from './queda.js';

const pronto = (nome) => JSON.parse(readFileSync(new URL(`../../../tools/fixtures/tecido/${nome}.json`, import.meta.url), 'utf8'));

/* cada triângulo do .glb com a normal da face dele e as dos três cantos */
function normaisDosCantos({ json, bin }) {
  const ler = (i) => { const a = json.accessors[i]; const v = json.bufferViews[a.bufferView]; const ini = bin.byteOffset + (v.byteOffset ?? 0) + (a.byteOffset ?? 0); return a.type === 'VEC3' ? new Float32Array(bin.buffer.slice(ini, ini + 12 * a.count)) : new (a.componentType === 5123 ? Uint16Array : Uint32Array)(bin.buffer.slice(ini, ini + (a.componentType === 5123 ? 2 : 4) * a.count)); };
  return json.meshes.flatMap((m) => m.primitives).flatMap((p) => {
    const [P, N, I] = [ler(p.attributes.POSITION), ler(p.attributes.NORMAL), ler(p.indices)]; const de = (A, k) => [A[3 * k], A[3 * k + 1], A[3 * k + 2]];
    return Array.from({ length: I.length / 3 }, (_, t) => { const c = [0, 1, 2].map((j) => I[3 * t + j]); const [a, b, d] = c.map((k) => de(P, k)); const u = b.map((v, e) => v - a[e]); const w = d.map((v, e) => v - a[e]); const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const m = Math.hypot(...n); return { n: n.map((v) => v / m), cantos: c.map((k) => de(N, k)) }; });
  });
}

describe('a família tecido na receita', () => {
  const { neutro } = executarReceita({ PASSOS: COBERTOR.PASSOS, MATERIAIS: COBERTOR.MATERIAIS, PARAMS: {}, TOPO: {}, ALIASES: [] });
  it('o cobertor e o lençol saem inteiros, em metro, e não se cruzam', () => {
    expect(neutro.orfaos ?? []).toEqual([]);
    const F = [...neutro.F.values()]; const de = (parte) => F.filter((f) => f.parte === parte);
    expect(de('cobertor')).toHaveLength(568); expect(de('lencol').length).toBeGreaterThan(200); expect(de('cobertor').length + de('lencol').length).toBe(F.length);
    const ids = [...neutro.V.keys()]; const posto = new Map(ids.map((id, i) => [id, i])); const vertices = ids.map((id) => neutro.V.get(id).map((c) => c * 1000));
    expect(Math.max(...vertices.map((v) => v[1]))).toBeLessThan(1000); expect(Math.max(...vertices.map((v) => v[2]))).toBeGreaterThan(1800);
    expect(facesQueSeAtravessam({ vertices, faces: F.map((f) => f.vs.map((v) => posto.get(v))) })).toEqual([]);
  });

  it('o .glb leva o sombreado macio no lombo e a quina viva na espessura', () => {
    /* o teste na Unity de 2026-12-25 mostrou os panos facetados: sem o `liso`, cada canto sai com a normal da própria face */
    for (const [nome, R, macios] of [['cobertor', COBERTOR, 0.5], ['cortina', CORTINA, 0.7], ['enrolada', ENROLADA, 0.4]]) {
      const neutroDele = R === COBERTOR ? neutro : executarReceita({ PASSOS: R.PASSOS, MATERIAIS: R.MATERIAIS, PARAMS: {}, TOPO: {}, ALIASES: [] }).neutro;
      const T = normaisDosCantos(exportarGltf({ nome, neutro: neutroDele, materiais: R.MATERIAIS }));
      const cos = T.flatMap(({ n, cantos }) => cantos.map((c) => c[0] * n[0] + c[1] * n[1] + c[2] * n[2]));
      expect(cos.filter((c) => c < 0.9999).length / cos.length, nome).toBeGreaterThan(macios); expect(Math.min(...cos), nome).toBeGreaterThan(Math.cos(50 * Math.PI / 180));
    }
  });

  it('o perfil do cobertor é o pedido que a pessoa aprovou', () => {
    const { parametros, perfis } = TECIDO.contrato; const p = { ...Object.fromEntries(Object.entries(parametros).map(([n, x]) => [n, x.padrao])), ...perfis['cobertor-do-leito'].parametros };
    const { movel, pano } = pedidoDoTecido(p); const aprovado = pronto('cobertor-do-leito');
    /* o aprovado foi escrito com o alto do encosto arredondado ao décimo; a curva e a parte plana, onde o cobertor pousa, são as mesmas */
    const { perfil, ...resto } = movel; const { perfil: doAprovado, ...restoDoAprovado } = aprovado.movel;
    expect(resto).toEqual(restoDoAprovado); perfil.flat().forEach((v, i) => expect(Math.abs(v - doAprovado.flat()[i])).toBeLessThan(0.1)); expect(pano).toMatchObject(aprovado.pano);
  });

  it('recusa dizendo a restrição: pano no chão, encosto sem lugar, pano curto', () => {
    const recusa = (parametros) => { try { chamar(TECIDO, 'pano', parametros); } catch (e) { return e.restricao; } return null; };
    expect(recusa({ lados: 400, tras: 400, altura: 500 })).toBe('pano-nao-chega-ao-chao'); expect(recusa({ comprimentoDoEncosto: 700 })).toBe('encosto-cabe-no-movel'); expect(recusa({ frente: -1000 })).toBe('pano-de-ao-menos-300');
  });
});
