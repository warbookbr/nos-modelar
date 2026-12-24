/* caixa-do-gltf.js — a caixa envolvente de um glTF já aberto (`{ json, bin }`, o que `lerGlb` do exportador devolve), lida dos vértices, com
 * a transformação de cada nó da cena. Núcleo puro: quem lê o disco é o comando. O que ela não sabe ler (posição que não é float,
 * comprimida, esparsa ou fora do arquivo) é recusado, porque uma caixa a menos aprovaria a cena sem a ter medido. */
const IDENTIDADE = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

function matrizDoNo({ matrix, translation: t = [0, 0, 0], rotation: [x, y, z, w] = [0, 0, 0, 1], scale: e = [1, 1, 1] }) {
  if (matrix) return matrix;
  return [
    (1 - 2 * (y * y + z * z)) * e[0], 2 * (x * y + z * w) * e[0], 2 * (x * z - y * w) * e[0], 0,
    2 * (x * y - z * w) * e[1], (1 - 2 * (x * x + z * z)) * e[1], 2 * (y * z + x * w) * e[1], 0,
    2 * (x * z + y * w) * e[2], 2 * (y * z - x * w) * e[2], (1 - 2 * (x * x + y * y)) * e[2], 0,
    t[0], t[1], t[2], 1,
  ];
}
/* matrizes por coluna, como no glTF */
const vezes = (a, b) => a.map((_, i) => { const l = i % 4; const c = i - l; return a[l] * b[c] + a[4 + l] * b[c + 1] + a[8 + l] * b[c + 2] + a[12 + l] * b[c + 3]; });

export function caixaDoGltf({ json, bin }, nome = 'glTF') {
  const recusar = (motivo) => { throw new Error(`${nome}: ${motivo}. Conserto: exporte a peça por 'npm run exportar:gltf', ou declare a peça por 'caixa': { "min", "max" }.`); };
  const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
  const vista = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
  const percorrer = (indice, pai) => {
    const no = json.nodes[indice]; const m = vezes(pai, matrizDoNo(no));
    for (const prim of json.meshes?.[no.mesh]?.primitives ?? []) {
      const a = json.accessors[prim.attributes.POSITION]; const v = json.bufferViews?.[a?.bufferView];
      if (!v || a.componentType !== 5126 || a.type !== 'VEC3' || a.sparse || v.extensions || prim.extensions?.KHR_draco_mesh_compression || json.buffers?.[v.buffer]?.uri) {
        recusar('a posição dos vértices não é float simples dentro do próprio arquivo, e a caixa não pode ser medida');
      }
      const inicio = (v.byteOffset ?? 0) + (a.byteOffset ?? 0); const passo = v.byteStride ?? 12;
      for (let i = 0; i < a.count; i += 1) {
        const [x, y, z] = [0, 4, 8].map((d) => vista.getFloat32(inicio + i * passo + d, true));
        for (let k = 0; k < 3; k += 1) {
          const p = m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k];
          if (p < min[k]) min[k] = p;
          if (p > max[k]) max[k] = p;
        }
      }
    }
    for (const filho of no.children ?? []) percorrer(filho, m);
  };
  for (const raiz of json.scenes?.[json.scene ?? 0]?.nodes ?? []) percorrer(raiz, IDENTIDADE);
  if (![...min, ...max].every(Number.isFinite)) recusar('nenhuma malha na cena do arquivo');
  return { min, max };
}
