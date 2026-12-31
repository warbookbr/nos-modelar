/* realista-bracos-mao.js — a mão do nível realista: a palma numa almofada de borracha sobre o miolo de metal, que cobre a base do polegar, o dorso esculpido com a guarda dos nós e os
   dedos de falanges cheias, em que cada uma recobre o pino da seguinte com a aba do dorso e as duas faces da forquilha. O lado da palma de cada junta é cortado em esquadria, para
   dobrar 90 graus sem bater. Lado esquerdo; a face da palma é o plano x = `mao.face`. */
import { cruz, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { casca, secao } from './carcaca-solidos.js';
import { gola } from './realista-partes.js';
import { densas, naPele, parafuso, pele, placa } from './realista-bracos-pele.js';
import { BORDA, casco, chapa, circulo, concha, juntar, revolucao } from './realista-solidos.js';

/* o referencial de um dedo: `n` para o dorso, `d` ao longo, `w` o eixo da dobra */
function doDedo(raiz, direcao, palma = [-1, 0, 0]) {
  const d = unitario(direcao), w = unitario(cruz(d, palma)), n = cruz(d, w);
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
  um(`${nome}-forquilha`, osso, 'usinado', juntar([-1, 1].map((s) => orelha(F, c, c - 8, EIXO, s * 5, s * hw))));
  if (fora.length) um(`${nome}-pinos`, osso, 'usinado', juntar(fora.map((s) => parafuso(F.em(0, c, s * hw), vezes(F.w, s), 2.8, 6))));
}
const lingueta = (F) => orelha(F, 0, 8.4, EIXO - 0.2, -3.4, 3.4);

function dedo(d, um) {
  const polegar = d.nome === 'polegar';
  let anda = 0;
  const fora = { indicador: [-1], minimo: [1], medio: [], anelar: [], polegar: [-1, 1] }[d.nome];
  d.falanges.forEach((c, i) => {
    const nome = `${d.nome}-${i + 1}`, ultima = i === d.falanges.length - 1;
    const hw = (polegar ? 7.9 : d.nome === 'minimo' ? 6.6 : 6.9) - i * 0.3, ht = (polegar ? 7.8 : 7.4) - i * 0.4, hb = (polegar ? 7 : 6.6) - i * 0.3;
    const F = doDedo(d.raiz.map((v, e) => v + d.direcao[e] * anda), d.direcao, d.normal);
    /* onde começa a ponta de borracha */
    const bota = Math.max(10.5, c - (polegar ? 12 : 10.5));
    um(nome, nome, 'prata', corpo(F, c, ht, hb, hw, ultima ? bota : undefined));
    /* a primeira junta do polegar é uma esfera, porque roda de viés */
    if (!(polegar && !i)) um(`${nome}-lingueta`, nome, 'usinado', lingueta(F));
    else um(`${nome}-esfera`, nome, 'usinado', revolucao([[3.4, -5], [5.2, -2.8], [5.2, 2.8], [4.2, 5], [3.8, 8.2]], { centro: F.em(0, 0, 0), eixo: F.d, n: 12, vinco: 60 }));
    if (ultima) {
      /* a ponta de borracha: a seção oval da falange que se fecha em cúpula, sem faceta */
      const oval = secao(10, 2.4), cupula = c - bota > 6 ? c - 6 : bota + 0.5;
      const roda = (t, k, desce) => oval.map(([x, y]) => F.em(x * (x > 0 ? ht + 0.4 : hb + 0.4) * k - desce, t, y * (hw + 0.4) * k));
      um(`${nome}-ponta`, nome, 'borracha', casca([roda(bota - 1, 0.86, 0), roda(bota - 0.2, 1, 0), roda(cupula, 0.95, 0.2), ...[0.7, 1].map((q) => roda(cupula + (c - cupula) * q, 0.95 * Math.sqrt(Math.max(0.05, 1 - q * q)), 0.2 + 0.8 * q))], 75));
    } else {
      forquilha(F, c, hw - 0.1, fora, um, nome, nome);
      um(`${nome}-aba`, nome, 'prata', aba(F, c, ht, hw));
      const oval = secao(8, 3), meio = (t, alto, largo) => oval.map(([x, z]) => F.em(x * alto - hb + 0.5, t, z * largo));
      um(`${nome}-almofada`, nome, 'borracha', casca([meio(8.2, 0.6, hw * 0.45), meio(10, 1.7, hw * 0.74), meio(c - 8, 1.6, hw * 0.7), meio(c - 6.6, 0.6, hw * 0.4)], 55));
    }
    anda += c;
  });
}

/** As peças da mão esquerda; `um(nome, osso, material, malha)` recebe cada uma. */
export function maoEsquerda(a, um) {
  const { p, folga: g, motores, mao } = a, xo = p.ladoDoOmbro, punho = motores['mao.E'], F = mao.face;
  const base = punho.centro[1] - punho.espessura / 2 - g, raizes = mao.dedos[0].raiz[1], pe = raizes + 9, polegar = mao.dedos.at(-1);

  um('pescoco-da-mao', 'mao', 'borracha', gola(xo, base, punho.diametro / 2, { sobe: 5, n: 18 }));
  um('transicao-do-punho', 'mao', 'prata', concha({ secoes: [{ h: base - 20, a: 12, b: 26, r: 12, ca: F + 20, cb: -1 }, { h: base - 11, a: 17, b: 23, r: 17, ca: F + 23, cb: -0.5 }, { h: base - 4, a: 19, b: 20, r: 19, ca: xo - 3 }], borda: 1.5, lados: 20, passos: 1 }));

  /* o miolo de metal, de cantos redondos, que aparece como borda em volta das almofadas */
  um('chassi-da-mao', 'mao', 'usinado', concha({ secoes: densas([{ h: pe - 3, a: 6, b: 32.5, r: 5, ca: F + 10.5, cb: -2 }, { h: pe + 18, a: 6.5, b: 32, r: 6, ca: F + 11, cb: -2.5 }, { h: base - 22, a: 6.5, b: 31, r: 6, ca: F + 11, cb: -2 }, { h: base - 1.5, a: 6, b: 23, r: 6, ca: F + 12, cb: -1 }]), borda: 3.5, lados: 16, passos: 1 }));
  /* a palma de borracha: o coxim do punho, o da base do polegar e duas barras de pega, com a face no mesmo plano, a 1 mm para dentro do plano do arranjo, que é onde a caixa do pegar fica */
  const PALMA = F + 1;
  const redondo = (cantos) => casco(cantos.flatMap(([y, z, r]) => circulo([y, z], r, 12)));
  const almofada = (cantos) => {
    const c = redondo(cantos), m = [0, 1].map((e) => c.reduce((s, q) => s + q[e] / c.length, 0));
    const anel = (x, entra) => c.map((q) => { const l = Math.hypot(q[0] - m[0], q[1] - m[1]); return [x, q[0] - ((q[0] - m[0]) / l) * entra, q[1] - ((q[1] - m[1]) / l) * entra]; });
    return casca([anel(PALMA, 5), anel(PALMA + 0.5, 3), anel(PALMA + 1.4, 1.4), anel(PALMA + 3, 0.3), anel(F + 6.5, 0)], 60);
  };
  /* uma almofada só, de contorno arredondado, do punho aos nós e sobre a base do polegar; o metal aparece em volta dela */
  um('mao', 'mao', 'borracha', almofada([[base - 16, -15, 12], [base - 15, 7, 13], [base - 25, 19, 13], [polegar.raiz[1] - 1, 21, 9], [pe + 11, 19, 8], [pe + 11, -23, 8], [pe + 28, -23, 10]]));
  /* o dorso: uma casca só, curva nos dois sentidos, com a linha dos nós e duas linhas ao longo */
  const doDorso = [
    { h: pe - 0.5, a: 8.5, b: 31, r: 8, ca: F + 18, cb: -3 }, { h: pe + 14, a: 15.5, b: 33, r: 15, ca: F + 19, cb: -3 }, { h: pe + 30, a: 18, b: 30.5, r: 18, ca: F + 19, cb: -2 }, { h: base - 22, a: 17.5, b: 27.5, r: 17, ca: F + 19.5, cb: -1.5 }, { h: base - 7, a: 14.5, b: 21, r: 14, ca: F + 21, cb: 0 }];
  um('dorso-da-mao', 'mao', 'prata', concha({ secoes: densas(doDorso), borda: 3.5, lados: 18, passos: 1, sulcos: [{ h: pe + 12, largura: 3, fundo: 1.8 }], rebaixos: [] }));
  const sd = pele(doDorso);
  um('parafusos-do-dorso', 'mao', 'preto', juntar([0.19, 0.31].map((u) => naPele(sd, u, pe + 19, 0, 1.8))));

  /* os nós: sobre cada dedo, a saída da palma com a forquilha e a guarda em cúpula que recobre o pino */
  for (const d of mao.dedos.slice(0, 4)) {
    const D = doDedo(d.raiz, d.direcao, d.normal), z = d.raiz[2];
    const fora = { indicador: [1], minimo: [-1] }[d.nome] ?? [];
    forquilha(D, 0, 7.2, fora.map((s) => s * D.w[2]), um, `${d.nome}-no`, 'mao');
    const meia = secao(10, 2.6), gomo = (t, x0, x1, hw) => meia.map(([x, w]) => [(x0 + x1) / 2 + (x * (x1 - x0)) / 2, raizes - t, z + w * hw]);
    um(`${d.nome}-guarda`, 'mao', 'prata', casca([gomo(-14, F + 12.4, F + 16, 5), gomo(-12.5, F + 12.4, F + 17.4, 6.2), gomo(-6, F + 14.4, F + 19.4, 7.4), gomo(0, F + 16.2, F + 19.2, 7), gomo(2, F + 17, F + 18.4, 5.4)], 55));
  }

  /* a base do polegar: o corpo de metal que sai da palma até a esfera da junta, com a gaxeta */
  const T = doDedo(polegar.raiz, polegar.direcao), roda = secao(14, 2.2);
  const gomo = (estacoes) => casca(estacoes.map(([t, hn, hw, a = 0, c = 0]) => roda.map(([x, z]) => T.em(a + x * hn, t, c + z * hw))), 50);
  um('base-do-polegar', 'mao', 'prata', gomo([[-27, 6, 6, 3, 0], [-20, 9.6, 9.6, 1.6], [-11, 8.6, 8.8, 0.4], [-7.4, 6.4, 7]]));
  um('gaxeta-do-polegar', 'mao', 'borracha', gomo([[-16.5, 9, 9.2, 0.9], [-15.8, 10, 10.2, 0.9], [-13.4, 9.8, 10, 0.8], [-12.7, 8.8, 9, 0.8]]));
  um('soquete-do-polegar', 'mao', 'preto', revolucao([[6.8, -10.2], [6.8, -8.2], [5, -6.6]], { centro: polegar.raiz, eixo: T.d, n: 20 }));

  for (const q of mao.dedos) dedo(q, um);
}
