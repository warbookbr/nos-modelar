/* realista-contato.js — quanto uma peça entra em outra de outro osso, para peças côncavas e finas. Amostra a superfície de uma (vértices e pontos a cada `PASSO` mm), acha quais caem
   dentro da outra (volta do raio) e mede a fundura até a superfície dela. O que for mais fino que o passo pode escapar, e a fundura é a da amostra mais funda, nos dois sentidos.
   A conta vale no referencial de repouso da segunda peça, e a posição relativa repetida não se mede de novo. */
import { cinematicaDireta } from '../../../modulos/movimento/src/cinematica.js';
import { girar, inverso, menos, soma, vezes } from '../../../modulos/movimento/src/vetor.js';

export const PASSO = 5, LIMITE = 0.3;
const RAIO = [0.5773, 0.5779, 0.5769];

/* a árvore de caixas sobre os triângulos */
export function arvore(tris) {
  const caixa = [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]];
  for (const t of tris) for (const v of t) for (let e = 0; e < 3; e += 1) { caixa[0][e] = Math.min(caixa[0][e], v[e]); caixa[1][e] = Math.max(caixa[1][e], v[e]); }
  if (tris.length <= 6) return { caixa, tris };
  const e = [0, 1, 2].reduce((m, i) => (caixa[1][i] - caixa[0][i] > caixa[1][m] - caixa[0][m] ? i : m), 0);
  const l = [...tris].sort((a, b) => a[0][e] + a[1][e] + a[2][e] - b[0][e] - b[1][e] - b[2][e]), m = l.length >> 1;
  return { caixa, filhos: [arvore(l.slice(0, m)), arvore(l.slice(m))] };
}

/* a soma dos sentidos em que o raio de `p` corta a superfície: diferente de zero, está dentro, mesmo com cascas sobrepostas na mesma peça */
export function voltas(no, p) {
  const [lo, hi] = no.caixa;
  let t0 = 0, t1 = Infinity;
  for (let e = 0; e < 3; e += 1) { t0 = Math.max(t0, (lo[e] - p[e]) / RAIO[e]); t1 = Math.min(t1, (hi[e] - p[e]) / RAIO[e]); }
  if (t0 > t1) return 0;
  if (no.filhos) return voltas(no.filhos[0], p) + voltas(no.filhos[1], p);
  let n = 0;
  for (const [a, b, c] of no.tris) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const px = RAIO[1] * vz - RAIO[2] * vy, py = RAIO[2] * vx - RAIO[0] * vz, pz = RAIO[0] * vy - RAIO[1] * vx, det = ux * px + uy * py + uz * pz;
    if (Math.abs(det) < 1e-9) continue;
    const sx = p[0] - a[0], sy = p[1] - a[1], sz = p[2] - a[2], u = (sx * px + sy * py + sz * pz) / det;
    if (u < 0 || u > 1) continue;
    const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = (RAIO[0] * qx + RAIO[1] * qy + RAIO[2] * qz) / det;
    if (v < 0 || u + v > 1) continue;
    if ((vx * qx + vy * qy + vz * qz) / det > 0) n += det > 0 ? 1 : -1;
  }
  return n;
}

/* distância ao quadrado do ponto ao triângulo; por extenso, sem criar vetor, porque é a conta mais repetida da medida */
function ao(p, [a, b, c]) {
  const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2], acx = c[0] - a[0], acy = c[1] - a[1], acz = c[2] - a[2], apx = p[0] - a[0], apy = p[1] - a[1], apz = p[2] - a[2];
  const em = (u, v) => { const x = apx - u * abx - v * acx, y = apy - u * aby - v * acy, z = apz - u * abz - v * acz; return x * x + y * y + z * z; };
  const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) return em(0, 0);
  const bpx = p[0] - b[0], bpy = p[1] - b[1], bpz = p[2] - b[2], d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) return em(1, 0);
  const cpx = p[0] - c[0], cpy = p[1] - c[1], cpz = p[2] - c[2], d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) return em(0, 1);
  const vc = d1 * d4 - d3 * d2, vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) return em(d1 / (d1 - d3), 0);
  if (vb <= 0 && d2 >= 0 && d6 <= 0) return em(0, d2 / (d2 - d6));
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); return em(1 - w, w); }
  const n = 1 / (va + vb + vc);
  return em(vb * n, vc * n);
}
const daCaixa = (p, [lo, hi]) => { let s = 0; for (let e = 0; e < 3; e += 1) { const d = Math.max(lo[e] - p[e], 0, p[e] - hi[e]); s += d * d; } return s; };
/* o menor quadrado de distância até a superfície, começando de `melhor` */
export function perto(no, p, melhor) {
  if (daCaixa(p, no.caixa) >= melhor) return melhor;
  if (no.tris) { for (const t of no.tris) melhor = Math.min(melhor, ao(p, t)); return melhor; }
  const [a, b] = no.filhos, ordem = daCaixa(p, a.caixa) <= daCaixa(p, b.caixa) ? [a, b] : [b, a];
  return perto(ordem[1], p, perto(ordem[0], p, melhor));
}

