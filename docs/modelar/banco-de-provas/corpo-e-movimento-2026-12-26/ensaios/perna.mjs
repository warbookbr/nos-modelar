// Ensaio: perna de 2 ossos, caminhada no lugar, escorregao do tornozelo no apoio. Sem dependencias.
import { avaliarChaves } from '../../../../../procedural/nucleo/animacao.js';
const L1 = 0.431, L2 = 0.431, TORN = 0.068;          // coxa, canela, altura do tornozelo (m)
const V = 1.0, PASSADA = 1.18, T = PASSADA / V, D = 0.65; // Hof 1983; Donelan e Kram 1997
const A = V * D * T / 2;                               // meio percurso do pe no apoio
const BASE = +process.argv[2] || 0.82, OSC = 0.025;    // altura do quadril e meia oscilacao
const hip = (p) => BASE - OSC * Math.cos(4 * Math.PI * (p - D / 2)); // baixo no meio do apoio
const hipY = (p) => BASE + OSC * Math.cos(4 * Math.PI * (p - D / 2)); // alto no meio do apoio
function pe(p) {                                       // tornozelo relativo ao quadril, no chao
  if (p <= D) return [A - V * T * p, TORN];
  const u = (p - D) / (1 - D), m = -V * T * (1 - D);
  const h = (u*u*u*2 - 3*u*u + 1) * -A + (u*u*u - 2*u*u + u) * m + (-2*u*u*u + 3*u*u) * A + (u*u*u - u*u) * m;
  return [h, TORN + 0.08 * Math.sin(Math.PI * u) ** 2];
}
let fora = 0;
function ik(p) {                                       // [quadril, joelho] em rad
  const [x, y] = pe(p), dy = y - hipY(p); let r = Math.hypot(x, dy);
  if (r > L1 + L2) { fora = Math.max(fora, r - L1 - L2); r = L1 + L2; }
  const k = Math.acos(Math.max(-1, Math.min(1, (r*r - L1*L1 - L2*L2) / (2*L1*L2))));
  const a = Math.atan2(x, -dy) + Math.atan2(L2 * Math.sin(k), L1 + L2 * Math.cos(k));
  return [a, -k];
}
const fk = (a, k, yq) => [L1*Math.sin(a) + L2*Math.sin(a+k), yq - L1*Math.cos(a) - L2*Math.cos(a+k)];
function medir(fases, modo) {
  const ch = fases.map((p) => [p, ik(p % 1), hipY(p % 1)]), n = ch.length - 1;
  const val = (p, f) => {
    let i = 0; while (i < n - 1 && p >= ch[i+1][0]) i++;
    const u = (p - ch[i][0]) / (ch[i+1][0] - ch[i][0]);
    if (modo === 'degrau') return f(ch[i]);
    if (modo === 'linear') return f(ch[i]) * (1-u) + f(ch[i+1]) * u;
    if (modo === 'nucleo') return avaliarChaves(ch.map((c) => [c[0], f(c)]), p);
    // cubico (tangente Catmull-Rom periodica)
    const tg = (j) => { const a = j === 0 ? n-1 : j-1, b = j === n ? 1 : j+1;
      const dt = (ch[b][0] - ch[a][0] + 1) % 1; return (f(ch[b]) - f(ch[a])) / dt; };
    const h = ch[i+1][0] - ch[i][0], u2 = u*u, u3 = u2*u;
    return (2*u3-3*u2+1)*f(ch[i]) + (u3-2*u2+u)*h*tg(i) + (-2*u3+3*u2)*f(ch[i+1]) + (u3-u2)*h*tg(i+1);
  };
  let ex = 0, ey = 0;
  for (let s = 0; s <= 2000; s++) {
    const p = D * s / 2000;
    const [x, y] = fk(val(p, (c) => c[1][0]), val(p, (c) => c[1][1]), val(p, (c) => c[2]));
    ex = Math.max(ex, Math.abs(x - (A - V*T*p))); ey = Math.max(ey, Math.abs(y - TORN));
  }
  return `${(ex*1000).toFixed(1).padStart(6)}/${(ey*1000).toFixed(1).padEnd(5)}`;
}
const uni = (n) => Array.from({ length: n+1 }, (_, i) => i / n);
const ev = (n) => { const a = Math.round(n * D), b = n - a;  // chaves no toque e na saida do pe
  return [...Array.from({ length: a }, (_, i) => D * i / a), ...Array.from({ length: b+1 }, (_, i) => D + (1-D) * i / b)]; };
console.log(`T=${T.toFixed(2)} s, apoio ${D}, quadril base ${BASE} m; erro max horizontal/vertical em mm`);
console.log('chaves | degrau | linear | suave-por-trecho (nucleo) | cubico | linear com eventos');
for (const n of [4, 6, 8, 12, 16, 24, 32])
  console.log(n, '|', medir(uni(n), 'degrau'), '|', medir(uni(n), 'linear'), '|', medir(uni(n), 'nucleo'), '|', medir(uni(n), 'cubico'), '|', medir(ev(n), 'linear'));
console.log('falta de alcance (mm):', (fora*1000).toFixed(1));
