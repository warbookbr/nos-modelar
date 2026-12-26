/* A família `balcao`: as peças do jogo refeitas por perfil, com medida, triângulos, malha, apoio, encaixe dos módulos e o .glb.
 * ---
 * defeito: peça fora da medida ou pesada demais, corpo aberto, parte que entra em outra ou flutua, lateral de módulo que deixa fresta, ripa solta ou fora do
 *   passo, parte sem nome ou trocada, ou extremo que constrói forma impossível em vez de recusar
 * escopo: [procedural/familias/balcao/balcao.js, procedural/familias/balcao/composicoes.js, procedural/familias/balcao/derivar.js, procedural/familias/balcao/extensao.js, procedural/familias/balcao/familia.json, procedural/familias/balcao/index.js]
 * camada: rapido
 * teto: 20
 * origem: fatia 5 do plano das famílias do jogo, 2026-12-25
 * prova: procedural/familias/balcao/balcao.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { exportarGltf } from '../../../modulos/exportador-gltf/src/index.js';
import { chamar, conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import * as VIDRO from '../../../tools/fixtures/familias-do-jogo/balcao-vidro.receita.js';
import { criarRegistroDeFamilias } from '../index.js';
import { volume } from '../estofado/formas.js';
import { facesQueSeAtravessam } from '../tecido/queda.js';
import { balcao, chavesDasPartes, nomesDasPartes } from './balcao.js';
import { RIPAS_NO_MAXIMO } from './composicoes.js';
import { BALCAO } from './index.js';

/* a linha de base do banco de provas `familias-do-jogo-2026-12-25`: medida de fora e triângulos do móvel da peça do jogo */
const DO_JOGO = {
  'modulo-de-ripas': [[1000, 1000, 600], 132], 'modulo-de-cafe': [[1000, 1000, 600], 132], 'modulo-com-painel': [[1000, 1000, 600], 60], 'modulo-com-faixa': [[1000, 1000, 600], 60],
  vitrine: [[1200, 1000, 600], 116], 'recepcao-de-ripas': [[1900, 1100, 600], 176], 'recepcao-com-degrau': [[1900, 1100, 600], 128],
};
const MODULOS = ['modulo-de-ripas', 'modulo-de-cafe', 'modulo-com-painel', 'modulo-com-faixa', 'vitrine', 'modulo-liso-estreito', 'vitrine-alta'];
const PERFIS = Object.keys(BALCAO.contrato.perfis);
const completos = (extra) => conferirParametros(BALCAO.contrato, extra);
const limites = (q) => [0, 1, 2].map((e) => { const v = q.vertices.map((p) => p[e]); return [Math.min(...v), Math.max(...v)]; });
/* o quanto duas caixas se sobrepõem em cada eixo: zero é encostar, positivo nos três é uma entrar na outra */
const sobra = (a, b) => { const [A, B] = [limites(a), limites(b)]; return A.map(([x0, x1], e) => Math.min(x1, B[e][1]) - Math.max(x0, B[e][0])); };
const encosta = (a, b) => { const s = sobra(a, b); return s.every((v) => v > -1e-6) && s.filter((v) => v > 1e-6).length >= 2; };
const recusa = (parametros) => { try { chamar(BALCAO, 'peca', parametros); } catch (e) { return e.restricao; } return null; };

