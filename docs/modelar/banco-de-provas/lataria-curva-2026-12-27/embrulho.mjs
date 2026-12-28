/* embrulho.mjs — a malha de uma forma dada por campo: uma caixa de quadrados pousada na superfície por raios que saem de dentro dela, alisada
   ao longo da própria superfície e depois repartida só onde a corda ou a normal passam do pedido. Faz a metade x >= 0 e a espelha, e
   por isso a malha é simétrica por construção. Função pura e determinística. */
import { noCaminho, normal, pousar } from './campo.mjs';

/* a normal num ponto perto da chapa e a distância dele até ela, pela mesma conta */
function normalEDistancia(f, [x, y, z], nivel, h = 0.5) {
  const g = [f(x + h, y, z) - f(x - h, y, z), f(x, y + h, z) - f(x, y - h, z), f(x, y, z + h) - f(x, y, z - h)].map((v) => v / (2 * h));
  const L = Math.hypot(...g) || 1;
  return [g.map((v) => v / L), Math.abs(f(x, y, z) - nivel) / L];
}
const mistura = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** `limites` é `{ x, y: [de, ate], z: [de, ate], alto?(z) }`; `celula`, o lado dos quadrados de partida; `corda` (mm), `giro` (graus entre as pontas de uma
    aresta) e `reflexo` (graus entre a normal do meio dela e a média das pontas), até onde repartir. */
