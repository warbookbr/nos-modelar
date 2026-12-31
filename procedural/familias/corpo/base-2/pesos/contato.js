/* contato.js — a prega por dentro do joelho e do cotovelo. Onde a pele passaria do plano do meio da dobra, o alvo é o próprio plano (a carne achata e encosta), e os pesos
 * entre o osso de cima, o auxiliar e o de baixo passam a ser os que mais perto chegam dele nos ângulos da lista, ponto a ponto e depois alisados pela malha. Vale por cima
 * do que `membros.js` deu, e só muda o lado de dentro. Só o lado esquerdo é calculado. */
import { passa } from './curvas.js';

const R = Math.SQRT1_2;
const menos = (a, b) => a.map((x, e) => x - b[e]), ponto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unitario = (a) => { const t = Math.hypot(...a) || 1; return a.map((x) => x / t); };
/* p girado de `angulo` radianos em volta do eixo que passa por `o` */
function girado(p, o, k, angulo) {
  const v = menos(p, o), c = Math.cos(angulo), s = Math.sin(angulo), kv = ponto(k, v), x = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
  return v.map((q, e) => o[e] + q * c + x[e] * s + k[e] * kv * (1 - c));
}

/* `o` é o pivô, `eixo` o do giro, `acima` o sentido do osso de cima e `dentro` o lado que fecha, em repouso; `ate` é quanto a zona vai ao longo do membro, em mm */
export const DOBRAS = {
  joelho: { o: [92, 505, 6], eixo: [1, 0, 0], acima: [0, 1, 0], dentro: [0, 0, -1], ate: 150, angulos: [60, 90, 115, 135], onde: (p) => p[0] < 190 && p[1] > 300 && p[1] < 720, ossos: ['coxa.E', 'meio-canela.E', 'canela.E'] },
  cotovelo: { o: [395, 1245, 0], eixo: [R, R, 0], acima: [-R, R, 0], dentro: [0, 0, 1], ate: 150, angulos: [60, 90, 115, 135], onde: (p) => p[0] > 260 && Math.abs(R * (p[0] - 395 - p[1] + 1245)) < 170, ossos: ['braco.E', 'meio-antebraco.E', 'antebraco.E'] },
};
const FOLGA = 1, ALISA = 6, PASSOS = 40;

/** `W` com os pesos da dobra `D` encostando por dentro. Só entra o ponto que já é todo dos três ossos dela. */
export function encostar(V, faces, W, D) {
  const sinal = ponto(menos(girado(menos(D.o, D.acima), D.o, D.eixo, 0.3), D.o), D.dentro) < 0 ? -1 : 1, k = D.eixo.map((x) => sinal * x);
  const vizinhos = V.map(() => new Set()); for (const f of faces) f.forEach((a, i) => { vizinhos[a].add(f[(i + 1) % 3]); vizinhos[f[(i + 1) % 3]].add(a); });
  const tres = W.map((w) => D.ossos.map((b) => w.get(b) ?? 0)), inteiro = tres.map((t) => t[0] + t[1] + t[2] >= 0.999), mexidos = [];
  V.forEach((p, v) => {
    if (p[0] < 0 || !inteiro[v] || !D.onde(p)) return;
    const r = menos(p, D.o), aoLongo = ponto(r, D.acima), quanto = passa(-8, 22, ponto(r, D.dentro)) * passa(D.ate, D.ate * 0.6, Math.abs(aoLongo)); if (quanto < 1e-3) return;
    const G = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], cima = aoLongo > 0; let achatou = false;
    for (const graus of D.angulos) {
      const a = (graus * Math.PI) / 180, P = [p, girado(p, D.o, k, a / 2), girado(p, D.o, k, a)];
      const baixo = menos(girado(menos(D.o, D.acima), D.o, k, a), D.o), plano = unitario(menos(D.acima, baixo));
      /* o de cima fica onde está no repouso, o de baixo gira inteiro, e quem passa do plano assenta nele */
      let alvo = cima ? P[0] : P[2]; const passou = ponto(menos(alvo, D.o), plano) * (cima ? 1 : -1) - FOLGA;
      if (passou < 0) { alvo = alvo.map((x, e) => x - plano[e] * passou * (cima ? 1 : -1)); achatou = true; } else alvo = [0, 1, 2].map((e) => tres[v][0] * P[0][e] + tres[v][1] * P[1][e] + tres[v][2] * P[2][e]);
      for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) G[i][j] += ponto(menos(P[i], alvo), menos(P[j], alvo));
    }
    if (!achatou) return;
    /* o mínimo de wᵀGw no triângulo dos três pesos, numa grade */
    let menor = Infinity, melhor = tres[v];
    for (let i = 0; i <= PASSOS; i += 1) for (let j = 0; j <= PASSOS - i; j += 1) {
      const x = [i / PASSOS, j / PASSOS, (PASSOS - i - j) / PASSOS]; let c = 0; for (let a = 0; a < 3; a += 1) for (let b = 0; b < 3; b += 1) c += x[a] * x[b] * G[a][b];
      if (c < menor) { menor = c; melhor = x; }
    }
    tres[v] = tres[v].map((x, e) => x + quanto * (melhor[e] - x)); mexidos.push(v);
  });
  const zona = new Set(mexidos); for (const v of mexidos) for (const u of vizinhos[v]) if (inteiro[u] && V[u][0] > 0) zona.add(u);
  const ordem = [...zona].sort((a, b) => a - b);
  for (let volta = 0; volta < ALISA; volta += 1) {
    const novos = ordem.map((v) => { const soma = [0, 0, 0]; let n = 0; for (const u of vizinhos[v]) { if (!inteiro[u]) continue; for (let e = 0; e < 3; e += 1) soma[e] += tres[u][e]; n += 1; } return n ? tres[v].map((x, e) => x + 0.5 * (soma[e] / n - x)) : tres[v]; });
    ordem.forEach((v, i) => { tres[v] = novos[i]; });
  }
  return W.map((w, v) => (zona.has(v) ? new Map(D.ossos.flatMap((b, i) => (tres[v][i] > 1e-4 ? [[b, tres[v][i]]] : []))) : w));
}
