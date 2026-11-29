/* volume-da-booleana.js — a medida que confere o que uma booleana entregou: o volume com sinal da malha fechada que o núcleo
   devolveu, contra o volume que a Manifold dá, direto, sobre os mesmos operandos.

   POR QUE EXISTE. A booleana do núcleo envolve a Manifold e corrige a saída dela com muito pós-processamento. Nenhuma conferência
   olhava o volume do que ela aceitava, e uma forma errada (a parede fina que vira pirâmide, o contato quase coincidente que perde
   volume) passava com todas as outras medidas verdes. O volume é uma medida que não depende de a malha parecer certa: se o sólido
   entregue tem o volume do cálculo direto da Manifold, a costura, a fusão de pedaços e a limpeza de lascas não perderam nem
   inventaram matéria.

   O QUE É PURO. `volumeDeTriangulos` e `volumeDaMalha` só leem números; `diferencaDeVolume` só compara. O único contato com a
   biblioteca é `volumeEsperadoPelaManifold`, que passa por `manifold.js` (o ponto único do núcleo que a toca). Mesma entrada, mesmo
   número, sem relógio nem sorteio.

   TRIANGULAÇÃO. A face do núcleo entra pela mesma `triangularFace` que o adaptador e a exportação usam, e por isso o volume medido
   é o da superfície que se desenha. A face côncava ou de canto colinear segue o que essa função decide. */
import { manifoldCarregada } from './manifold.js';
import { triangularFace } from './triangulacao-face.js';

/** O nome da operação do núcleo e o da função da biblioteca. */
export const OPERACOES_DA_BOOLEANA = Object.freeze({ unir: 'union', subtrair: 'difference', intersectar: 'intersection' });

/* Volume com sinal de uma lista de triângulos: soma de a·(b×c)/6, com a origem na caixa dos vértices para que o deslocamento da
   peça não entre no erro de arredondamento. Superfície fechada e orientada para fora dá volume positivo. */
export function volumeDeTriangulos(vertices, triangulos) {
  if (!triangulos.length) return 0;
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const t of triangulos) for (const i of t) { const p = vertices[i]; for (let c = 0; c < 3; c++) { if (p[c] < min[c]) min[c] = p[c]; if (p[c] > max[c]) max[c] = p[c]; } }
  const o = [0, 1, 2].map((c) => (min[c] + max[c]) / 2);
  let soma = 0;
  for (const t of triangulos) {
    const a = vertices[t[0]], b = vertices[t[1]], c = vertices[t[2]];
    const ax = a[0] - o[0], ay = a[1] - o[1], az = a[2] - o[2];
    const bx = b[0] - o[0], by = b[1] - o[1], bz = b[2] - o[2];
    const cx = c[0] - o[0], cy = c[1] - o[1], cz = c[2] - o[2];
    soma += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
  }
  return soma / 6;
}

/* A malha neutra do núcleo (`V`: id -> [x,y,z]; `F`: id -> { vs }) em triângulos pela triangulação do núcleo. `faces` limita a
   medida às faces dadas (a origem de uma booleana); sem ele vale a malha toda. */
export function triangulosDaMalha(malha, faces = null) {
  const ids = faces ? [...faces] : [...malha.F.keys()];
  const indice = new Map(), vertices = [], triangulos = [];
  const entra = (v) => {
    if (!indice.has(v)) {
      const p = malha.V.get(v);
      if (!p) throw new Error(`volumeDaMalha: o vértice ${v} não existe na malha`);
      indice.set(v, vertices.length); vertices.push(p);
    }
    return indice.get(v);
  };
  for (const f of ids) {
    const face = malha.F.get(f);
    if (!face) throw new Error(`volumeDaMalha: a face ${f} não existe na malha`);
    const vs = face.vs;
    if (vs.length < 3) continue;
    for (const t of triangularFace(vs.map((v) => malha.V.get(v)))) triangulos.push(t.map((k) => entra(vs[k])));
  }
  return { vertices, triangulos };
}

