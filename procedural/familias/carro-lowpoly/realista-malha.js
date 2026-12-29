/* realista-malha.js — a malha de uma forma dada por campo: uma caixa de quadrados pousada na superfície por raios que saem de dentro dela, alisada
   ao longo da própria superfície e depois repartida só onde a corda ou a normal passam do pedido. Faz a metade x >= 0 e a espelha, e por isso a
   malha é simétrica por construção. Medidas em mm. Função pura e determinística. */
import { noCaminho, normal, pousar } from './realista-campo.js';

const mistura = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
const escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/* a aresta entre dois vértices num número só, sem olhar o sentido */
const LADO = 2 ** 25;
const aresta = (a, b) => (a < b ? a * LADO + b : b * LADO + a);

/** `limites` é `{ x, y: [de, ate], z: [de, ate] }`; `nivel`, o valor do campo na superfície (negativo é para dentro); `celula`, o lado dos quadrados
    de partida; `corda` (mm), `giro` (graus entre as pontas de uma aresta) e `reflexo` (graus entre a normal do meio dela e a média das pontas), até
    onde repartir. A aresta de até `menorLado` mm fica inteira, menos a de mais de `quina.lado` em que a normal gira mais de `quina.giro` graus. `folga(ponto)` multiplica os três onde a chapa não se vê: 1 é o pedido, e Infinity, não repartir. */
