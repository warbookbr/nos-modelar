/* realista-nivel-principal-bracos-mao.js — a mão do nível principal: os cinco dedos de três falanges de oito lados, com a junta em tambor embutido na largura do dedo e a ponta de
   borracha, sobre uma palma de almofada, o miolo de metal, o dorso esculpido, as guardas dos nós e a base do polegar. As medidas são as de `realista-bracos-mao.js`. Lado esquerdo. */
import { cruz, unitario } from '../../../modulos/movimento/src/vetor.js';
import { aneis } from './realista-nivel-perto-formas.js';

/** O anel em volta de um motor de giro de raio `r`, com o centro em `topo`, a folga abaixo da face dele: a borda sobe por fora do disco, e o meio fica fundo. */
export const gola = (x, topo, r, n) => aneis([[r + 2.6, -3], [r + 2.6, 2.9], [r + 0.2, 0.5]].map(([raio, h]) => Array.from({ length: n }, (_, i) => {
  const t = (2 * Math.PI * (i + 0.5)) / n;
  return [x + raio * Math.sin(t), topo + h, raio * Math.cos(t)];
})), { vinco: Math.max(50, 366 / n) });

function doDedo(raiz, direcao, palma = [-1, 0, 0]) {
  const d = unitario(direcao), w = unitario(cruz(d, palma)), n = cruz(d, w);
  return { n, d, w, em: (a, t, c) => [0, 1, 2].map((e) => raiz[e] + n[e] * a + d[e] * t + w[e] * c) };
}
/* a seção de oito lados, `[dorso, largura]` em fração das meias medidas */
const OITO = [[1, 0.46], [0.6, 0.93], [-0.6, 0.93], [-1, 0.46], [-1, -0.46], [-0.6, -0.93], [0.6, -0.93], [1, -0.46]];
/* o corpo da falange começa depois da junta de baixo, mais tarde do lado da palma, para dobrar 90 graus sem bater */
const COMECO = 6;
const comeco = (a) => (a < 0 ? Math.max(COMECO, 1.2 - a) : COMECO);

const anel = (F, ht, hb, hw, t, k = 1, desce = 0) => OITO.map(([x, y]) => { const a = x * (x > 0 ? ht : hb) * k - desce; return F.em(a, typeof t === 'function' ? t(a) : t, y * hw * k); });

/* o tambor da junta: redondo em volta do eixo, do lado de quem fica, e reto para dentro do corpo da falange que ele move */
function tambor(F, raio, meia, ate = 7.9) {
  const volta = [[raio, ate], [raio, 0], [raio * 0.55, -raio * 0.84], [-raio * 0.55, -raio * 0.84], [-raio, 0], [-raio, ate]];
  return aneis([-meia, meia].map((c) => volta.map(([a, t]) => F.em(a, t, c))), { vinco: 62 });
}

/* a aba do dorso, que passa por cima da junta de cima */
const aba = (F, c, ht, hw) => aneis([c - 7.4, c + 2.2].map((t) => [[5.9, -0.9], [ht, -0.55], [ht, 0.55], [5.9, 0.9]].map(([a, w]) => F.em(a, t, w * hw))), { vinco: 50 });

