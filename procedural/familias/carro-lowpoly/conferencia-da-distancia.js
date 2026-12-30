/* conferencia-da-distancia.js — a que distância dois conjuntos de corpos ficam, para as conferências do carro realista saberem onde a conta cara da
   Manifold é necessária. Cada corpo tem uma árvore de caixas dos triângulos dele, feita uma vez, e a peça que gira leva só a rotação: nada se remonta a cada
   ângulo.

   A resposta serve de peneira, e não de medida. O número que a conferência publica e o defeito que ela acusa continuam saindo da Manifold, sobre os sólidos de
   sempre: `menorFolga` só deixa de pedir a ela o lugar que a peneira mostra, com `MARGEM` de sobra, que não é o mais apertado e em que ninguém se toca.
   `MARGEM` cobre o que as duas contas têm de diferente: a Manifold recebe cada vértice arredondado a 0,0002 mm e, ao unir, junta os que estão a menos de
   0,001. Medidas em mm. Função pura e determinística. */

import { rotacaoEmTorno } from '../../../src/autoria/pose-de-montagem.js';

/** O quanto a distância daqui pode diferir da folga da Manifold, com sobra. */
export const MARGEM = 0.05;
const NA_FOLHA = 4;
const PARADO = Object.freeze({ R: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] });

const arvores = new WeakMap();
/* a árvore vale para os vértices e os triângulos de que se fez: o corpo mexido costuma levar os mesmos triângulos, e tem outra. Em cada nó a caixa dos triângulos dele, `[centro, meia medida]`, e os dois filhos, ou o trecho dos triângulos na folha */
function arvoreDe(corpo) {
  const feita = arvores.get(corpo.vertices);
  if (feita?.triangulos === corpo.triangulos) return feita;
  const { vertices, triangulos } = corpo;
  const n = triangulos.length;
  const [pontos, meios] = [new Float64Array(9 * n), new Float64Array(3 * n)];
  for (let i = 0; i < n; i += 1) for (let k = 0; k < 3; k += 1) { const p = vertices[triangulos[i][k]]; for (let c = 0; c < 3; c += 1) { pontos[9 * i + 3 * k + c] = p[c]; meios[3 * i + c] += p[c] / 3; } }
  const ordem = Int32Array.from({ length: n }, (_, i) => i);
  const [caixas, filhos] = [[], []];
  const nascer = (de, ate) => {
    const no = filhos.length / 2;
    const [min, max] = [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]];
    for (let q = de; q < ate; q += 1) for (let k = 0; k < 9; k += 1) { const v = pontos[9 * ordem[q] + k]; const c = k % 3; if (v < min[c]) min[c] = v; if (v > max[c]) max[c] = v; }
    caixas.push((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2, (max[0] - min[0]) / 2, (max[1] - min[1]) / 2, (max[2] - min[2]) / 2);
    filhos.push(-de - 1, ate);
    if (ate - de <= NA_FOLHA) return no;
    const lados = [0, 1, 2].map((c) => max[c] - min[c]);
    const eixo = lados.indexOf(Math.max(...lados));
    const trecho = ordem.subarray(de, ate);
    trecho.sort((a, b) => meios[3 * a + eixo] - meios[3 * b + eixo] || a - b);
    const meio = (de + ate) >> 1;
    const [a, b] = [nascer(de, meio), nascer(meio, ate)];
    filhos[2 * no] = a; filhos[2 * no + 1] = b;
    return no;
  };
  nascer(0, n);
  const emOrdem = new Float64Array(9 * n);
  ordem.forEach((i, q) => emOrdem.set(pontos.subarray(9 * i, 9 * i + 9), 9 * q));
  const arvore = { triangulos, caixas: Float64Array.from(caixas), filhos: Int32Array.from(filhos), pontos: emOrdem, pedacos: umDeCadaPedaco(corpo) };
  arvores.set(vertices, arvore);
  return arvore;
}
/* um vértice de cada pedaço ligado do corpo */
function umDeCadaPedaco({ vertices, triangulos }) {
  const pai = Int32Array.from({ length: vertices.length }, (_, i) => i);
  const raiz = (i) => { while (pai[i] !== i) { pai[i] = pai[pai[i]]; i = pai[i]; } return i; };
  for (const [a, b, c] of triangulos) { pai[raiz(b)] = raiz(a); pai[raiz(c)] = raiz(a); }
  return [...new Set(triangulos.map(([a]) => raiz(a)))].map((i) => vertices[i]);
}

