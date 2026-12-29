/* realista-bracos-mao.js — a mão do nível realista: a palma de borracha em almofadas sobre o chassi de metal, o dorso curvo parafusado, a base do polegar presa à palma e os dedos de
   falanges de prata em forquilha, com pino em cada junta, almofada do lado da palma e ponta emborrachada. Lado esquerdo; a face da palma é o plano x = `mao.face`. */
import { cruz, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { casca, secao } from './carcaca-solidos.js';
import { densas, naPele, parafuso, pele, placa } from './realista-bracos-pele.js';
import { BORDA, aro, casco, chapa, circulo, concha, juntar, revolucao } from './realista-solidos.js';

/* o referencial de um dedo: `n` para o dorso, `d` ao longo, `w` o eixo da dobra */
function doDedo(raiz, direcao) {
  const d = unitario(direcao), w = unitario(cruz(d, [-1, 0, 0])), n = cruz(d, w);
  return { n, d, w, em: (a, t, c) => [0, 1, 2].map((e) => raiz[e] + n[e] * a + d[e] * t + w[e] * c) };
}
const GOMO = secao(8, 3), ALMOFADA = secao(6, 3);
/* a casca ao longo do dedo: estações `[t, meia altura, meia largura, desvio para o dorso]` */
const gomo = (F, estacoes, lados = GOMO) => casca(estacoes.map(([t, hn, hw, a = 0]) => lados.map(([x, z]) => F.em(a + x * hn, t, z * hw))), 50);
/* a lingueta ou a face da forquilha: redonda no eixo (t = `no`), indo até `ate`, entre `w0` e `w1` */
function orelha(F, no, ate, raio, w0, w1) {
  const s = Math.sign(ate - no), pontos = [[raio, ate], ...Array.from({ length: 4 }, (_, i) => { const g = (Math.PI * i) / 3; return [raio * Math.cos(g), no - s * raio * Math.sin(g)]; }), [-raio, ate]];
  return casca([w0, w1].map((c) => pontos.map(([a, t]) => F.em(a, t, c))), 35);
}
/* as duas faces da forquilha no eixo em `no`, vindas de `ate`, e o pino nos lados `fora`, que são os que se veem */
function forquilha(F, no, ate, hw, fora, um, nome, osso, raio = 3.7) {
  um(`${nome}-forquilha`, osso, 'prata', juntar([-1, 1].map((s) => orelha(F, no, ate, raio, s * 4.45, s * hw))));
  if (fora.length) um(`${nome}-pinos`, osso, 'preto', juntar(fora.map((s) => parafuso(F.em(0, no, s * hw), vezes(F.w, s), 2.6, 8))));
}

function dedo(d, um, mao) {
  const polegar = d.nome === 'polegar';
  let anda = 0;
  const fora = { indicador: [-1], minimo: [1], polegar: [-1, 1] }[d.nome] ?? [];
  d.falanges.forEach((c, i) => {
    const nome = `${d.nome}-${i + 1}`, ultima = i === d.falanges.length - 1;
    const hw = (polegar ? 7.4 : 6.9) - i * 0.2, hn = (polegar ? 7 : 6.8) - i * 0.25, sobe = 0.9;
    const F = doDedo(d.raiz.map((v, e) => v + d.direcao[e] * anda), d.direcao);
    /* onde começa a ponta de borracha e onde o corpo de metal acaba, antes da junta seguinte */
    const bota = Math.max(8, c - 13), fim = ultima ? bota : c - 5.4;
    um(nome, nome, 'prata', gomo(F, [[4.7, hn * 0.8, hw * 0.86, sobe], [5.9, hn, hw, sobe], [fim - 1.2, hn * 0.96, hw * 0.97, sobe], [fim, hn * 0.78, hw * 0.82, sobe]]));
    /* a lingueta de metal que entra na forquilha do mesmo dedo: o dedo fica cheio, e a junta lê pelas duas fendas e pelo pino */
    if (!ultima) um(`${nome}-lingueta`, nome, 'prata', orelha(F, c, c - 6.8, 3.1, -2.9, 2.9));
    if (ultima) um(`${nome}-ponta`, nome, 'borracha', gomo(F, [[bota - 0.4, hn + 0.8, hw * 0.96, 0.3], [c - 3.6, hn * 0.96, hw * 0.9, -0.4], [c - 0.4, hn * 0.46, hw * 0.44, -0.9]]));
    else um(`${nome}-almofada`, nome, 'borracha', gomo(F, [[7, 1.3, hw * 0.6, -hn + 1], [8.2, 2.1, hw * 0.8, -hn + 0.7], [fim - 1, 2.1, hw * 0.74, -hn + 0.7], [fim + 0.2, 1.3, hw * 0.55, -hn + 1]], ALMOFADA));
    /* a forquilha da junta de baixo sai da raiz deste gomo, que roda nela */
    if (polegar && !i) forquilha(F, 0, 9.5, 6.4, fora, um, `${nome}-junta`, nome, 3.2);
    else forquilha(F, 0, 9.5, hw - 0.05, fora, um, `${nome}-junta`, nome);
    anda += c;
  });
  /* o eixo da raiz é da mão: a lingueta sai da palma */
  um(`${d.nome}-raiz`, mao, 'preto', orelha(doDedo(d.raiz, d.direcao), 0, -10, 2, -2.9, 2.9));
}

/** As peças da mão esquerda; `um(nome, osso, material, malha)` recebe cada uma. */
export function maoEsquerda(a, um) {
  const { p, folga: g, motores, mao } = a, xo = p.ladoDoOmbro, punho = motores['mao.E'], F = mao.face;
  const base = punho.centro[1] - punho.espessura / 2 - g, pe = mao.dedos[0].raiz[1] + 7;

  um('pescoco-da-mao', 'mao', 'preto', revolucao([[18.5, -5], [18.5, -1], [17, 0]], { centro: [xo, base, 0], eixo: [0, 1, 0], n: 32 }));
  um('transicao-do-punho', 'mao', 'prata', concha({ secoes: [{ h: base - 17, a: 10, b: 19, r: 9, ca: F + 21, cb: 0.5 }, { h: base - 4.5, a: 17, b: 17, r: 17, ca: xo - 1 }], borda: 1.5, lados: 24, passos: 1 }));
  um('parafusos-do-punho', 'mao', 'prata', juntar(Array.from({ length: 8 }, (_, i) => {
    const t = (2 * Math.PI * i) / 8 + 0.2;
    return parafuso([xo + 18.5 * Math.cos(t), base - 3, 18.5 * Math.sin(t)], [Math.cos(t), 0, Math.sin(t)], 1.4, 6);
  })));

  /* o chassi de metal, que aparece como borda em volta das almofadas */
  const redondo = (cantos) => casco(cantos.flatMap(([y, z, r]) => circulo([y, z], r, 6)));
  um('chassi-da-mao', 'mao', 'prata', chapa(redondo([[base - 8, -19, 7], [base - 8, 20, 7], [base - 25, -27, 6], [base - 24, 26, 6], [pe + 5, -27, 5], [pe + 5, 28, 5]]), { eixo: 0, de: F + 4.5, ate: F + 17, borda: 3.5 }));
  /* a palma: o coxim do punho, a base do polegar e três barras de pega, todos com a face no mesmo plano */
  const almofada = (cantos) => {
    const c = redondo(cantos), m = [0, 1].map((e) => c.reduce((s, q) => s + q[e] / c.length, 0));
    const anel = (x, entra) => c.map((q) => { const l = Math.hypot(q[0] - m[0], q[1] - m[1]); return [x, q[0] - ((q[0] - m[0]) / l) * entra, q[1] - ((q[1] - m[1]) / l) * entra]; });
    return casca([anel(F, 1.3), anel(F + 1.4, 0), anel(F + 6, 0)], 30);
  };
  const altoDasBarras = base - 30, passo = (altoDasBarras - pe) / 3;
  um('mao', 'mao', 'borracha', juntar(
    almofada([[base - 9, -19, 5], [base - 9, 7, 5], [altoDasBarras + 5, -24, 4], [altoDasBarras + 5, 9, 4]]),
    almofada([[base - 9, 15, 5], [base - 16, 24, 5], [base - 31, 24, 5], [altoDasBarras - 3, 16, 4]]),
    ...[0, 1, 2].map((i) => almofada([-22.5, i ? 26 : 9].flatMap((z) => [[pe + passo * i + 3, z, 2.8], [pe + passo * (i + 1) - 1, z, 2.8]]))),
  ));
  um('parafusos-da-palma', 'mao', 'preto', juntar([[base - 21, -28], [pe + 9, -28.5]].map(([y, z]) => parafuso([F + 4.6, y, z], [-1, 0, 0], 1.8, 6))));

  /* o dorso curvo, com a tampa e os parafusos */
  const doDorso = [
    { h: pe - 0.5, a: 9, b: 31, r: 9, ca: F + 19, cb: 0.5 }, { h: pe + 14, a: 14.5, b: 33.5, r: 14, ca: F + 19, cb: 0.5 }, { h: base - 24, a: 15, b: 29, r: 14.5, ca: F + 19, cb: 0.5 }, { h: base - 5, a: 11, b: 21, r: 11, ca: F + 20, cb: 0.5 }];
  um('dorso-da-mao', 'mao', 'prata', concha({ secoes: densas(doDorso), borda: BORDA.casca, lados: 18, passos: 1 }));
  const sd = pele(doDorso);
  um('junta-do-dorso', 'mao', 'preto', placa(sd, { u: 0.25, du: 0.232, h0: pe + 9, h1: base - 10, alto: 0.6 }));
  um('tampa-do-dorso', 'mao', 'prata', placa(sd, { u: 0.25, du: 0.22, h0: pe + 10, h1: base - 11, alto: 1.8 }));
  um('parafusos-do-dorso', 'mao', 'preto', juntar([[0.18, pe + 16], [0.32, pe + 16], [0.195, base - 18], [0.305, base - 18]].map(([u, h]) => naPele(sd, u, h, 1.8, 2))));

  /* a base do polegar: o corpo de metal que sai da palma, a gaxeta e o aro */
  const d = mao.dedos.at(-1), T = doDedo(d.raiz, d.direcao), roda = secao(14, 2.2);
  um('base-do-polegar', 'mao', 'prata', gomo(T, [[-24, 5, 5.5, 2], [-20, 8, 7.4, 1.4], [-12, 8, 7.6, 0.6], [-8.6, 5.6, 6.6]], roda));
  um('gaxeta-do-polegar', 'mao', 'preto', gomo(T, [[-17.6, 8, 7.4, 1], [-17, 8.9, 8.3, 1], [-14.4, 8.8, 8.2, 0.9], [-13.8, 7.8, 7.4, 0.9]], roda));
  um('aro-do-polegar', 'mao', 'preto', aro({ centro: T.em(0, -9, 0), eixo: T.d, raio: 6.8, dentro: 3, largura: 2.4, n: 20 }));

  for (const q of mao.dedos) dedo(q, um, 'mao');
}