function dedo(d, um) {
  const polegar = d.nome === 'polegar';
  let anda = 0;
  d.falanges.forEach((c, i) => {
    const nome = `${d.nome}-${i + 1}`, ultima = i === d.falanges.length - 1;
    const hw = (polegar ? 7.9 : d.nome === 'minimo' ? 6.6 : 6.9) - i * 0.3, ht = (polegar ? 7.8 : 7.4) - i * 0.4, hb = (polegar ? 7 : 6.6) - i * 0.3;
    const F = doDedo(d.raiz.map((v, e) => v + d.direcao[e] * anda), d.direcao, d.normal);
    const bota = Math.max(10.5, c - (polegar ? 12 : 10.5));
    const fim = (a) => c - Math.max(COMECO, 1.2 - a);
    um(`${nome}-lingueta`, nome, ultima ? 'prata' : 'usinado', polegar && !i
      /* a primeira junta do polegar roda de viés: um colar redondo em vez do tambor */
      ? aneis([[-4.6, 3.6], [-1.8, 5.3], [8.2, 4.2]].map(([t, r]) => anel(F, r, r, r, t)), { vinco: 62 })
      : tambor(F, ultima ? 5.2 : 4.6, ultima ? hw - 0.5 : hw - 1.7, ultima ? bota - 0.6 : 7.9));
    if (ultima) {
      const cupula = c - bota > 6 ? c - 5.5 : bota + 0.5;
      /* quanto a ponta afina no lado da palma: a pose que abraça a caixa é a do realista, e o mínimo entraria nela */
      const raso = d.nome === 'minimo' ? 1.4 : polegar ? 0.1 : 0.35;
      /* a ponta de borracha é a peça da falange: a junta cinza vai até ela */
      um(`${nome}-ponta`, nome, 'borracha', aneis([
        anel(F, ht + 0.3, hb - raso, hw + 0.3, bota - 1.2), anel(F, ht + 0.3, hb - raso, hw + 0.3, cupula, 0.94, 0.2),
        anel(F, ht + 0.3, hb - raso, hw + 0.3, c, raso > 1 ? 0.3 : 0.45, 0.5)], { vinco: 75 }));
    } else {
      um(nome, nome, 'prata', aneis([anel(F, ht, hb, hw, comeco), anel(F, ht, hb, hw, fim)], { vinco: 50 }));
      um(`${nome}-aba`, nome, 'prata', aba(F, c, ht, hw));
      /* a almofada de pega, um tronco de pirâmide raso no lado da palma */
      if (!polegar) um(`${nome}-almofada`, nome, 'borracha', aneis([[-hb + 0.8, 0.74, 8, c - 8], [-hb - 0.9, 0.5, 9.6, c - 9.6]].map(([x, l, de, ate]) => [[de, -l], [de, l], [ate, l], [ate, -l]].map(([t, y]) => F.em(x, t, y * hw))), { vinco: 70, tampas: [false, true] }));
    }
    anda += c;
  });
}

/* o anel de oito pontos de um retângulo de cantos chanfrados: meia espessura `a` em x, meia largura `b` em z e o chanfro `r` */
const oitavado = ([y, a, b, r, ca, cb = 0], entra = 0) => {
  const x = a - entra, z = b - entra, k = Math.max(0.5, Math.min(r - entra, x - 1));
  return [[x, z - k], [x - k, z], [-x + k, z], [-x, z - k], [-x, -z + k], [-x + k, -z], [x - k, -z], [x, -z + k]].map(([u, v]) => [ca + u, y, cb + v]);
};
/* as seções da borda de baixo à de cima, com as duas pontas chanfradas em `borda` */
const chanfradas = (secoes, borda, fazer) => {
  const [a, z] = [secoes[0], secoes.at(-1)];
  return [fazer(a, borda), fazer([a[0] + borda, ...a.slice(1)], 0), ...secoes.slice(1, -1).map((s) => fazer(s, 0)), fazer([z[0] - borda, ...z.slice(1)], 0), fazer(z, borda)];
};

