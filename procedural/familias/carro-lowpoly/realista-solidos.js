/* realista-solidos.js — os sólidos do carro realista sobre a Manifold. Cada malha que entra leva uma etiqueta com o material, até quantos graus duas
   faces vizinhas se leem como curva (`liso`) e, quando é chapa, o campo de que ela saiu. Os cortes guardam de que malha veio cada triângulo, e por
   isso cada pedaço de um recorte sai com o material dele. Medidas em mm; [x, y, z]. Função pura e determinística: os sólidos vivem dentro de
   `naOficina`, que solta a memória da Manifold no fim. */
import { erroDaCargaDaManifold, manifoldCarregada } from '../../nucleo/manifold.js';
import { normal } from './realista-campo.js';

let vivos = null;
let etiquetas = new Map();
const biblioteca = () => { const w = manifoldCarregada(); if (!w) throw new Error(`a Manifold não carregou: ${erroDaCargaDaManifold()?.message}`); return w; };
const guardar = (m) => { vivos.push(m); return m; };

/** Um sólido: soma, tira, fica com o comum e se move, sempre devolvendo outro. */
class Solido {
  constructor(m) { this.m = guardar(m); }
  menos(o) { return new Solido(this.m.subtract(o.m)); }
  mais(o) { return new Solido(this.m.add(o.m)); }
  comum(o) { return new Solido(this.m.intersect(o.m)); }
  andar(d) { return new Solido(this.m.translate(d)); }
  girar(graus) { return new Solido(this.m.rotate(graus)); }
  /** A matriz de 4 x 4 por colunas. */
  levar(matriz) { return new Solido(this.m.transform(matriz)); }
  esticar(vezes) { return new Solido(this.m.scale(vezes)); }
  pedacos() { return this.m.decompose().map((p) => new Solido(p)); }
  volume() { return this.m.volume(); }
  caixa() { return this.m.boundingBox(); }
  /** A mesma forma com menos triângulos: nenhum ponto anda mais que `desvio` mm. */
  enxuto(desvio) { return new Solido(this.m.simplify(desvio)); }
}
/** Roda `fazer` e solta os sólidos que ele criou; o que ele devolve não pode ser sólido. */
export function naOficina(fazer) {
  if (vivos) return fazer();
  vivos = [];
  try { return fazer(); } finally { for (const m of vivos) m.delete(); vivos = null; etiquetas = new Map(); }
}

/* os ternos de uma lista, um atrás do outro */
const emFila = (ternos, Vetor) => { const v = new Vetor(3 * ternos.length); for (let i = 0; i < ternos.length; i += 1) { const t = ternos[i]; v[3 * i] = t[0]; v[3 * i + 1] = t[1]; v[3 * i + 2] = t[2]; } return v; };
const montar = ({ vertices, triangulos }, etiqueta) => {
  const wasm = biblioteca();
  const id = wasm.Manifold.reserveIDs(1);
  etiquetas.set(id, etiqueta);
  return new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: emFila(vertices, Float32Array), triVerts: emFila(triangulos, Uint32Array), runOriginalID: Uint32Array.from([id]), runIndex: Uint32Array.from([0, triangulos.length * 3]) }));
};
/** O sólido de uma malha. `etiqueta` é `{ material, liso?, campo? }`. A malha que veio do avesso é desvirada. */
export function solido(malha, etiqueta) {
  const m = new Solido(montar(malha, etiqueta));
  if (m.m.status() === 'NoError' && m.volume() > 0) return m;
  const outra = new Solido(montar({ vertices: malha.vertices, triangulos: malha.triangulos.map(([a, b, c]) => [a, c, b]) }, etiqueta));
  if (outra.m.status() !== 'NoError' || outra.volume() <= 0) throw new Error(`carro realista: o sólido de ${etiqueta.material} não fechou: ${outra.m.status()}`);
  return outra;
}
export const unir = (lista) => (lista.length === 1 ? lista[0] : new Solido(biblioteca().Manifold.union(lista.map((s) => s.m))));
/** O sólido sem as lascas que o corte deixa soltas, de menos de 100 mm³ e sem parede que se veja. */
export const semLascas = (s, menor = 100) => { const p = s.pedacos(); const boas = p.filter((q) => q.volume() > menor); return boas.length === p.length ? s : unir(boas); };
export const espelhar = (s) => new Solido(s.m.mirror([1, 0, 0]));
export const osDois = (s) => [s, espelhar(s)];

