/* realista-reducao.js — a redução de malha que tira os níveis leves do robô realista. Junta arestas, da que menos muda a forma à que mais muda, pela soma dos quadrados das distâncias aos planos das faces de antes
   (Garland e Heckbert), e só aceita a junção em que todo vértice da malha de partida fica a até `flecha` mm da nova superfície. O meio de uma face grande pode se afastar mais, e isso quem
   mede são o contato e o contorno dos níveis. O vértice escondido dentro de outra peça pode se afastar mais, o quanto ele está fundo. A peça segue fechada, virada para fora e com os mesmos furos. A luz vem da malha de
   partida: cada canto leva a normal que a superfície tinha naquele lugar. Milímetro; a mesma entrada dá sempre a mesma saída. */
import { cruz, escalar, menos, soma, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';

/* quanto uma face pode virar numa junção, e o pior triângulo aceito: a área sobre a soma dos quadrados dos lados, 0,144 no equilátero */
const VIRA = 0.35, FINO = 0.012;
/* abaixo deste ângulo entre si, as normais de um mesmo ponto viram uma só */
const QUINA = 32;
/* a face nova busca a luz numa face de partida virada para o mesmo lado: o cosseno do ângulo entre elas; sem nenhuma, aceita as mais tortas */
const PARECIDA = 0.75;

/* o ponto do triângulo mais perto de `p`, em pesos dos cantos, e o quadrado da distância */
function noTriangulo(p, a, b, c) {
  const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2], acx = c[0] - a[0], acy = c[1] - a[1], acz = c[2] - a[2], apx = p[0] - a[0], apy = p[1] - a[1], apz = p[2] - a[2];
  const em = (v, w) => { const x = apx - v * abx - w * acx, y = apy - v * aby - w * acy, z = apz - v * abz - w * acz; return [x * x + y * y + z * z, v, w]; };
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

/* ---- a soma de planos: dez números da matriz simétrica ---- */
const plano = ([a, b, c], d, w) => [a * a * w, a * b * w, a * c * w, a * d * w, b * b * w, b * c * w, b * d * w, c * c * w, c * d * w, d * d * w];
const juntarPlanos = (p, q) => p.map((x, i) => x + q[i]);
const custoEm = (q, [x, y, z]) => q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9];
/* o lugar de menor custo, ou nada quando os planos não o prendem */
function melhorLugar(q) {
  const [a, b, c, d, e, f, g, h, i] = q, A = e * h - f * f, B = c * f - b * h, C = b * f - c * e, det = a * A + b * B + c * C, escala = (a + e + h) ** 3;
  if (!(Math.abs(det) > 1e-4 * escala)) return null;
  const D = a * h - c * c, E = b * c - a * f, F = a * e - b * b;
  return [-(A * d + B * g + C * i) / det, -(B * d + D * g + E * i) / det, -(C * d + E * g + F * i) / det];
}

/* a fila das junções, da mais barata à mais cara; no empate, a que entrou primeiro */
function fila() {
  const h = [], antes = (x, y) => x.custo < y.custo || (x.custo === y.custo && x.ordem < y.ordem);
  let ordem = 0;
  return {
    por(x) { x.ordem = ordem; ordem += 1; let i = h.push(x) - 1; while (i) { const p = (i - 1) >> 1; if (!antes(x, h[p])) break; h[i] = h[p]; i = p; } h[i] = x; },
    tirar() {
      const topo = h[0], x = h.pop();
      if (h.length) { let i = 0; for (;;) { let f = 2 * i + 1; if (f >= h.length) break; if (f + 1 < h.length && antes(h[f + 1], h[f])) f += 1; if (!antes(h[f], x)) break; h[i] = h[f]; i = f; } h[i] = x; }
      return topo;
    },
    get vazia() { return !h.length; },
  };
}

/* quanto pesa, na ordem das junções, a face que outra peça esconde */
const ESCONDIDA = 0.03;