/* a distância entre dois trechos de reta; os seis últimos números são a ponta e o passo do segundo */
function entreRetas(px, py, pz, ux, uy, uz, qx, qy, qz, vx, vy, vz) {
  const rx = px - qx; const ry = py - qy; const rz = pz - qz;
  const a = ux * ux + uy * uy + uz * uz; const e = vx * vx + vy * vy + vz * vz; const f = vx * rx + vy * ry + vz * rz;
  const c = ux * rx + uy * ry + uz * rz;
  const b = ux * vx + uy * vy + uz * vz;
  const det = a * e - b * b;
  let s = det > 1e-12 * a * e ? (b * f - c * e) / det : 0;
  s = s < 0 ? 0 : s > 1 ? 1 : s;
  let t = e > 0 ? (b * s + f) / e : 0;
  if (t < 0) { t = 0; s = a > 0 ? -c / a : 0; } else if (t > 1) { t = 1; s = a > 0 ? (b - c) / a : 0; }
  s = s < 0 ? 0 : s > 1 ? 1 : s;
  const dx = rx + ux * s - vx * t; const dy = ry + uy * s - vy * t; const dz = rz + uz * s - vz * t;
  return dx * dx + dy * dy + dz * dz;
}
/* o quadrado da distância de um ponto ao triângulo `B` em `j`, quando o pé da perpendicular cai dentro dele; fora dele quem mede são as arestas */
function aoPlano(px, py, pz, B, j) {
  const ax = B[j]; const ay = B[j + 1]; const az = B[j + 2];
  const ux = B[j + 3] - ax; const uy = B[j + 4] - ay; const uz = B[j + 5] - az; const wx = B[j + 6] - ax; const wy = B[j + 7] - ay; const wz = B[j + 8] - az;
  const nx = uy * wz - uz * wy; const ny = uz * wx - ux * wz; const nz = ux * wy - uy * wx;
  const n2 = nx * nx + ny * ny + nz * nz;
  if (!(n2 > 0)) return Infinity;
  const dx = px - ax; const dy = py - ay; const dz = pz - az;
  const s = ((dy * wz - dz * wy) * nx + (dz * wx - dx * wz) * ny + (dx * wy - dy * wx) * nz) / n2;
  const t = ((uy * dz - uz * dy) * nx + (uz * dx - ux * dz) * ny + (ux * dy - uy * dx) * nz) / n2;
  if (s < 0 || t < 0 || s + t > 1) return Infinity;
  const d = dx * nx + dy * ny + dz * nz;
  return (d * d) / n2;
}
/* a reta de `p` a `q` atravessa o triângulo? */
function atravessa(px, py, pz, qx, qy, qz, B, j) {
  const ax = B[j]; const ay = B[j + 1]; const az = B[j + 2];
  const ux = B[j + 3] - ax; const uy = B[j + 4] - ay; const uz = B[j + 5] - az; const wx = B[j + 6] - ax; const wy = B[j + 7] - ay; const wz = B[j + 8] - az;
  const nx = uy * wz - uz * wy; const ny = uz * wx - ux * wz; const nz = ux * wy - uy * wx;
  const d = (px - ax) * nx + (py - ay) * ny + (pz - az) * nz; const e = (qx - ax) * nx + (qy - ay) * ny + (qz - az) * nz;
  if (d * e > 0 || d === e) return false;
  const k = d / (d - e);
  return aoPlano(px + (qx - px) * k, py + (qy - py) * k, pz + (qz - pz) * k, B, j) < Infinity;
}
/* os três cantos do triângulo `j` de `B` ficam do mesmo lado do plano do `i` de `A`, a mais que a raiz de `perto`? */
function doOutroLado(A, i, B, j, perto) {
  const ax = A[i]; const ay = A[i + 1]; const az = A[i + 2];
  const ux = A[i + 3] - ax; const uy = A[i + 4] - ay; const uz = A[i + 5] - az; const wx = A[i + 6] - ax; const wy = A[i + 7] - ay; const wz = A[i + 8] - az;
  const nx = uy * wz - uz * wy; const ny = uz * wx - ux * wz; const nz = ux * wy - uy * wx;
  const longe = perto * (nx * nx + ny * ny + nz * nz);
  const d = (B[j] - ax) * nx + (B[j + 1] - ay) * ny + (B[j + 2] - az) * nz;
  const e = (B[j + 3] - ax) * nx + (B[j + 4] - ay) * ny + (B[j + 5] - az) * nz;
  const f = (B[j + 6] - ax) * nx + (B[j + 7] - ay) * ny + (B[j + 8] - az) * nz;
  return ((d > 0 && e > 0 && f > 0) || (d < 0 && e < 0 && f < 0)) && d * d >= longe && e * e >= longe && f * f >= longe;
}
/* o quadrado da distância entre o triângulo `i` de `A` e o `j` de `B`, zero quando se atravessam; `perto` ou mais, quando já se vê que passa disso */
function entreTriangulos(A, i, B, j, perto) {
  let menor = Infinity;
  for (let k = 0; k < 3; k += 1) {
    const vao = Math.max(Math.min(A[i + k], A[i + 3 + k], A[i + 6 + k]) - Math.max(B[j + k], B[j + 3 + k], B[j + 6 + k]), Math.min(B[j + k], B[j + 3 + k], B[j + 6 + k]) - Math.max(A[i + k], A[i + 3 + k], A[i + 6 + k]));
    if (vao > 0 && vao * vao >= perto) return perto;
  }
  if (doOutroLado(A, i, B, j, perto) || doOutroLado(B, j, A, i, perto)) return perto;
  for (let a = 0; a < 3; a += 1) {
    const p = i + 3 * a; const q = i + 3 * ((a + 1) % 3);
    const ux = A[q] - A[p]; const uy = A[q + 1] - A[p + 1]; const uz = A[q + 2] - A[p + 2];
    for (let b = 0; b < 3; b += 1) {
      const r = j + 3 * b; const s = j + 3 * ((b + 1) % 3);
      const d = entreRetas(A[p], A[p + 1], A[p + 2], ux, uy, uz, B[r], B[r + 1], B[r + 2], B[s] - B[r], B[s + 1] - B[r + 1], B[s + 2] - B[r + 2]);
      if (d < menor) menor = d;
    }
  }
  for (let a = 0; a < 3; a += 1) {
    const p = i + 3 * a; const q = i + 3 * ((a + 1) % 3);
    const r = j + 3 * a; const s = j + 3 * ((a + 1) % 3);
    if (atravessa(A[p], A[p + 1], A[p + 2], A[q], A[q + 1], A[q + 2], B, j) || atravessa(B[r], B[r + 1], B[r + 2], B[s], B[s + 1], B[s + 2], A, i)) return 0;
    menor = Math.min(menor, aoPlano(A[p], A[p + 1], A[p + 2], B, j), aoPlano(B[r], B[r + 1], B[r + 2], A, i));
  }
  return menor;
}

