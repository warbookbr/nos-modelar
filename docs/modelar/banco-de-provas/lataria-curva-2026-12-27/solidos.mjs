/* solidos.mjs — os sólidos do ensaio sobre a Manifold. Cada malha que entra leva uma etiqueta com o material e, quando é chapa, o campo de que
   ela saiu; os cortes guardam de que malha veio cada triângulo, e na saída a normal da chapa é lida no campo, não na malha cortada. É isso
   que deixa o reflexo contínuo em volta de um recorte. Medidas em mm. Função pura e determinística. */
import { manifoldCarregada } from '../../../../procedural/nucleo/manifold.js';
import { normal } from './campo.mjs';

export const wasm = manifoldCarregada();
const etiquetas = new Map();

/** O sólido de uma malha. `etiqueta` é `{ material, campo?, liso? }`: `liso` é até quantos graus duas faces vizinhas se leem como curva. */
export function solido({ vertices, triangulos }, etiqueta) {
  const id = wasm.Manifold.reserveIDs(1);
  etiquetas.set(id, etiqueta);
  const m = new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(vertices.flat()), triVerts: Uint32Array.from(triangulos.flat()), runOriginalID: Uint32Array.from([id]), runIndex: Uint32Array.from([0, triangulos.length * 3]) }));
  if (m.status() !== 'NoError') throw new Error(`o sólido de ${etiqueta.material} não fechou: ${m.status()}`);
  if (m.volume() <= 0) throw new Error(`o sólido de ${etiqueta.material} saiu do avesso`);
  return m;
}
export const unir = (lista) => (lista.length === 1 ? lista[0] : wasm.Manifold.union(lista));
export const espelhar = (m) => m.mirror([1, 0, 0]);
export const osDois = (m) => [m, espelhar(m)];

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
  const volume = triangulos.reduce((t, [a, b, c]) => { const [p, r, s] = [vertices[a], vertices[b], vertices[c]]; return t + p[0] * (r[1] * s[2] - r[2] * s[1]) + p[1] * (r[2] * s[0] - r[0] * s[2]) + p[2] * (r[0] * s[1] - r[1] * s[0]); }, 0);
  return solido({ vertices, triangulos: volume < 0 ? triangulos.map(([a, b, c]) => [a, c, b]) : triangulos }, etiqueta);
}
/** O prisma de um contorno simples, por eixo: `lado` recebe [z, y] e vai entre dois x; `frente`, [x, y] entre dois z; `planta`, [x, z] entre dois y. */
export function prisma(vista, contorno, [de, ate], etiqueta) {
  const secao = new wasm.CrossSection([contorno], 'Positive');
  const certa = secao.area() > 0 ? secao : new wasm.CrossSection([[...contorno].reverse()], 'Positive');
  const g = certa.extrude(ate - de).getMesh();
  const p = (k) => [0, 1, 2].map((c) => g.vertProperties[k * g.numProp + c]);
  const poe = { lado: ([u, v, w]) => [de + w, v, u], frente: ([u, v, w]) => [u, v, de + w], planta: ([u, v, w]) => [u, de + w, v] }[vista];
  const vertices = Array.from({ length: g.vertProperties.length / g.numProp }, (_, k) => poe(p(k)));
  const vira = vista !== 'frente';
  const triangulos = Array.from({ length: g.triVerts.length / 3 }, (_, t) => { const [a, b, c] = [0, 1, 2].map((k) => g.triVerts[3 * t + k]); return vira ? [a, c, b] : [a, b, c]; });
  return solido({ vertices, triangulos }, etiqueta);
}
export const caixa = ([x0, x1], [y0, y1], zs, etiqueta) => prisma('frente', [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], zs, etiqueta);

