/* membros.js — joelho e cotovelo como campo liso, sem ajuste ponto a ponto. Cada ponto acompanha uma fração do giro da junta, de 0 (osso de cima) a 1 (osso de baixo), que
 * depende da distância ao pivô ao longo do membro e do lado em que o ponto está. No lado de fora da dobra a curva tem um patamar, que gira inteiro e segura a forma da rótula
 * e da ponta do cotovelo; no lado de dentro ela passa depressa, e a prega fecha reta. A fração vira peso nos dois ossos vizinhos dela entre o de cima, o auxiliar e o de baixo.
 * Só o lado esquerdo é calculado. */
import { curva } from './curvas.js';

const R = Math.SQRT1_2;
/* as colunas vão em graus em volta do membro; entre duas, a passagem é lisa */
function emVolta(colunas) {
  const l = colunas.map(([g, P]) => [g, curva(P)]).sort((a, b) => a[0] - b[0]);
  return (s, g) => {
    const k = ((g % 360) + 360) % 360; let i = l.length - 1; while (i > 0 && l[i][0] > k) i -= 1;
    const A = l[i], B = l[(i + 1) % l.length], vao = ((B[0] - A[0] + 360) % 360) || 360, t = ((k - A[0] + 360) % 360) / vao, u = t * t * (3 - 2 * t); return A[1](s) * (1 - u) + B[1](s) * u;
  };
}

/* joelho: `s` em mm abaixo do pivô; 0 grau é a frente e 90 o lado de fora. A rótula vai de 50 mm acima do pivô até ele e gira inteira, com pouco mais da metade da dobra */
const ROTULA = [[-98, 0], [-74, 0.09], [-57, 0.3], [-43, 0.48], [-32, 0.53], [2, 0.59], [32, 0.87], [60, 1]];
const DE_LADO = [[-86, 0], [-58, 0.11], [-34, 0.35], [-9, 0.55], [16, 0.7], [42, 0.94], [60, 1]];
const POR_FORA = [[-66, 0], [-28, 0.2], [4, 0.5], [36, 0.84], [60, 1]];
/* `achata`: [s do meio, meia largura, quanto, ângulo do meio, meia abertura]. Ali, parte do peso do auxiliar vai para os dois ossos, e a pele chega perto do pivô */
export const JOELHO = {
  achata: [[-54, 44, 0.5, 0, 100], [-10, 44, 0.3, 56, 32], [-10, 44, 0.3, 304, 32]],
  s: (p) => 505 - p[1], g: (p) => Math.atan2(p[0] - 92, p[2] - 6) * 180 / Math.PI, dentro: (p) => p[1] < 700 && p[1] > 330 && p[0] < 190,
  niveis: [['coxa.E', 0], ['meio-canela.E', 0.5], ['canela.E', 1]],
  colunas: [[0, ROTULA], [27, ROTULA], [333, ROTULA], [56, DE_LADO], [90, POR_FORA], [180, [[-42, 0], [0, 0.5], [42, 1]]], [270, POR_FORA], [304, DE_LADO]],
};

/* cotovelo: `s` em mm do pivô para a mão; 0 grau é o lado em que o antebraço dobra e 180 a ponta do cotovelo */
const sDoCotovelo = ([x, y]) => R * (x - 395 - y + 1245);
const DOBRA = [[-32, 0], [2, 0.45], [32, 1]];
/* por fora a passagem é larga, para a ponta do cotovelo arredondar em vez de fazer canto */
const PERTO_DA_PONTA = [[-58, 0], [-38, 0.09], [-17, 0.4], [5, 0.76], [30, 1]];
const NA_PONTA = [[-72, 0], [-50, 0.1], [-28, 0.36], [-8, 0.68], [14, 0.9], [34, 1]];
export const COTOVELO = {
  achata: [],
  s: sDoCotovelo, g: ([x, y, z]) => Math.atan2(R * (x - 395 + y - 1245), z + 2) * 180 / Math.PI, dentro: (p) => { const s = sDoCotovelo(p); return p[0] > 260 && s > -170 && s < 170; },
  niveis: [['braco.E', 0], ['meio-antebraco.E', 0.5], ['antebraco.E', 1]],
  colunas: [[0, [[-30, 0], [2, 0.5], [34, 1]]], [90, DOBRA], [145, PERTO_DA_PONTA], [180, NA_PONTA], [215, PERTO_DA_PONTA], [270, DOBRA]],
};

/** Refaz, nos pontos da junta `J`, a parte do peso que já era dos ossos dela; o resto fica. */
export function pesarJunta(V, W, J) {
  const f = emVolta(J.colunas), { niveis } = J, nomes = new Set(niveis.map(([n]) => n));
  const lomba = (u) => (Math.abs(u) < 1 ? (1 - u * u) ** 2 : 0);
  return W.map((w, v) => {
    const p = V[v]; if (p[0] < 0 || !J.dentro(p)) return w;
    let T = 0; const n = new Map(); for (const [b, x] of w) if (nomes.has(b)) T += x; else n.set(b, x); if (!T) return w;
    const x = Math.max(0, Math.min(1, f(J.s(p), J.g(p))));
    let i = 0; while (i < niveis.length - 2 && x > niveis[i + 1][1]) i += 1;
    const t = (x - niveis[i][1]) / (niveis[i + 1][1] - niveis[i][1]); const poe = (b, y) => { if (y > 1e-4) n.set(b, (n.get(b) ?? 0) + y); };
    const k = Math.min(1, J.achata.reduce((r, [s0, ls, q, g0, lg]) => r + q * lomba((J.s(p) - s0) / ls) * lomba((((J.g(p) - g0 + 900) % 360) - 180) / lg), 0));
    for (const [j, y] of [[i, T * (1 - t)], [i + 1, T * t]]) {
      const [b, fr] = niveis[j]; if (fr === 0 || fr === 1) { poe(b, y); continue; }
      poe(b, y * (1 - k)); poe(niveis[0][0], y * k * (1 - fr)); poe(niveis.at(-1)[0], y * k * fr);
    }
    return n;
  });
}
