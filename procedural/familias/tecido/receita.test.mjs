/* A família `tecido` chamada por uma receita: as duas partes saem, em metro, sem cruzar uma com a outra, e a chamada recusa o que não dá.
 * ---
 * defeito: pano que não chega à receita, parte sem face ou trocada, unidade errada, panos do mesmo leito que se cruzam, ou perfil da família
 *   que dá um pano diferente do que a pessoa aprovou
 * escopo: [procedural/familias/tecido/composicoes.js, procedural/familias/tecido/derivar.js, procedural/familias/tecido/extensao.js, procedural/familias/tecido/familia.json, procedural/familias/tecido/index.js, procedural/familias/tecido/pedido.js]
 * camada: rapido
 * teto: 20
 * origem: fatia 2 do plano de tecido, a família na receita, 2026-12-25
 * prova: procedural/familias/tecido/receita.test.mjs
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { MATERIAIS, PASSOS } from '../../../tools/fixtures/tecido/cobertor-do-leito.receita.js';
import { chamar } from '../index.js';
import { TECIDO } from './index.js';
import { pedidoDoTecido } from './pedido.js';
import { facesQueSeAtravessam } from './queda.js';

const pronto = (nome) => JSON.parse(readFileSync(new URL(`../../../tools/fixtures/tecido/${nome}.json`, import.meta.url), 'utf8'));

describe('a família tecido na receita', () => {
  const { neutro } = executarReceita({ PASSOS, MATERIAIS, PARAMS: {}, TOPO: {}, ALIASES: [] });
  it('o cobertor e o lençol saem inteiros, em metro, e não se cruzam', () => {
    expect(neutro.orfaos ?? []).toEqual([]);
    const F = [...neutro.F.values()]; const de = (parte) => F.filter((f) => f.parte === parte);
    expect(de('cobertor')).toHaveLength(568); expect(de('lencol').length).toBeGreaterThan(200); expect(de('cobertor').length + de('lencol').length).toBe(F.length);
    const ids = [...neutro.V.keys()]; const posto = new Map(ids.map((id, i) => [id, i])); const vertices = ids.map((id) => neutro.V.get(id).map((c) => c * 1000));
    expect(Math.max(...vertices.map((v) => v[1]))).toBeLessThan(1000); expect(Math.max(...vertices.map((v) => v[2]))).toBeGreaterThan(1800);
    expect(facesQueSeAtravessam({ vertices, faces: F.map((f) => f.vs.map((v) => posto.get(v))) })).toEqual([]);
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