/** Um contorno com os cantos arredondados: `raio` é um número ou um por canto, e nunca passa do que os dois lados deixam. */
export function arredondar(pts, raio, passos = 6) {
  const n = pts.length;
  return pts.flatMap((p, i) => {
    const [a, b] = [pts[(i + n - 1) % n], pts[(i + 1) % n]];
    const [u, w] = [a, b].map((q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / L, (q[1] - p[1]) / L, L]; });
    const meio = Math.acos(Math.min(1, Math.max(-1, u[0] * w[0] + u[1] * w[1]))) / 2;
    const pedido = Array.isArray(raio) ? raio[i] : raio;
    if (!pedido || meio > Math.PI / 2 - 0.02) return [p];
    const recuo = Math.min(pedido / Math.tan(meio), 0.48 * Math.min(u[2], w[2]));
    const r = recuo * Math.tan(meio);
    const [s, t] = [[p[0] + u[0] * recuo, p[1] + u[1] * recuo], [p[0] + w[0] * recuo, p[1] + w[1] * recuo]];
    const L = r / Math.sin(meio);
    const d = [u[0] + w[0], u[1] + w[1]]; const D = Math.hypot(...d);
    const c = [p[0] + (d[0] / D) * L, p[1] + (d[1] / D) * L];
    let [g0, g1] = [Math.atan2(s[1] - c[1], s[0] - c[0]), Math.atan2(t[1] - c[1], t[0] - c[0])];
    while (g1 - g0 > Math.PI) g1 -= 2 * Math.PI;
    while (g0 - g1 > Math.PI) g1 += 2 * Math.PI;
    return Array.from({ length: passos + 1 }, (_, k) => { const g = g0 + ((g1 - g0) * k) / passos; return [c[0] + r * Math.cos(g), c[1] + r * Math.sin(g)]; });
  });
}
/** Reparte um caminho em passos de até `passo` mm; `fechado` liga o fim ao começo. */
export function repartir(pts, passo, fechado = false) {
  const saida = [];
  const n = pts.length;
  for (let i = 0; i < (fechado ? n : n - 1); i += 1) {
    const [a, b] = [pts[i], pts[(i + 1) % n]];
    const q = Math.max(1, Math.ceil(Math.hypot(...a.map((v, c) => b[c] - v)) / passo));
    for (let k = 0; k < q; k += 1) saida.push(a.map((v, c) => v + ((b[c] - v) * k) / q));
  }
  if (!fechado) saida.push(pts.at(-1));
  return saida;
}

/** Uma seção que corre por um caminho pousado numa chapa: `perfil` são pontos [de través, para fora] em mm, e a chapa dá a normal de cada
    ponto. Serve ao sulco de largura constante, à borda do arco e à palheta. */
export function correr(caminho, f, perfil, etiqueta, fechado = false) {
  const n = caminho.length;
  const secoes = caminho.map((p, i) => {
    const [a, b] = fechado ? [caminho[(i + n - 1) % n], caminho[(i + 1) % n]] : [caminho[Math.max(0, i - 1)], caminho[Math.min(n - 1, i + 1)]];
    const t = a.map((v, c) => b[c] - v); const L = Math.hypot(...t);
    const N = normal(f, p, 1);
    const T = t.map((v) => v / L);
    const B = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]];
    const lb = Math.hypot(...B);
    return perfil.map(([de, para]) => p.map((v, c) => v + (B[c] / lb) * de + N[c] * para));
  });
  return porSecoes(secoes, etiqueta, fechado);
}

/** O sólido de uma volta em torno do eixo x, pelo perfil fechado em [x, raio]. */
export function torno(perfil, [xc, yc, zc], sx, lados, etiqueta) {
  const aneis = perfil.map(([x, r]) => Array.from({ length: lados }, (_, i) => { const g = (2 * Math.PI * i) / lados; return [xc + sx * x, yc + r * Math.sin(g), zc + r * Math.cos(g)]; }));
  const n = perfil.length;
  const vertices = aneis.flat();
  const triangulos = [];
  for (let k = 0; k < n; k += 1) for (let i = 0; i < lados; i += 1) { const [a, b] = [k * lados, ((k + 1) % n) * lados]; const j = (i + 1) % lados; triangulos.push([a + i, a + j, b + j], [a + i, b + j, b + i]); }
  const m = (s) => solido({ vertices, triangulos: s ? triangulos : triangulos.map(([a, b, c]) => [a, c, b]) }, etiqueta);
  try { return m(true); } catch { return m(false); }
}

