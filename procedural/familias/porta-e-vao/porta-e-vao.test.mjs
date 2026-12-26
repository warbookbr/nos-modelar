/* A família `porta-e-vao`: as folhas e os marcos do jogo refeitos por perfil, com a origem, os triângulos, a malha, o par fechado e o .glb.
 * ---
 * defeito: folha com a origem deslocada (o jogo a anima por ela), peça fora da medida ou pesada demais, corpo aberto ou que se atravessa, parte solta,
 *   folha que atravessa o marco do par, parte sem nome, ou extremo que constrói forma impossível em vez de recusar
 * escopo: [procedural/familias/porta-e-vao/porta.js, procedural/familias/porta-e-vao/composicoes.js, procedural/familias/porta-e-vao/derivar.js, procedural/familias/porta-e-vao/extensao.js, procedural/familias/porta-e-vao/familia.json, procedural/familias/porta-e-vao/index.js]
 * camada: rapido
 * teto: 20
 * origem: fatia 6 do plano das famílias do jogo, 2026-12-25
 * prova: procedural/familias/porta-e-vao/porta-e-vao.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { exportarGltf } from '../../../modulos/exportador-gltf/src/index.js';
import { chamar, conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import * as INTERNA from '../../../tools/fixtures/familias-do-jogo/porta-interna-folha.receita.js';
import * as MACA from '../../../tools/fixtures/familias-do-jogo/porta-maca-folha.receita.js';
import { criarRegistroComExtensoes, REGISTRO_OPERACOES } from '../../nucleo/entrada.js';
import { facesQueSeAtravessam } from '../tecido/queda.js';
import { volume } from '../estofado/formas.js';
import { extensoesDasFamilias } from '../index.js';
import { PORTA_E_VAO } from './index.js';
import { porta } from './porta.js';

/* a peça do jogo, lida do .glb do banco de provas `familias-do-jogo-2026-12-25`: [x0, x1, y0, y1, z0, z1] em milímetro e os triângulos */
const DO_JOGO = {
  'porta-moderna-folha': [[-450, 450, 0, 2000, 66, 96], 108], 'porta-interna-folha': [[-450, 450, 0, 2000, 66, 96], 308], 'porta-rua-folha': [[-30, 835, 50, 1950, 36, 60], 240],
  'porta-sacada-folha': [[-20, 780, 40, 1980, 34, 56], 120], 'porta-vidro-folha': [[-30, 835, 50, 1950, 36, 60], 84], 'porta-maca-folha': [[-550, 550, 0, 2000, 66, 130], 120],
  'porta-interna-marco': [[-495, 495, 0, 2045, -62, 62], 312], 'porta-rua-marco': [[-985, 985, 0, 2350, 0, 160], 232], 'porta-sacada-marco': [[-850, 850, 0, 2050, 0, 120], 176],
  'porta-vidro-marco': [[-985, 985, 0, 2350, 0, 160], 104], 'porta-maca-marco': [[-600, 600, 0, 2045, -62, 62], 108], 'marco-largo': [[-895, 895, 0, 2360, -65, 65], 108],
};
const PERFIS = Object.keys(PORTA_E_VAO.contrato.perfis);
const partesDe = (parametros) => porta(conferirParametros(PORTA_E_VAO.contrato, parametros));
const limites = (partes) => [0, 1, 2].flatMap((e) => { const v = partes.flatMap((p) => p.vertices.map((q) => q[e])); return [Math.min(...v), Math.max(...v)]; });
const sobras = (a, b) => [0, 1, 2].map((e) => Math.min(a[2 * e + 1], b[2 * e + 1]) - Math.max(a[2 * e], b[2 * e]));
/* as partes são caixas e um cilindro: duas entram uma na outra quando as caixas delas se cruzam nos três eixos */
const entram = (a, b) => sobras(limites([a]), limites([b])).every((v) => v > 0.01);
const registroOperacoes = criarRegistroComExtensoes({ registroBase: REGISTRO_OPERACOES, extensoes: extensoesDasFamilias([PORTA_E_VAO]) });

