/* realista-malha.js — a malha de uma forma dada por campo: uma caixa de quadrados pousada na superfície por raios que saem de dentro dela, alisada
   ao longo da própria superfície e depois repartida só onde a corda ou a normal passam do pedido. Faz a metade x >= 0 e a espelha, e por isso a
   malha é simétrica por construção. Medidas em mm. Função pura e determinística. */
import { noCaminho, normal, pousar } from './realista-campo.js';

const mistura = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
/* no plano do meio do carro */
const noMeio = (p) => p[0] === 0;
const escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/* a aresta entre dois vértices num número só, sem olhar o sentido */
const LADO = 2 ** 25;
const aresta = (a, b) => (a < b ? a * LADO + b : b * LADO + a);
/* o número de cada chave, na ordem em que ela chega: um `Map` de inteiros de até 2^50, sem um objeto por chave */
class Tabela {
  constructor(espera) { let n = 1024; while (n < 2 * espera) n *= 2; this.criar(n); this.total = 0; }
  criar(n) { this.chaves = new Float64Array(n).fill(-1); this.valores = new Int32Array(n); this.mascara = n - 1; }
  lugar(c) {
    let k = (Math.imul(c % LADO, 0x9e3779b1) ^ Math.imul(Math.floor(c / LADO), 0x85ebca6b)) >>> 0;
    k = (k ^ (k >>> 15)) & this.mascara;
    while (this.chaves[k] !== c && this.chaves[k] !== -1) k = (k + 1) & this.mascara;
    return k;
  }
  procura(c) { const k = this.lugar(c); return this.chaves[k] === c ? this.valores[k] : -1; }
  numero(c) {
    let k = this.lugar(c);
    if (this.chaves[k] === c) return this.valores[k];
    if (2 * (this.total + 1) > this.chaves.length) {
      const { chaves, valores } = this;
      this.criar(2 * chaves.length);
      for (let i = 0; i < chaves.length; i += 1) if (chaves[i] !== -1) { const q = this.lugar(chaves[i]); this.chaves[q] = chaves[i]; this.valores[q] = valores[i]; }
      k = this.lugar(c);
    }
    this.chaves[k] = c; this.valores[k] = this.total;
    this.total += 1;
    return this.total - 1;
  }
}

/* a metade x >= 0 da malha de partida, já alisada: `{ vertices, tris, normais }` */
function malhaDePartida(f, limites, nivel, celula, alisar) {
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

  return { vertices, tris, normais: vertices.map((p) => normal(f, p)) };
}

/* as rodadas em que só se repartem as faces ruins, e o maior lado, em mm, da que é pequena demais para isso */
const [DAS_FACES, MENOR_DA_FACE] = [5, 4];
/** `limites` é `{ x, y: [de, ate], z: [de, ate] }`; `nivel`, o valor do campo na superfície (negativo é para dentro); `celula`, o lado dos quadrados
    de partida; `corda` (mm), `giro` (graus entre as pontas de uma aresta) e `reflexo` (graus entre a normal do meio dela e a média das pontas), até
    onde repartir. A aresta de até `menorLado` mm fica inteira, menos a de mais de `quina.lado` em que a normal gira mais de `quina.giro` graus. `folga(ponto)` multiplica os três onde a chapa não se vê: 1 é o pedido, e Infinity, não repartir.
    Uma aresta pode estar rente nas pontas e no meio com a face longe dela: `daFace`, `{ longe, giro }` (`longe(p, q, s)`, em mm, pelos cantos dela, e graus), reparte no fim o maior lado da face cujo meio se
    afasta da chapa, ou cuja normal foge da dela, mais que isso, e só ele. Onde a chapa não se vê ela pode se afastar um quinto a mais.
    `partidas` é um `Map` de quem chama, um por campo e limites: a mesma chapa pedida com outra finura sai da malha de partida que já se fez. */