/** As peças da mão esquerda; `um(nome, osso, material, malha)` recebe cada uma. */
export function maoEsquerda(a, um) {
  const { p, folga: g, motores, mao } = a, xo = p.ladoDoOmbro, punho = motores['mao.E'], F = mao.face;
  const base = punho.centro[1] - punho.espessura / 2 - g, raizes = mao.dedos[0].raiz[1], pe = raizes + 9, polegar = mao.dedos.at(-1);

  um('pescoco-da-mao', 'mao', 'borracha', gola(xo, base, punho.diametro / 2, 8));

  const elipse = (n) => ([h, A, B, ca, cb = 0], entra = 0) => Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * (i + 0.5)) / n, c = Math.cos(t), s = Math.sin(t), e = 0.78;
    return [ca + (A - entra) * Math.sign(c) * Math.abs(c) ** e, h, cb + (B - entra) * Math.sign(s) * Math.abs(s) ** e];
  });
  um('transicao-do-punho', 'mao', 'prata', aneis([[base - 20, 12, 26, F + 20, -1], [base - 11, 17, 23, F + 23, -0.5], [base - 3, 19, 20, xo - 3, 0]].filter((_, i) => i !== 1).map((s) => elipse(10)(s)), { vinco: 55 }));

  um('chassi-da-mao', 'mao', 'usinado', aneis(chanfradas([[pe - 3, 6, 32.5, 5, F + 10.5, -2], [base - 22, 6.5, 31, 6, F + 11, -2], [base - 1.5, 6, 23, 6, F + 12, -1]], 2.4, oitavado).filter((_, i) => i !== 3), { vinco: 50 }));

  /* a palma: a face chapada 1 mm para dentro do plano do arranjo, onde a caixa do pegar encosta */
  const PALMA = F + 1;
  const contorno = [[base - 9, -17], [base - 8, 8], [base - 22, 27], [polegar.raiz[1] - 4, 29], [pe + 6, 24], [pe + 3, -20], [pe + 8, -29], [base - 24, -30]];
  const meio = [0, 1].map((e) => contorno.reduce((s, q) => s + q[e] / contorno.length, 0));
  const naPalma = (x, entra) => contorno.map((q) => { const l = Math.hypot(q[0] - meio[0], q[1] - meio[1]); return [x, q[0] - ((q[0] - meio[0]) / l) * entra, q[1] - ((q[1] - meio[1]) / l) * entra]; });
  um('mao', 'mao', 'borracha', aneis([naPalma(PALMA, 4), naPalma(PALMA + 1.4, 1.2), naPalma(F + 6.5, 0)], { vinco: 42, tampas: [true, false] }));

  const doDorso = [[pe - 0.5, 8.5, 31, F + 18, -3], [pe + 14, 15.5, 33, F + 19, -3], [pe + 30, 18, 30.5, F + 19, -2], [base - 22, 17.5, 27.5, F + 19.5, -1.5], [base - 7, 14.5, 21, F + 21, 0]];
  um('dorso-da-mao', 'mao', 'prata', aneis(chanfradas(doDorso, 2.6, elipse(12)).filter((_, i) => i !== 1 && i !== 5 && i !== 6), { vinco: 50 }));

  for (const d of mao.dedos.slice(0, 4)) {
    const z = d.raiz[2];
    const gomo = (t, x0, x1, hw) => [[x0, -0.75], [x0, 0.75], [(x0 + x1) / 2, 1], [x1, 0.6], [x1, -0.6], [(x0 + x1) / 2, -1]].map(([x, w]) => [x, raizes - t, z + w * hw]);
    um(`${d.nome}-guarda`, 'mao', 'prata', aneis([gomo(-14, F + 12.4, F + 16, 5.4), gomo(-7, F + 14.2, F + 19.6, 7.6), gomo(2, F + 16.8, F + 18.6, 5.6)], { vinco: 62 }));
  }

  /* a base do polegar: o volume que sai da palma até a junta, com a gaxeta escura */
  const T = doDedo(polegar.raiz, polegar.direcao);
  const gomo = ([t, hn, hw, o = 0]) => Array.from({ length: 7 }, (_, i) => { const g2 = (2 * Math.PI * (i + 0.5)) / 7; return T.em(o + Math.cos(g2) * hn, t, Math.sin(g2) * hw); });
  um('base-do-polegar', 'mao', 'prata', aneis([[-27, 6, 6, 3], [-20, 9.8, 9.8, 1.6], [-11, 8.8, 9, 0.4], [-6.6, 6, 6.6]].map(gomo), { vinco: 55 }));
  um('gaxeta-do-polegar', 'mao', 'borracha', aneis([[-16.4, 9.9, 10.1, 0.9], [-13.2, 9.7, 9.9, 0.8]].map(gomo), { vinco: 50 }));

  for (const q of mao.dedos) dedo(q, um);
}
