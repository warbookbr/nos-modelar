/* fundir.js — o arquivo de um nível: sem clipes, com o nome de cena fixo e com os materiais lisos de mesma superfície num só, a cor passando
   para o vértice. Material com imagem e material transparente ficam como vieram; opaco, emissivo, recorte e transparente não se misturam.
   A fusão é dentro de cada malha: nó e malha são identidade, e juntar dois mudaria o que o jogo já referencia. */
import { canonico, ordemDeTexto, recusar, sha256 } from './base.js';
import { ALVO_INDICES, ALVO_VERTICES, Escritor, conferirNomes, lerAcessor, valorDe } from './documento.js';

export const NOME_DA_CENA = 'objeto';
export const GERADOR = 'Modelar pacote-gltf 1.0';

export function classeDoMaterial(m) {
  if (m.alphaMode === 'BLEND' || m.extensions?.KHR_materials_transmission) return 'transparente';
  if (m.emissiveTexture || m.emissiveFactor?.some((x) => x > 0)) return 'emissivo';
  return m.alphaMode === 'MASK' ? 'recorte' : 'opaco';
}
const temImagem = (m) => canonico(m).includes('"index":');
export const corDoMaterial = (m) => m.pbrMetallicRoughness?.baseColorFactor ?? [1, 1, 1, 1];

/** A superfície sem o nome e sem a cor, e o nome permanente do material fundido: depende só dela, e não do que mais há no arquivo. */
export function superficieDe(m) {
  const { name: _, pbrMetallicRoughness: pbr = {}, ...resto } = m;
  const { baseColorFactor: __, roughnessFactor = 1, metallicFactor = 1, ...outros } = pbr;
  const chave = canonico({ ...resto, pbrMetallicRoughness: { ...outros, roughnessFactor, metallicFactor } });
  const comum = canonico({ doubleSided: true, pbrMetallicRoughness: { roughnessFactor, metallicFactor } });
  const nome = `${classeDoMaterial(m)}-r${Math.round(roughnessFactor * 100)}-m${Math.round(metallicFactor * 100)}${chave === comum ? '' : `-${sha256(chave).slice(0, 8)}`}`;
  return { chave, nome };
}
export const funde = (m) => classeDoMaterial(m) !== 'transparente' && !temImagem(m);

const juntarTipados = (lista) => {
  const saida = new lista[0].constructor(lista.reduce((s, x) => s + x.length, 0));
  let o = 0;
  for (const x of lista) { saida.set(x, o); o += x.length; }
  return saida;
};