/* as faces e os pontos que ficam; `folgas` é o que cada ponto ganha sobre a flecha e `presos` são os pontos da beirada de uma metade, que não saem do plano x = 0 */
function juntarArestas(V, F, flecha, presos, folgas) {
  const P = V.map((v) => [...v]), faces = F.map((f) => [...f]), viva = F.map(() => true), deP = P.map(() => []), versao = P.map(() => 0);
  faces.forEach((f, i) => f.forEach((v) => deP[v].push(i)));
  const Q = P.map(() => new Array(10).fill(0)), pontos = F.map(() => []);
  const some = (v, q) => { Q[v] = juntarPlanos(Q[v], q); };
  for (const f of faces) {
    const n = cruz(menos(P[f[1]], P[f[0]]), menos(P[f[2]], P[f[0]])), area = Math.hypot(...n);
    if (area < 1e-9) continue;
    const u = vezes(n, 1 / area), q = plano(u, -escalar(u, P[f[0]]), f.every((v) => folgas[v] > 0) ? area * ESCONDIDA : area);
    for (const v of f) some(v, q);
  }
  /* a borda da metade puxa os pontos dela para a mesma linha */
  faces.forEach((f) => f.forEach((a, k) => {
    const b = f[(k + 1) % 3];
    if (!presos[a] || !presos[b] || deP[a].filter((i) => faces[i].includes(b)).length !== 1) return;
    const l = menos(P[b], P[a]), n = unitario(cruz(l, [1, 0, 0])), q = plano(n, -escalar(n, P[a]), escalar(l, l) * 4);
    some(a, q); some(b, q);
  }));
  /* cada ponto da malha de partida é guardado na face em que está; junção nenhuma pode deixá-lo longe */
  V.forEach((v, i) => { if (deP[i].length) pontos[deP[i][0]].push({ p: v, limite: (flecha + folgas[i]) ** 2 }); });
  const f0 = fila();
  const vizinhos = (v) => { const s = new Set(); for (const i of deP[v]) for (const w of faces[i]) if (w !== v) s.add(w); return s; };
  const propor = (a, b) => {
    const q = juntarPlanos(Q[a], Q[b]), prende = presos[a] || presos[b], meio = vezes(soma(P[a], P[b]), 0.5);
    const l = Math.hypot(...menos(P[a], P[b])), otimo = melhorLugar(q), lugares = [P[a], P[b], meio];
    if (otimo && Math.hypot(...menos(otimo, meio)) < 2 * l + flecha) lugares.unshift(otimo);
    let melhor = null, custo = Infinity;
    for (const p of lugares) { const r = prende ? [0, p[1], p[2]] : p, c = Math.max(0, custoEm(q, r)); if (c < custo - 1e-9) { custo = c; melhor = r; } }
    /* o comprimento desempata onde a forma é chapada, para os triângulos ficarem parelhos */
    f0.por({ a, b, va: versao[a], vb: versao[b], em: melhor, custo: custo + 1e-4 * l ** 4, q });
  };
  for (let v = 0; v < P.length; v += 1) for (const w of vizinhos(v)) if (w > v) propor(v, w);
  while (!f0.vazia) {
    const { a, b, va, vb, em, q } = f0.tirar();
    if (versao[a] !== va || versao[b] !== vb) continue;
    const comuns = deP[a].filter((i) => faces[i].includes(b)), daBorda = comuns.length === 1;
    if (!comuns.length || comuns.length > 2) continue;
    /* dois pontos da borda só se juntam pela própria borda; e os vizinhos comuns são só os das faces que somem, senão a malha se fecha sobre si */
    if (presos[a] && presos[b] && !daBorda) continue;
    const na = vizinhos(a), nb = vizinhos(b);
    let iguais = 0;
    for (const w of na) if (nb.has(w)) iguais += 1;
    if (iguais !== comuns.length || na.size + nb.size - iguais - 2 < 3 - (daBorda ? 1 : 0)) continue;
    const ficam = [...deP[a], ...deP[b]].filter((i) => !comuns.includes(i)), novas = [];
    let serve = ficam.length > 0;
    /* uma aresta de dentro entre dois pontos do meio do corpo ficaria com quatro faces depois do espelho */
    if (presos[a] || presos[b]) for (const w of new Set([...na, ...nb])) if (presos[w] && w !== a && w !== b && ficam.filter((i) => faces[i].includes(w)).length > 1) { serve = false; break; }
    if (!serve) continue;
    for (const i of ficam) {
      const antes = faces[i].map((v) => P[v]), t = faces[i].map((v) => (v === a || v === b ? em : P[v]));
      const e1 = menos(t[1], t[0]), e2 = menos(t[2], t[0]), n = cruz(e1, e2), n0 = cruz(menos(antes[1], antes[0]), menos(antes[2], antes[0])), m = Math.hypot(...n), m0 = Math.hypot(...n0), e3 = menos(t[2], t[1]);
      if (m < 1e-9 || (m0 > 1e-9 && escalar(n, n0) < VIRA * m * m0)) { serve = false; break; }
      const lados = escalar(e1, e1) + escalar(e2, e2) + escalar(e3, e3), a1 = menos(antes[1], antes[0]), a2 = menos(antes[2], antes[0]), a3 = menos(antes[2], antes[1]);
      if (m / 2 / lados < FINO && m / lados < m0 / (escalar(a1, a1) + escalar(a2, a2) + escalar(a3, a3))) { serve = false; break; }
      novas.push(t);
    }
    if (!serve) continue;
    const de = [...new Set([...deP[a], ...deP[b]])].flatMap((i) => pontos[i]), vai = [];
    for (const { p, limite } of de) {
      let d = Infinity, k = 0;
      for (let i = 0; i < novas.length && d > 1e-12; i += 1) { const [x] = noTriangulo(p, ...novas[i]); if (x < d) { d = x; k = i; } }
      if (d > limite) { serve = false; break; }
      vai.push(k);
    }
    if (!serve) continue;
    for (const i of comuns) { viva[i] = false; pontos[i] = []; for (const w of faces[i]) if (w !== a && w !== b) deP[w] = deP[w].filter((x) => x !== i); }
    for (const i of ficam) { faces[i] = faces[i].map((v) => (v === b ? a : v)); pontos[i] = []; }
    de.forEach((p, n) => pontos[ficam[vai[n]]].push(p));
    P[a] = em; Q[a] = q; deP[a] = ficam; deP[b] = []; presos[a] ||= presos[b]; versao[a] += 1; versao[b] += 1;
    for (const w of vizinhos(a)) propor(a, w);
  }
  return { P, faces: faces.filter((_, i) => viva[i]) };
}