/** O sólido entre seções convexas ou estreladas de mesma contagem de pontos [x, y, z]; `fechado` liga a última à primeira. */
export function porSecoes(secoes, etiqueta, fechado = false) {
  const n = secoes[0].length;
  const vertices = secoes.flat();
  const triangulos = [];
  const q = secoes.length;
  for (let s = 0; s < (fechado ? q : q - 1); s += 1) for (let i = 0; i < n; i += 1) { const [a, b] = [s * n, ((s + 1) % q) * n]; const j = (i + 1) % n; triangulos.push([a + i, a + j, b + j], [a + i, b + j, b + i]); }
  if (!fechado) {
    for (const [base, vira] of [[0, true], [(q - 1) * n, false]]) {
      const c = [0, 1, 2].map((k) => vertices.slice(base, base + n).reduce((t, p) => t + p[k], 0) / n);
      const m = vertices.push(c) - 1;
      for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; triangulos.push(vira ? [base + j, base + i, m] : [base + i, base + j, m]); }
    }
  }
  return solido({ vertices, triangulos }, etiqueta);
}

const area = (pts) => pts.reduce((t, [a, b], i) => { const [c, d] = pts[(i + 1) % pts.length]; return t + a * d - c * b; }, 0) / 2;
/** A seção de um contorno simples, em qualquer sentido. */
export const secaoDe = (pts) => guardar(new (biblioteca().CrossSection)([area(pts) > 0 ? pts : [...pts].reverse()], 'Positive'));
export const guardada = guardar;
const daManifold = (g) => ({
  vertices: Array.from({ length: g.vertProperties.length / g.numProp }, (_, k) => [0, 1, 2].map((c) => g.vertProperties[k * g.numProp + c])),
  triangulos: Array.from({ length: g.triVerts.length / 3 }, (_, t) => [0, 1, 2].map((k) => g.triVerts[3 * t + k])),
});
/** A malha do prisma de um contorno, de altura 1. */
export const extrudar = (pts) => daManifold(guardar(secaoDe(pts).extrude(1)).getMesh());
/** O prisma de um contorno simples, por eixo: `lado` recebe [z, y] e vai entre dois x; `frente`, [x, y] entre dois z. */
export function prisma(vista, contorno, [de, ate], etiqueta) {
  const { vertices, triangulos } = extrudar(contorno);
  const poe = { lado: ([u, v, w]) => [de + w * (ate - de), v, u], frente: ([u, v, w]) => [u, v, de + w * (ate - de)] }[vista];
  return solido({ vertices: vertices.map(poe), triangulos: vista === 'frente' ? triangulos : triangulos.map(([a, b, c]) => [a, c, b]) }, etiqueta);
}
export const caixa = ([x0, x1], [y0, y1], zs, etiqueta) => prisma('frente', [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], zs, etiqueta);
/** O sólido de uma volta em torno do eixo x, pelo perfil fechado em [x, raio]. */
export function torno(perfil, [xc, yc, zc], lados, etiqueta) {
  const aneis = perfil.map(([x, r]) => Array.from({ length: lados }, (_, i) => { const g = (2 * Math.PI * i) / lados; return [xc + x, yc + r * Math.sin(g), zc + r * Math.cos(g)]; }));
  return porSecoes(aneis, etiqueta, true);
}

/** Uma seção que corre por um caminho pousado numa chapa: `perfil` são pontos [de través, para fora] em mm, e a chapa dá a normal de cada ponto.
    Serve ao sulco de largura constante, à borda do arco e à palheta. */