export function amostras({ vertices: V, faces }, passo = PASSO) {
  const l = [...V], vistos = new Set();
  for (const f of faces) {
    const [a, b, c] = f.map((i) => V[i]), lado = Math.max(Math.hypot(...menos(a, b)), Math.hypot(...menos(b, c)), Math.hypot(...menos(c, a))), n = Math.min(24, Math.ceil(lado / passo));
    for (let i = 0; i <= n; i += 1) for (let j = 0; i + j <= n; j += 1) {
      if ((i === 0 && (j === 0 || j === n)) || (i === n && j === 0)) continue;
      const q = [0, 1, 2].map((e) => a[e] + ((b[e] - a[e]) * i + (c[e] - a[e]) * j) / n), k = q.map((x) => Math.round(x * 2)).join();
      if (!vistos.has(k)) { vistos.add(k); l.push(q); }
    }
  }
  return l;
}

/** As peças prontas para medir em várias posturas; `ossos` é o esqueleto em que elas estão. */
export function prepararContato(ossos, pecas) {
  const indice = new Map(ossos.map((o, i) => [o.nome, i]));
  return pecas.map((q) => {
    const tris = q.faces.map((f) => f.map((i) => q.vertices[i])), no = arvore(tris);
    /* a bola em volta da caixa: duas bolas que não se tocam separam o par sem conta nenhuma */
    const meio = [0, 1, 2].map((e) => (no.caixa[0][e] + no.caixa[1][e]) / 2), raio = Math.hypot(...menos(no.caixa[1], meio));
    return { nome: q.nome, i: indice.get(q.osso), pivo: vezes(ossos[indice.get(q.osso)].pivo, 1000), no, meio, raio, pontos: amostras(q), lembrado: new Map() };
  });
}

/* a mudança de referencial `levar`, que gira e desloca, em doze números: a origem levada e os três eixos levados */
function quadro(levar) {
  const o = levar([0, 0, 0]);
  return { o, x: menos(levar([1, 0, 0]), o), y: menos(levar([0, 1, 0]), o), z: menos(levar([0, 0, 1]), o) };
}
/* a maior fundura dos pontos de `a` (levados pelo `quadro` ao repouso de `b`) dentro de `b` */
function funda(a, b, { o, x, y, z }, limite) {
  const [lo, hi] = b.no.caixa;
  let maior = 0;
  for (const v of a.pontos) {
    const p0 = o[0] + x[0] * v[0] + y[0] * v[1] + z[0] * v[2];
    if (p0 <= lo[0] || p0 >= hi[0]) continue;
    const p1 = o[1] + x[1] * v[0] + y[1] * v[1] + z[1] * v[2];
    if (p1 <= lo[1] || p1 >= hi[1]) continue;
    const p2 = o[2] + x[2] * v[0] + y[2] * v[1] + z[2] * v[2];
    if (p2 <= lo[2] || p2 >= hi[2]) continue;
    const p = [p0, p1, p2];
    /* só interessa quem está mais fundo que o limite e que o já achado */
    const piso = Math.max(limite, maior) ** 2;
    if (perto(b.no, p, piso * 1.0001) <= piso || voltas(b.no, p) === 0) continue;
    maior = Math.sqrt(perto(b.no, p, 1e12));
  }
  return maior;
}

export const posto = (q, corpo) => (corpo ? soma(vezes(corpo.posicoes[q.i], 1000), girar(corpo.orientacoes[q.i], menos(q.meio, q.pivo))) : q.meio);

