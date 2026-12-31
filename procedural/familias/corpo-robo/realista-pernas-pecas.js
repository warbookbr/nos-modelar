/* realista-pernas-pecas.js — as peças repetidas das pernas do nível realista: o parafuso de cabeça sextavada no rebaixo e o ponto e a placa
   sobre a volta oval de uma perna. Devolvem `{ vertices, faces, normais }` em mm. */
import { revolucao } from './realista-solidos.js';
import { faixa } from './realista-pernas-loft.js';

/** A cabeça sextavada dentro do anel escuro do rebaixo; `centro` fica na face em que ele se assenta. Devolve o anel (preto) e a cabeça (prata) separados. */
export function embutido(centro, eixo, raio = 4.4) {
  return {
    rebaixo: revolucao([[raio * 0.62, -0.8], [raio, 0.35], [raio * 0.62, 0.9]], { centro, eixo, n: 7, anel: true }),
    cabeca: revolucao([[raio * 0.5, -0.8], [raio * 0.4, 0.55]], { centro, eixo, n: 6 }),
  };
}

/* o retângulo de cantos redondos no plano (x, z), sempre com os mesmos 16 pontos */
function volta(w, frente, tras, r) {
  const cantos = [[w - r, frente - r, 0], [-w + r, frente - r, 90], [-w + r, -tras + r, 180], [w - r, -tras + r, 270]];
  return cantos.flatMap(([cx, cz, g]) => [0, 30, 60, 90].map((d) => { const t = ((g + d) * Math.PI) / 180; return [cx + r * Math.cos(t), cz + r * Math.sin(t)]; }));
}

/** O ponto da volta oval `q` (os campos de `oval`) no ângulo `t`, afastado `d` mm para fora. No plano (x, z), 0 grau é +x e 90 é a frente. */
export function naVolta({ u, v, um, ua, vm, va, e = 2.5, ev = e }, t, d = 0) {
  const g = (t * Math.PI) / 180, c = Math.cos(g), s = Math.sin(g), q = (k, x) => Math.sign(k) * Math.abs(k) ** (2 / x);
  const a = q(c, e) * (c < 0 ? um : ua), b = q(s, ev) * (s < 0 ? vm : va), r = Math.hypot(a, b) || 1;
  return [u + a * (1 + d / r), v + b * (1 + d / r)];
}

/** A placa sobreposta à superfície de `secao(h)`, de `de` a `ate`, entre os ângulos dados, `alto` mm para fora dela. */
export function placa(secao, de, ate, angulos, { eixo = 1, alto = 2.2, borda = 2.4, n = 8, passo = 48 } = {}) {
  return faixa({ eixo, de, ate, passo, borda, n, angulos, dentro: () => -1, fora: () => alto, ponto: (h, t, d) => naVolta(secao(h), t, d) });
}

