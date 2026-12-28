/* descrever.js — o que um .glb de nível quer dizer para o motor, independente da ordem de vértices, triângulos e materiais: a árvore de
   nós com a pele, os triângulos de cada malha com tudo o que o canto e o material levam, e a cor em separado. A ida e volta compara a
   descrição da entrada com a da saída, e o manifesto guarda o resumo dela e o que se tira do arquivo. */
import { canonico, ordemDeTexto, sha256 } from './base.js';
import { recomprimirPng } from './png.js';
import { compactar, planoDe, QUANTIZACAO } from './compactar.js';
import { lerAcessor, valorDe } from './documento.js';
import { classeDoMaterial, corDoMaterial, funde, superficieDe } from './fundir.js';

const bytesDaVista = ({ json, bin }, i) => { const v = json.bufferViews[i]; return bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength); };
/* `entrada`: a imagem conta como o pacote a regrava, com os mesmos pontos */
export function shaDaImagem(doc, textura, entrada = false) {
  const imagem = doc.json.images[doc.json.textures[textura].source], bytes = bytesDaVista(doc, imagem.bufferView);
  return sha256(entrada && imagem.mimeType === 'image/png' ? recomprimirPng(bytes) : bytes);
}

/* o material sem o nome e a cor, com cada textura trocada pelo sha256 da imagem e pela amostragem */
function superficieCompleta(doc, m, entrada) {
  const trocar = (v) => {
    if (Array.isArray(v)) return v.map(trocar);
    if (!v || typeof v !== 'object') return v;
    const o = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, trocar(x)]));
    if (Number.isInteger(o.index)) { const t = doc.json.textures[o.index]; o.index = [shaDaImagem(doc, o.index, entrada), doc.json.images[t.source].mimeType, doc.json.samplers?.[t.sampler] ?? null]; }
    return o;
  };
  const { name: _, extras, pbrMetallicRoughness: pbr = {}, ...resto } = m;
  const { baseColorFactor: __, ...semCor } = pbr;
  const { fundidos: ___, ...proprios } = extras ?? {};
  return canonico(trocar({ ...resto, pbrMetallicRoughness: semCor, extras: proprios }));
}

const paisDe = (json) => {
  const pai = new Map();
  json.nodes.forEach((n, i) => (n.children ?? []).forEach((c) => pai.set(c, i)));
  return pai;
};

/** Cada nó com pai, transformação e pele, na ordem do arquivo. */
export function nosDe(doc) {
  const { json } = doc, pai = paisDe(json);
  return json.nodes.map((n, i) => ({
    nome: n.name,
    pai: pai.has(i) ? json.nodes[pai.get(i)].name : null,
    translacao: n.translation ?? [0, 0, 0],
    rotacao: n.rotation ?? [0, 0, 0, 1],
    escala: n.scale ?? [1, 1, 1],
    matriz: n.matrix ?? null,
    malha: n.mesh === undefined ? null : json.meshes[n.mesh].name,
    pele: n.skin !== undefined,
  }));
}

/* `nomeDe`: o nome que o material terá no pacote (o de entrada) ou o que tem (o de saída) */
function triangulosDe(doc, no, nomeDe, plano, entrada) {
  const { json } = doc;
  const juntas = no.skin === undefined ? null : json.skins[no.skin].joints.map((i) => json.nodes[i].name);
  const lista = [];
  for (const p of json.meshes[no.mesh].primitives) {
    const nomes = Object.keys(p.attributes).filter((k) => k !== 'COLOR_0').sort();
    /* a entrada conta com a precisão em que o pacote a grava */
    const atributos = Object.fromEntries(Object.keys(p.attributes).map((k) => [k, compactar(plano.get(k), lerAcessor(doc, p.attributes[k])).acessor]));
    const m = json.materials[p.material], fator = corDoMaterial(m), cor = atributos.COLOR_0;
    const material = canonico([nomeDe(m), superficieCompleta(doc, m, entrada), p.mode ?? 4, p.extras ?? null]);
    const indices = p.indices === undefined ? Array.from({ length: atributos.POSITION.quantos }, (_, i) => i) : lerAcessor(doc, p.indices).dados;
    const canto = (i) => {
      const chave = [];
      for (const k of nomes) {
        const a = atributos[k], junta = /^JOINTS_/.test(k), peso = /^WEIGHTS_(\d+)$/.exec(k);
        if (junta) continue;
        chave.push(k);
        for (let c = 0; c < a.n; c += 1) {
          const v = valorDe(a, i * a.n + c);
          /* o osso conta pelo nome, e só onde há peso */
          if (peso && juntas) chave.push(v, v ? juntas[atributos[`JOINTS_${peso[1]}`].dados[i * a.n + c]] : '');
          else chave.push(v);
        }
      }
      return { chave: chave.join(), cor: [0, 1, 2, 3].map((c) => fator[c] * (cor && c < cor.n ? valorDe(cor, i * cor.n + c) : 1)) };
    };
    for (let t = 0; t < indices.length; t += 3) {
      const cantos = [canto(indices[t]), canto(indices[t + 1]), canto(indices[t + 2])];
      lista.push({ chave: [material, ...cantos.map((x) => x.chave)].join('|'), cor: cantos.flatMap((x) => x.cor) });
    }
  }
  return lista.sort((a, b) => ordemDeTexto(a.chave, b.chave) || a.cor.reduce((r, x, i) => r || (Math.abs(x - b.cor[i]) > 1e-3 ? x - b.cor[i] : 0), 0));
}