export function embrulhar(f, limites, { nivel = 0, celula = 110, corda = 1, giro = 22, reflexo = 1.6, menorLado = 7, alisar = 12, rodadas = 7, folga = () => 1, quina = null } = {}) {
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
    const chave = (i * 4096 + j) * 4096 + k;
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

  {
    const vizinhos = vertices.map(() => new Set());
    for (const t of tris) t.forEach((a, k) => { vizinhos[a].add(t[(k + 1) % 3]); vizinhos[a].add(t[(k + 2) % 3]); });
    for (let r = 0; r < alisar; r += 1) {
      const novos = vertices.map((p, i) => {
        const vs = [...vizinhos[i]].filter((q) => !noMeio(p) || noMeio(vertices[q]));
        const m = [0, 1, 2].map((c) => vs.reduce((s, q) => s + vertices[q][c], 0) / vs.length);
        const q = pousar(f, p.map((v, c) => mistura(v, m[c], 0.5)), nivel);
        if (noMeio(p)) q[0] = 0;
        return q;
      });
      novos.forEach((p, i) => { vertices[i] = p; });
    }
  }

  /* reparte as arestas em que a chapa se afasta da corda ou a normal gira demais; a maior do triângulo vai junto, para ele não afinar */
  const normais = vertices.map((p) => normal(f, p));
  const testada = new Map();
  const h = 0.5;
  const pede = (a, b) => {
    const c = aresta(a, b);
    const antes = testada.get(c);
    if (antes !== undefined) return antes;
    let sim = false;
    const [p, q, na, nb] = [vertices[a], vertices[b], normais[a], normais[b]];
    const comprida = dist(p, q);
    if (comprida > menorLado || (quina && comprida > quina.lado && escalar(na, nb) < Math.cos((quina.giro * Math.PI) / 180))) {
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
      const vezes = folga(m);
      if (vezes !== Infinity) {
        const g = [f(m[0] + h, m[1], m[2]) - f(m[0] - h, m[1], m[2]), f(m[0], m[1] + h, m[2]) - f(m[0], m[1] - h, m[2]), f(m[0], m[1], m[2] + h) - f(m[0], m[1], m[2] - h)];
        const L = Math.sqrt(escalar(g, g)) || 1;
        const nm = [g[0] / L, g[1] / L, g[2] / L];
        const media = [na[0] + nb[0], na[1] + nb[1], na[2] + nb[2]];
        const cos = (graus) => Math.cos((Math.min(90, graus * vezes) * Math.PI) / 180);
        /* a tela interpola a normal entre as pontas: o que ondula o reflexo é o quanto a do meio foge dessa média */
        sim = Math.min(escalar(na, nb), escalar(na, nm), escalar(nm, nb)) < cos(giro) || escalar(media, nm) / Math.sqrt(escalar(media, media)) < cos(reflexo) || Math.abs(f(m[0], m[1], m[2]) - nivel) * 2 * h > corda * vezes * L;
      }
    }
    testada.set(c, sim);
    return sim;
  };
  for (let r = 0; r < rodadas; r += 1) {
    const meios = new Map();
    const meio = (a, b) => {
      const c = aresta(a, b);
      if (meios.has(c)) return meios.get(c);
      const p = pousar(f, [0, 1, 2].map((k) => (vertices[a][k] + vertices[b][k]) / 2), nivel);
      if (noMeio(vertices[a]) && noMeio(vertices[b])) p[0] = 0;
      normais.push(normal(f, p));
      meios.set(c, vertices.push(p) - 1);
      return vertices.length - 1;
    };
    const marcadas = new Set();
    for (const t of tris) for (let k = 0; k < 3; k += 1) if (pede(t[k], t[(k + 1) % 3])) marcadas.add(aresta(t[k], t[(k + 1) % 3]));
    if (!marcadas.size) break;
    const maiores = tris.map((t) => { const L = [0, 1, 2].map((k) => dist(vertices[t[k]], vertices[t[(k + 1) % 3]])); const m = L.indexOf(Math.max(...L)); return aresta(t[m], t[(m + 1) % 3]); });
    for (let mudou = true; mudou;) {
      mudou = false;
      for (let i = 0; i < tris.length; i += 1) {
        const t = tris[i];
        if (marcadas.has(maiores[i]) || !(marcadas.has(aresta(t[0], t[1])) || marcadas.has(aresta(t[1], t[2])) || marcadas.has(aresta(t[2], t[0])))) continue;
        marcadas.add(maiores[i]); mudou = true;
      }
    }
    const novos = [];
    for (const t of tris) {
      const m = t.map((a, k) => (marcadas.has(aresta(a, t[(k + 1) % 3])) ? meio(a, t[(k + 1) % 3]) : null));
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
  const nota = (a, b, c) => {
    const [p, q, r] = [vertices[a], vertices[b], vertices[c]];
    const [ux, uy, uz, wx, wy, wz] = [q[0] - p[0], q[1] - p[1], q[2] - p[2], r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    const n = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx];
    const A = Math.sqrt(escalar(n, n));
    if (A < 1e-9) return -1;
    const L2 = Math.max(ux * ux + uy * uy + uz * uz, wx * wx + wy * wy + wz * wz, (ux - wx) ** 2 + (uy - wy) ** 2 + (uz - wz) ** 2);
    const [na, nb, nc] = [normais[a], normais[b], normais[c]];
    const s = [na[0] + nb[0] + nc[0], na[1] + nb[1] + nc[1], na[2] + nb[2] + nc[2]];
    return Math.min(A / L2, 0.35) + 4 * (escalar(n, s) / (A * (Math.sqrt(escalar(s, s)) || 1)) - 1);
  };
  const dirigida = (a, b) => a * LADO + b;
  for (let r = 0; r < 4; r += 1) {
    const dona = new Map();
    tris.forEach((t, i) => { for (let k = 0; k < 3; k += 1) dona.set(dirigida(t[k], t[(k + 1) % 3]), i); });
    let trocas = 0;
    const mexidos = new Uint8Array(tris.length);
    const notas = tris.map(([a, b, c]) => nota(a, b, c));
    for (let i = 0; i < tris.length; i += 1) for (let k = 0; k < 3; k += 1) {
      if (mexidos[i]) break;
      const [a, b, c] = [tris[i][k], tris[i][(k + 1) % 3], tris[i][(k + 2) % 3]];
      const j = dona.get(dirigida(b, a));
      if (j === undefined || j < i || mexidos[j]) continue;
      const d = tris[j].find((q) => q !== a && q !== b);
      const antes = Math.min(notas[i], notas[j]);
      /* nada passa de 0,35: o par que já chega nele não melhora */
      if (antes > 0.349 || c === d || dona.has(dirigida(c, d)) || dona.has(dirigida(d, c)) || (noMeio(vertices[c]) && noMeio(vertices[d]))) continue;
      if (Math.min(nota(a, d, c), nota(d, b, c)) <= antes + 1e-3) continue;
      tris[i] = [a, d, c]; tris[j] = [d, b, c];
      dona.set(dirigida(d, c), i); dona.set(dirigida(c, d), j);
      mexidos[i] = 1; mexidos[j] = 1;
      trocas += 1;
    }
    if (!trocas) break;
  }
}