/** A pose de quem gira `graus` em torno de `{ centro, eixo }`, a mesma de `girarCorpo`. */
export const poseDa = ({ centro, eixo }, graus) => { const R = rotacaoEmTorno(eixo, (graus * Math.PI) / 180); return { R: R.flat(), t: centro.map((c, k) => c - (R[k][0] * centro[0] + R[k][1] * centro[1] + R[k][2] * centro[2])) }; };
/* a pose de `b` vista do quadro de `a` */
function vista(a, b) {
  const [P, Q] = [a.R, b.R];
  const d = [0, 1, 2].map((k) => b.t[k] - a.t[k]);
  const R = new Float64Array(9);
  for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) R[3 * i + j] = P[i] * Q[j] + P[3 + i] * Q[3 + j] + P[6 + i] * Q[6 + j];
  return { R, t: [0, 1, 2].map((i) => P[i] * d[0] + P[3 + i] * d[1] + P[6 + i] * d[2]) };
}
const levado = ({ R, t }, [x, y, z]) => [R[0] * x + R[1] * y + R[2] * z + t[0], R[3] * x + R[4] * y + R[5] * z + t[1], R[6] * x + R[7] * y + R[8] * z + t[2]];

/* a menor distância entre dois corpos, ou `ate` quando ela passa disso. `V` leva `b` ao quadro de `a` */
function entreArvores(a, b, V, ate) {
  const { R, t } = V;
  const N = R.map(Math.abs);
  const [ca, cb, fa, fb, pa, pb] = [a.caixas, b.caixas, a.filhos, b.filhos, a.pontos, b.pontos];
  const [x, y, z] = t;
  let menor = ate * ate;
  /* o quadrado da distância entre a caixa de um nó de `a` e a do nó de `b` girada, engordada até caber numa caixa reta */
  const entreCaixas = (i, j) => {
    const p = 6 * i; const q = 6 * j;
    const cx = cb[q]; const cy = cb[q + 1]; const cz = cb[q + 2]; const hx = cb[q + 3]; const hy = cb[q + 4]; const hz = cb[q + 5];
    const dx = Math.abs(R[0] * cx + R[1] * cy + R[2] * cz + x - ca[p]) - ca[p + 3] - (N[0] * hx + N[1] * hy + N[2] * hz);
    const dy = Math.abs(R[3] * cx + R[4] * cy + R[5] * cz + y - ca[p + 1]) - ca[p + 4] - (N[3] * hx + N[4] * hy + N[5] * hz);
    const dz = Math.abs(R[6] * cx + R[7] * cy + R[8] * cz + z - ca[p + 2]) - ca[p + 5] - (N[6] * hx + N[7] * hy + N[8] * hz);
    return (dx > 0 ? dx * dx : 0) + (dy > 0 ? dy * dy : 0) + (dz > 0 ? dz * dz : 0);
  };
  const folha = new Float64Array(9 * NA_FOLHA);
  const tamanho = (c, i) => c[6 * i + 3] + c[6 * i + 4] + c[6 * i + 5];
  const [ns, ds] = [[0, 0], [entreCaixas(0, 0)]];
  while (ds.length) {
    const d = ds.pop();
    const j = ns.pop();
    const i = ns.pop();
    if (d >= menor) continue;
    const folhaA = fa[2 * i] < 0; const folhaB = fb[2 * j] < 0;
    if (folhaA && folhaB) {
      const de = -fb[2 * j] - 1; const fim = fb[2 * j + 1];
      for (let q = de; q < fim; q += 1) for (let k = 0; k < 9; k += 3) {
        const px = pb[9 * q + k]; const py = pb[9 * q + k + 1]; const pz = pb[9 * q + k + 2];
        const o = 9 * (q - de) + k;
        folha[o] = R[0] * px + R[1] * py + R[2] * pz + x; folha[o + 1] = R[3] * px + R[4] * py + R[5] * pz + y; folha[o + 2] = R[6] * px + R[7] * py + R[8] * pz + z;
      }
      for (let p = -fa[2 * i] - 1; p < fa[2 * i + 1]; p += 1) for (let q = de; q < fim; q += 1) { const e = entreTriangulos(pa, 9 * p, folha, 9 * (q - de), menor); if (e < menor) menor = e; }
      if (!(menor > 0)) return 0;
      continue;
    }
    /* desce no nó maior, e olha antes o filho mais perto */
    const emA = folhaB || (!folhaA && tamanho(ca, i) >= tamanho(cb, j));
    const [i1, j1, i2, j2] = emA ? [fa[2 * i], j, fa[2 * i + 1], j] : [i, fb[2 * j], i, fb[2 * j + 1]];
    const d1 = entreCaixas(i1, j1); const d2 = entreCaixas(i2, j2);
    if (d1 < d2) { ns.push(i2, j2, i1, j1); ds.push(d2, d1); } else { ns.push(i1, j1, i2, j2); ds.push(d1, d2); }
  }
  return Math.sqrt(menor);
}

