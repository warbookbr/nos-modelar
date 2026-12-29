/* realista-pernas-loft.js — duas superfícies que as pernas usam e a caixa de ferramentas não tem: o loft de voltas ovais com quatro meias medidas, que dá perfil de perna e de sapato,
   e a faixa de casca, um arco com espessura que serve de placa sobreposta ou de aba em volta de um motor. Devolvem `{ vertices, faces, normais }`, fechadas e viradas para fora. */
import { solido } from './carcaca-solidos.js';
import { perfil } from './realista-solidos.js';

export { perfil };

/** `n` pontos da volta em torno de (u, v), com meias medidas diferentes para menos e para mais (`um`, `ua`, `vm`, `va`); `e` 2 é elipse e acima disso os cantos enchem. */
export function oval({ u, v, um, ua, vm, va, e = 2.5, ev = e }, n) {
  return Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * i) / n, c = Math.cos(t), s = Math.sin(t);
    const q = (k, x) => Math.sign(k) * Math.abs(k) ** (2 / x);
    return [u + q(c, e) * Math.max(0.3, c < 0 ? um : ua), v + q(s, ev) * Math.max(0.3, s < 0 ? vm : va)];
  });
}

/* os eixos do plano da volta: no y, (x, z); no z, (x, y); no x, (z, y) */
const PLANO = { 0: [2, 1], 1: [0, 2], 2: [0, 1] };
const no3 = (eixo, h, [a, b]) => { const p = [0, 0, 0], [i, j] = PLANO[eixo]; p[eixo] = h; p[i] = a; p[j] = b; return p; };

/* vira as faces se o volume assinado sair negativo */
function orientar(V, F, vinco) {
  let vol = 0;
  for (const [a, b, c] of F) { const [p, q, r] = [V[a], V[b], V[c]]; vol += p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0]); }
  return solido(V, vol < 0 ? F.map(([a, b, c]) => [a, c, b]) : F, vinco);
}

/* as alturas dos anéis: os regulares, as bordas redondas das pontas e os sulcos, cada uma com quanto entra */
function alturas(de, ate, { passo, borda, redondo = borda, sulcos = [] }) {
  const l = new Map(), por = (h, entra = 0) => { const k = Math.round(h * 100) / 100; l.set(k, Math.max(entra, l.get(k) ?? 0)); };
  const n = Math.max(1, Math.round((ate - de - 2 * redondo) / (passo ?? Infinity)));
  for (let i = 1; i < n; i += 1) por(de + redondo + ((ate - de - 2 * redondo) * i) / n);
  for (let i = 0; i <= 2; i += 1) {
    const t = (Math.PI / 2) * (i / 2), entra = borda * (1 - Math.sin(t)), anda = redondo * (1 - Math.cos(t));
    por(de + anda, entra); por(ate - anda, entra);
  }
  for (const s of sulcos) for (const [d, e] of [[-0.5, 0], [-0.3, 1], [0.3, 1], [0.5, 0]]) por(s.h + d * s.w, e * s.d);
  return [...l].sort((a, b) => a[0] - b[0]);
}

/** O loft das voltas `secao(h, entra)` de `de` a `ate` no `eixo`. `borda` é quanto a ponta entra e `redondo` o comprimento em que ela entra. */
export function malha({ de, ate, eixo = 1, passo, borda = 4, redondo, sulcos, secao, vinco = 40 }) {
  const aneis = alturas(de, ate, { passo, borda, redondo, sulcos }).map(([h, entra]) => secao(h, entra).map((q) => no3(eixo, h, q)));
  const n = aneis[0].length, V = aneis.flat(), F = [];
  for (let a = 0; a + 1 < aneis.length; a += 1) for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n, p = a * n, q = p + n;
    F.push([p + i, p + j, q + j], [p + i, q + j, q + i]);
  }
  for (const [base, ultimo] of [[0, false], [(aneis.length - 1) * n, true]]) {
    const c = V.push([0, 1, 2].map((e) => V.slice(base, base + n).reduce((s, v) => s + v[e] / n, 0))) - 1;
    for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; F.push(ultimo ? [c, base + i, base + j] : [c, base + j, base + i]); }
  }
  return orientar(V, F, vinco);
}

/**
 * Um arco de casca entre os afastamentos `dentro(h)` e `fora(h)`, do ângulo inicial ao final (graus, número ou função de `h`), corrido no `eixo` de `de` a `ate`.
 * Sem `ponto`, o arco é de círculo em volta de `centro` no plano do eixo, e os afastamentos são raios; com `ponto(h, angulo, afastamento)`, ele acompanha outra superfície.
 */
export function faixa({ eixo = 2, de, ate, passo, borda = 2, centro, dentro, fora, angulos, ponto, n = 16, vinco = 40, deitado = false }) {
  if (deitado) eixo = 1;
  const volta = ponto ?? ((h, t, r) => [centro[0] + r * Math.cos((t * Math.PI) / 180), centro[1] + r * Math.sin((t * Math.PI) / 180)]);
  const secao = (h, entra) => {
    const d = dentro(h), f = fora(h), e = Math.min(entra, (f - d) / 2 - 0.2), [a, b] = typeof angulos === 'function' ? angulos(h) : angulos;
    /* a borda redonda também nas duas pontas do arco */
    const meio = (d + f) / 2, pontas = 3, arco = [];
    const raio = Math.hypot(...volta(h, a, meio).map((v, i) => v - volta(h, (a + b) / 2, meio)[i])) || 1, graus = ((b - a) / 2) * Math.min(0.4, borda / raio);
    const ts = [a, a + graus * 0.35, ...Array.from({ length: n - 3 }, (_, i) => a + graus + ((b - a - 2 * graus) * i) / (n - 4)), b - graus * 0.35, b];
    const some = (i) => { const k = Math.min(i, ts.length - 1 - i); return k >= pontas - 1 ? 0 : k === 1 ? 0.3 : 1; };
    ts.forEach((t, i) => arco.push(volta(h, t, f - e - some(i) * ((f - d) / 2 - e - 0.2) * 0.8)));
    for (let i = ts.length - 1; i >= 0; i -= 1) arco.push(volta(h, ts[i], d + e + some(i) * ((f - d) / 2 - e - 0.2) * 0.8));
    return arco;
  };
  const aneis = alturas(de, ate, { passo, borda }).map(([h, entra]) => secao(h, entra).map((q) => no3(eixo, h, q)));
  const n2 = aneis[0].length, m = n2 / 2, V = aneis.flat(), F = [];
  for (let a = 0; a + 1 < aneis.length; a += 1) for (let i = 0; i < n2; i += 1) {
    const j = (i + 1) % n2, p = a * n2, q = p + n2;
    F.push([p + i, p + j, q + j], [p + i, q + j, q + i]);
  }
  for (const [base, ultimo] of [[0, false], [(aneis.length - 1) * n2, true]]) for (let i = 0; i + 1 < m; i += 1) {
    const [a, b, c, d] = [base + i, base + i + 1, base + n2 - 2 - i, base + n2 - 1 - i];
    if (ultimo) F.push([a, b, c], [a, c, d]); else F.push([a, c, b], [a, d, c]);
  }
  return orientar(V, F, vinco);
}