const enxugar = (P, faces) => { const novo = new Map(), V = []; return { faces: faces.map((f) => f.map((v) => { if (!novo.has(v)) novo.set(v, V.push(P[v]) - 1); return novo.get(v); })), vertices: V }; };

/* ---- a peça do meio do corpo, igual dos dois lados: só a metade +x se reduz ---- */
const NO_MEIO = 1e-4;
function espelhada(V) {
  const k = ([x, y, z]) => `${Math.round(x * 100) + 0},${Math.round(y * 100) + 0},${Math.round(z * 100) + 0}`;
  let mais = false, menosX = false;
  const ha = new Set(V.map(k));
  for (const [x] of V) { mais ||= x > 0.5; menosX ||= x < -0.5; }
  return mais && menosX && V.every(([x, y, z]) => ha.has(k([-x, y, z])));
}
/* a metade x >= 0, com as faces que cruzam o plano cortadas nele */
function metade(V, F) {
  const P = V.map(([x, y, z]) => [Math.abs(x) < NO_MEIO ? 0 : x, y, z]), cortes = new Map(), saida = [];
  const corte = (a, b) => {
    const k = a < b ? `${a},${b}` : `${b},${a}`;
    if (!cortes.has(k)) { const t = P[a][0] / (P[a][0] - P[b][0]); cortes.set(k, P.push([0, P[a][1] + t * (P[b][1] - P[a][1]), P[a][2] + t * (P[b][2] - P[a][2])]) - 1); }
    return cortes.get(k);
  };
  for (const f of F) {
    const l = [];
    f.forEach((a, k) => { const b = f[(k + 1) % 3]; if (P[a][0] >= 0) l.push(a); if (P[a][0] * P[b][0] < 0) l.push(corte(a, b)); });
    if (l.length < 3 || l.every((v) => P[v][0] === 0)) continue;
    for (let i = 1; i + 1 < l.length; i += 1) saida.push([l[0], l[i], l[i + 1]]);
  }
  return enxugar(P, saida);
}
function dobrar({ vertices, faces }) {
  const V = [...vertices], de = vertices.map(([x, y, z], i) => (x === 0 ? i : V.push([-x, y, z]) - 1));
  return { vertices: V, faces: [...faces, ...faces.map(([a, b, c]) => [de[a], de[c], de[b]])] };
}

