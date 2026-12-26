/* documento.js — lê um .glb em dados tipados e escreve outro, sem compressão nem conta que mude com a máquina. Serve a qualquer objeto:
   só conhece o glTF. O que ele não sabe reescrever (câmera, morfo, compressão, arquivo de fora) é recusado, e não perdido em silêncio. */
import { escreverGlb, lerGlb } from '../../exportador-gltf/src/glb.js';
import { recusar } from './base.js';

export const COMPONENTE = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
export const ITENS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };
export const ALVO_VERTICES = 34962;
export const ALVO_INDICES = 34963;
const DO_TOPO = ['asset', 'scene', 'scenes', 'nodes', 'meshes', 'skins', 'animations', 'materials', 'textures', 'images', 'samplers', 'accessors', 'bufferViews', 'buffers', 'extensionsUsed', 'extensionsRequired', 'extras'];
const DO_NO = ['name', 'children', 'mesh', 'skin', 'translation', 'rotation', 'scale', 'matrix', 'extras'];
const COMPRIMIDOS = ['EXT_meshopt_compression', 'KHR_draco_mesh_compression'];

/** O .glb conferido: `{ json, bin }`. */
export function abrir(bytes) {
  let doc;
  try { doc = lerGlb(bytes); } catch (e) { return recusar('glb-invalido', e.message); }
  const { json } = doc;
  if (!json?.scenes?.length || !Array.isArray(json.nodes)) recusar('glb-invalido', 'O arquivo não tem cena com nós.');
  for (const k of Object.keys(json)) if (!DO_TOPO.includes(k)) recusar('conteudo-nao-suportado', `O pacote não sabe reescrever '${k}'.`, { chave: k });
  for (const e of json.extensionsUsed ?? []) if (COMPRIMIDOS.includes(e)) recusar('conteudo-nao-suportado', `O pacote não lê arquivo com '${e}'.`, { extensao: e });
  if ((json.scene ?? 0) !== 0) recusar('glb-invalido', 'A cena que o arquivo abre não existe.');
  if (json.scenes.length !== 1) recusar('conteudo-nao-suportado', 'O pacote leva uma cena só.');
  if ((json.buffers?.length ?? 0) > 1 || json.buffers?.[0]?.uri || json.images?.some((i) => i.uri)) recusar('conteudo-nao-suportado', 'O .glb precisa levar tudo dentro dele.');
  for (const n of json.nodes) for (const k of Object.keys(n)) if (!DO_NO.includes(k)) recusar('conteudo-nao-suportado', `O pacote não sabe reescrever '${k}' de um nó.`, { chave: k });
  for (const m of json.meshes ?? []) for (const p of m.primitives) if (p.targets) recusar('conteudo-nao-suportado', 'O pacote ainda não leva alvo de morfo.');
  return doc;
}

/** Os nomes são a identidade permanente: cada nó, malha, material e clipe tem um, e sem repetir. */
export function conferirNomes(json) {
  for (const [tipo, lista] of [['nó', json.nodes], ['malha', json.meshes], ['material', json.materials], ['clipe', json.animations]]) {
    const vistos = new Set();
    for (const x of lista ?? []) {
      if (typeof x.name !== 'string' || !x.name) recusar('nome-ausente', `Há ${tipo} sem nome.`, { tipo });
      if (vistos.has(x.name)) recusar('nome-repetido', `Há dois de ${tipo} chamados '${x.name}'.`, { tipo, nome: x.name });
      vistos.add(x.name);
    }
  }
}

/** O acessor como um vetor tipado contínuo, sem o passo do arquivo. */
export function lerAcessor({ json, bin }, i) {
  const a = json.accessors?.[i];
  if (!a || a.sparse || a.bufferView === undefined) recusar('conteudo-nao-suportado', `Acessor ${i} ausente ou esparso.`, { acessor: i });
  const v = json.bufferViews[a.bufferView], T = COMPONENTE[a.componentType], n = ITENS[a.type];
  const elemento = n * T.BYTES_PER_ELEMENT, passo = v.byteStride ?? elemento;
  const de = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  if (a.count && de + (a.count - 1) * passo + elemento > bin.length) recusar('glb-invalido', `Acessor ${i} passa do fim do arquivo.`, { acessor: i });
  const bytes = new Uint8Array(a.count * elemento);
  for (let k = 0; k < a.count; k += 1) bytes.set(bin.subarray(de + k * passo, de + k * passo + elemento), k * elemento);
  return { dados: new T(bytes.buffer), tipo: a.type, componente: a.componentType, normalizado: Boolean(a.normalized), n, quantos: a.count, limites: a.min !== undefined };
}

/** O valor que o número gravado quer dizer. */
export function valorDe(acessor, k) {
  const x = acessor.dados[k];
  if (!acessor.normalizado) return x;
  return acessor.componente === 5121 ? x / 255 : acessor.componente === 5123 ? x / 65535 : Math.max(-1, x / (acessor.componente === 5120 ? 127 : 32767));
}

/** Junta vistas e acessores e fecha o .glb. */
export class Escritor {
  constructor() { this.pedacos = []; this.tamanho = 0; this.vistas = []; this.acessores = []; }

  vista(bytes, { alvo, passo } = {}) {
    const v = { buffer: 0, byteOffset: this.tamanho, byteLength: bytes.length, ...(passo ? { byteStride: passo } : {}), ...(alvo ? { target: alvo } : {}) };
    const folga = (4 - (bytes.length % 4)) % 4;
    this.pedacos.push(bytes, new Uint8Array(folga));
    this.tamanho += bytes.length + folga;
    this.vistas.push(v);
    return this.vistas.length - 1;
  }

  acessor({ dados, tipo, componente, normalizado, limites }, alvo) {
    const n = ITENS[tipo], quantos = dados.length / n, elemento = n * dados.BYTES_PER_ELEMENT;
    let bytes = new Uint8Array(dados.buffer, dados.byteOffset, dados.byteLength), passo;
    if (alvo === ALVO_VERTICES && elemento % 4) {
      passo = elemento + 4 - (elemento % 4);
      const largo = new Uint8Array(quantos * passo);
      for (let k = 0; k < quantos; k += 1) largo.set(bytes.subarray(k * elemento, (k + 1) * elemento), k * passo);
      bytes = largo;
    }
    const a = { bufferView: this.vista(bytes, { alvo, passo }), componentType: componente, count: quantos, type: tipo, ...(normalizado ? { normalized: true } : {}) };
    if (limites) {
      a.min = new Array(n).fill(Infinity); a.max = new Array(n).fill(-Infinity);
      for (let i = 0; i < dados.length; i += 1) { a.min[i % n] = Math.min(a.min[i % n], dados[i]); a.max[i % n] = Math.max(a.max[i % n], dados[i]); }
    }
    this.acessores.push(a);
    return this.acessores.length - 1;
  }

  fechar(json) {
    const bin = new Uint8Array(this.tamanho);
    let o = 0;
    for (const p of this.pedacos) { bin.set(p, o); o += p.length; }
    return escreverGlb({ ...json, ...(this.acessores.length ? { accessors: this.acessores } : {}), ...(this.vistas.length ? { bufferViews: this.vistas, buffers: [{ byteLength: bin.length }] } : {}) }, bin);
  }
}