/* os raios de que se conta quantas faces atravessam: tortos, para não correrem por aresta nenhuma */
const RAIOS = [[0.5377, 0.6113, 0.5806], [-0.7211, 0.4327, 0.5411], [0.3119, -0.8317, 0.4594], [0.2293, 0.3851, -0.8939], [-0.4643, -0.5519, -0.6927]];
/* o ponto está dentro do corpo? O raio que passa rente a uma aresta não conta, e vale o seguinte; se todos passam, `true`, que manda à conta cara */
function dentro({ caixas, filhos, pontos }, p) {
  if ([0, 1, 2].some((k) => Math.abs(p[k] - caixas[k]) > caixas[k + 3])) return false;
  for (const d of RAIOS) {
    let [vezes, rente] = [0, false];
    const pilha = [0];
    while (pilha.length && !rente) {
      const i = pilha.pop();
      let [de, ate] = [0, Infinity];
      for (let k = 0; k < 3; k += 1) { const c = caixas[6 * i + k] - p[k]; const h = caixas[6 * i + k + 3] + 1e-6; const [u, w] = [(c - h) / d[k], (c + h) / d[k]]; de = Math.max(de, Math.min(u, w)); ate = Math.min(ate, Math.max(u, w)); }
      if (de > ate) continue;
      if (filhos[2 * i] >= 0) { pilha.push(filhos[2 * i], filhos[2 * i + 1]); continue; }
      for (let q = -filhos[2 * i] - 1; q < filhos[2 * i + 1]; q += 1) {
        const P = pontos.subarray(9 * q, 9 * q + 9);
        const [ux, uy, uz, wx, wy, wz, sx, sy, sz] = [P[3] - P[0], P[4] - P[1], P[5] - P[2], P[6] - P[0], P[7] - P[1], P[8] - P[2], p[0] - P[0], p[1] - P[1], p[2] - P[2]];
        const [hx, hy, hz] = [d[1] * wz - d[2] * wy, d[2] * wx - d[0] * wz, d[0] * wy - d[1] * wx];
        const det = ux * hx + uy * hy + uz * hz;
        const maior = Math.max(Math.abs(ux) + Math.abs(uy) + Math.abs(uz), Math.abs(wx) + Math.abs(wy) + Math.abs(wz), 1e-9);
        const [qx, qy, qz] = [sy * uz - sz * uy, sz * ux - sx * uz, sx * uy - sy * ux];
        const [a, b, t] = [sx * hx + sy * hy + sz * hz, d[0] * qx + d[1] * qy + d[2] * qz, wx * qx + wy * qy + wz * qz];
        const s = Math.sign(det) || 1;
        const D = Math.abs(det);
        const pouco = 1e-7 * maior * (maior + Math.abs(sx) + Math.abs(sy) + Math.abs(sz));
        if (s * a < -pouco || s * b < -pouco || s * (a + b) > D + pouco || s * t < -pouco) continue;
        if (s * a < pouco || s * b < pouco || s * (a + b) > D - pouco || s * t < pouco) { rente = true; break; }
        vezes += 1;
      }
    }
    if (!rente) return vezes % 2 === 1;
  }
  return true;
}