/* ---- a luz: a normal da superfície de partida, no lugar de cada canto ---- */
function arvoreDeFaces(V, F, ids) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const i of ids) for (const v of F[i]) for (let e = 0; e < 3; e += 1) { lo[e] = Math.min(lo[e], V[v][e]); hi[e] = Math.max(hi[e], V[v][e]); }
  if (ids.length <= 6) return { lo, hi, ids };
  const e = [0, 1, 2].reduce((m, i) => (hi[i] - lo[i] > hi[m] - lo[m] ? i : m), 0), meio = (i) => V[F[i][0]][e] + V[F[i][1]][e] + V[F[i][2]][e];
  const l = [...ids].sort((a, b) => meio(a) - meio(b) || a - b), m = l.length >> 1;
  return { lo, hi, filhos: [arvoreDeFaces(V, F, l.slice(0, m)), arvoreDeFaces(V, F, l.slice(m))] };
}
function luzDe({ vertices: V, faces: F, normais: N }) {
  const raiz = arvoreDeFaces(V, F, F.map((_, i) => i)), chapa = F.map(([a, b, c]) => unitario(cruz(menos(V[b], V[a]), menos(V[c], V[a]))));
  const daCaixa = (p, { lo, hi }) => { let s = 0; for (let e = 0; e < 3; e += 1) { const d = Math.max(lo[e] - p[e], 0, p[e] - hi[e]); s += d * d; } return s; };
  return (p, n) => {
    let melhor = Infinity, achado = null, virada = PARECIDA;
    const ver = (no) => {
      if (daCaixa(p, no) >= melhor) return;
      if (no.filhos) { const [a, b] = no.filhos, da = daCaixa(p, a) <= daCaixa(p, b); ver(da ? a : b); ver(da ? b : a); return; }
      /* a face virada para o outro lado, como o verso de uma parede fina, não ilumina esta */
      for (const i of no.ids) { if (escalar(chapa[i], n) < virada) continue; const [d, v, w] = noTriangulo(p, V[F[i][0]], V[F[i][1]], V[F[i][2]]); if (d < melhor) { melhor = d; achado = [i, v, w]; } }
    };
    ver(raiz);
    if (!achado) { virada = 0.3; ver(raiz); }
    if (!achado) return n;
    const [i, v, w] = achado, [a, b, c] = N[i];
    return unitario([0, 1, 2].map((e) => a[e] * (1 - v - w) + b[e] * v + c[e] * w));
  };
}
/** As normais de canto de `malha`, lidas na superfície de `origem` no lugar de cada canto. */
export function iluminar(malha, origem, quina = QUINA) {
  const { vertices: V, faces: F } = malha, luz = luzDe(origem), no = V.map(() => []), lim = Math.cos((quina * Math.PI) / 180);
  const normais = F.map((f, i) => {
    const [A, B, C] = f.map((v) => V[v]), n = unitario(cruz(menos(B, A), menos(C, A))), meio = vezes(soma(soma(A, B), C), 1 / 3);
    return f.map((v, k) => { const p = V[v].map((x, e) => x + (meio[e] - x) * 0.12), l = { n: luz(p, n), i, k }; no[v].push(l); return l.n; });
  });
  for (const cantos of no) {
    const grupos = [];
    for (const c of cantos) { const g = grupos.find((x) => escalar(unitario(x.s), c.n) >= lim); if (g) { g.s = soma(g.s, c.n); g.l.push(c); } else grupos.push({ s: c.n, l: [c] }); }
    for (const g of grupos) { const n = unitario(g.s); for (const c of g.l) normais[c.i][c.k] = n; }
  }
  return normais;
}