describe('a família balcao', () => {
  it.each(Object.entries(DO_JOGO))('%s tem a medida e o peso da peça do jogo', (perfil, [medida, triangulos]) => {
    const partes = balcao(completos({ perfil })); const todos = { vertices: partes.flatMap((q) => q.vertices) };
    limites(todos).forEach(([a, b], e) => expect(Math.abs(b - a - medida[e])).toBeLessThan(5)); expect(partes.reduce((s, q) => s + q.faces.length, 0)).toBeLessThanOrEqual(1.1 * triangulos);
  });

  it.each(PERFIS)('%s: cada parte é fechada, nenhuma entra em outra, nada flutua e a base está no chão', (perfil) => {
    const p = completos({ perfil }); const partes = balcao(p); expect(partes.map((q) => q.nome)).toEqual(nomesDasPartes(chavesDasPartes(p)));
    expect(Math.min(...partes.map((q) => limites(q)[1][0]))).toBe(0);
    for (const q of partes) {
      const arestas = new Set(q.faces.flatMap(([a, b, c]) => [`${a}>${b}`, `${b}>${c}`, `${c}>${a}`]));
      expect(arestas.size, q.nome).toBe(3 * q.faces.length); expect([...arestas].every((a) => arestas.has(a.split('>').reverse().join('>'))), q.nome).toBe(true);
      expect(volume(q), q.nome).toBeGreaterThan(0); expect(facesQueSeAtravessam(q), q.nome).toEqual([]);
    }
    partes.forEach((a, i) => partes.slice(i + 1).forEach((b) => expect(Math.min(...sobra(a, b)), `${a.nome} e ${b.nome}`).toBeLessThan(1e-6)));
    const presas = new Set(partes.filter((q) => limites(q)[1][0] === 0));
    for (let n = 0; n !== presas.size;) { n = presas.size; for (const q of partes) if ([...presas].some((a) => encosta(a, q))) presas.add(q); }
    expect(partes.filter((q) => !presas.has(q)).map((q) => q.nome)).toEqual([]);
  });

  it.each(MODULOS)('%s: dois módulos lado a lado encostam sem fresta, com as laterais planas na largura exata', (perfil) => {
    const p = completos({ perfil }); const partes = balcao(p); const h = p.largura / 2;
    expect(Math.max(...partes.flatMap((q) => q.vertices.map((v) => v[0])))).toBe(h); expect(Math.min(...partes.flatMap((q) => q.vertices.map((v) => v[0])))).toBe(-h);
    /* o que um módulo mostra em cada lateral: os pontos (y, z) do plano x = ±largura/2, iguais dos dois lados */
    const lateral = (x) => partes.flatMap((q) => q.vertices.filter((v) => v[0] === x).map((v) => `${q.nome.replace(/(Esq|Dir)$/, '')} ${v[1]} ${v[2]}`)).sort();
    expect(lateral(h)).toEqual(lateral(-h)); expect(lateral(h).filter((s) => s.startsWith('tampo')).length).toBeGreaterThan(3);
    expect(lateral(h).filter((s) => /^(corpo|base) /.test(s)).length).toBeGreaterThan(3);
  });

  it('as ripas ficam presas ao corpo, no passo do jogo, com o mesmo vão nas duas pontas, e a quantidade segue a largura', () => {
    const ripas = (parametros) => balcao(completos(parametros)).filter((q) => q.nome.startsWith('ripa'));
    for (const [perfil, n, passo] of [['modulo-de-ripas', 8, 122], ['modulo-de-cafe', 8, 124], ['recepcao-de-ripas', 9, 208]]) {
      const R = ripas({ perfil }); const corpo = balcao(completos({ perfil })).find((q) => q.nome === 'corpo'); expect(R).toHaveLength(n);
      R.forEach((q, k) => { expect(limites(q)[2][0]).toBe(limites(corpo)[2][1]); expect(encosta(corpo, q)).toBe(true); if (k) expect(limites(q)[0][0] - limites(R[k - 1])[0][0]).toBeCloseTo(passo, 9); });
      expect(limites(R[0])[0][0]).toBeCloseTo(-limites(R[n - 1])[0][1], 9);
    }
    expect(ripas({ largura: 2000 })).toHaveLength(16); expect(ripas({ largura: 3000 })).toHaveLength(RIPAS_NO_MAXIMO);
  });

  it('na receita, o vidro leva o material `vidro` do jogo, cada parte sai com o nome dela, e a mesma entrada dá os mesmos bytes', () => {
    const { registroOperacoes } = criarRegistroDeFamilias({ familias: [BALCAO] });
    const gerar = () => {
      const { neutro } = executarReceita({ PASSOS: VIDRO.PASSOS, MATERIAIS: VIDRO.MATERIAIS, PARAMS: {}, TOPO: {}, ALIASES: [] }, { registroOperacoes });
      return { neutro, ...exportarGltf({ nome: 'balcao-vidro', neutro, materiais: VIDRO.MATERIAIS }) };
    };
    const um = gerar(); expect(um.neutro.orfaos ?? []).toEqual([]);
    for (const q of balcao(completos({ perfil: 'vitrine' }))) expect([...um.neutro.F.values()].filter((f) => f.parte === q.nome), q.nome).toHaveLength(q.faces.length);
    const vidro = um.json.materials.findIndex((m) => m.name === 'vidro'); const malha = (nome) => um.json.meshes[um.json.nodes.find((n) => n.name === nome).mesh].primitives[0];
    for (const nome of ['vidroFrente', 'ladoEsq', 'ladoDir']) expect(malha(nome).material, nome).toBe(vidro);
    const bytes = (r) => Buffer.from(r.glb ?? r.bytes ?? r.arquivo); expect(bytes(gerar()).equals(bytes(um))).toBe(true);
  });

  it('recusa dizendo a restrição: ripas demais, corpo sem fundo, degrau sem lugar, vitrine baixa e friso sobre a frente', () => {
    expect(recusa({ largura: 3200 })).toBe('ripas-demais'); expect(recusa({ profundidade: 300, recuoDeTras: 100 })).toBe('corpo-com-fundo');
    expect(recusa({ alturaDaMesa: 740 })).toBe('degrau-com-fundo'); expect(recusa({ perfil: 'vitrine-alta', altura: 800 })).toBe('vao-da-vitrine'); expect(recusa({ alturaDoFriso: 40 })).toBe('friso-acima-da-frente');
    expect(() => chamar(BALCAO, 'peca', { alturaDaMesa: 740 })).toThrow(/recuoDeTras 200/);
  });
});