export function embrulhar(f, limites, { nivel = 0, celula = 110, corda = 1, giro = 22, reflexo = 1.6, menorLado = 7, alisar = 12, rodadas = 7, folga = () => 1, quina = null, daFace = null, partidas = new Map() } = {}) {
  const partida = `${nivel} ${celula} ${alisar}`;
  if (!partidas.has(partida)) partidas.set(partida, malhaDePartida(f, limites, nivel, celula, alisar));
  const { vertices, tris: deInicio, normais } = Object.fromEntries(Object.entries(partidas.get(partida)).map(([nome, lista]) => [nome, [...lista]]));
  let tris = deInicio;

  /* reparte as arestas em que a chapa se afasta da corda ou a normal gira demais; a maior do triângulo vai junto, para ele não afinar */
  const h = 0.5;
  const cos = (graus, vezes) => Math.cos((Math.min(90, graus * vezes) * Math.PI) / 180);
  const naQuina = quina && Math.cos((quina.giro * Math.PI) / 180);
  /* as leituras do campo no meio de uma aresta que se reparte servem também para pousar o meio dela: `lidas[aresta]` é `[ponto, gradiente, valor]` */
  const lidas = [];
  const pede = (a, b, c) => {
    const p = vertices[a];
    const q = vertices[b];
    const na = normais[a];
    const nb = normais[b];
    const comprida = dist(p, q);
    if (!(comprida > menorLado || (quina && comprida > quina.lado && escalar(na, nb) < naQuina))) return false;
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
    const vezes = folga(m);
    if (vezes === Infinity) return false;
    const g = [f(m[0] + h, m[1], m[2]) - f(m[0] - h, m[1], m[2]), f(m[0], m[1] + h, m[2]) - f(m[0], m[1] - h, m[2]), f(m[0], m[1], m[2] + h) - f(m[0], m[1], m[2] - h)];
    const L = Math.sqrt(escalar(g, g)) || 1;
    const nm = [g[0] / L, g[1] / L, g[2] / L];
    const media = [na[0] + nb[0], na[1] + nb[1], na[2] + nb[2]];
    const valor = f(m[0], m[1], m[2]);
    /* a tela interpola a normal entre as pontas: o que ondula o reflexo é o quanto a do meio foge dessa média */
    const sim = Math.min(escalar(na, nb), escalar(na, nm), escalar(nm, nb)) < cos(giro, vezes) || escalar(media, nm) / Math.sqrt(escalar(media, media)) < cos(reflexo, vezes) || Math.abs(valor - nivel) * 2 * h > corda * vezes * L;
    if (sim) lidas[c] = [m, g, valor];
    return sim;
  };
  /* cada aresta tem um número, na ordem em que aparece; `deCada[3 * i + k]` é o da aresta `k` do triângulo `i`, e a que atravessa a rodada guarda o que já se mediu */
  const numeros = new Tabela(8 * tris.length);
  const [pedida, marcada, meioDe] = [[], [], []];
  const numero = (a, b) => { const c = numeros.numero(aresta(a, b)); if (c === pedida.length) { pedida.push(null); marcada.push(-1); meioDe.push(-1); } return c; };
  const lados = (t) => [numero(t[0], t[1]), numero(t[1], t[2]), numero(t[2], t[0])];
  const maiorDe = (t) => { const p = vertices[t[0]]; const q = vertices[t[1]]; const r = vertices[t[2]]; const a = dist(p, q); const b = dist(q, r); const c = dist(r, p); return a >= b && a >= c ? 0 : b >= c ? 1 : 2; };
  let deCada = tris.map(lados);
  let maiores = tris.map((t, i) => deCada[i][maiorDe(t)]);
  /* a face boa numa rodada continua boa enquanto existir */
  const boas = new Set();
  const facesRuins = () => tris.flatMap((t, i) => {
    if (boas.has(t)) return [];
    const [p, q, s] = t.map((v) => vertices[v]);
    const c = [0, 1, 2].map((k) => (p[k] + q[k] + s[k]) / 3);
    const solta = folga(c);
    if (Math.max(dist(p, q), dist(q, s), dist(s, p)) > MENOR_DA_FACE && solta < Infinity) {
      const n = [(q[1] - p[1]) * (s[2] - p[2]) - (q[2] - p[2]) * (s[1] - p[1]), (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]), (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0])];
      const g = [f(c[0] + h, c[1], c[2]) - f(c[0] - h, c[1], c[2]), f(c[0], c[1] + h, c[2]) - f(c[0], c[1] - h, c[2]), f(c[0], c[1], c[2] + h) - f(c[0], c[1], c[2] - h)];
      const L = Math.sqrt(escalar(g, g)) || 1;
      const A = Math.sqrt(escalar(n, n));
      if (Math.abs(f(c[0], c[1], c[2]) - nivel) > daFace.longe(p, q, s) * Math.min(1.2, Math.max(1, solta)) * L || (A > 16 && escalar(n, g) < Math.cos((daFace.giro * Math.PI) / 180) * A * L)) return [i];
    }
    boas.add(t);
    return [];
  });
  for (let r = 0; r < rodadas + (daFace ? DAS_FACES : 0); r += 1) {
    if (r === rodadas) { trocarDiagonais(vertices, tris, normais); deCada = tris.map(lados); maiores = tris.map((t, i) => deCada[i][maiorDe(t)]); }
    const meio = (a, b, c) => {
      if (meioDe[c] >= 0) return meioDe[c];
      const p = pousar(f, [0, 1, 2].map((k) => (vertices[a][k] + vertices[b][k]) / 2), nivel, lidas[c]);
      lidas[c] = undefined;
      if (noMeio(vertices[a]) && noMeio(vertices[b])) p[0] = 0;
      normais.push(normal(f, p));
      meioDe[c] = vertices.push(p) - 1;
      return meioDe[c];
    };
    let marcadas = 0;
    if (r >= rodadas) for (const i of facesRuins()) { marcada[maiores[i]] = r; marcadas += 1; }
    else for (let i = 0; i < tris.length; i += 1) for (let k = 0; k < 3; k += 1) {
      const c = deCada[i][k];
      pedida[c] ??= pede(tris[i][k], tris[i][(k + 1) % 3], c);
      if (pedida[c] && marcada[c] !== r) { marcada[c] = r; marcadas += 1; }
    }
    if (!marcadas) { if (r >= rodadas || !daFace) break; r = rodadas - 1; continue; }
    for (let mudou = true; mudou;) {
      mudou = false;
      for (let i = 0; i < tris.length; i += 1) {
        const l = deCada[i];
        if (marcada[maiores[i]] === r || !(marcada[l[0]] === r || marcada[l[1]] === r || marcada[l[2]] === r)) continue;
        marcada[maiores[i]] = r; mudou = true;
      }
    }
    const [novos, dosNovos, maioresNovos] = [[], [], []];
    const nasce = (t) => { const l = lados(t); novos.push(t); dosNovos.push(l); maioresNovos.push(l[maiorDe(t)]); };
    for (let i = 0; i < tris.length; i += 1) {
      const t = tris[i];
      const l = deCada[i];
      if (marcada[l[0]] !== r && marcada[l[1]] !== r && marcada[l[2]] !== r) { novos.push(t); dosNovos.push(l); maioresNovos.push(maiores[i]); continue; }
      const m = [0, 1, 2].map((k) => (marcada[l[k]] === r ? meio(t[k], t[(k + 1) % 3], l[k]) : null));
      const q = (m[0] !== null) + (m[1] !== null) + (m[2] !== null);
      if (q === 3) { nasce([t[0], m[0], m[2]]); nasce([m[0], t[1], m[1]]); nasce([m[2], m[1], t[2]]); nasce([m[0], m[1], m[2]]); } else {
        /* gira o triângulo até a aresta marcada, ou a que ficou inteira, ir para o começo */
        const g = q === 1 ? m.findIndex((x) => x !== null) : m.findIndex((x) => x === null);
        const [a, b, c] = [0, 1, 2].map((j) => t[(g + j) % 3]);
        const [ab, bc, ca] = [0, 1, 2].map((j) => m[(g + j) % 3]);
        if (q === 1) { nasce([a, ab, c]); nasce([ab, b, c]); } else {
          if (dist(vertices[a], vertices[bc]) <= dist(vertices[b], vertices[ca])) { nasce([a, b, bc]); nasce([a, bc, ca]); } else { nasce([a, b, ca]); nasce([b, bc, ca]); }
          nasce([ca, bc, c]);
        }
      }
    }
    [tris, deCada, maiores] = [novos, dosNovos, maioresNovos];
  }
  if (!daFace) trocarDiagonais(vertices, tris, normais);

  /* a metade e o espelho dela, juntos pelos vértices do meio */
  const espelho = vertices.map((p, i) => (noMeio(p) ? i : null));
  const total = vertices.length;
  for (let i = 0; i < total; i += 1) if (espelho[i] === null) { espelho[i] = vertices.length; vertices.push([-vertices[i][0], vertices[i][1], vertices[i][2]]); }
  return { vertices, triangulos: [...tris, ...tris.map(([a, b, c]) => [espelho[a], espelho[c], espelho[b]])] };
}

