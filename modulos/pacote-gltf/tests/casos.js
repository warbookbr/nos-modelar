/* casos.js — o material dos testes do pacote: uma caixa sem ossos, o objeto sintético com pele e clipes do exportador e os modos de
   estragar um pacote já montado. */
import validador from 'gltf-validator';
import { exportarGltf } from '../../exportador-gltf/src/index.js';
import { escreverGlb, lerGlb } from '../../exportador-gltf/src/glb.js';
import { ESQUELETO, clipesSinteticos, corpoSintetico } from '../../exportador-gltf/tests/corpo-sintetico.js';
import { conferirPacote, montarPacote, sha256 } from '../src/index.js';

export const validar = (bytes) => validador.validateBytes(bytes, { maxIssues: 0 });

/* uma caixa de 12 triângulos, um material por par de faces; `materiais` diz o que cada um é */
export const MATERIAIS_DA_CAIXA = { tinta: { cor: '#336699' }, borda: { cor: '#aa2211' }, detalhe: { cor: '#dddddd' } };
export function caixa(materiais = MATERIAIS_DA_CAIXA, nomes = Object.keys(materiais)) {
  const pts = [[0, 0, 0], [0.2, 0, 0], [0.2, 0.1, 0], [0, 0.1, 0], [0, 0, 0.05], [0.2, 0, 0.05], [0.2, 0.1, 0.05], [0, 0.1, 0.05]];
  const tris = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [3, 7, 6], [3, 6, 2], [0, 4, 7], [0, 7, 3], [1, 2, 6], [1, 6, 5]];
  const neutro = { V: new Map(pts.map((p, i) => [i, p])), F: new Map(tris.map((t, i) => [i, { id: i, vs: t, parte: 'caixa', material: nomes[Math.floor(i / 2) % nomes.length] }])) };
  return exportarGltf({ nome: 'caixa', neutro, materiais }).bytes;
}

export function articulado({ cores = { tronco: '#557755', membros: '#bb8866' }, clipes = clipesSinteticos(), nivel = 1500 } = {}) {
  const neutro = corpoSintetico(nivel);
  for (const f of neutro.F.values()) f.material = f.parte;
  for (const f of neutro.F.values()) f.parte = 'forma';
  const r = exportarGltf({ nome: 'articulado', neutro, materiais: Object.fromEntries(Object.entries(cores).map(([k, cor]) => [k, { cor, aspereza: 0.9, metalicidade: 0 }])), esqueleto: ESQUELETO, clipes });
  return { bytes: r.bytes, movimentos: r.movimentos };
}

/* o .glb com um atributo a mais numa primitiva, gravado em ponto flutuante no fim do binário */
export function comAtributo(bytes, qual, nome, tipo, valores) {
  const { json, bin } = lerGlb(Uint8Array.from(bytes));
  const p = json.meshes[0].primitives[qual], dados = new Float32Array(valores(json.accessors[p.attributes.POSITION].count));
  json.bufferViews.push({ buffer: 0, byteOffset: bin.length, byteLength: dados.byteLength, target: 34962 });
  json.accessors.push({ bufferView: json.bufferViews.length - 1, componentType: 5126, count: json.accessors[p.attributes.POSITION].count, type: tipo });
  p.attributes[nome] = json.accessors.length - 1;
  const junto = new Uint8Array(bin.length + dados.byteLength);
  junto.set(bin); junto.set(new Uint8Array(dados.buffer), bin.length);
  json.buffers[0].byteLength = junto.length;
  return escreverGlb(json, junto);
}

/* um PNG de 1 ponto */
export const PONTO = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'));
/* o material `qual` passa a ter a imagem, e as primitivas dele, coordenada */
export function comImagem(bytes, qual, png = PONTO) {
  let b = bytes;
  lerGlb(bytes).json.meshes[0].primitives.forEach((p, i) => { if (p.material === qual) b = comAtributo(b, i, 'TEXCOORD_0', 'VEC2', (n) => new Array(2 * n).fill(0.5)); });
  const { json, bin } = lerGlb(Uint8Array.from(b));
  const junto = new Uint8Array(bin.length + png.length);
  junto.set(bin); junto.set(png, bin.length);
  json.bufferViews.push({ buffer: 0, byteOffset: bin.length, byteLength: png.length });
  json.images = [{ bufferView: json.bufferViews.length - 1, mimeType: 'image/png' }];
  json.samplers = [{ wrapS: 33071, wrapT: 33071 }];
  json.textures = [{ sampler: 0, source: 0 }];
  json.materials[qual].pbrMetallicRoughness.baseColorTexture = { index: 0 };
  json.buffers[0].byteLength = junto.length;
  return escreverGlb(json, junto);
}

/* o mesmo arquivo com o JSON mexido */
export function mexer(bytes, f) {
  const { json, bin } = lerGlb(Uint8Array.from(bytes));
  f(json, bin);
  return escreverGlb(json, bin);
}

