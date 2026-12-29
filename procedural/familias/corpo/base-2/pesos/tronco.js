/* tronco.js — onde o tronco encontra os membros: o ombro, o flanco da axila e o quadril por trás. Só o lado esquerdo é calculado, menos o fundo entre as pernas. */
import { curva, passa } from './curvas.js';

const R = Math.SQRT1_2;

/* o caminho do giro do braço: o ombro, os três auxiliares e o braço, cada um com a fração dele */
const NIVEIS_DO_OMBRO = [['ombro.E', 0], ['quarto-braco.E', 0.25], ['meio-braco.E', 0.5], ['fim-braco.E', 0.75], ['braco.E', 1]];

/** O ombro: cada ponto guarda a fração do giro do braço que já tinha, alisada pela malha `voltas` vezes, mas a leva pelos ossos vizinhos dela no caminho, e não pelos dois
 * extremos, que é o que fecha a manga quando o braço dobra e torce junto. `chao` é a menor fração a tantos mm do pivô, para o braço não ter ilha de peso do ombro. */
export function pesarOmbro(V, faces, W, { voltas = 4, chao = [[0, 0], [48, 0.25]] } = {}) {
  const niveis = NIVEIS_DO_OMBRO, piso = curva(chao), aoLongo = ([x, y]) => R * (x - 190 - y + 1450);
  const fr = new Map(niveis), viz = V.map(() => new Set()); for (const f of faces) f.forEach((a, i) => { viz[a].add(f[(i + 1) % 3]); viz[f[(i + 1) % 3]].add(a); });
  const T = new Float64Array(V.length); let F = new Float64Array(V.length); W.forEach((w, v) => { let f = 0; for (const [b, x] of w) if (fr.has(b)) { T[v] += x; f += x * fr.get(b); } F[v] = T[v] > 1e-3 ? f / T[v] : 0; });
  const F0 = Float64Array.from(F);
  /* só alisa onde os vizinhos também são do braço ou do ombro; o vizinho de outro osso não puxa a fração para zero */
  for (let it = 0; it < voltas; it += 1) {
    const N = Float64Array.from(F);
    for (let v = 0; v < V.length; v += 1) { if (V[v][0] < 0 || T[v] <= 1e-3) continue; let s = 0, m = 0; for (const j of viz[v]) { const k = T[j]; s += k; m += k * F[j]; } if (s > 1e-3) N[v] = F[v] + 0.6 * (m / s - F[v]); }
    F = N;
  }
  return W.map((w, v) => {
    if (V[v][0] < 0 || T[v] < 1e-3) return w;
    const f = w.has('pescoco') ? F0[v] : Math.max(F[v], piso(aoLongo(V[v]))), n = new Map();
    let i = 0; while (i < niveis.length - 2 && f > niveis[i + 1][1]) i += 1;
    const t = Math.max(0, Math.min(1, (f - niveis[i][1]) / (niveis[i + 1][1] - niveis[i][1]))), poe = (b, x) => { if (x > 1e-4) n.set(b, (n.get(b) ?? 0) + x); };
    for (const [b, x] of w) if (!fr.has(b)) poe(b, x);
    poe(niveis[i][0], T[v] * (1 - t)); poe(niveis[i + 1][0], T[v] * t); return n;
  });
}

/** O flanco e o canto da axila: parte do peso do ombro e do braço volta ao tórax, e o braço erguido não leva a parede do peito com ele, que abria a axila numa membrana. */
export const FLANCO = { quanto: 0.4, y: [1390, 1345], u: [-80, -106], x: [60, 110] };
export function pesarFlanco(V, W) {
  const N = FLANCO;
  return W.map((w, v) => {
    const [x, y] = V[v]; if (x < 0) return w;
    const k = N.quanto * passa(N.y[0], N.y[1], y) * passa(N.u[0], N.u[1], R * (x - 190 + y - 1450)) * passa(N.x[0], N.x[1], x); if (k < 1e-3 || !(w.has('torax') || y > 1300)) return w;
    const n = new Map(); let m = 0;
    for (const [b, p] of w) { if (/^(ombro|quarto-braco|meio-braco|fim-braco|braco)\.E$/.test(b)) { m += p * k; if (p * (1 - k) > 1e-4) n.set(b, p * (1 - k)); } else n.set(b, p); }
    if (m > 1e-4) n.set('torax', (n.get('torax') ?? 0) + m); return n;
  });
}

/** O quadril por trás. Cada ponto da nádega acompanha uma fração do giro da coxa conforme a altura dele contra o sulco, de nada perto do sacro a tudo no meio da coxa, e leva
 * a fração pelos três ossos do caminho (bacia, auxiliar, coxa) com os pesos de uma curva de Bézier: a pele passa de um lado ao outro sem quina no osso do meio. `cheia`
 * negativa tira raio, e positiva devolve. O fundo entre as pernas acompanha mais a bacia (`fundo`), para não subir acima da nádega quando as duas coxas sobem. */
export const NADEGA = { eixo: 930, s: [[-130, 0], [-70, 0.1], [0, 0.33], [50, 0.62], [100, 0.88], [150, 1]], fora: [[-90, 0], [-40, 0.12], [20, 0.45], [70, 0.78], [150, 1]], z: [25, -50], x: [8, 58], cheia: -0.4, fundo: 0.35 };
export function pesarQuadril(V, W) {
  const N = NADEGA, meio = 'meio-coxa.E', tras = curva(N.s), fora = curva(N.fora);
  const noFundo = (p) => N.fundo * passa(52, 14, Math.abs(p[0])) * passa(828, 862, p[1]) * passa(25, -5, p[2]);
  return W.map((w, v) => {
    const k = noFundo(V[v]); if (k < 1e-3) return w;
    const n = new Map(w); let m = 0; for (const b of ['coxa.E', 'coxa.D']) { const x = n.get(b) ?? 0; m += k * x; if (x * (1 - k) > 1e-4) n.set(b, x * (1 - k)); else n.delete(b); }
    n.set('quadril', (n.get('quadril') ?? 0) + m); return n;
  }).map((w, v) => {
    const p = V[v]; if (p[0] < 0 || p[1] < 640 || p[1] > 1120 || p[0] > 260) return w;
    const a = w.get('quadril') ?? 0, b = w.get('coxa.E') ?? 0, T = a + b; if (T < 1e-3) return w;
    const k = passa(N.z[0], N.z[1], p[2]) * passa(N.x[0], N.x[1], p[0]); if (k < 1e-3) return w;
    const s = N.eixo - p[1], l = passa(105, 165, p[0]) * passa(-95, -35, p[2]), f = tras(s) * (1 - l) + fora(s) * l;
    const reta = f < 0.5 ? [1 - 2 * f, 2 * f, 0] : [0, 2 - 2 * f, 2 * f - 1], q = [(1 - f) ** 2, 2 * f * (1 - f), f * f].map((x, i) => T * (x + N.cheia * (reta[i] - x))), n = new Map(w);
    [['quadril', a], [meio, 0], ['coxa.E', b]].forEach(([nome, antes], i) => { const x = antes + k * (q[i] - antes); if (x > 1e-4) n.set(nome, x); else n.delete(nome); }); return n;
  });
}