/* a diagonal que deixa os dois triângulos mais perto da chapa e menos finos */
function trocarDiagonais(vertices, tris, normais) {
  const nota = (t) => {
    const p = vertices[t[0]]; const q = vertices[t[1]]; const r = vertices[t[2]];
    const ux = q[0] - p[0]; const uy = q[1] - p[1]; const uz = q[2] - p[2]; const wx = r[0] - p[0]; const wy = r[1] - p[1]; const wz = r[2] - p[2];
    const nx = uy * wz - uz * wy; const ny = uz * wx - ux * wz; const nz = ux * wy - uy * wx;
    const A = Math.sqrt(nx * nx + ny * ny + nz * nz);
    if (A < 1e-9) return -1;
    const L2 = Math.max(ux * ux + uy * uy + uz * uz, wx * wx + wy * wy + wz * wz, (ux - wx) ** 2 + (uy - wy) ** 2 + (uz - wz) ** 2);
    const na = normais[t[0]]; const nb = normais[t[1]]; const nc = normais[t[2]];
    const sx = na[0] + nb[0] + nc[0]; const sy = na[1] + nb[1] + nc[1]; const sz = na[2] + nb[2] + nc[2];
    return Math.min(A / L2, 0.35) + 4 * ((nx * sx + ny * sy + nz * sz) / (A * (Math.sqrt(sx * sx + sy * sy + sz * sz) || 1)) - 1);
  };
  const dirigida = (a, b) => a * LADO + b;
  const notas = Float64Array.from(tris, nota);
  const daRodada = new Int32Array(tris.length).fill(-1);
  for (let r = 0; r < 4; r += 1) {
    /* o triângulo de cada aresta com sentido, no começo da rodada */
    const arestas = new Tabela(6 * tris.length);
    const dona = new Int32Array(6 * tris.length);
    const guarda = (a, b, i) => { dona[arestas.numero(dirigida(a, b))] = i; };
    for (let i = 0; i < tris.length; i += 1) { const t = tris[i]; guarda(t[0], t[1], i); guarda(t[1], t[2], i); guarda(t[2], t[0], i); }
    let trocas = 0;
    const mexido = (i) => daRodada[i] === r;
    for (let i = 0; i < tris.length; i += 1) for (let k = 0; k < 3; k += 1) {
      if (mexido(i)) break;
      /* nada passa de 0,35: o par que já chega nele não melhora */
      const t = tris[i];
      const a = t[k];
      const b = t[(k + 1) % 3];
      const c = t[(k + 2) % 3];
      const e = arestas.procura(dirigida(b, a));
      if (e < 0) continue;
      const j = dona[e];
      if (j < i || mexido(j)) continue;
      const antes = Math.min(notas[i], notas[j]);
      if (antes > 0.349) continue;
      const u = tris[j];
      const d = u[0] !== a && u[0] !== b ? u[0] : u[1] !== a && u[1] !== b ? u[1] : u[2];
      if (c === d || arestas.procura(dirigida(c, d)) >= 0 || arestas.procura(dirigida(d, c)) >= 0 || (noMeio(vertices[c]) && noMeio(vertices[d]))) continue;
      const um = [a, d, c];
      const outro = [d, b, c];
      const n = nota(um);
      const m = nota(outro);
      if (Math.min(n, m) <= antes + 1e-3) continue;
      [tris[i], tris[j], notas[i], notas[j]] = [um, outro, n, m];
      guarda(d, c, i); guarda(c, d, j);
      daRodada[i] = r; daRodada[j] = r;
      trocas += 1;
    }
    if (!trocas) break;
  }
}