/** A malha `{ vertices, faces, normais }` com o menor número de triângulos que o processo acha sem que nenhum vértice de antes fique a mais de `flecha` mm da nova superfície; `folga(ponto)` dá o que um ponto
 * escondido ganha sobre a flecha e `quina` é o ângulo, em graus, abaixo do qual as normais de um ponto viram uma só. */
export function reduzir(q, flecha, { folga = () => 0, quina = QUINA } = {}) {
  const meia = espelhada(q.vertices), m = meia ? metade(q.vertices, q.faces) : q;
  const { P, faces } = juntarArestas(m.vertices, m.faces, flecha, m.vertices.map((v) => meia && v[0] === 0), m.vertices.map(folga));
  const s = enxugar(P, faces), malha = meia ? dobrar(s) : s;
  return { ...malha, normais: iluminar(malha, q, quina) };
}

/** O menor sólido convexo que envolve os pontos de `pecas`, com a normal de cada face: vira uma peça só o que de longe se lê como um volume, como as falanges de um dedo. */
export function envolver(pecas) {
  const vistos = new Set(), P = pecas.flatMap((q) => q.vertices).filter((v) => { const k = v.map((x) => Math.round(x * 20)).join(); return !vistos.has(k) && vistos.add(k); });
  const maisLonge = (f) => P.reduce((m, p, i) => (f(p) > f(P[m]) + 1e-9 ? i : m), 0), E = 1e-3;
  const a = maisLonge((p) => p[0] + p[1] * 0.3), b = maisLonge((p) => Math.hypot(...menos(p, P[a]))), u = unitario(menos(P[b], P[a]));
  const c = maisLonge((p) => Math.hypot(...cruz(menos(p, P[a]), u))), n = unitario(cruz(menos(P[b], P[a]), menos(P[c], P[a]))), d = maisLonge((p) => Math.abs(escalar(menos(p, P[a]), n)));
  const face = (i, j, k) => { const m = unitario(cruz(menos(P[j], P[i]), menos(P[k], P[i]))); return { v: [i, j, k], m, h: escalar(m, P[i]) }; };
  const dentro = vezes([a, b, c, d].reduce((s, i) => soma(s, P[i]), [0, 0, 0]), 0.25);
  let F = [[a, b, c], [a, b, d], [a, c, d], [b, c, d]].map((v) => { const f = face(...v); return escalar(f.m, dentro) > f.h ? face(v[0], v[2], v[1]) : f; });
  P.forEach((p, i) => {
    const vistas = F.filter((f) => escalar(f.m, p) > f.h + E);
    if (!vistas.length) return;
    const lados = new Set(vistas.flatMap(({ v }) => v.map((x, k) => `${x},${v[(k + 1) % 3]}`)));
    F = F.filter((f) => !vistas.includes(f));
    for (const l of lados) { const [x, y] = l.split(',').map(Number); if (!lados.has(`${y},${x}`)) F.push(face(x, y, i)); }
  });
  const s = enxugar(P, F.map((f) => f.v));
  return { ...s, normais: F.map((f) => [f.m, f.m, f.m]) };
}
