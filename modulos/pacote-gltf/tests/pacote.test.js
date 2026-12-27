/* pacote.test.js — o que entra num pacote sai igual: clipes numa pasta comum, um material por superfície lisa, a mesma entrada com os
   mesmos bytes, e o módulo sem conhecer objeto nenhum.
---
defeito: o pacote muda a forma, o peso ou a cor, repete os clipes, funde material que não se funde, ou o módulo passa a conhecer uma família
escopo: [modulos/pacote-gltf/]
camada: rapido
teto: 15
origem: 2026-12-26, plano do pacote para o jogo, fatia 1
prova: a ida e volta contra o arquivo de origem, o validador oficial e a varredura do código do módulo
--- */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { lerGlb } from '../../exportador-gltf/src/glb.js';
import { idaEVolta, montarPacote, sha256 } from '../src/index.js';
import { MATERIAIS_DA_CAIXA, PONTO, articulado, caixa, comAtributo, comImagem, conferir, mexer, montar, validar } from './casos.js';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '../src');
const json = (r, caminho) => lerGlb(r.arquivos.get(caminho)).json;
const umNivel = (bytes, extra = {}) => montarPacote({ id: 'caixa', versao: '1.0.0', niveis: [{ nome: 'perto', bytes }], ...extra });

describe('uma caixa sem ossos', () => {
  it('vira pacote com um material, sem pasta comum, e o validador dá 0 erro', async () => {
    const r = umNivel(caixa());
    expect([...r.arquivos.keys()].sort()).toEqual(['caixa/modelo.perto.glb', 'caixa/pacote.json', 'caixa/relatorio.json']);
    expect(r.manifesto.esqueleto).toBeNull();
    expect(r.manifesto.clipes).toEqual([]);
    const g = json(r, 'caixa/modelo.perto.glb');
    expect(g.scenes[0].name).toBe('objeto');
    expect(g.materials.map((m) => m.name)).toEqual(['opaco-r68-m12']);
    expect(g.meshes[0].primitives).toHaveLength(1);
    expect(g.meshes[0].primitives[0].attributes.COLOR_0).toBeDefined();
    expect(r.manifesto.materiais[0]).toMatchObject({ classe: 'opaco', cor: 'vertice', fundidos: ['borda', 'detalhe', 'tinta'] });
    expect(r.relatorio.niveis[0].idaEVolta.desvioDeCorEm255).toBeLessThan(0.1);
    const c = await conferir(r.arquivos, 'caixa');
    expect(c.problemas).toEqual([]);
    expect((await validar(r.arquivos.get('caixa/modelo.perto.glb'))).issues.numErrors).toBe(0);
  });

  it('não funde transparente nem emissivo com opaco, e a cor única fica no material', () => {
    const mistos = { tinta: { cor: '#336699' }, borda: { cor: '#aa2211' }, vidro: { cor: '#88ccff', mistura: 'transparente', opacidade: 0.4 }, luz: { cor: '#ffdd00', emissivo: 1 } };
    const r = umNivel(caixa(mistos));
    expect(r.manifesto.materiais.map((m) => m.classe).sort()).toEqual(['emissivo', 'opaco', 'transparente']);
    expect(r.manifesto.materiais.find((m) => m.classe === 'transparente').id).toBe('vidro');
    expect(r.manifesto.materiais.find((m) => m.classe === 'emissivo').cor).toBe('material');
    expect(json(r, 'caixa/modelo.perto.glb').meshes[0].primitives).toHaveLength(3);
  });

  it('o nome do material fundido depende só da superfície', () => {
    const nome = (m) => umNivel(caixa(m)).manifesto.materiais[0].id;
    expect(nome({ tinta: { cor: '#336699' } })).toBe(nome(MATERIAIS_DA_CAIXA));
  });

  it('a ida e volta acusa um vértice movido e uma cor trocada', () => {
    const entrada = caixa();
    const saida = umNivel(entrada).arquivos.get('caixa/modelo.perto.glb');
    expect(idaEVolta(entrada, saida).triangulos).toBe(12);
    const movido = mexer(saida, (j, bin) => { const v = j.bufferViews[j.accessors[j.meshes[0].primitives[0].attributes.POSITION].bufferView]; bin[v.byteOffset] ^= 1; });
    expect(() => idaEVolta(entrada, movido)).toThrow(/forma/);
    const pintado = mexer(saida, (j, bin) => { const v = j.bufferViews[j.accessors[j.meshes[0].primitives[0].attributes.COLOR_0].bufferView]; bin[v.byteOffset + 1] ^= 0x80; });
    expect(() => idaEVolta(entrada, pintado)).toThrow(/A cor mudou/);
  });

  it('recusa o que não sabe reescrever e o nome que não é permanente', () => {
    expect(() => umNivel(mexer(caixa(), (j) => { j.cameras = []; }))).toThrow(/cameras/);
    expect(() => umNivel(mexer(caixa(), (j) => { delete j.nodes[0].name; }))).toThrow(/sem nome/);
    expect(() => umNivel(mexer(caixa(), (j) => { j.nodes.push({ name: j.nodes[0].name }); }))).toThrow(/chamados/);
  });
});