/** `{ bytes, triangulos, vertices }` do nível a partir do documento aberto. */
export function arquivoDoNivel(doc) {
  const { json } = doc;
  conferirNomes(json);
  if (!json.meshes?.length) recusar('sem-malha', 'O arquivo não tem malha.');
  const originais = json.materials ?? [];
  const prims = json.meshes.flatMap((m) => m.primitives);
  if (prims.some((p) => p.material === undefined)) recusar('material-ausente', 'Há parte da malha sem material.');

  /* por superfície, se as cores diferem no arquivo inteiro: aí a cor vai para o vértice */
  const cores = new Map();
  for (const p of prims) {
    const m = originais[p.material];
    if (!funde(m)) continue;
    const { chave } = superficieDe(m);
    const s = cores.get(chave) ?? { vistas: new Set(), deVertice: false };
    s.vistas.add(canonico(corDoMaterial(m)));
    s.deVertice ||= p.attributes.COLOR_0 !== undefined;
    cores.set(chave, s);
  }
  const porVertice = (chave) => cores.get(chave).deVertice || cores.get(chave).vistas.size > 1;

  const escritor = new Escritor();
  const materiais = [];
  const indiceDoMaterial = new Map();
  const material = (chave, fazer) => {
    if (!indiceDoMaterial.has(chave)) { indiceDoMaterial.set(chave, materiais.length); materiais.push(fazer()); }
    return indiceDoMaterial.get(chave);
  };
  let triangulos = 0;
  let vertices = 0;
  /* o que o manifesto diz de cada material: a classe, a imagem, onde ficou a cor e quais materiais entraram nele */
  const fichas = new Map();
  const imagemDe = (m) => {
    const t = m.pbrMetallicRoughness?.baseColorTexture;
    if (!t) return null;
    const v = json.bufferViews[json.images[json.textures[t.index].source].bufferView];
    return sha256(doc.bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength));
  };
  const anotar = (indice, lista, cor) => {
    const id = materiais[indice].name;
    const f = fichas.get(id) ?? { id, classe: classeDoMaterial(materiais[indice]), imagem: imagemDe(originais[lista[0].material]), cor, fundidos: new Set() };
    for (const p of lista) f.fundidos.add(originais[p.material].name);
    fichas.set(id, f);
  };

  const meshes = json.meshes.map((malha) => {
    const grupos = new Map();
    malha.primitives.forEach((p, i) => {
      const m = originais[p.material];
      const juntavel = funde(m) && (p.mode ?? 4) === 4;
      const assinatura = Object.keys(p.attributes).filter((k) => k !== 'COLOR_0').sort().map((k) => { const a = json.accessors[p.attributes[k]]; return `${k}:${a.componentType}:${a.type}`; }).join();
      const chave = juntavel ? `${superficieDe(m).chave}|${assinatura}` : `solta ${i}`;
      if (!grupos.has(chave)) grupos.set(chave, { juntavel, lista: [] });
      grupos.get(chave).lista.push(p);
    });
    const primitives = [...grupos.values()].map(({ juntavel, lista }) => {
      const base = originais[lista[0].material];
      const superficie = juntavel ? superficieDe(base) : null;
      const colorido = juntavel && porVertice(superficie.chave);
      const nomes = Object.keys(lista[0].attributes).filter((k) => k !== 'COLOR_0').sort();
      const lidos = lista.map((p) => Object.fromEntries(nomes.map((k) => [k, lerAcessor(doc, p.attributes[k])])));
      const quantos = lidos.map((l) => l.POSITION.quantos);
      const attributes = {};
      for (const k of nomes) attributes[k] = escritor.acessor({ ...lidos[0][k], dados: juntarTipados(lidos.map((l) => l[k].dados)), limites: k === 'POSITION' }, ALVO_VERTICES);
      if (colorido) {
        const cor = new Uint16Array(4 * quantos.reduce((a, b) => a + b, 0));
        let v = 0;
        lista.forEach((p, i) => {
          const fator = corDoMaterial(originais[p.material]);
          const antes = p.attributes.COLOR_0 === undefined ? null : lerAcessor(doc, p.attributes.COLOR_0);
          for (let k = 0; k < quantos[i]; k += 1, v += 1) for (let c = 0; c < 4; c += 1) cor[4 * v + c] = Math.round(65535 * fator[c] * (antes && c < antes.n ? valorDe(antes, k * antes.n + c) : 1));
        });
        attributes.COLOR_0 = escritor.acessor({ dados: cor, tipo: 'VEC4', componente: 5123, normalizado: true }, ALVO_VERTICES);
      } else if (lista[0].attributes.COLOR_0 !== undefined) attributes.COLOR_0 = escritor.acessor(lerAcessor(doc, lista[0].attributes.COLOR_0), ALVO_VERTICES);
      const total = quantos.reduce((a, b) => a + b, 0);
      const indices = [];
      let inicio = 0;
      lista.forEach((p, i) => {
        const proprios = p.indices === undefined ? Array.from({ length: quantos[i] }, (_, k) => k) : lerAcessor(doc, p.indices).dados;
        for (const x of proprios) indices.push(x + inicio);
        inicio += quantos[i];
      });
      const curto = total <= 65535;
      const idx = escritor.acessor({ dados: (curto ? Uint16Array : Uint32Array).from(indices), tipo: 'SCALAR', componente: curto ? 5123 : 5125 }, ALVO_INDICES);
      triangulos += (lista[0].mode ?? 4) === 4 ? indices.length / 3 : 0;
      vertices += total;
      const usado = juntavel
        ? material(`fundido ${superficie.chave}`, () => ({ ...structuredClone(base), name: superficie.nome, pbrMetallicRoughness: { ...structuredClone(base.pbrMetallicRoughness), baseColorFactor: colorido ? [1, 1, 1, 1] : corDoMaterial(base) } }))
        : material(`original ${lista[0].material}`, () => structuredClone(base));
      anotar(usado, lista, colorido || attributes.COLOR_0 !== undefined ? 'vertice' : 'material');
      return { attributes, indices: idx, material: usado, ...(lista[0].mode === undefined ? {} : { mode: lista[0].mode }) };
    });
    return { ...structuredClone(malha), primitives };
  });
  const repetido = materiais.map((m) => m.name).find((n, i, l) => l.indexOf(n) !== i);
  if (repetido) recusar('nome-repetido', `O material fundido '${repetido}' tem o nome de um que já existe.`, { nome: repetido });

  const skins = json.skins?.map((s) => ({ ...s, ...(s.inverseBindMatrices === undefined ? {} : { inverseBindMatrices: escritor.acessor(lerAcessor(doc, s.inverseBindMatrices)) }) }));
  const images = json.images?.map((i) => {
    const v = json.bufferViews[i.bufferView];
    return { ...i, bufferView: escritor.vista(doc.bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength)) };
  });
  const semClipes = { materials: materiais };
  const usadas = (json.extensionsUsed ?? []).filter((e) => !e.startsWith('KHR_materials_') || JSON.stringify(semClipes).includes(`"${e}"`));
  const bytes = escritor.fechar({
    asset: { ...json.asset, generator: GERADOR },
    scene: 0,
    scenes: [{ ...json.scenes[0], name: NOME_DA_CENA }],
    nodes: json.nodes,
    meshes,
    ...(skins ? { skins } : {}),
    materials: materiais,
    ...(json.textures ? { textures: json.textures } : {}),
    ...(images ? { images } : {}),
    ...(json.samplers ? { samplers: json.samplers } : {}),
    ...(usadas.length ? { extensionsUsed: usadas } : {}),
    ...(json.extensionsRequired ? { extensionsRequired: json.extensionsRequired } : {}),
    ...(json.extras ? { extras: json.extras } : {}),
  });
  return {
    bytes, triangulos, vertices,
    nos: json.nodes.map((n) => n.name),
    malhas: meshes.map((m) => m.name),
    materiais: [...fichas.values()].map((f) => ({ ...f, fundidos: [...f.fundidos].sort(ordemDeTexto) })),
  };
}
