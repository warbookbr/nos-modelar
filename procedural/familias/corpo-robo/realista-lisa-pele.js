/* realista-lisa-pele.js — a pele dos membros da carcaça lisa por anéis: os pontos espalhados numa curva, a pilha de anéis numa malha fechada e a pele que envolve um motor de dobra por um lado só,
   usada no cotovelo e no joelho. Milímetro. */
import { solido } from './carcaca-solidos.js';

const RAD = Math.PI / 180, POR_RADIANO = 30;
/* o ponto em que `dentro(t)` deixa de valer, entre `a`, onde vale, e `b` */
export const divisa = (a, b, dentro) => { for (let i = 0; i < 30; i += 1) { const m = (a + b) / 2; if (dentro(m)) a = m; else b = m; } return a; };
/* `n` pontos ao longo de `ponto(t)`, de `a` a `b`, mais juntos onde a curva dobra, para o canto cair no mesmo lugar em todos os anéis */
export function espalhados(ponto, a, b, n, fino = 120) {
  const P = Array.from({ length: fino + 1 }, (_, i) => ponto(a + ((b - a) * i) / fino)), s = [0];
  const lado = (i) => [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]], dobra = (i) => { if (i < 2) return 0; const [p, q] = [lado(i - 1), lado(i)]; return Math.abs(Math.atan2(p[0] * q[1] - p[1] * q[0], p[0] * q[0] + p[1] * q[1])); };
  for (let i = 1; i <= fino; i += 1) s.push(s[i - 1] + Math.hypot(...lado(i)) + POR_RADIANO * dobra(i));
  let k = 1;
  return Array.from({ length: n }, (_, j) => { const alvo = (s[fino] * j) / (n - 1); while (k < fino && s[k] < alvo) k += 1; const u = (alvo - s[k - 1]) / (s[k] - s[k - 1] || 1); return P[k - 1].map((v, e) => v + (P[k][e] - v) * u); });
}
export const reta = (a, b, n) => Array.from({ length: n }, (_, i) => a.map((v, e) => v + ((b[e] - v) * i) / (n - 1)));
/* os anéis `{ h, pontos: [[x, z]] }`, com a altura do ponto em terceiro quando ela não é `h`, numa malha fechada, com cada ponta em leque a partir de `meio` `[x, z]` */
export function empilhar(aneis, pe, alto, vinco = 40) {
  const n = aneis[0].pontos.length, V = aneis.flatMap(({ h, pontos }) => pontos.map(([x, z, y = h]) => [x, y, z])), F = [], u = (aneis.length - 1) * n;
  for (let k = 0; k + 1 < aneis.length; k += 1) for (let i = 0; i < n; i += 1) { const j = (i + 1) % n, p = k * n, q = p + n; F.push([p + i, p + j, q + j], [p + i, q + j, q + i]); }
  const a = V.push([pe[0], aneis[0].h, pe[1]]) - 1, b = V.push([alto[0], aneis.at(-1).h, alto[1]]) - 1;
  for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; F.push([a, j, i], [b, u + i, u + j]); }
  return solido(V, F, vinco);
}

/**
 * A pele de um membro que desce até o motor de dobra em (`C`, z 0), de raio `vao`. Acima de `curva` é a volta inteira; dali para baixo sobra a parede de trás, até `base`, e a frente fecha em curva
 * sobre o motor, para o osso seguinte dobrar. `frente` troca o lado: a parede fica na frente e a abertura atrás. `secao(h, entra)` dá `{ em(t), fundo }`: o ponto `[u, w]` da volta no ângulo `t`,
 * já com o lado aberto em +w, e a meia medida desse lado. `sobe(u, h)` levanta cada ponto, para a ponta da parede sair redonda. `fora` e `aberto` são os pontos da parede e da abertura; `borda` é quanto o topo entra.
 */
export function peleComVao({ x, C, vao, base, curva, topo, secao, fora: K, aberto: M, frente = false, borda = 2, passos = 6, vinco = 60, sobe = null }) {
  const anel = (h, entra) => {
    const { em, fundo } = secao(h, entra), d = h - C, cortado = h < curva, teto = 0.88 * fundo;
    const ate = !cortado ? teto : d >= vao ? teto * Math.sin(Math.min(1, (d - vao) / (curva - C - vao)) * 90 * RAD) : -Math.sqrt(Math.max(0, vao ** 2 - d ** 2)) - entra * 0.5;
    const tr = divisa(-90, 90, (t) => em(t)[1] < ate), tl = -180 - divisa(-90, 90, (t) => em(180 - t)[1] < ate);
    const tras = espalhados(em, tr, tl, K), boca = cortado ? reta(tras.at(-1), tras[0], M + 2) : espalhados(em, tl + 360, tr, M + 2);
    const pontos = [...tras, ...boca.slice(1, -1)].map(([u, w]) => [x + u, frente ? -w : w, ...(sobe ? [h + sobe(u, h)] : [])]);
    return { h, pontos: frente ? pontos.reverse() : pontos };
  };
  const niveis = [[base, 2], [base + 0.6, 0.6], [base + 2, 0]];
  for (let t = -18; t <= 82; t += 20) niveis.push([C + vao * Math.sin(t * RAD), 0]);
  for (const d of [vao + 0.05, vao + 2, vao + 6, vao + 12, vao + 17]) if (C + d < curva - 3 || !frente) niveis.push([C + d, 0]);
  niveis.push([curva + 0.1, 0]);
  for (let i = 1; i <= passos; i += 1) niveis.push([curva + ((topo - borda - curva) * i) / passos, 0]);
  niveis.push([topo - 0.3 * borda, 0.3 * borda], [topo, borda]);
  return empilhar(niveis.sort((p, q) => p[0] - q[0]).map(([h, entra]) => anel(h, entra)), [x, (frente ? 1 : -1) * (vao + 2)], [x, 0], vinco);
}
