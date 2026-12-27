/* A coordenada de imagem por canto, do núcleo às saídas: o que cada operação faz com ela, a forma canônica, a bancada, o glTF, o OBJ, a paleta e o adaptador da Oficina.
 * ---
 * defeito: operação que perde a coordenada em silêncio, peça sem coordenada que muda de forma canônica, canto sem lugar que sai com a cor de um ponto qualquer, vértice da emenda sem o peso do osso, bancada e glTF com imagens diferentes, saída que joga a imagem fora calada
 * escopo: [procedural/nucleo/nucleo.js, procedural/nucleo/operacoes/, src/autoria/, modulos/exportador-gltf/, tools/modelar/exportar-obj.mjs]
 * camada: rapido
 * teto: 12
 * origem: plano dos humanoides com variações, fatia 3, 2026-12-26
 * prova: procedural/familias/corpo/coordenada-de-imagem.test.mjs, casos "recusa" e "perde"
 * --- */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import validador from 'gltf-validator';
import { describe, expect, it, vi } from 'vitest';
import { conferirPaleta } from '../../../modulos/exportador-gltf/src/conferencia.js';
import { exportarGltf } from '../../../modulos/exportador-gltf/src/index.js';
import { gerarImagemDeCor, pngInteiro } from '../../../modulos/textura/src/index.js';
import { adaptarThree } from '../../../src/autoria/adaptar-three.js';
import { trocarMateriaisDoModelo } from '../../../src/bancada/sessao/trocar-materiais.js';
import { exportarArquivoObj } from '../../../tools/modelar/exportar-obj.mjs';
import { adaptarV3 } from '../../nucleo/adaptador.js';
import { OPS, REGISTRO_OPERACOES, criarRegistroComExtensoes, neutroCanonico, nucleo } from '../../nucleo/entrada.js';
import { FORMATO_EXTENSAO_NATIVA } from '../../nucleo/extensoes.js';
import { confiarNaMemoriaDoRegistro, criarMemoriaDeExecucao } from '../../nucleo/memoria-de-execucao.js';
import { criarContratoUsoOperacao, usoDaOperacao } from '../../nucleo/uso-operacoes.js';

/* um passo que dá coordenada a toda face que já existe, para pôr antes do último passo do exemplo de cada operação */
const VESTIR = { nome: 'vestir', id: 'teste.vestir', executar: (st) => { st.temCoordenada = true; for (const f of st.F.values()) f.uv = Object.fromEntries(f.vs.map((v, k) => [v, [k / 16, (f.id % 13) / 16]])); } };
const registro = (extra = {}) => ({ listar: () => REGISTRO_OPERACOES.listar(), resolver: (n) => extra[n] ?? (n === 'vestir' ? VESTIR : REGISTRO_OPERACOES.resolver(n)) });
const rodar = (u, passos, extra) => nucleo(passos, u.PARAMS, u.TOPO, u.MATERIAIS, u.ESQUELETO, u.ALIASES, { registroOperacoes: registro(extra) });
/** `leva`, `recusa` ou `perde`: o que sai quando o exemplo da operação roda sobre faces com coordenada. */
function destino(op, extra) {
  const u = usoDaOperacao(op).exemplo; const antes = u.PASSOS.length > 1 ? u.PASSOS.slice(0, -1) : [['cubo', { lado: 0.1, em: [9, 9, 9] }]]; const passos = [...antes, ['vestir', {}], u.PASSOS.at(-1)];
  const vestida = rodar(u, [...antes, ['vestir', {}]], extra); let n; try { n = rodar(u, passos, extra); } catch (e) { if (e.message.includes('perderia a coordenada de imagem')) return 'recusa'; throw e; }
  expect(n.orfaos, op).toEqual([]);
  for (const f of n.F.values()) { const o = vestida.F.get(f.id); if (o && !f.uv) return 'perde'; if (f.uv) for (const v of f.vs) { if (!f.uv[v]) return 'perde'; if (o?.uv[v]) expect(f.uv[v], op).toEqual(o.uv[v]); } }
  if (['espelha', 'arranja'].includes(op)) { expect(n.F.size, op).toBe(2 * vestida.F.size); if ([...n.F.values()].some((f) => !f.uv)) return 'perde'; }
  return 'leva';
}
const LEVA = ['moveV', 'moveF', 'moveA', 'vira', 'apagaFace', 'displace', 'encostar', 'transladar', 'rotaciona', 'espelha', 'arranja', 'pincel', 'solido', 'liso', 'material', 'parte', 'pesar', 'limparLascas'];
/* as que fazem forma nova, e a coordenada das faces que já existiam segue como estava */
const CRIA = ['cubo', 'cilindro', 'esfera', 'cone', 'plano', 'chamferBox', 'lathe', 'loft', 'extrusao', 'inflate', 'publicarPorta', 'subdivisao', 'friso'];
const RECUSA = ['extruda', 'mescla', 'furo', 'arredondarAresta', 'filete', 'unir', 'subtrair', 'intersectar', 'arredondarCostura', 'aberturaPorContorno', 'aparar', 'divisaoPorContorno', 'cortarPorPlano'];

