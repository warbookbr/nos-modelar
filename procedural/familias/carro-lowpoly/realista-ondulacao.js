/* realista-ondulacao.js — a onda da chapa pronta de trás do carro realista, que se vê como amassado. O gerador a usa para achar o tamanho em que o enxugo da malha deixou uma, e
   `conferencia-do-realista.js`, para reprovar. Medidas em mm. Função pura e determinística. */
import { anguloDoCanto, fatorDaFaceLisa, normalLisaDoCanto } from '../../nucleo/liso-por-angulo.js';

const GRAU = 180 / Math.PI;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vezes = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const tamanho = (a) => Math.hypot(a[0], a[1], a[2]);

/** O quanto a chapa pronta de trás volta atrás ao virar, em graus, em cada linha: em pé na tampa e em volta da quina, do para-choque ao vidro, e de través na tampa.
    Ao subir a normal só se deita para cima, e do meio para o lado ela só se abre; a volta é uma onda, que se vê como amassado. A normal é a que a tela mostra,
    a das faces em volta de cada canto, e por isso a medida pega a onda do campo e a da malha. A abertura da lanterna, da placa e do vidro fica de fora. */
export function ondulacaoAtras({ esqueleto: { A, luzes, paraChoques, cacamba }, campo: C, corpos, fechados }) {
  const { vertices: V, triangulos: T, etiquetas } = (fechados ?? corpos).find((c) => c.parte === 'carroceria');
  const M = A.meiaLargura;
  const zFace = luzes.traseira.zFace;
  const { yAte } = paraChoques.traseiro;
  /* acima da curva com que a tampa sai do para-choque, que muda de lado porque a forma pede, e da última face dela, que chega a 30 mm */
  const yDe = yAte + Math.max(50, 0.32 * (luzes.traseira.yAte - yAte)) + 30;
  /* na picape a tampa acaba na borda da caçamba, e o canto dela começa 60 mm antes */
  const [ateOAlto, ateACintura] = cacamba ? [cacamba.borda - 60, cacamba.borda - 60] : [A.altura - 160, A.yBaseTampa];
  const [chapa, de] = [[], new Map()];
  T.forEach((t, i) => {
    const p = t.map((v) => V[v]);
    if (!etiquetas[i].liso || p.every((q) => q[2] > (cacamba ? cacamba.zFrente : zFace) + 500) || p.every((q) => q[1] < yAte) || p.every((q) => q[0] < 0)) return;
    const n = vezes(sub(p[1], p[0]), sub(p[2], p[0]));
    const u = n.map((v) => v / (tamanho(n) || 1));
    t.forEach((v, k) => { const w = anguloDoCanto(p[(k + 2) % 3], p[k], p[(k + 1) % 3]) * fatorDaFaceLisa(p); if (!de.has(v)) de.set(v, []); de.get(v).push({ u, n: u.map((c) => c * w) }); });
    if (etiquetas[i].campo === C.carro && !etiquetas[i].recuo && etiquetas[i].material === 'lataria') chapa.push({ t, p, u, liso: etiquetas[i].liso });
  });
  /* a normal que se vê no primeiro ponto da chapa a partir de `o`, na direção `d` */
  const vista = (o, d) => {
    let perto = [Infinity];
    for (const f of chapa) {
      const [a, b, c] = f.p;
      const [e1, e2, s] = [sub(b, a), sub(c, a), sub(o, a)];
      const [h, q] = [vezes(d, e2), vezes(s, e1)];
      const det = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
      if (Math.abs(det) < 1e-9) continue;
      const [u, v, x] = [s[0] * h[0] + s[1] * h[1] + s[2] * h[2], d[0] * q[0] + d[1] * q[1] + d[2] * q[2], e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]].map((w) => w / det);
      if (u >= 0 && v >= 0 && u + v <= 1 && x < perto[0]) perto = [x, f, [1 - u - v, u, v]];
    }
    const [, f, pesos] = perto;
    if (!f) return null;
    const soma = f.t.reduce((r, v, k) => { const n = normalLisaDoCanto(f.u, f.liso, de.get(v)) ?? f.u; return r.map((w, c) => w + n[c] * pesos[k]); }, [0, 0, 0]);
    return soma.map((w) => w / tamanho(soma));
  };
  const volta = (angulos) => { let [alto, pior] = [-Infinity, 0]; for (const g of angulos) { alto = Math.max(alto, g); pior = Math.max(pior, alto - g); } return pior; };
  const ate = (a, b, passo) => Array.from({ length: Math.max(1, Math.floor((b - a) / passo) + 1) }, (_, i) => a + i * passo);
  const emPe = (o, d) => volta(ate(yDe, ateOAlto, 10).map((y) => vista([o[0], y, o[1]], [d[0], 0, d[1]])).filter(Boolean).map((n) => Math.asin(n[1]) * GRAU));
  const saida = {};
  for (const x of [0.02, 0.2, 0.4, 0.55, 0.65, 0.75]) saida[`tampa em pé, a ${Math.round(x * M)} mm do meio`] = emPe([x * M, A.zTras - 300], [0, 1]);
  for (let g = 20; g <= 80; g += 10) { const [c, s] = [Math.cos(g / GRAU), Math.sin(g / GRAU)]; saida[`quina, a ${90 - g} graus de trás`] = emPe([M - 260 + 700 * c, A.zTras + 300 - 700 * s], [-c, s]); }
  for (const y of ate(yDe, ateACintura, 40)) saida[`tampa de través, a ${Math.round(y)} mm do chão`] = volta(ate(0.02 * M, M - 60, 10).map((x) => vista([x, y, A.zTras - 300], [0, 0, 1])).filter(Boolean).map((n) => Math.atan2(n[0], -n[2]) * GRAU));
  /* a parede de trás da cabine da picape, entre a curva com que ela sai da borda da caçamba e a borracha do vidro, até a quina */
  if (cacamba) for (const y of [0.55, 0.75]) { const alto = cacamba.borda + y * (A.yBaseTampa - cacamba.borda); saida[`parede da cabine, a ${Math.round(alto)} mm do chão`] = volta(ate(0.02 * M, 0.7 * M, 10).map((x) => vista([x, alto, A.zTras - 300], [0, 0, 1])).filter(Boolean).map((n) => Math.atan2(n[0], -n[2]) * GRAU)); }
  return saida;
}