/** A menor distância entre dois conjuntos de corpos, `ate` quando ela passa disso e 0 quando se tocam ou quando um está dentro do outro.
    Cada conjunto é `{ corpos, pose }`; sem `pose`, está parado. */
export function distanciaEntre(a, b, ate) {
  const [A, B] = [a, b].map(({ corpos }) => corpos.map(arvoreDe));
  const [paraA, paraB] = [vista(a.pose ?? PARADO, b.pose ?? PARADO), vista(b.pose ?? PARADO, a.pose ?? PARADO)];
  let menor = ate;
  for (const p of A) for (const q of B) { menor = Math.min(menor, entreArvores(p, q, paraA, menor)); if (!(menor > 0)) return 0; }
  for (const p of A) for (const v of p.pedacos) { const w = levado(paraB, v); if (B.some((q) => dentro(q, w))) return 0; }
  for (const q of B) for (const v of q.pedacos) { const w = levado(paraA, v); if (A.some((p) => dentro(p, w))) return 0; }
  return menor;
}

/* a folga da Manifold procurada só até um pouco além de onde a peneira a viu: o número é o mesmo, e ela olha muito menos pares de faces */
const folgaPerto = (folga, d, teto) => { const ate = Math.min(teto, 1.2 * d + 1); const v = folga(ate); return v < ate || ate === teto ? v : folga(teto); };
/** A menor folga de uma lista de `n` lugares e o primeiro em que ela aparece, `{ folga, i, tocam }`, iguais aos da conta cara feita em todos; `tocam` são
    os lugares em que não há folga garantida. `perto(i, ate)` é a distância
    da peneira no lugar `i`, ou `ate` quando ela passa disso; `folga(i, ate)`, a conta cara, que procura até
    `ate` e nunca dá mais que ele. Ela corre em todo lugar em que a peneira não
    garante que a folga fica acima da menor, e por isso em todo lugar em que alguém se toca. */
export function menorFolga(n, perto, folga, teto) {
  const lugares = [];
  const longe = teto + 2 * MARGEM;
  let ate = longe;
  for (let i = 0; i < n; i += 1) { const d = perto(i, ate); lugares.push({ i, d, ate }); ate = Math.min(ate, d + 2 * MARGEM); }
  const tocam = lugares.filter(({ d }) => d < MARGEM).map(({ i }) => i);
  let menor = Infinity;
  let em = 0;
  /* do mais apertado para o mais folgado */
  for (;;) {
    lugares.sort((p, q) => p.d - q.d || p.i - q.i);
    const [lugar] = lugares;
    if (!lugar || lugar.d - MARGEM > menor) break;
    /* a busca que parou no limite de outro lugar continua até onde este ainda importa */
    const falta = Math.min(longe, menor + 2 * MARGEM);
    if (lugar.d >= lugar.ate && lugar.ate < falta) { lugar.ate = falta; lugar.d = perto(lugar.i, falta); continue; }
    lugares.shift();
    const v = lugar.d >= teto + MARGEM ? teto : folgaPerto((ate) => folga(lugar.i, ate), lugar.d, teto);
    if (v < menor || (v === menor && lugar.i < em)) { menor = v; em = lugar.i; }
  }
  /* sem ninguém por perto todos dão o teto, e o primeiro é o primeiro da lista */
  return { folga: menor, i: menor < teto ? em : 0, tocam };
}