describe('a família porta-e-vao', () => {
  it.each(Object.entries(DO_JOGO))('%s tem a origem, a medida e o peso da peça do jogo', (perfil, [caixaDoJogo, triangulos]) => {
    const partes = partesDe({ perfil });
    limites(partes).forEach((v, e) => expect(Math.abs(v - caixaDoJogo[e]), `limite ${e}`).toBeLessThan(5)); expect(partes.reduce((s, p) => s + p.faces.length, 0)).toBeLessThanOrEqual(1.1 * triangulos);
  });

  it.each(PERFIS)('%s: cada parte é fechada e virada para fora, nenhuma entra em outra e nenhuma fica solta', (perfil) => {
    const partes = partesDe({ perfil });
    for (const q of partes) {
      const arestas = new Set(q.faces.flatMap(([a, b, c]) => [`${a}>${b}`, `${b}>${c}`, `${c}>${a}`]));
      expect(arestas.size, q.nome).toBe(3 * q.faces.length); expect([...arestas].every((a) => arestas.has(a.split('>').reverse().join('>'))), q.nome).toBe(true);
      expect(volume(q), q.nome).toBeGreaterThan(0); expect(facesQueSeAtravessam(q), q.nome).toEqual([]);
    }
    const ligadas = new Set([0]);
    for (const i of ligadas) partes.forEach((q, j) => { const s = sobras(limites([partes[i]]), limites([q])); if (s.every((v) => v > -0.01) && s.filter((v) => v > 0.01).length >= 2) ligadas.add(j); });
    expect(ligadas.size).toBe(partes.length);
    expect(partes.flatMap((a, i) => partes.slice(i + 1).filter((b) => entram(a, b)).map((b) => `${a.nome}+${b.nome}`))).toEqual([]);
  });

  it.each(['interna', 'rua', 'sacada', 'vidro', 'maca'])('a folha da porta %s fechada não atravessa o marco do par', (par) => {
    const folha = partesDe({ perfil: `porta-${par}-folha` }); const marco = partesDe({ perfil: `porta-${par}-marco` });
    expect(folha.flatMap((a) => marco.filter((b) => entram(a, b)).map((b) => `${a.nome}+${b.nome}`))).toEqual([]);
    /* o controle: a mesma folha 40 mm mais para trás não passa */
    expect(folha.some((a) => marco.some((b) => entram({ ...a, vertices: a.vertices.map(([x, y, z]) => [x, y - 40, z - 40]) }, b)))).toBe(true);
  });

  it('a folha de abrir gira pela dobradiça: a borda dela fica em x = 0', () => {
    expect(limites(partesDe({ perfil: 'porta-de-abrir-folha' })).slice(0, 3)).toEqual([0, 820, 0]);
  });

  it('na receita, cada parte sai com o nome dela e o vidro leva o material que o jogo faz transparente', () => {
    for (const [perfil, R] of [['porta-interna-folha', INTERNA], ['porta-maca-folha', MACA]]) {
      const { neutro } = executarReceita({ PASSOS: R.PASSOS, MATERIAIS: R.MATERIAIS, PARAMS: {}, TOPO: {}, ALIASES: [] }, { registroOperacoes }); expect(neutro.orfaos ?? []).toEqual([]);
      const F = [...neutro.F.values()];
      for (const q of partesDe({ perfil })) expect(F.filter((f) => f.parte === q.nome), q.nome).toHaveLength(q.faces.length);
      const { json } = exportarGltf({ nome: perfil, neutro, materiais: R.MATERIAIS }); expect(json.nodes.map((n) => n.name).sort()).toEqual(partesDe({ perfil }).map((q) => q.nome).sort());
      if (perfil === 'porta-maca-folha') expect(json.materials.map((m) => m.name)).toContain('vidro');
    }
  });

  it('a mesma entrada dá os mesmos bytes', () => {
    const bytes = () => JSON.stringify([chamar(PORTA_E_VAO, 'peca', { perfil: 'porta-rua-folha' }), partesDe({ perfil: 'porta-rua-folha', ripas: 6 })]);
    const antes = bytes(); for (let k = 0; k < 20; k += 1) partesDe({ perfil: 'porta-rua-marco', largura: 1500 + k });
    expect(bytes()).toBe(antes);
  });

  it('recusa dizendo a restrição: quadro estreito, ripas demais, visor que não cabe, puxador acima do topo, batente fora da guarnição', () => {
    const recusa = (parametros) => { try { chamar(PORTA_E_VAO, 'peca', parametros); } catch (e) { return e.restricao; } return null; };
    expect(recusa({ largura: 400, montante: 150, ripas: 0, ripasDeitadas: 0 })).toBe('vao-do-quadro'); expect(recusa({ perfil: 'porta-rua-folha', largura: 420 })).toBe('ripas-em-pe-cabem');
    expect(recusa({ perfil: 'porta-maca-folha', larguraDoVisor: 600, largura: 900 })).toBe('visor-cabe'); expect(recusa({ altura: 1200, alturaDoMeio: 1000, alturaDoPuxador: 900, ripasDeitadas: 0 })).toBe('meio-abaixo-do-topo');
    expect(recusa({ altura: 1200, alturaDoMeio: 500, alturaDoPuxador: 1100, ripasDeitadas: 0 })).toBe('puxador-cabe'); expect(recusa({ perfil: 'porta-interna-marco', sobreposicao: 50 })).toBe('batente-sob-a-guarnicao');
  });
});