export function embrulhar(f, limites, { nivel = 0, celula = 110, corda = 1, giro = 22, reflexo = 1.6, menorLado = 7, alisar = 12, rodadas = 7 } = {}) {
  const { x: X, y: [y0, y1], z: [z0, z1] } = limites;
  const n = [Math.max(3, Math.round(X / celula)), Math.max(3, Math.round((y1 - y0) / celula)), Math.max(4, Math.round((z1 - z0) / celula))];
  const zM = (z0 + z1) / 2;
  /* a altura da forma em cada z, para as linhas do lado acompanharem o capô e o teto */
  const altoEm = (z) => { const p = noCaminho(f, [0, y1, z], [0, y0, z], nivel, 80); return p ? p[1] : null; };
  const altos = Array.from({ length: n[2] + 1 }, (_, k) => altoEm(mistura(mistura(z0, z1, k / n[2]), zM, 0.06)));
  for (let k = 0; k < altos.length; k += 1) altos[k] ??= altos.slice(k).find((v) => v !== null && v !== undefined) ?? altos.slice(0, k).reverse().find((v) => v != null) ?? y1;
  const vertices = [];
  const de = new Map();
  const vertice = (i, j, k) => {
    const chave = `${i},${j},${k}`;
    if (de.has(chave)) return de.get(chave);
    const [a, b, c] = [i / n[0], j / n[1], k / n[2]];
    const alto = altos[k] + 60;
    const fora = [a * X, mistura(y0, alto, b), mistura(z0, z1, c)];
    const dentro = [a * X * 0.42, mistura(mistura(y0, altos[k], 0.4), mistura(y0, altos[k], 0.5), b), mistura(z0, z1, mistura(0.5, c, 0.72))];
    const p = noCaminho(f, fora, dentro, nivel) ?? pousar(f, fora, nivel);
    if (i === 0) p[0] = 0;
    de.set(chave, vertices.push(p) - 1);
    return vertices.length - 1;
  };
  let tris = [];
  /* a diagonal de cada quadrado é a mais curta */
  const quadrado = (q) => { const [a, b, c, d] = q.map((i) => vertice(...i)); if (dist(vertices[a], vertices[c]) <= dist(vertices[b], vertices[d])) tris.push([a, b, c], [a, c, d]); else tris.push([a, b, d], [b, c, d]); };
  const [I, J, K] = n;
  for (let i = 0; i < I; i += 1) for (let k = 0; k < K; k += 1) { quadrado([[i, J, k], [i, J, k + 1], [i + 1, J, k + 1], [i + 1, J, k]]); quadrado([[i, 0, k], [i + 1, 0, k], [i + 1, 0, k + 1], [i, 0, k + 1]]); }
  for (let j = 0; j < J; j += 1) for (let k = 0; k < K; k += 1) quadrado([[I, j, k], [I, j + 1, k], [I, j + 1, k + 1], [I, j, k + 1]]);
  for (let i = 0; i < I; i += 1) for (let j = 0; j < J; j += 1) { quadrado([[i, j, K], [i + 1, j, K], [i + 1, j + 1, K], [i, j + 1, K]]); quadrado([[i, j, 0], [i, j + 1, 0], [i + 1, j + 1, 0], [i + 1, j, 0]]); }
  const noMeio = (p) => p[0] === 0;

  const alisarNela = (vezes) => {
    const vizinhos = vertices.map(() => new Set());
    for (const t of tris) t.forEach((a, k) => { vizinhos[a].add(t[(k + 1) % 3]); vizinhos[a].add(t[(k + 2) % 3]); });
    for (let r = 0; r < vezes; r += 1) {
      const novos = vertices.map((p, i) => {
        const vs = [...vizinhos[i]].filter((q) => !noMeio(p) || noMeio(vertices[q]));
        const m = [0, 1, 2].map((c) => vs.reduce((s, q) => s + vertices[q][c], 0) / vs.length);
        const q = pousar(f, p.map((v, c) => mistura(v, m[c], 0.5)), nivel);
        if (noMeio(p)) q[0] = 0;
        return q;
      });
      novos.forEach((p, i) => { vertices[i] = p; });
    }
  };
  alisarNela(alisar);

  /* reparte as arestas em que a chapa se afasta da corda ou a normal gira demais; a maior do triângulo vai junto, para ele não afinar */
  const normais = vertices.map((p) => normal(f, p));
  const [cosseno, noReflexo] = [giro, reflexo].map((g) => Math.cos((g * Math.PI) / 180));
  for (let r = 0; r < rodadas; r += 1) {
    const meios = new Map();
    const testada = new Map();
    const chave = (a, b) => (a < b ? `${a},${b}` : `${b},${a}`);
    const meio = (a, b) => {
      const c = chave(a, b);
      if (meios.has(c)) return meios.get(c);
      const p = pousar(f, [0, 1, 2].map((k) => (vertices[a][k] + vertices[b][k]) / 2), nivel);
      if (noMeio(vertices[a]) && noMeio(vertices[b])) p[0] = 0;
      normais.push(normal(f, p));
      meios.set(c, vertices.push(p) - 1);
      return vertices.length - 1;
    };
    const pede = (a, b) => {
      const c = chave(a, b);
      if (testada.has(c)) return testada.get(c);
      const L = dist(vertices[a], vertices[b]);
      let sim = false;
      if (L > menorLado) {
        const m = [0, 1, 2].map((k) => (vertices[a][k] + vertices[b][k]) / 2);
        const [nm, daChapa] = normalEDistancia(f, m, nivel);
        const escalar = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
        const [na, nb] = [normais[a], normais[b]];
        const media = na.map((v, k) => v + nb[k]);
        /* a placa de vídeo interpola a normal entre as pontas: o que ondula o reflexo é o quanto a do meio foge dessa média */
        sim = Math.min(escalar(na, nb), escalar(na, nm), escalar(nm, nb)) < cosseno || escalar(media, nm) / Math.hypot(...media) < noReflexo || daChapa > corda;
      }
      testada.set(c, sim);
      return sim;
    };
    const marcadas = new Set();
    for (const t of tris) t.forEach((a, k) => { if (pede(a, t[(k + 1) % 3])) marcadas.add(chave(a, t[(k + 1) % 3])); });
    if (!marcadas.size) break;
    for (let mudou = true; mudou;) {
      mudou = false;
      for (const t of tris) {
        const lados = t.map((a, k) => chave(a, t[(k + 1) % 3]));
        if (!lados.some((c) => marcadas.has(c))) continue;
        const L = t.map((a, k) => dist(vertices[a], vertices[t[(k + 1) % 3]]));
        const m = L.indexOf(Math.max(...L));
        if (!marcadas.has(lados[m])) { marcadas.add(lados[m]); mudou = true; }
      }
    }
    const novos = [];
    for (const t of tris) {
      const m = t.map((a, k) => (marcadas.has(chave(a, t[(k + 1) % 3])) ? meio(a, t[(k + 1) % 3]) : null));
      const q = m.filter((x) => x !== null).length;
      if (q === 0) novos.push(t);
      else if (q === 3) novos.push([t[0], m[0], m[2]], [m[0], t[1], m[1]], [m[2], m[1], t[2]], [m[0], m[1], m[2]]);
      else {
        /* gira o triângulo até a aresta marcada, ou a que ficou inteira, ir para o começo */
        const g = q === 1 ? m.findIndex((x) => x !== null) : m.findIndex((x) => x === null);
        const [a, b, c] = [0, 1, 2].map((i) => t[(g + i) % 3]);
        const [ab, bc, ca] = [0, 1, 2].map((i) => m[(g + i) % 3]);
        if (q === 1) novos.push([a, ab, c], [ab, b, c]);
        else if (dist(vertices[a], vertices[bc]) <= dist(vertices[b], vertices[ca])) novos.push([a, b, bc], [a, bc, ca], [ca, bc, c]);
        else novos.push([a, b, ca], [b, bc, ca], [ca, bc, c]);
      }
    }
    tris = novos;
  }
  trocarDiagonais(vertices, tris, normais, noMeio);

  /* a metade e o espelho dela, juntos pelos vértices do meio */
  const espelho = vertices.map((p, i) => (noMeio(p) ? i : null));
  const total = vertices.length;
  for (let i = 0; i < total; i += 1) if (espelho[i] === null) { espelho[i] = vertices.length; vertices.push([-vertices[i][0], vertices[i][1], vertices[i][2]]); }
  return { vertices, triangulos: [...tris, ...tris.map(([a, b, c]) => [espelho[a], espelho[c], espelho[b]])] };
}