/** O volume com sinal de uma lista de polígonos (cada um, uma lista de ids de vértice) cujas posições `pos(id)` devolve: o das faces que uma booleana vai escrever, antes de escrevê-las. */
export function volumeDePoligonos(poligonos, pos) {
  const indice = new Map(), vertices = [], triangulos = [];
  for (const vs of poligonos) {
    if (vs.length < 3) continue;
    for (const t of triangularFace(vs.map((v) => pos(v)))) {
      triangulos.push(t.map((k) => {
        const v = vs[k];
        if (!indice.has(v)) { indice.set(v, vertices.length); vertices.push(pos(v)); }
        return indice.get(v);
      }));
    }
  }
  return volumeDeTriangulos(vertices, triangulos);
}

/** O volume com sinal da malha neutra (ou só das `faces` dadas). */
export function volumeDaMalha(malha, faces = null) {
  const { vertices, triangulos } = triangulosDaMalha(malha, faces);
  return volumeDeTriangulos(vertices, triangulos);
}

/** O volume da operação sobre os operandos, calculado direto pela Manifold. Cada operando é `{ vertices: [[x,y,z]], triangulos: [[a,b,c]] }`, sólido fechado e orientado para fora. */
export function volumeEsperadoPelaManifold(op, operandos) {
  const nomeNaBiblioteca = OPERACOES_DA_BOOLEANA[op];
  if (!nomeNaBiblioteca) throw new Error(`volumeEsperadoPelaManifold: a operação '${op}' não é de booleana; use ${Object.keys(OPERACOES_DA_BOOLEANA).join(', ')}`);
  if (!Array.isArray(operandos) || operandos.length < 2) throw new Error(`volumeEsperadoPelaManifold: ${op} exige dois ou mais operandos, e veio ${Array.isArray(operandos) ? operandos.length : typeof operandos}`);
  const wasm = manifoldCarregada();
  if (!wasm) throw new Error('volumeEsperadoPelaManifold: a Manifold não carregou');
  const vivos = [];
  try {
    for (const [k, o] of operandos.entries()) {
      const props = new Float32Array(o.vertices.length * 3);
      o.vertices.forEach((p, n) => props.set(p, n * 3));
      let m;
      try { m = new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: props, triVerts: Uint32Array.from(o.triangulos.flat()) })); }
      catch (e) { throw new Error(`volumeEsperadoPelaManifold: a Manifold recusou o operando ${k}: ${e?.message ?? e}`); }
      vivos.push(m);
      const estado = m.status();
      if (estado !== 'NoError') throw new Error(`volumeEsperadoPelaManifold: a Manifold recusou o operando ${k}: ${estado}`);
    }
    const resultado = wasm.Manifold[nomeNaBiblioteca](vivos.slice());
    vivos.push(resultado);
    return resultado.isEmpty() ? 0 : resultado.volume();
  } finally {
    for (const m of vivos) m.delete();
  }
}

/** Entregue contra esperado: `{ entregue, esperado, diferencaAbsoluta, diferencaRelativa }`. A relativa é sobre o esperado; com esperado nulo e diferença, é Infinity. */
export function diferencaDeVolume(entregue, esperado) {
  const diferencaAbsoluta = Math.abs(entregue - esperado);
  const base = Math.abs(esperado);
  const diferencaRelativa = diferencaAbsoluta === 0 ? 0 : base > 0 ? diferencaAbsoluta / base : Infinity;
  return { entregue, esperado, diferencaAbsoluta, diferencaRelativa };
}

/** A medida inteira: o volume do que o núcleo entregou (`malha`, com `faces` opcional) contra o da Manifold direta sobre os `operandos`. */
export function volumeDaBooleana({ op, operandos, malha, faces = null }) {
  return diferencaDeVolume(volumeDaMalha(malha, faces), volumeEsperadoPelaManifold(op, operandos));
}