describe('o que se funde e o que fica separado', () => {
  const dois = (a, b, mudar = (x) => x) => umNivel(mudar(caixa({ a: { cor: '#336699', ...a }, b: { cor: '#aa2211', ...b } })));
  const ids = (r) => r.manifesto.materiais.map((m) => m.id);

  it.each([
    ['aspereza', { aspereza: 0.3 }, { aspereza: 0.8 }],
    ['metal', { metalicidade: 0 }, { metalicidade: 1 }],
    ['força do emissivo', { emissivo: 1 }, { emissivo: 0.5 }],
    ['aspereza nos centésimos seguintes', { aspereza: 0.9 }, { aspereza: 0.904 }],
  ])('não funde materiais que diferem em %s', (_, a, b) => {
    const r = dois(a, b);
    expect(new Set(ids(r)).size).toBe(2);
    expect(json(r, 'caixa/modelo.perto.glb').meshes[0].primitives).toHaveLength(2);
  });

  it('não funde o de uma face com o de duas', () => {
    const r = dois({}, {}, (g) => mexer(g, (j) => { j.materials[1].doubleSided = false; }));
    expect(ids(r)).toHaveLength(2);
  });

  it('o material com imagem guarda o nome, a imagem e a coordenada', () => {
    const r = dois({}, {}, (g) => comImagem(g, 1));
    expect(r.manifesto.materiais.map((m) => [m.id, m.imagem])).toEqual([['opaco-r68-m12', null], ['b', sha256(PONTO)]]);
    const g = json(r, 'caixa/modelo.perto.glb');
    expect(g.meshes[0].primitives.map((p) => p.attributes.TEXCOORD_0 !== undefined)).toEqual([false, true]);
  });

  it('atributo diferente separa a primitiva e não o material', () => {
    const r = dois({}, {}, (g) => comAtributo(g, 1, 'TEXCOORD_0', 'VEC2', (n) => new Array(2 * n).fill(0)));
    expect(ids(r)).toEqual(['opaco-r68-m12']);
    expect(json(r, 'caixa/modelo.perto.glb').meshes[0].primitives).toHaveLength(2);
  });

  it('a cor de vértice que já vinha multiplica a do material, e fora de 0 a 1 é recusada', () => {
    const meia = (v) => comAtributo(caixa(), 0, 'COLOR_0', 'VEC3', (n) => new Array(3 * n).fill(v));
    const r = umNivel(meia(0.5));
    expect(r.relatorio.niveis[0].idaEVolta.desvioDeCorEm255).toBeLessThan(0.1);
    expect(() => umNivel(meia(40))).toThrow(/não cabe de 0 a 1/);
    expect(() => umNivel(meia(-0.1))).toThrow(/não cabe/);
  });

  it('os extras de uma primitiva ficam, e a separam', () => {
    const r = dois({}, {}, (g) => mexer(g, (j) => { j.meshes[0].primitives[0].extras = { marca: 'x' }; }));
    expect(json(r, 'caixa/modelo.perto.glb').meshes[0].primitives.map((p) => p.extras)).toEqual([{ marca: 'x' }, undefined]);
  });
});