/* a diagonal que deixa os dois triângulos mais perto da chapa e menos finos */
function trocarDiagonais(vertices, tris, normais, noMeio) {
  const cruz = (a, b, c) => { const [p, q, r] = [a, b, c].map((i) => vertices[i]); const u = q.map((v, k) => v - p[k]); const w = r.map((v, k) => v - p[k]); return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; };
  const nota = (a, b, c) => { const n = cruz(a, b, c); const A = Math.hypot(...n); const L = Math.max(dist(vertices[a], vertices[b]), dist(vertices[b], vertices[c]), dist(vertices[c], vertices[a])); if (A < 1e-9) return -1; const s = [0, 1, 2].map((k) => normais[a][k] + normais[b][k] + normais[c][k]); const S = Math.hypot(...s) || 1; const g = s.map((v) => v / S); return Math.min(A / (L * L), 0.35) + 4 * ((n[0] * g[0] + n[1] * g[1] + n[2] * g[2]) / A - 1); };
  for (let r = 0; r < 4; r += 1) {
    const dona = new Map();
    tris.forEach((t, i) => t.forEach((a, k) => dona.set(`${a},${t[(k + 1) % 3]}`, i)));
    let trocas = 0;
    const mexidos = new Set();
    for (let i = 0; i < tris.length; i += 1) for (let k = 0; k < 3; k += 1) {
      if (mexidos.has(i)) break;
      const [a, b, c] = [0, 1, 2].map((s) => tris[i][(k + s) % 3]);
      const j = dona.get(`${b},${a}`);
      if (j === undefined || j < i || mexidos.has(j)) continue;
      const d = tris[j].find((q) => q !== a && q !== b);
      if (c === d || dona.has(`${c},${d}`) || dona.has(`${d},${c}`) || (noMeio(vertices[c]) && noMeio(vertices[d]))) continue;
      const antes = Math.min(nota(a, b, c), nota(b, a, d));
      if (Math.min(nota(a, d, c), nota(d, b, c)) <= antes + 1e-3) continue;
      tris[i] = [a, d, c]; tris[j] = [d, b, c];
      dona.set(`${d},${c}`, i); dona.set(`${c},${d}`, j);
      mexidos.add(i); mexidos.add(j);
      trocas += 1;
    }
    if (!trocas) break;
  }
}