/** As piores faces de um corpo cortado da chapa `f`: `{ giro, longe }`, o quanto o meio de uma gira para fora da normal, em graus, e se afasta da chapa, em mm. `daChapa(etiqueta)` diz quais são dela. */
export function piorFace({ vertices, triangulos, etiquetas }, f, daChapa) {
  let [giro, longe, qual] = [0, 0, -1];
  triangulos.forEach((t, i) => {
    if (!daChapa(etiquetas[i])) return;
    const [p, q, s] = t.map((v) => vertices[v]);
    const [u, w] = [q, s].map((r) => r.map((v, k) => v - p[k]));
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const A = Math.hypot(...n);
    /* o resto de corte não tem normal que preste */
    if (A < 16 || A / Math.max(Math.hypot(...u), Math.hypot(...w), Math.hypot(...q.map((v, k) => v - s[k]))) < 1) return;
    const c = p.map((v, k) => (v + q[k] + s[k]) / 3);
    const g = [0, 1, 2].map((k) => { const [a, b] = [[...c], [...c]]; a[k] += 0.5; b[k] -= 0.5; return f(...a) - f(...b); });
    const L = Math.hypot(...g) || 1;
    giro = Math.max(giro, (Math.acos(Math.max(-1, Math.min(1, escalar(n, g) / (A * L)))) * 180) / Math.PI);
    const solta = Math.abs(f(...c)) / Math.max(0.3, L);
    if (solta > longe) [longe, qual] = [solta, i];
  });
  return { giro, longe, qual };
}
/** O corpo com a face mais longe da chapa `f` repartida por um ponto posto nela, até nenhuma passar de `longe` mm. O ponto é o meio do maior lado
    que tem chapa dos dois lados, ou o da face: vale o primeiro que não gira as faces novas mais que `giro` graus, e onde todos giram a face fica como está. */