describe('um objeto com pele e clipes', () => {
  it('tira os clipes do nível e os leva para a pasta da classe, com os dois níveis usando os mesmos', async () => {
    const perto = articulado(), longe = articulado({ cores: { tronco: '#000000', membros: '#ffffff' } });
    const r = montarPacote({ id: 'objeto-a', versao: '1.0.0', classe: 'medio', niveis: [{ nome: 'longe', bytes: longe.bytes }, { nome: 'perto', bytes: perto.bytes }], movimentos: perto.movimentos });
    const { classe } = r.manifesto.esqueleto;
    expect([classe, r.manifesto.niveis.map((n) => n.nome)]).toEqual(['medio', ['perto', 'longe']]);
    expect([...r.arquivos.keys()].sort()).toEqual([`comum/${classe}/clipes.glb`, `comum/${classe}/esqueleto.json`, `comum/${classe}/movimentos.json`, 'objeto-a/modelo.longe.glb', 'objeto-a/modelo.perto.glb', 'objeto-a/pacote.json', 'objeto-a/relatorio.json']);
    expect(json(r, 'objeto-a/modelo.perto.glb').animations).toBeUndefined();
    expect(json(r, `comum/${classe}/clipes.glb`).animations.map((a) => a.name)).toEqual(['andando', 'golpe']);
    expect(json(r, `comum/${classe}/clipes.glb`).meshes).toBeUndefined();
    expect(r.manifesto.clipes.map((c) => [c.id, c.repete])).toEqual([['andando', true], ['golpe', false]]);
    expect(r.arquivos.get('objeto-a/modelo.perto.glb').length).toBeLessThan(perto.bytes.length);
    expect((await conferir(r.arquivos, 'objeto-a', { entradas: new Map([['perto', perto.bytes], ['longe', longe.bytes]]) })).problemas).toEqual([]);
  });

  it('dois objetos de mesmo esqueleto e cor diferente dão a mesma classe, o mesmo arquivo de clipes e os mesmos nomes', () => {
    const a = montar(), outro = articulado({ cores: { tronco: '#000000', membros: '#ffffff' } });
    const b = montarPacote({ id: 'objeto-b', versao: '1.0.0', classe: 'medio', niveis: [{ nome: 'perto', bytes: outro.bytes }], movimentos: outro.movimentos });
    const c = `comum/${a.manifesto.esqueleto.classe}/clipes.glb`;
    expect(Buffer.from(b.arquivos.get(c)).equals(Buffer.from(a.arquivos.get(c)))).toBe(true);
    expect(b.manifesto.niveis[0].nos).toEqual(a.manifesto.niveis[0].nos);
    expect(b.manifesto.materiais.map((m) => m.id)).toEqual(a.manifesto.materiais.map((m) => m.id));
  });

  it('a mesma entrada dá os mesmos bytes', () => {
    const a = montar().arquivos, b = montar().arquivos;
    for (const [c, bytes] of a) expect(Buffer.from(bytes).equals(Buffer.from(b.get(c))), c).toBe(true);
  });

  it('recusa clipe sem par no arquivo de movimentos e níveis de esqueletos diferentes', () => {
    const x = articulado();
    expect(() => montarPacote({ id: 'o', versao: '1.0.0', niveis: [{ nome: 'perto', bytes: x.bytes }] })).toThrow(/movimentos/);
    expect(() => montarPacote({ id: 'o', versao: '1.0.0', niveis: [{ nome: 'perto', bytes: x.bytes }], movimentos: x.movimentos })).toThrow(/classe/);
    expect(() => montarPacote({ id: 'o', versao: '1.0.0', niveis: [{ nome: 'perto', bytes: x.bytes }], movimentos: { ...x.movimentos, clipes: x.movimentos.clipes.slice(1) } })).toThrow(/mesmos clipes/);
    const torto = mexer(x.bytes, (j) => { j.nodes.find((n) => n.name === 'cabeca').translation[1] += 0.01; });
    expect(() => montarPacote({ id: 'o', versao: '1.0.0', niveis: [{ nome: 'perto', bytes: x.bytes }, { nome: 'longe', bytes: torto }], classe: 'medio', movimentos: x.movimentos })).toThrow(/esqueleto/);
  });
});

describe('o módulo não conhece objeto nenhum', () => {
  const fontes = readdirSync(SRC).map((n) => [n, readFileSync(join(SRC, n), 'utf8')]);
  it('não importa família nem o núcleo procedural', () => {
    for (const [nome, t] of fontes) for (const [, de] of t.matchAll(/(?:from|import\()\s*'([^']+)'/g)) expect(de, nome).not.toMatch(/procedural|familias/);
    expect(fontes.length).toBeGreaterThan(8);
  });
  it('não tem palavra de corpo', () => {
    const palavras = /(?<![\p{L}])(corpo|corpos|pessoa|pessoas|personagem|humanoide|zumbi|cabe[cç]a|bra[cç]o|perna|tronco|t[oó]rax|quadril|pesco[cç]o|rosto|cabelo|roupa|cal[cç]a|camisa|sapato|m[aã]o|p[eé]|olho|boca)(?![\p{L}])/iu;
    expect('o braço da pessoa').toMatch(palavras);
    for (const [nome, t] of fontes) expect(t.split('\n').filter((l) => palavras.test(l)), nome).toEqual([]);
  });
});
