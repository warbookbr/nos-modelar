/* realista-bracos-mao.js — a mão do nível realista: a palma de borracha em almofadas sobre o chassi de metal, o volume da base do polegar, o dorso esculpido com a guarda dos nós e os
   dedos de falanges cheias, em que cada uma recobre o pino da seguinte com a aba do dorso e as duas faces da forquilha. O lado da palma de cada junta é cortado em esquadria, para
   dobrar 90 graus sem bater. Lado esquerdo; a face da palma é o plano x = `mao.face`. */
import { cruz, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { casca, secao } from './carcaca-solidos.js';
import { gola } from './realista-partes.js';
import { densas, naPele, parafuso, pele, placa } from './realista-bracos-pele.js';
import { BORDA, casco, chapa, circulo, concha, juntar, revolucao } from './realista-solidos.js';

/* o referencial de um dedo: `n` para o dorso, `d` ao longo, `w` o eixo da dobra */
function doDedo(raiz, direcao) {
  const d = unitario(direcao), w = unitario(cruz(d, [-1, 0, 0])), n = cruz(d, w);
  return { n, d, w, em: (a, t, c) => [0, 1, 2].map((e) => raiz[e] + n[e] * a + d[e] * t + w[e] * c) };
}
/* o raio das faces da forquilha e o começo do corpo, contados do eixo da junta: o corpo de uma falange nunca entra no círculo da outra */
const EIXO = 4.3, COMECO = 6;
/* o contorno da falange, de cantos redondos: `[dorso, largura]` em fração das meias medidas */
const VOLTA = [[1, 0.45], [0.74, 0.88], [0, 1], [-0.74, 0.88], [-1, 0.45]];
const SECAO = [...VOLTA, ...VOLTA.slice().reverse().map(([a, c]) => [a, -c])];

/* o corpo de uma falange de `c` mm: começa depois da junta de baixo e, com `fim`, acaba antes da de cima, com o dorso em aba por cima do pino dela */
function corpo(F, c, ht, hb, hw, ponta) {
  const comeco = (a) => (a < 0 ? Math.max(COMECO, 1.2 - a) : COMECO);
  const fim = (a) => (ponta ?? c - Math.max(COMECO, 1.2 - a));
  const anel = (t, entra) => SECAO.map(([x, y]) => { const a = x * (x > 0 ? ht : hb) - Math.sign(x) * entra; return F.em(a, t(a), y * (hw - entra)); });
  return casca([anel(comeco, 1.5), anel((a) => comeco(a) + 1.6, 0), anel((a) => fim(a) - 1.6, 0), anel(fim, 1.5)], 50);
}
/* a aba do dorso, que passa por cima do pino da junta em `c` */
const aba = (F, c, ht, hw) => casca([c - 7.6, c + 2.2].map((t) => [[EIXO + 1.7, -hw * 0.94], [ht, -hw * 0.5], [ht, hw * 0.5], [EIXO + 1.7, hw * 0.94]].map(([a, w]) => F.em(a, t, w))), 45);
/* a lingueta ou a face da forquilha: redonda no eixo (t = `no`), indo até `ate`, entre `w0` e `w1` */
function orelha(F, no, ate, raio, w0, w1) {
  const s = Math.sign(ate - no), pontos = [[raio, ate], ...Array.from({ length: 4 }, (_, i) => { const g = (Math.PI * i) / 3; return [raio * Math.cos(g), no - s * raio * Math.sin(g)]; }), [-raio, ate]];
  return casca([w0, w1].map((c) => pontos.map(([a, t]) => F.em(a, t, c))), 40);
}
/* a saída para a junta em `c`: as duas faces por fora da lingueta, e o pino nos lados `fora`, que são os que se veem */
function forquilha(F, c, hw, fora, um, nome, osso) {
  um(`${nome}-forquilha`, osso, 'prata', juntar([-1, 1].map((s) => orelha(F, c, c - 8, EIXO, s * 5, s * hw))));
  if (fora.length) um(`${nome}-pinos`, osso, 'preto', juntar(fora.map((s) => parafuso(F.em(0, c, s * hw), vezes(F.w, s), 2.8, 6))));
}
const lingueta = (F) => orelha(F, 0, 8.4, EIXO - 0.2, -3.4, 3.4);

function dedo(d, um) {
  const polegar = d.nome === 'polegar';
  let anda = 0;
  const fora = { indicador: [-1], minimo: [1], medio: [], anelar: [], polegar: [-1, 1] }[d.nome];
  d.falanges.forEach((c, i) => {
    const nome = `${d.nome}-${i + 1}`, ultima = i === d.falanges.length - 1;
    const hw = (polegar ? 7.9 : d.nome === 'minimo' ? 6.9 : 7.4) - i * 0.3, ht = (polegar ? 7.8 : 7.4) - i * 0.4, hb = (polegar ? 7 : 6.6) - i * 0.3;
    const F = doDedo(d.raiz.map((v, e) => v + d.direcao[e] * anda), d.direcao);
    /* onde começa a ponta de borracha */
    const bota = Math.max(10.5, c - (polegar ? 12 : 10.5));
    um(nome, nome, 'prata', corpo(F, c, ht, hb, hw, ultima ? bota : undefined));
    /* a primeira junta do polegar é uma esfera, porque roda de viés */
    if (!(polegar && !i)) um(`${nome}-lingueta`, nome, 'prata', lingueta(F));
    else um(`${nome}-esfera`, nome, 'prata', revolucao([[3.4, -5], [5.2, -2.8], [5.2, 2.8], [4.2, 5], [3.8, 8.2]], { centro: F.em(0, 0, 0), eixo: F.d, n: 12, vinco: 60 }));
    if (ultima) {
      const roda = (t, ea, eb, desce) => SECAO.map(([x, y]) => F.em(x * ea - desce, t, y * eb));
      um(`${nome}-ponta`, nome, 'borracha', casca([roda(bota - 0.8, ht + 0.4, hw + 0.4, 0), roda(c - 3.6, ht * 0.9, hw * 0.94, 0.5), roda(c - 1, ht * 0.66, hw * 0.74, 0.9), roda(c, ht * 0.3, hw * 0.36, 1.1)], 60));
    } else {
      forquilha(F, c, hw - 0.1, fora, um, nome, nome);
      um(`${nome}-aba`, nome, 'prata', aba(F, c, ht, hw));
      const almofada = secao(6, 3), meio = (t, alto, largo) => almofada.map(([x, z]) => F.em(x * alto - hb + 0.5, t, z * largo));
      um(`${nome}-almofada`, nome, 'borracha', casca([meio(9.5, 0.8, hw * 0.45), meio(c / 2, 1.8, hw * 0.74), meio(c - 8, 0.8, hw * 0.4)], 45));
    }
    anda += c;
  });
}

/** As peças da mão esquerda; `um(nome, osso, material, malha)` recebe cada uma. */
export function maoEsquerda(a, um) {
  const { p, folga: g, motores, mao } = a, xo = p.ladoDoOmbro, punho = motores['mao.E'], F = mao.face;
  const base = punho.centro[1] - punho.espessura / 2 - g, raizes = mao.dedos[0].raiz[1], pe = raizes + 9, polegar = mao.dedos.at(-1);

  um('pescoco-da-mao', 'mao', 'preto', gola(xo, base, punho.diametro / 2, { sobe: 5 }));
  um('transicao-do-punho', 'mao', 'prata', concha({ secoes: [{ h: base - 20, a: 12, b: 26, r: 11, ca: F + 20, cb: -1 }, { h: base - 11, a: 17, b: 23, r: 15, ca: F + 23, cb: -0.5 }, { h: base - 4, a: 19, b: 20, r: 19, ca: xo - 3 }], borda: 1.5, lados: 20, passos: 1 }));
  um('parafusos-do-punho', 'mao', 'prata', juntar(Array.from({ length: 4 }, (_, i) => {
    const t = (2 * Math.PI * i) / 4 + 0.6;
    return parafuso([xo + 19.3 * Math.cos(t), base - 3, 19.3 * Math.sin(t)], [Math.cos(t), 0, Math.sin(t)], 1.5, 6);
  })));

  /* o chassi de metal, que aparece como borda em volta das almofadas */
  const redondo = (cantos) => casco(cantos.flatMap(([y, z, r]) => circulo([y, z], r, 6)));
  um('chassi-da-mao', 'mao', 'prata', chapa(redondo([[base - 9, -23, 8], [base - 9, 21, 8], [base - 30, -30, 6], [base - 26, 26, 6], [pe + 5, -30, 4], [pe + 5, 25, 4]]), { eixo: 0, de: F + 4.5, ate: F + 17, borda: 3.5 }));
  /* a palma: o coxim do punho, o da base do polegar e duas barras de pega, todos com a face no mesmo plano */
  const almofada = (cantos) => {
    const c = redondo(cantos), m = [0, 1].map((e) => c.reduce((s, q) => s + q[e] / c.length, 0));
    const anel = (x, entra) => c.map((q) => { const l = Math.hypot(q[0] - m[0], q[1] - m[1]); return [x, q[0] - ((q[0] - m[0]) / l) * entra, q[1] - ((q[1] - m[1]) / l) * entra]; });
    return casca([anel(F, 1.8), anel(F + 1.8, 0), anel(F + 6, 0)], 35);
  };
  um('mao', 'mao', 'borracha', juntar(
    almofada([[base - 10, -25, 6], [base - 10, 2, 6], [pe + 26, -27, 5], [pe + 24, -6, 7]]),
    /* o volume da base do polegar, cheio e redondo, do punho até a junta */
    almofada([[base - 13, 16, 9], [base - 24, 23, 9], [polegar.raiz[1] + 6, 25, 6], [pe + 24, 11, 8]]),
    ...[0, 1].map((i) => almofada([-28, 25].flatMap((z) => [[pe + 1.5 + 10 * i + 2.5, z, 2.5], [pe + 1.5 + 10 * i + 8.5 - 2.5, z, 2.5]]))),
  ));
  um('parafusos-da-palma', 'mao', 'preto', juntar([[base - 21, -31], [pe + 14, -31]].map(([y, z]) => parafuso([F + 4.6, y, z], [-1, 0, 0], 1.8, 6))));

  /* o dorso curvo, com a placa central elevada e os parafusos na borda dela */
  const doDorso = [
    { h: pe - 0.5, a: 9, b: 32, r: 8, ca: F + 17, cb: -3 }, { h: pe + 15, a: 16, b: 33, r: 14, ca: F + 19, cb: -3 }, { h: base - 26, a: 17, b: 28.5, r: 15.5, ca: F + 19.5, cb: -1.5 }, { h: base - 7, a: 15, b: 22, r: 14, ca: F + 21, cb: 0 }];
  um('dorso-da-mao', 'mao', 'prata', concha({ secoes: densas(doDorso), borda: BORDA.casca, lados: 16, passos: 1, sulcos: [{ h: pe + 12, largura: 3, fundo: 1.8 }] }));
  const sd = pele(doDorso);
  um('junta-do-dorso', 'mao', 'preto', placa(sd, { u: 0.25, du: 0.232, h0: pe + 16, h1: base - 12, alto: 0.6 }));
  um('tampa-do-dorso', 'mao', 'prata', placa(sd, { u: 0.25, du: 0.22, h0: pe + 17, h1: base - 13, alto: 2.4 }));
  um('parafusos-do-dorso', 'mao', 'preto', juntar([[0.18, pe + 23], [0.32, pe + 23], [0.195, base - 20], [0.305, base - 20]].map(([u, h]) => naPele(sd, u, h, 2.4, 2))));

  /* os nós: sobre cada dedo, a saída da palma com a forquilha e a guarda em cúpula que recobre o pino */
  for (const d of mao.dedos.slice(0, 4)) {
    const D = doDedo(d.raiz, d.direcao), z = d.raiz[2];
    const fora = { indicador: [1], minimo: [-1] }[d.nome] ?? [];
    forquilha(D, 0, 7.2, fora.map((s) => s * D.w[2]), um, `${d.nome}-no`, 'mao');
    const arco = (t, x0, x1, hw) => [[x0, -hw], [x1 - 1.6, -hw], [x1, -hw * 0.55], [x1, hw * 0.55], [x1 - 1.6, hw], [x0, hw]].map(([x, w]) => [x, raizes - t, z + w]);
    um(`${d.nome}-guarda`, 'mao', 'prata', casca([arco(-14, F + 12, F + 16, 5.5), arco(-6, F + 14, F + 19.4, 7.4), arco(1.5, F + 16.2, F + 18.8, 6.6)], 45));
  }

  /* a base do polegar: o corpo de metal que sai da palma até a esfera da junta, com a gaxeta */
  const T = doDedo(polegar.raiz, polegar.direcao), roda = secao(14, 2.2);
  const gomo = (estacoes) => casca(estacoes.map(([t, hn, hw, a = 0, c = 0]) => roda.map(([x, z]) => T.em(a + x * hn, t, c + z * hw))), 50);
  um('base-do-polegar', 'mao', 'prata', gomo([[-27, 6, 6, 3, 0], [-20, 9.6, 9.6, 1.6], [-11, 8.6, 8.8, 0.4], [-7.4, 6.4, 7]]));
  um('gaxeta-do-polegar', 'mao', 'preto', gomo([[-16.5, 9, 9.2, 0.9], [-15.8, 10, 10.2, 0.9], [-13.4, 9.8, 10, 0.8], [-12.7, 8.8, 9, 0.8]]));
  um('soquete-do-polegar', 'mao', 'preto', revolucao([[6.8, -10.2], [6.8, -8.2], [5, -6.6]], { centro: polegar.raiz, eixo: T.d, n: 16 }));

  for (const q of mao.dedos) dedo(q, um);
}