/** A malha de um sólido: vértices soldados, triângulos, o material de cada um e a normal de cada canto. A normal da chapa vem do campo; a do resto,
    das faces vizinhas da mesma malha que giram menos que `liso`. Com `semCampo`, em graus, a chapa também a tira das vizinhas, como a bancada faz. */
export function malha(m, { semCampo = null } = {}) {
  const g = m.getMesh();
  const n = g.numProp;
  const total = g.vertProperties.length / n;
  const pai = Int32Array.from({ length: total }, (_, k) => k);
  const raiz = (k) => { let r = k; while (pai[r] !== r) r = pai[r]; return r; };
  for (let k = 0; k < (g.mergeFromVert?.length ?? 0); k += 1) pai[raiz(g.mergeFromVert[k])] = raiz(g.mergeToVert[k]);
  const novo = new Map(); const vertices = []; const triangulos = []; const materiais = []; const donas = [];
  const indice = (k) => { const r = raiz(k); if (!novo.has(r)) { novo.set(r, vertices.length); vertices.push([0, 1, 2].map((c) => g.vertProperties[r * n + c])); } return novo.get(r); };
  for (let r = 0; r < g.runOriginalID.length; r += 1) {
    const e = etiquetas.get(g.runOriginalID[r]);
    for (let t = g.runIndex[r] / 3; t < g.runIndex[r + 1] / 3; t += 1) {
      const tri = [0, 1, 2].map((c) => indice(g.triVerts[3 * t + c]));
      if (new Set(tri).size < 3) continue;
      triangulos.push(tri); materiais.push(e.material); donas.push(e);
    }
  }
  const cruz = triangulos.map((t) => { const [a, b, c] = t.map((k) => vertices[k]); const [u, w] = [b, c].map((q) => q.map((v, k) => v - a[k])); return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; });
  const unidade = (v) => { const L = Math.hypot(...v); return L > 1e-12 ? v.map((c) => c / L) : null; };
  const faces = cruz.map((v) => unidade(v) ?? [0, 1, 0]);
  const porVertice = vertices.map(() => []);
  triangulos.forEach((t, i) => t.forEach((v) => porVertice[v].push(i)));
  const normais = [];
  triangulos.forEach((t, i) => {
    const e = donas[i];
    const c = [0, 1, 2].map((k) => (vertices[t[0]][k] + vertices[t[1]][k] + vertices[t[2]][k]) / 3);
    for (const v of t) {
      if (e.campo && semCampo === null) {
        /* a face que um corte deixou do avesso da chapa, como o fundo de uma peça que a copia, olha para o outro lado */
        const g = normal(e.campo, vertices[v].map((x, k) => x + (c[k] - x) * 0.02));
        const avesso = g[0] * faces[i][0] + g[1] * faces[i][1] + g[2] * faces[i][2] < -0.3;
        normais.push(avesso ? g.map((x) => -x) : g);
        continue;
      }
      const cos = Math.cos(((semCampo ?? e.liso ?? 0) * Math.PI) / 180);
      const soma = [0, 0, 0];
      for (const j of porVertice[v]) if (j === i || (donas[j] === e && (semCampo ?? e.liso) && faces[i][0] * faces[j][0] + faces[i][1] * faces[j][1] + faces[i][2] * faces[j][2] >= cos)) for (let k = 0; k < 3; k += 1) soma[k] += cruz[j][k];
      normais.push(unidade(soma) ?? faces[i]);
    }
  });
  return { vertices, triangulos, materiais, normais, donas };
}