/* o menor objeto com pele e clipes: uma caixa em três ossos, para os testes que alteram campo por campo */
const OSSOS = {
  formato: 'modelar.esqueleto@1', id: 'pequeno',
  ossos: [{ nome: 'raiz', pai: null, pivo: [0, 0, 0] }, { nome: 'haste', pai: 'raiz', pivo: [0, 0.05, 0] }, { nome: 'ponta', pai: 'haste', pivo: [0.1, 0.05, 0] }],
  cadeias: { apoio: { ossos: ['haste', 'ponta'] } }, apoios: { base: { cadeia: 'apoio', pontos: { frente: [0, 0, 0] } } },
};
const clipe = (id, repete) => ({
  formato: 'modelar.clipe@1', id, esqueleto: 'pequeno', duracao: 1, repete, velocidade: [0, 0, 1], fase: {},
  canais: [{ osso: 'haste', caminho: 'rotacao', interpolacao: 'linear', tempos: [0, 0.5, 1], valores: [[0, 0, 0, 1], [0, 0, 0.0871557, 0.9961947], [0, 0, 0, 1]] }],
  contatos: [{ apoio: 'base', ponto: 'frente', de: 0, ate: 0.5, arrasta: false }], eventos: [{ nome: 'toque', tempo: 0.25 }, { nome: 'toque', tempo: 0.75 }],
  comanda: null, saiDe: null, voltaA: null, deslocamento: [],
});
export function pequeno() {
  const pts = [[0, 0, 0], [0.2, 0, 0], [0.2, 0.1, 0], [0, 0.1, 0], [0, 0, 0.05], [0.2, 0, 0.05], [0.2, 0.1, 0.05], [0, 0.1, 0.05]];
  const tris = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [3, 7, 6], [3, 6, 2], [0, 4, 7], [0, 7, 3], [1, 2, 6], [1, 6, 5]];
  const neutro = {
    V: new Map(pts.map((p, i) => [i, p])),
    F: new Map(tris.map((t, i) => [i, { id: i, vs: t, parte: 'forma', material: i < 6 ? 'a' : 'b' }])),
    pesos: new Map(pts.map((p, i) => [i, new Map(p[0] ? [['haste', 0.5], ['ponta', 0.5]] : [['haste', 1]])])),
  };
  const r = exportarGltf({ nome: 'pequeno', neutro, materiais: { a: { cor: '#336699' }, b: { cor: '#aa2211' } }, esqueleto: OSSOS, clipes: [clipe('gira', true), clipe('uma', false)] });
  return { bytes: r.bytes, movimentos: r.movimentos };
}

/* uma caixa de 0,2 x 0,1 x 0,05 m com um canto na origem, presa a um osso que gira `graus` em volta do eixo Y em 1 s: o espaço que
   ela ocupa sai da conta à mão */
export function girada(graus) {
  const pts = [[0, 0, 0], [0.2, 0, 0], [0.2, 0.1, 0], [0, 0.1, 0], [0, 0, 0.05], [0.2, 0, 0.05], [0.2, 0.1, 0.05], [0, 0.1, 0.05]];
  const tris = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [3, 7, 6], [3, 6, 2], [0, 4, 7], [0, 7, 3], [1, 2, 6], [1, 6, 5]];
  const neutro = { V: new Map(pts.map((p, i) => [i, p])), F: new Map(tris.map((t, i) => [i, { id: i, vs: t, parte: 'forma', material: 'a' }])), pesos: new Map(pts.map((_, i) => [i, new Map([['haste', 1]])])) };
  const meio = (graus * Math.PI) / 360;
  const gira = { ...clipe('gira', false), canais: [{ osso: 'haste', caminho: 'rotacao', interpolacao: 'linear', tempos: [0, 1], valores: [[0, 0, 0, 1], [0, Math.sin(meio), 0, Math.cos(meio)]] }] };
  const r = exportarGltf({ nome: 'girada', neutro, materiais: { a: { cor: '#336699' } }, esqueleto: OSSOS, clipes: [gira] });
  return montarPacote({ id: 'objeto-a', versao: '1.0.0', classe: 'medio', niveis: [{ nome: 'perto', bytes: r.bytes }], movimentos: r.movimentos });
}

/* o .glb que diz o mesmo que `movimentos`, como o exportador faz */
export function comMovimentos(bytes, movimentos) {
  return mexer(bytes, (j) => {
    j.animations = movimentos.clipes.map(({ id, ...movimento }, i) => ({ ...(j.animations.find((a) => a.name === id) ?? j.animations[i]), name: id, extras: { movimento } }));
  });
}

export const montar = (extra = {}) => {
  const a = articulado();
  return montarPacote({ id: 'objeto-a', versao: '1.0.0', classe: 'medio', niveis: [{ nome: 'perto', bytes: a.bytes }], movimentos: a.movimentos, ...extra });
};
export const conferir = (arquivos, id = 'objeto-a', extra = {}) => conferirPacote({ arquivos, id, validar, ...extra });

const manifestoDe = (arquivos, id) => JSON.parse(new TextDecoder().decode(arquivos.get(`${id}/pacote.json`)));
const texto = (v) => new TextEncoder().encode(JSON.stringify(v));

/** Cópia do pacote com o manifesto mexido. */
export function comManifesto(pacote, f, id = 'objeto-a') {
  const arquivos = new Map(pacote), m = manifestoDe(arquivos, id);
  f(m);
  arquivos.set(`${id}/pacote.json`, texto(m));
  return arquivos;
}

/** Cópia com um arquivo trocado e o sha256 dele refeito no manifesto, para a conferência não parar no hash. */
export function comArquivo(pacote, caminho, f, id = 'objeto-a') {
  const arquivos = new Map(pacote);
  const m = manifestoDe(arquivos, id);
  const item = m.arquivos.find((a) => a.caminho.endsWith(caminho));
  const chave = item.caminho.startsWith('../') ? item.caminho.slice(3) : `${id}/${item.caminho}`;
  const antes = arquivos.get(chave);
  const depois = caminho.endsWith('.glb') ? mexer(antes, f) : texto((() => { const j = JSON.parse(new TextDecoder().decode(antes)); f(j); return j; })());
  arquivos.set(chave, depois);
  Object.assign(item, { bytes: depois.length, sha256: sha256(depois) });
  arquivos.set(`${id}/pacote.json`, texto(m));
  return arquivos;
}
