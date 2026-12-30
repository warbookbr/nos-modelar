/* realista-pernas-bacia.js — a bacia de peça única: nasce na largura do motor da cintura, desce abrindo em dois arcos concêntricos ao eixo de inclinar a coxa, que cobrem o barril de cada quadril, e
   fecha no meio entre as pernas numa ponte larga. É uma casca lofteada de lado a lado: cada corte em x é a volta de fora e a volta de dentro no plano (z, y), em ângulos em torno do eixo de inclinar.
   Ângulo em grau, 0 à frente e 90 para cima; milímetro. */
import { solido } from './carcaca-solidos.js';
import { perfil } from './realista-solidos.js';

const RAD = Math.PI / 180;
const suave = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/* a ponta de cada lado, onde o arco acaba, e a meia largura da ponte */
export const PONTA = 131;
const DA_PONTE = 39.2, DO_ARCO = 40.8, BOLSO = 30;
/* os ângulos em que o arco começa na frente e acaba atrás */
export const ARCO = Object.freeze({ frente: 36, tras: 188 });
const AMOSTRAS = 21;

/**
 * A volta de fora da bacia: `eixo` é a altura do eixo de inclinar, `teto` a do alto e `raio` o de dentro do arco. Devolve `fora(x, g, d)`, o ponto [z, y] no corte `x` e no ângulo `g`,
 * afastado `d` mm para fora; é por ele que as placas assentam na casca.
 */
export function voltaDaBacia({ eixo, teto, raio }) {
  const t = teto - eixo;
  /* por |x|: altura do alto sobre o eixo, meio fundo e expoente do canto (2 é o círculo concêntrico) */
  const linhas = perfil([
    [0, t, 66, 2.9], [30, t, 63.5, 2.9], [46, t, 59.5, 3.2], [62, t - 4, 58, 3], [78, t - 16, 57.5, 2.6], [94, t - 30, 57, 2.3], [108, raio + 9.5, raio + 6.5, 2], [120, raio + 7, raio + 6, 2], [PONTA, raio + 4.6, raio + 5.4, 2],
  ]);
  /* quanto a ponte desce: mais no meio, num arco */
  const ponte = perfil([[0, 52], [16, 50], [30, 45], [DO_ARCO, 42]]);
  return (x, g, d = 0) => {
    const a = Math.abs(x), k = suave((a - DA_PONTE) / (DO_ARCO - DA_PONTE)), [h, fundo, n] = linhas(a), [embaixo] = ponte(Math.min(a, DO_ARCO));
    const c = Math.cos(g * RAD), s = Math.sin(g * RAD), baixo = s < 0, H = baixo ? embaixo + (50 - embaixo) * k : h, m = baixo ? 2.5 : n;
    const r = (Math.abs(c / fundo) ** m + Math.abs(s / H) ** m) ** (-1 / m) + d;
    return [r * c, eixo + r * s];
  };
}

/** A casca fechada da bacia. */
export function bacia({ eixo, teto, raio }) {
  const volta = voltaDaBacia({ eixo, teto, raio });
  const secao = (x) => {
    const a = Math.abs(x), k = suave((a - DA_PONTE) / (DO_ARCO - DA_PONTE));
    /* a beirada de baixo do arco sobe nas duas pontas, na frente e atrás */
    const curva = Math.min(1.4, (Math.max(0, a - 84) / (PONTA - 84)) ** 2);
    /* a beirada redonda da ponta de fora */
    const d = Math.max(0, PONTA - a), borda = d < 5 ? 5 * (1 - Math.sqrt(1 - (1 - d / 5) ** 2)) : 0;
    const de = -88 + (ARCO.frente + 24 * curva + 88) * k, ate = 268 + (ARCO.tras - 24 * curva - 268) * k;
    const passo = 4;
    const ts = [de, de + passo * 0.35, ...Array.from({ length: AMOSTRAS - 3 }, (_, i) => de + passo + ((ate - de - 2 * passo) * i) / (AMOSTRAS - 4)), ate - passo * 0.35, ate];
    const fora = [], dentro = [];
    ts.forEach((g, i) => {
      const c = Math.cos(g * RAD), s = Math.sin(g * RAD), [z, y] = volta(x, g), ro = Math.hypot(z, y - eixo);
      /* por dentro da ponte, um furo estreito; na ponta dela, um bolso em que o cubo do disco do barril entra, para não se ver através da folga */
      const ri = a < DA_PONTE - 0.1 ? 12 : BOLSO + (raio - BOLSO) * k;
      const meio = (ro + ri) / 2, b = Math.min(borda, (ro - ri) / 2 - 0.35), e = Math.min(i, ts.length - 1 - i), some = k < 0.5 || e >= 2 ? 0 : e === 1 ? 0.3 : 1;
      const rf = ro - b - some * (ro - b - meio - 0.2) * 0.8, rd = ri + b + some * (meio - ri - b - 0.2) * 0.8;
      fora.push([x, eixo + rf * s, rf * c]); dentro.push([x, eixo + rd * s, rd * c]);
    });
    return [...fora, ...dentro.reverse()];
  };
  /* os cortes: a ponta redonda, o sulco, o degrau da ponte para o arco e o resto */
  const lado = [PONTA, PONTA - 0.7, PONTA - 2.2, PONTA - 5, 119, 111, 101, 89, 78, 68, 58, 49, DO_ARCO, 40.3, 39.7, DA_PONTE, 38.9, 34, 25, 13];
  const xs = [...lado.map((v) => -v), 0, ...lado.slice().reverse()];
  const aneis = xs.map(secao), N = aneis[0].length, m = N / 2, V = aneis.flat(), F = [];
  for (let i = 0; i + 1 < aneis.length; i += 1) for (let j = 0; j < N; j += 1) {
    const l = (j + 1) % N, p = i * N, q = p + N;
    F.push([p + j, p + l, q + l], [p + j, q + l, q + j]);
  }
  for (const [base, ultimo] of [[0, false], [(aneis.length - 1) * N, true]]) for (let j = 0; j + 1 < m; j += 1) {
    const [a, b, c, d] = [base + j, base + j + 1, base + N - 2 - j, base + N - 1 - j];
    if (ultimo) F.push([a, b, c], [a, c, d]); else F.push([a, c, b], [a, d, c]);
  }
  let vol = 0;
  for (const [a, b, c] of F) { const [p, q, r] = [V[a], V[b], V[c]]; vol += p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0]); }
  return solido(V, vol < 0 ? F.map(([a, b, c]) => [a, c, b]) : F, 40);
}
