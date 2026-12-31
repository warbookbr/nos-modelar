/* realista-bracos-pele.js — o que as peças do braço e da mão usam sobre uma concha de eixo y: o ponto e a normal da pele, a placa que a acompanha e o parafuso assentado nela. Milímetro. */
import { faixa } from './carcaca-solidos.js';
import { curva, noRetangulo, parafuso as cabeca } from './realista-solidos.js';

const CHAVES = ['h', 'a', 'b', 'r', 'ca', 'cb'];
export const parafuso = (centro, eixo, raio = 2.6, n = 6) => cabeca({ centro, eixo, raio, n });

/* o ponto da concha na fração `u` da volta e na altura `h`, afastado `d` para fora */
export function pele(secoes) {
  const denso = curva(secoes.map((s) => CHAVES.map((k) => s[k] ?? 0)), 3);
  return (u, h, d) => {
    let i = 1; while (i < denso.length - 1 && denso[i][0] < h) i += 1;
    const [p, q] = [denso[i - 1], denso[i]], t = Math.max(0, Math.min(1, (h - p[0]) / (q[0] - p[0] || 1)));
    const [, a, b, r, ca, cb] = p.map((v, e) => v + (q[e] - v) * t), [pt, n] = noRetangulo(b, a, r, u);
    return { p: [ca + pt[1] + n[1] * d, h, cb + pt[0] + n[0] * d], n: [n[1], 0, n[0]] };
  };
}

/* um anel a mais no meio de cada trecho, pela mesma curva: a concha sai lisa com poucos anéis */
export const densas = (secoes) => curva(secoes.map((s) => CHAVES.map((k) => s[k] ?? 0)), 2).map(([h, a, b, r, ca, cb]) => ({ h, a, b, r, ca, cb }));

/* a placa de pontas redondas: `u` e `du` em fração da volta, de `h0` a `h1`, saindo `alto` da pele (negativo: embutida num rebaixo) e com o verso em `verso` */
export function placa(sup, { u, du, h0, h1, alto = 1.2, verso = -2.2, redondo = 0.45, n = 4, k = 5 }) {
  const frente = [], tras = [];
  for (let i = 0; i <= k; i += 1) {
    /* mais anéis perto das pontas */
    const c = -Math.cos((Math.PI * i) / k), h = (h0 + h1) / 2 + (c * (h1 - h0)) / 2, largo = du * (1 - redondo + redondo * Math.sqrt(Math.max(0, 1 - c ** 4)));
    const us = Array.from({ length: n + 1 }, (_, j) => u - largo / 2 + (largo * j) / n), ponta = i === 0 || i === k;
    frente.push(us.map((v, j) => sup(v, h, ponta || j === 0 || j === n ? alto - Math.min(1, Math.abs(alto) * 0.6) : alto).p));
    tras.push(us.map((v) => sup(v, h, verso).p));
  }
  return faixa(frente, tras, 45);
}
export const naPele = (sup, u, h, alto, raio) => { const { p, n } = sup(u, h, alto); return parafuso(p, n, raio); };