/** `entrada`: o documento é o de origem, e o material conta com o nome que a fusão lhe dará. */
export function descrever(doc, { entrada = false, pesos8 = false } = {}) {
  const { json } = doc;
  const nomeDe = entrada ? (m) => (funde(m) ? superficieDe(m).nome : m.name) : (m) => m.name;
  const plano = entrada ? planoDe(doc, { pesos8 }) : new Map();
  /* a extensão dos tipos menores é do pacote, e não do que o arquivo diz de si */
  const exigidas = (json.extensionsRequired ?? []).filter((e) => e !== QUANTIZACAO);
  return {
    geral: canonico([json.scenes[0].extras ?? null, json.asset.extras ?? null, json.asset.version, json.extras ?? null, exigidas.length ? exigidas : null, nosDe(doc), json.nodes.map((n) => n.extras ?? null), json.scenes[0].nodes]),
    peles: canonico(json.nodes.map((n) => {
      if (n.skin === undefined) return null;
      const s = json.skins[n.skin];
      return { juntas: s.joints.map((i) => json.nodes[i].name), raiz: s.skeleton === undefined ? null : json.nodes[s.skeleton].name, inversas: s.inverseBindMatrices === undefined ? null : [...lerAcessor(doc, s.inverseBindMatrices).dados] };
    })),
    malhas: new Map(json.nodes.filter((n) => n.mesh !== undefined).map((n) => [n.name, { proprios: canonico([json.meshes[n.mesh].name, json.meshes[n.mesh].extras ?? null, json.meshes[n.mesh].weights ?? null]), triangulos: triangulosDe(doc, n, nomeDe, plano, entrada) }])),
  };
}

/** O que o manifesto diz de um nível, tirado só do arquivo dele. */
export function derivarNivel(doc) {
  const { json } = doc, d = descrever(doc);
  const prims = json.meshes.flatMap((m) => m.primitives);
  const materiais = (json.materials ?? []).map((m, i) => {
    const t = m.pbrMetallicRoughness?.baseColorTexture;
    return {
      id: m.name, classe: classeDoMaterial(m), imagem: t ? shaDaImagem(doc, t.index) : null,
      cor: prims.some((p) => p.material === i && p.attributes.COLOR_0 !== undefined) ? 'vertice' : 'material',
      fundidos: m.extras?.fundidos ?? [m.name],
    };
  });
  return {
    triangulos: prims.reduce((s, p) => s + json.accessors[p.indices ?? p.attributes.POSITION].count / 3, 0),
    vertices: prims.reduce((s, p) => s + json.accessors[p.attributes.POSITION].count, 0),
    nos: nosDe(doc),
    malhas: json.meshes.map((m) => ({ nome: m.name, materiais: m.primitives.map((p) => json.materials[p.material].name) })),
    materiais,
    conteudo: sha256(canonico([d.geral, d.peles, [...d.malhas].map(([no, x]) => [no, x.proprios, x.triangulos])])),
  };
}

/** Os materiais de todos os níveis, na ordem em que aparecem. */
export function juntarMateriais(niveis) {
  const todos = new Map();
  for (const { nome, materiais } of niveis) {
    for (const m of materiais) {
      const a = todos.get(m.id);
      todos.set(m.id, a ? { ...a, cor: a.cor === 'vertice' ? 'vertice' : m.cor, fundidos: [...new Set([...a.fundidos, ...m.fundidos])].sort(ordemDeTexto), niveis: [...a.niveis, nome] } : { ...m, niveis: [nome] });
    }
  }
  return [...todos.values()];
}