/** A entrada de duas peças preparadas na postura `corpo`, em mm; zero quando não passa de `limite`. */
export function par(a, b, corpo, limite = LIMITE) {
  const q = corpo ? [corpo.orientacoes[a.i], corpo.orientacoes[b.i]] : null;
  const volta = q && inverso(q[1]);
  const levar = (de, para, qd, vp) => (v) => soma(para.pivo, girar(vp, menos(soma(vezes(corpo.posicoes[de.i], 1000), girar(qd, menos(v, de.pivo))), vezes(corpo.posicoes[para.i], 1000))));
  const ida = corpo ? levar(a, b, q[0], volta) : (v) => v, vinda = corpo ? levar(b, a, q[1], inverso(q[0])) : (v) => v;
  const chave = corpo ? [[0, 0, 0], [100, 0, 0], [0, 100, 0]].map((v) => ida(v).map((x) => Math.round(x * 5)).join()).join(';') : 'repouso';
  const k = `${b.nome}|${chave}`;
  let mm = a.lembrado.get(k);
  if (mm === undefined) {
    /* a caixa de `a` levada ao repouso de `b` separa quase todos os pares de uma vez */
    const [lo, hi] = a.no.caixa, cantos = Array.from({ length: 8 }, (_, n) => ida([n & 1 ? hi[0] : lo[0], n & 2 ? hi[1] : lo[1], n & 4 ? hi[2] : lo[2]]));
    const longe = [0, 1, 2].some((e) => Math.min(...cantos.map((c) => c[e])) >= b.no.caixa[1][e] - limite || Math.max(...cantos.map((c) => c[e])) <= b.no.caixa[0][e] + limite);
    mm = longe ? 0 : Math.max(funda(a, b, quadro(ida), limite), funda(b, a, quadro(vinda), limite));
    a.lembrado.set(k, mm);
  }
  return mm;
}

/** Os pares `{ a, b, mm }` de peças de ossos diferentes em que uma entra mais de `limite` mm na outra. `corpo` é o de `cinematicaDireta`, ou nulo no repouso. */
export function entradasNoCorpo(preparadas, corpo, limite = LIMITE) {
  const achados = [];
  const meios = preparadas.map((q) => posto(q, corpo));
  for (let i = 0; i < preparadas.length; i += 1) for (let j = i + 1; j < preparadas.length; j += 1) {
    const a = preparadas[i], b = preparadas[j];
    if (a.i === b.i || Math.hypot(meios[i][0] - meios[j][0], meios[i][1] - meios[j][1], meios[i][2] - meios[j][2]) > a.raio + b.raio) continue;
    const mm = par(a, b, corpo, limite);
    if (mm > limite) achados.push({ a: a.nome, b: b.nome, mm });
  }
  return achados;
}
export const entradas = (preparadas, prep, postura, limite) => entradasNoCorpo(preparadas, postura && cinematicaDireta(prep, postura), limite);

/** Os pares de ossos diferentes com menos de `folga` mm entre as superfícies no repouso, pelo ponto mais perto. */
export function folgasCurtas(preparadas, folga = 1.5) {
  const achados = [];
  for (const a of preparadas) for (const b of preparadas) {
    if (a === b || a.i === b.i) continue;
    const [lo, hi] = b.no.caixa;
    if ([0, 1, 2].some((e) => a.no.caixa[0][e] >= hi[e] + folga || a.no.caixa[1][e] <= lo[e] - folga)) continue;
    let menor = folga * folga;
    for (const p of a.pontos) menor = perto(b.no, p, menor);
    if (menor < folga * folga - 1e-9) achados.push({ a: a.nome, b: b.nome, mm: Math.sqrt(menor) });
  }
  return achados;
}

/** Os instantes em que alguma junta do clipe chega ao fim do giro dela, que é onde as peças mais se aproximam; os que caem no mesmo sessenta avos do clipe contam uma vez. */
export function instantesExtremos(clipe, menorGiro = 0.02) {
  const todos = clipe.canais.filter((c) => c.caminho === 'rotacao').flatMap((c) => [0, 1, 2].flatMap((e) => {
    const v = c.valores.map((q) => q[e] * (q[3] < 0 ? -1 : 1)), menor = Math.min(...v), maior = Math.max(...v);
    return maior - menor < menorGiro ? [] : [c.tempos[v.indexOf(menor)], c.tempos[v.indexOf(maior)]];
  })).sort((a, b) => a - b);
  const separados = [];
  for (const t of todos) if (!separados.length || t - separados.at(-1) >= clipe.duracao / 60) separados.push(t);
  return separados;
}