/* um quadrado em duas faces, com emenda na diagonal quando `emenda`, feito por uma extensão */
const manifesto = { formato: FORMATO_EXTENSAO_NATIVA, id: 'teste.extensao.quadro', versao: '1.0.0', operacao: { id: 'teste.operacao.quadro', nome: 'quadro', versao: '1.0.0', categoria: 'extensao', artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1'] }, efeitos: ['cria-geometria'], identidade: 'cria-por-passo', uso: criarContratoUsoOperacao('quadro', { intencao: 'Dois triângulos com coordenada de imagem.', campos: { uv: ['lista', 'As coordenadas dos dois triângulos.'] }, obrigatorios: [], passos: [['quadro', {}]], precondicoes: [], limites: [], diagnosticos: [] }) } };
const UV = [[[0, 0.5], [0.5, 0.5], [0.5, 0]], [[0.6, 0.5], [0.9, 0], [0.6, 0]]];
function peca({ uv = UV, extras = [], ossos = false } = {}, opcoes = {}) {
  const r = confiarNaMemoriaDoRegistro(criarRegistroComExtensoes({ registroBase: REGISTRO_OPERACOES, extensoes: [{ manifesto, implementacao: (c) => {
    [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]].forEach((p, i) => c.emitirVertice(i, p, ossos ? { pesos: [['raiz', 1], ...(i > 1 ? [['ponta', 1]] : [])] } : {})); [[0, 1, 2], [0, 2, 3]].forEach((f, i) => c.emitirFace(i, f, uv[i] ? { uv: uv[i] } : {}));
  } }] }));
  return nucleo([['quadro', {}], ['parte', { sel: { tudo: true }, nome: 'p' }], ['material', { sel: { tudo: true }, usa: 'm' }], ...extras], {}, {}, { m: {}, n: {} }, ossos ? { ossos: [{ nome: 'raiz', pivo: [0, 0, 0] }, { nome: 'ponta', pai: 'raiz', pivo: [0, 0.5, 0] }] } : null, [], { registroOperacoes: r, ...opcoes });
}
const MATERIAIS = { m: { imagem: { gerador: 'xadrez', lado: 256 } } };

describe('as operações do núcleo', () => {
  it('toda operação está na lista das que levam a coordenada, das que criam ao lado ou das que recusam, e faz o que a lista diz', () => {
    expect([...LEVA, ...CRIA, ...RECUSA].sort()).toEqual(Object.keys(OPS).sort());
    expect(Object.fromEntries(Object.keys(OPS).map((op) => [op, destino(op)]))).toEqual({ ...Object.fromEntries([...LEVA, ...CRIA].map((o) => [o, 'leva'])), ...Object.fromEntries(RECUSA.map((o) => [o, 'recusa'])) });
  });
  it('acusa a operação que perde a coordenada de uma face, a que põe canto novo e a que troca a face por outra', () => {
    const base = REGISTRO_OPERACOES.resolver('transladar'); const com = (executar) => () => destino('transladar', { transladar: { ...base, executar } });
    expect(com((st) => { delete [...st.F.values()][0].uv; })()).toBe('recusa');
    expect(com((st) => { const f = [...st.F.values()][0]; f.uv = { ...f.uv }; delete f.uv[f.vs[0]]; })()).toBe('recusa');
    expect(com((st) => { const [id, f] = [...st.F][0]; st.F.delete(id); st.F.set(777, { ...f, id: 777, uv: undefined }); })()).toBe('recusa');
    expect(com(() => {})()).toBe('leva');
  });
  it('recusa a coordenada que falta num canto, fora de 0 a 1 ou que não é número, com a face e o motivo', () => {
    const motivo = (uv) => peca({ uv }).orfaos[0]?.motivo; expect(motivo(UV)).toBeUndefined();
    expect(motivo([UV[0].slice(1), UV[1]])).toMatch(/face local 0: `uv` precisa de um \[u, v\] por canto \(3\), e veio 2/);
    expect(motivo([UV[0], [[0, 0], [1.2, 0], [0, 1]]])).toMatch(/face local 1: a coordenada de imagem é \[u, v\] de 0 a 1, e veio \[1.2,0\]/); expect(motivo([[[NaN, 0], [0, 1], [1, 1]], UV[1]])).toMatch(/face local 0/);
  });
  it('só entra na forma canônica da face que a tem, e a peça sem ela fica como era', () => {
    const sem = neutroCanonico(peca({ uv: [] })), uma = neutroCanonico(peca({ uv: [UV[0]] })); expect(sem.F.every((l) => l.every((x) => !(x && typeof x === 'object' && 'uv' in x)))).toBe(true);
    expect(uma.F[1]).toEqual(sem.F[1]); expect(uma.F[0].filter((x) => !x?.uv)).toEqual(sem.F[0]); expect(uma.F[0].find((x) => x?.uv)).toEqual({ uv: UV[0] }); expect(JSON.parse(JSON.stringify(uma))).toEqual(uma);
  });
  it('a face virada leva a coordenada de cada canto, e a execução que recomeça da memória ainda recusa', () => {
    const virada = peca({ extras: [['vira', { sel: { tudo: true } }]] }), f = [...virada.F.values()][0]; expect(f.vs.map((v) => f.uv[v])).toEqual([...UV[0]].reverse());
    const memoria = { ...criarMemoriaDeExecucao(), deveGuardar: () => true }; peca({ extras: [['transladar', { d: [0, 1, 0] }]] }, { memoria }); expect(memoria.estatisticas.guardados).toBeGreaterThan(0);
    expect(() => peca({ extras: [['transladar', { d: [0, 1, 0] }], ['extruda', { face: 1, dist: 0.1 }]] }, { memoria })).toThrow(/'extruda' perderia a coordenada de imagem/); expect(memoria.estatisticas.restaurados).toBe(1);
  });
});

describe('as saídas', () => {
  it('a bancada e o glTF põem a mesma imagem nos mesmos cantos, em branco e sem repetir na beira', async () => {
    const neutro = peca({ ossos: true }), malha = adaptarThree(neutro, { materiais: MATERIAIS }).partes.get('p').children[0]; const uv = Array.from(malha.geometry.getAttribute('uv').array); expect(uv).toEqual(UV.flat(2).map(Math.fround));
    expect(malha.material.color.getHexString()).toBe('ffffff'); expect(malha.material.map).toMatchObject({ colorSpace: 'srgb', wrapS: 1001, wrapT: 1001, flipY: false }); const imagem = gerarImagemDeCor(MATERIAIS.m.imagem); expect(Buffer.compare(Buffer.from(malha.material.map.image.data), Buffer.from(imagem.rgba))).toBe(0);
    const { json, bin, bytes } = exportarGltf({ neutro, materiais: MATERIAIS, esqueleto: { ossos: [{ nome: 'raiz', pivo: [0, 0, 0] }, { nome: 'ponta', pai: 'raiz', pivo: [0, 0.5, 0] }] } });
    const v = json.bufferViews[json.images[0].bufferView]; expect(Buffer.compare(Buffer.from(bin.subarray(v.byteOffset, v.byteOffset + v.byteLength)), Buffer.from(pngInteiro(imagem)))).toBe(0);
    expect(json.samplers).toEqual([{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }]); expect(json.materials).toHaveLength(1); expect(json.materials[0].pbrMetallicRoughness).toMatchObject({ baseColorFactor: [1, 1, 1, 1], baseColorTexture: { index: 0, texCoord: 0 } });
    /* os dois vértices da diagonal têm dois lugares na imagem: quatro viram seis, com os mesmos pesos */
    const ler = (nome, n) => { const a = json.accessors[json.meshes[0].primitives[0].attributes[nome]], b = json.bufferViews[a.bufferView]; const d = new Float32Array(bin.buffer.slice(bin.byteOffset + b.byteOffset, bin.byteOffset + b.byteOffset + a.count * n * 4)); return Array.from({ length: a.count }, (_, i) => Array.from(d.subarray(n * i, n * i + n))); };
    const pos = ler('POSITION', 3), pesos = ler('WEIGHTS_0', 4); expect(pos).toHaveLength(6); for (const [i, p] of pos.entries()) for (const [j, q] of pos.entries()) if (`${p}` === `${q}`) expect(pesos[i]).toEqual(pesos[j]);
    const r = await validador.validateBytes(bytes); expect([r.issues.numErrors, r.issues.numWarnings]).toEqual([0, 0]);
  });
  it('recusa a face com canto sem coordenada num material com imagem, na bancada e no glTF', () => {
    const neutro = peca({ uv: [UV[0]] }); for (const saida of [() => adaptarThree(neutro, { materiais: MATERIAIS }), () => exportarGltf({ neutro, materiais: MATERIAIS })]) expect(saida).toThrow(/a face 1, do material 'm', que tem imagem, está sem coordenada no vértice 0/);
    expect(() => exportarGltf({ neutro, materiais: { m: { cor: '#808080' } } })).not.toThrow();
  });
  it('a troca de material na página põe e tira a imagem', () => {
    const neutro = peca(), lisa = { m: { cor: '#808080' } }, { partes } = adaptarThree(neutro, { materiais: lisa }), modelo = { neutro, partes, receita: {}, rotulo: 'p' }; const malha = partes.get('p').children[0]; expect(malha.geometry.getAttribute('uv')).toBeUndefined();
    expect(trocarMateriaisDoModelo(modelo, MATERIAIS)).toEqual({ trocado: true, malhas: 1 }); expect(malha.material.map).toBeTruthy(); expect(malha.geometry.getAttribute('uv').count).toBe(6);
    expect(trocarMateriaisDoModelo(modelo, lisa).trocado).toBe(true); expect(malha.material.map).toBeNull(); expect(malha.geometry.getAttribute('uv')).toBeUndefined();
  });
  it('a paleta e o adaptador da Oficina recusam a imagem, e o OBJ recusa com textura e avisa sem ela', async () => {
    const neutro = peca(); expect(() => conferirPaleta({ neutro, materiais: MATERIAIS, paleta: [{ cor: '#FFFFFF', mistura: 'opaco', opacidade: null }] })).toThrow(/pede textura ou mapa \(imagem 'xadrez'\)/); expect(() => adaptarV3(neutro, { tex: { texCanvas: () => ({}) } }, MATERIAIS)).toThrow(/o material 'm' tem imagem de cor, e este adaptador pinta no atlas dele/);
    const pasta = mkdtempSync(join(tmpdir(), 'obj-')), erro = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    try {
      const carregada = { nome: 'p', receita: { PASSOS: [['cubo', { lado: 1 }], ['parte', { sel: { tudo: true }, nome: 'p' }], ['material', { sel: { tudo: true }, usa: 'm' }]], MATERIAIS } }, saida = join(pasta, 'a.obj');
      await expect(exportarArquivoObj({ carregada, saida, comTextura: true })).rejects.toThrow(/o OBJ não leva a imagem de cor do material 'm'/);
      await exportarArquivoObj({ carregada, saida }); expect(erro.mock.calls.flat().join('')).toMatch(/Aviso: o OBJ não leva a imagem de cor do material 'm'.*só com a forma/);
    } finally { erro.mockRestore(); rmSync(pasta, { recursive: true, force: true }); }
  });
});