export function correr(caminho, f, perfil, etiqueta, fechado = false) {
  const n = caminho.length;
  const secoes = caminho.map((p, i) => {
    const [a, b] = fechado ? [caminho[(i + n - 1) % n], caminho[(i + 1) % n]] : [caminho[Math.max(0, i - 1)], caminho[Math.min(n - 1, i + 1)]];
    /* a bissetriz dos dois trechos, para o canto não andar com o comprimento deles */
    const unidade = (q, r) => { const d = q.map((v, c) => r[c] - v); const L = Math.hypot(...d); return L > 1e-9 ? d.map((v) => v / L) : [0, 0, 0]; };
    const [u, w] = [unidade(a, p), unidade(p, b)];
    const T = u.map((v, c) => v + w[c]);
    const N = normal(f, p, 1);
    const B = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]];
    const lb = Math.hypot(...B);
    return perfil.map(([de, para]) => p.map((v, c) => v + (B[c] / lb) * de + N[c] * para));
  });
  return porSecoes(secoes, etiqueta, fechado);
}
/** O caminho pousado na chapa com menos pontos: sai o que fica a menos de `corda` mm da reta entre os que ficam, com a normal girando até `giro`
    graus entre eles. */
export function enxugar(caminho, f, { corda = 0.12, giro = 5, passo = 90 } = {}) {
  const normais = caminho.map((p) => normal(f, p, 1));
  const cos = Math.cos((giro * Math.PI) / 180);
  const fora = (p, a, b) => { const u = b.map((v, c) => v - a[c]); const w = p.map((v, c) => v - a[c]); const L2 = u[0] ** 2 + u[1] ** 2 + u[2] ** 2; const t = Math.min(1, Math.max(0, (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (L2 || 1))); return Math.hypot(w[0] - t * u[0], w[1] - t * u[1], w[2] - t * u[2]); };
  const serve = (i, j) => {
    if (Math.hypot(...caminho[i].map((v, c) => caminho[j][c] - v)) > passo) return false;
    for (let k = i + 1; k <= j; k += 1) if (normais[i][0] * normais[k][0] + normais[i][1] * normais[k][1] + normais[i][2] * normais[k][2] < cos || fora(caminho[k], caminho[i], caminho[j]) > corda) return false;
    return true;
  };
  const saida = [caminho[0]];
  for (let i = 0; i < caminho.length - 1;) { let j = i + 1; while (j + 1 < caminho.length && serve(i, j + 1)) j += 1; saida.push(caminho[j]); i = j; }
  return saida;
}

/** A malha de um sólido: `{ vertices, triangulos, etiquetas }`, com os vértices soldados e a etiqueta de cada triângulo. */
export function malhaDe(s) {
  const g = s.m.getMesh();
  const n = g.numProp;
  const pai = Int32Array.from({ length: g.vertProperties.length / n }, (_, k) => k);
  const raiz = (k) => { let r = k; while (pai[r] !== r) r = pai[r]; return r; };
  for (let k = 0; k < (g.mergeFromVert?.length ?? 0); k += 1) pai[raiz(g.mergeFromVert[k])] = raiz(g.mergeToVert[k]);
  const novo = new Map(); const vertices = []; const triangulos = []; const donas = [];
  const indice = (k) => { const r = raiz(k); if (!novo.has(r)) { novo.set(r, vertices.length); vertices.push([0, 1, 2].map((c) => g.vertProperties[r * n + c])); } return novo.get(r); };
  for (let r = 0; r < g.runOriginalID.length; r += 1) {
    const e = etiquetas.get(g.runOriginalID[r]);
    for (let t = g.runIndex[r] / 3; t < g.runIndex[r + 1] / 3; t += 1) {
      const tri = [0, 1, 2].map((c) => indice(g.triVerts[3 * t + c]));
      if (new Set(tri).size < 3) throw new Error(`carro realista: uma face de ${e.material} se fechou numa aresta`);
      triangulos.push(tri); donas.push(e);
    }
  }
  return { vertices, triangulos, etiquetas: donas };
}
