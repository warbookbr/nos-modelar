/* perfis.js — o que cada plataforma aceita de um objeto, como dado, e a medida de um nível contra isso. Os números são o ponto de partida
   dos planos (o nível de longe e o de meio param em 2.000 triângulos); mudá-los é mudar esta tabela. O `computador` aceita 3 materiais
   porque opaco, emissivo e transparente não se fundem. Os clipes, comuns à classe, não contam. */
import { lerAcessor } from './documento.js';

const KB = 1024;
export const TETOS = Object.freeze({
  computador: { triangulos: { perto: 5000, medio: 2000, longe: 2000 }, vertices: 6000, ossos: 60, ossosPorVertice: 4, materiais: 3, imagem: 1024, bytes: 1024 * KB },
  web: { triangulos: { perto: 3500, medio: 2000, longe: 2000 }, vertices: 4000, ossos: 30, ossosPorVertice: 2, materiais: 1, imagem: 512, bytes: 250 * KB },
  celular: { triangulos: { perto: 2000, medio: 2000, longe: 2000 }, vertices: 2500, ossos: 24, ossosPorVertice: 2, materiais: 1, imagem: 256, bytes: 150 * KB },
});
/* a fração da altura da tela acima da qual o nível é o usado (abaixo da de longe o objeto some). No `computador`, a troca de perto para
   longe foi procurada pela imagem, em 1920x1080 e 60 graus: a 16 m num objeto de 1,8 m, o que são 0,115. No `web`, 0,17: numa tela de 720
   linhas a troca cai com o objeto do mesmo tamanho em pontos, e a placa é mais fraca. As demais não foram medidas. */
export const FRACOES = Object.freeze({
  computador: { perto: 0.115, medio: 0.06, longe: 0.01 },
  web: { perto: 0.17, medio: 0.08, longe: 0.01 },
  celular: { perto: 0.35, medio: 0.15, longe: 0.01 },
});
/* os perfis em que o peso de osso vai em 8 bits: o teto de bytes deles não sobra para os 16 */
export const PERFIS_COM_PESO_DE_8_BITS = Object.freeze(['web', 'celular']);
const NOMES = Object.freeze({ triangulos: 'triângulos', vertices: 'vértices', ossos: 'ossos', ossosPorVertice: 'ossos por vértice', materiais: 'materiais', imagem: 'pontos no lado da imagem', bytes: 'bytes do arquivo' });

/* o maior lado de um PNG ou de um JPEG */
function lado(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (b[0] === 0x89) return Math.max(v.getUint32(16), v.getUint32(20));
  for (let o = 2; o + 9 < b.length; o += 2 + v.getUint16(o + 2)) if (b[o + 1] >= 0xc0 && b[o + 1] <= 0xc2) return Math.max(v.getUint16(o + 5), v.getUint16(o + 7));
  return 0;
}

/** O que um nível custa: `doc` é o arquivo dele aberto, `bytes` o tamanho, `ossos` os do esqueleto. */
export function medirNivel(doc, bytes, ossos) {
  const { json, bin } = doc, prims = json.meshes.flatMap((m) => m.primitives);
  let porVertice = 0;
  for (const p of prims) {
    const pesos = Object.keys(p.attributes).filter((k) => /^WEIGHTS_\d+$/.test(k)).map((k) => lerAcessor(doc, p.attributes[k]).dados);
    for (let i = 0; pesos.length && i < pesos[0].length; i += 4) porVertice = Math.max(porVertice, pesos.reduce((s, d) => s + [0, 1, 2, 3].filter((c) => d[i + c] > 0).length, 0));
  }
  return {
    triangulos: prims.reduce((s, p) => s + json.accessors[p.indices ?? p.attributes.POSITION].count / 3, 0),
    vertices: prims.reduce((s, p) => s + json.accessors[p.attributes.POSITION].count, 0),
    ossos, ossosPorVertice: porVertice, materiais: (json.materials ?? []).length,
    imagem: Math.max(0, ...(json.images ?? []).map((i) => { const v = json.bufferViews[i.bufferView], de = v.byteOffset ?? 0; return lado(bin.subarray(de, de + v.byteLength)); })),
    bytes,
  };
}

/** O teto do perfil para o nível: o nível de nome próprio responde pelo de perto. */
export function tetoDo(perfil, nivel) {
  const t = TETOS[perfil];
  return { ...t, triangulos: t.triangulos[nivel] ?? t.triangulos.perto };
}

/** Cada teto passado, com o que sobra. */
export function excessos(perfil, niveis) {
  return niveis.flatMap(({ nivel, medida }) => Object.entries(tetoDo(perfil, nivel)).filter(([k, t]) => medida[k] > t)
    .map(([k, t]) => `${nivel}: ${medida[k]} ${NOMES[k]}, ${medida[k] - t} acima dos ${t} de '${perfil}'`));
}