export function encostarNaChapa(corpo, f, daChapa, { longe, giro }, voltas = 12) {
  const [vertices, triangulos, etiquetas] = [[...corpo.vertices], corpo.triangulos.map((t) => [...t]), [...corpo.etiquetas]];
  const naChapa = (p) => { for (let i = 0; i < 3; i += 1) { const g = [0, 1, 2].map((k) => { const [a, b] = [[...p], [...p]]; a[k] += 0.5; b[k] -= 0.5; return f(...a) - f(...b); }); const L2 = escalar(g, g) || 1; const d = f(...p); for (let k = 0; k < 3; k += 1) p[k] -= (d * g[k]) / L2; } return p; };
  for (let volta = 0; volta < voltas; volta += 1) {
    const pior = piorFace({ vertices, triangulos, etiquetas }, f, daChapa);
    if (pior.longe <= longe) break;
    const t = triangulos[pior.qual];
    const novo = vertices.length;
    const meioDe = (vs) => [0, 1, 2].map((k) => vs.reduce((s, v) => s + vertices[v][k], 0) / vs.length);
    const comprido = (k) => dist(vertices[t[k]], vertices[t[(k + 1) % 3]]);
    const pelosLados = [0, 1, 2].sort((a, b) => comprido(b) - comprido(a)).flatMap((k) => {
      const lado = [t[k], t[(k + 1) % 3]];
      const outra = triangulos.findIndex((u, i) => i !== pior.qual && u.includes(lado[0]) && u.includes(lado[1]));
      if (outra < 0 || !daChapa(etiquetas[outra])) return [];
      const partida = (u) => { const j = u.findIndex((v, i) => lado.includes(v) && lado.includes(u[(i + 1) % 3])); const [a, b, c] = [u[j], u[(j + 1) % 3], u[(j + 2) % 3]]; return [[a, novo, c], [novo, b, c]]; };
      return [{ p: meioDe(lado), faces: [[pior.qual, partida(t)], [outra, partida(triangulos[outra])]] }];
    });
    /* junto de um vinco o ponto na chapa dobraria a face: ali ele anda só metade ou um quarto do caminho */
    const escolhas = [1, 0.5, 0.25].flatMap((parte) => [...pelosLados, { p: meioDe(t), faces: [[pior.qual, [0, 1, 2].map((k) => [t[k], t[(k + 1) % 3], novo])]] }].map((e) => { const la = naChapa([...e.p]); return { ...e, p: e.p.map((v, k) => v + parte * (la[k] - v)) }; }));
    for (const e of escolhas) { const novas = e.faces.flatMap(([, ts]) => ts); e.giro = Math.max(...novas.map((u) => giroDaFace(u.map((v) => (v === novo ? e.p : vertices[v])), f))); }
    const melhor = escolhas.find((e) => e.giro <= giro);
    if (!melhor) break;
    vertices.push(melhor.p);
    for (const [i, [primeira, ...outras]] of melhor.faces) { triangulos[i] = primeira; for (const u of outras) { triangulos.push(u); etiquetas.push(etiquetas[i]); } }
  }
  return { vertices, triangulos, etiquetas };
}
/* o quanto a normal de uma face foge da chapa no meio dela, em graus; o resto de corte não conta, como em `piorFace` */
function giroDaFace([p, q, s], f) {
  const [u, w] = [q, s].map((r) => r.map((v, k) => v - p[k]));
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const A = Math.hypot(...n);
  if (A < 16 || A / Math.max(dist(p, q), dist(q, s), dist(s, p)) < 1) return 0;
  return (Math.acos(Math.max(-1, Math.min(1, escalar(n, normal(f, p.map((v, k) => (v + q[k] + s[k]) / 3))) / A))) * 180) / Math.PI;
}
