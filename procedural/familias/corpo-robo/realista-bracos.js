/* realista-bracos.js — a parte dos braços do nível realista: o flange que vem do tronco, a carcaça do ombro (em `realista-bracos-ombro.js`), o braço e o antebraço em cascas de músculo mecânico,
   largas junto ao motor e finas no punho, o cotovelo em cúpula, a janela dos conectores e, em `realista-bracos-mao.js`, a mão.
   Contrato: `bracos(ficha, arranjo)` devolve `{ nome, osso, material, vertices, faces, normais }` dos ossos de `arranjo.volumes.bracos`, dos dois lados. A palma se chama `mao.E` e
   `mao.D` e tem a face de dentro plana, que é o que as medidas do pegar leem. */
import { prisma, solido } from './carcaca-solidos.js';
import { maoEsquerda } from './realista-bracos-mao.js';
import { ombro } from './realista-bracos-ombro.js';
import { densas, naPele, parafuso, pele, placa } from './realista-bracos-pele.js';
import { doisLados, gola } from './realista-partes.js';
import { BORDA, LINHA, aro, cabo, casco, chapa, circulo, concha, juntar, revolucao } from './realista-solidos.js';

/* `n` parafusos numa coroa de raio `raio` no plano perpendicular ao eixo `e`, com as cabeças viradas para `s` */
const coroa = (centro, e, s, raio, n, fase = 0, cabeca = 2.2) => juntar(Array.from({ length: n }, (_, i) => {
  const t = (2 * Math.PI * i) / n + fase, p = [...centro], eixo = [0, 0, 0];
  p[(e + 1) % 3] += raio * Math.cos(t); p[(e + 2) % 3] += raio * Math.sin(t); eixo[e] = s;
  return parafuso(p, eixo, cabeca);
}));
/* a presilha: a cinta que abraça o cabo, da superfície `de` ao ponto do cabo, com o parafuso na ponta */
const presilha = (p, eixo, s) => {
  const e = [0, 1, 2].map((i) => (i === eixo ? 1 : 0));
  return revolucao([[4.6, -3], [6.2, -2.2], [6.2, 2.2], [4.6, 3]], { centro: p, eixo: e.map((v) => v * s), n: 10 });
};

/* o berço: a seção oval que sobe do anel até a sela, no raio do motor do cotovelo; o topo acompanha `topo(z)` */
function berco({ ca, a, b, de, topo, n = 28 }) {
  const volta = Array.from({ length: n }, (_, i) => { const t = (2 * Math.PI * i) / n, c = Math.cos(t), s = Math.sin(t); return [ca + a * Math.sign(s) * Math.abs(s) ** 0.75, b * Math.sign(c) * Math.abs(c) ** 0.75]; });
  const em = (k, entra, h) => volta.map(([x, z]) => [ca + (x - ca) * k, h(z * k) - entra, z * k]);
  const aneis = [em(0.93, 0, () => de), em(1, 0, () => de + 2.5), em(1, 2.5, topo), em(0.93, 0, topo), em(0.66, 0, topo), em(0.33, 0, topo)];
  const V = aneis.flat(), F = [];
  for (let k = 0; k + 1 < aneis.length; k += 1) for (let i = 0; i < n; i += 1) { const j = (i + 1) % n, p = k * n, q = p + n; F.push([p + i, p + j, q + j], [p + i, q + j, q + i]); }
  const chao = V.push([ca, de, 0]) - 1, sela = V.push([ca, topo(0), 0]) - 1, u = (aneis.length - 1) * n;
  for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; F.push([chao, j, i], [sela, u + i, u + j]); }
  return solido(V, F, 45);
}

export function bracos(f, a) {
  const { p, folga: g, motores, mao } = a, xo = p.ladoDoOmbro;
  const abrir = motores['ombro-abrir.E'], giro = motores['braco.E'], cotovelo = motores['antebraco.E'], punho = motores['mao.E'];
  const esquerdo = [];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });

  /* ---- ombro: o flange parafusado que vem do tronco ---- */
  const inclinar = motores['ombro-inclinar.E'], doTronco = inclinar.centro[0] + inclinar.espessura / 2, face = abrir.centro[0] - abrir.diametro / 2;
  /* o flange cresce em cima e embaixo, para fechar o vão até o peito, e fica estreito em z, onde as faces do ombro passam; o espigão dele entra por dentro do aro do tronco */
  um('flange-do-ombro', 'ombro-inclinar', 'usinado', juntar(
    revolucao([[33, doTronco + 1.5], [33, doTronco + 4]], { centro: [0, p.ombro, 0], eixo: [1, 0, 0], n: 20 }),
    chapa(circulo([p.ombro, 0], 40, 20).map(([y, z]) => [y, Math.max(-31.2, Math.min(31.2, z))]), { eixo: 0, de: doTronco + 3.1, ate: face + 0.4, borda: 2 }),
  ));

  ombro(a, um);

  /* ---- braço: o volume do músculo logo abaixo do motor, mais cheio à frente, afinando até o cotovelo ---- */
  const baseDoGiro = giro.centro[1] - giro.espessura / 2, topo = baseDoGiro - g;
  const doBraco = [
    { h: p.cotovelo + 8, a: 19, b: 20, r: 19, ca: xo, cb: -3 }, { h: p.cotovelo + 40, a: 20.5, b: 22.5, r: 20, ca: xo, cb: -4 }, { h: p.cotovelo + 74, a: 26.5, b: 28.5, r: 24, ca: xo + 1, cb: -1.5 },
    { h: topo - 52, a: 32.5, b: 36, r: 29, ca: xo + 1.5, cb: 1 }, { h: topo - 24, a: 33.5, b: 37, r: 31, ca: xo + 1, cb: 1 }, { h: topo, a: 30.5, b: 32.5, r: 30, ca: xo }];
  const rebaixo = { u: 0.19, du: 0.24, h0: p.cotovelo + 46, h1: p.cotovelo + 104, fundo: 5, rampa: 2.5 };
  um('braco', 'braco', 'prata', concha({ secoes: densas(doBraco), borda: BORDA.casca, lados: 18, passos: 1, rebaixos: [rebaixo] }));
  um('gola-do-braco', 'braco', 'borracha', gola(xo, topo, giro.diametro / 2, { n: 20 }));
  const sb = pele(doBraco);
  um('rebaixo-do-braco', 'braco', 'preto', placa(sb, { u: rebaixo.u, du: 0.15, h0: rebaixo.h0 + 5, h1: rebaixo.h1 - 5, alto: -3, verso: -6.5, n: 4, k: 6 }));
  um('parafusos-do-rebaixo', 'braco', 'usinado', juntar(naPele(sb, rebaixo.u, rebaixo.h0 + 12, -3, 2), naPele(sb, rebaixo.u, rebaixo.h1 - 12, -3, 2)));

  /* ---- cubo do cotovelo, do lado de dentro: o anel parafusado e o miolo, do osso do braço ---- */
  const dentro = cotovelo.centro[0] - cotovelo.espessura / 2;
  um('cubo-do-cotovelo', 'braco', 'usinado', revolucao([[19.5, -1], [19.5, 1.6], [18.2, 2.8], [13, 2.8], [12, 0.6]], { centro: [dentro, p.cotovelo, 0], eixo: [-1, 0, 0], n: 18, anel: true }));
  um('parafusos-do-cubo', 'braco', 'preto', coroa([dentro - 2.8, p.cotovelo, 0], 0, -1, 15.8, 8, 0.4, 2));
  um('miolo-do-cotovelo', 'braco', 'usinado', revolucao([[10, -1], [10, 2.4], [8.6, 3.8], [4.4, 3.8], [3.6, 2], [2.4, 4.4]], { centro: [dentro, p.cotovelo, 0], eixo: [-1, 0, 0], n: 16 }));
  um('parafusos-do-miolo', 'braco', 'preto', coroa([dentro - 3.8, p.cotovelo, 0], 0, -1, 6.6, 3, 0.2, 1.2));

  /* o cabo grosso, com um conector sextavado em cada ponta: sai da parede do braço em cima, passa pelas presilhas e entra no miolo do motor */
  const saida = sb(0.68, p.cotovelo + 84, 0).p, alto = [Math.max(152.8 - 180 + xo, saida[0] - 1), p.cotovelo + 76, saida[2] - 1], plugue = [dentro - 4.8, p.cotovelo + 1, -10.5];
  const conector = (centro, eixo) => revolucao([[5.4, -6], [6.8, -5], [6.8, 1], [5.6, 1.6], [5.6, 4], [5, 5]], { centro, eixo, n: 8, vinco: 30 });
  um('cabo-do-cotovelo', 'braco', 'borracha', cabo([[alto[0], alto[1], alto[2]], [alto[0], p.cotovelo + 55, -31], [dentro - 5.6, p.cotovelo + 31, -31], [dentro - 5.4, p.cotovelo + 12, -20], plugue], 4.6, { lados: 6, passos: 3 }));
  um('conector-do-cubo', 'braco', 'preto', conector(plugue, [0, 0.5, -0.866]));
  um('conector-do-braco', 'braco', 'preto', conector([alto[0], alto[1] + 2, alto[2]], [0, -1, 0]));
  um('tomada-do-braco', 'braco', 'usinado', revolucao([[6, -9], [7.6, -6], [7.6, 4], [6.4, 5.5]], { centro: [alto[0] + 1.5, alto[1] + 10, alto[2]], eixo: [-0.35, -1, 0], n: 10 }));
  um('presilha-de-cima', 'braco', 'usinado', juntar(presilha([alto[0], p.cotovelo + 55, -31], 1, -1), prisma(2, casco([...circulo([alto[0] + 1, p.cotovelo + 55], 3, 6), ...circulo([saida[0] + 3, p.cotovelo + 55], 3, 6)]), -28, -24)));
  um('presilha-de-baixo', 'braco', 'usinado', juntar(presilha([dentro - 5.3, p.cotovelo + 19, -25], 1, -1), prisma(0, casco([...circulo([p.cotovelo + 19, -25], 3.4, 6), ...circulo([p.cotovelo + 26, -18], 3.4, 6)]), dentro - 4, dentro + 0.5), parafuso([dentro - 4, p.cotovelo + 26, -18], [-1, 0, 0], 1.7)));

  /* a face de fora, que leva o antebraço: uma cápsula abaulada, sem chapa plana */
  const porFora = cotovelo.centro[0] + cotovelo.espessura / 2 + g;
  const capsula = [[-58, 3, 13], [-48, 4.6, 22], [-30, 6, 26], [-10, 7, 30], [4, 7, 31.5], [20, 6, 26], [31, 4, 13]].map(([h, meio, largo]) => ({ h: p.cotovelo + h, a: meio, b: largo, r: meio, ca: porFora + meio }));
  um('face-do-cotovelo', 'antebraco', 'prata', concha({ secoes: capsula, borda: 2.6, lados: 22, passos: 1 }));
  um('aro-do-cotovelo', 'antebraco', 'usinado', aro({ centro: [porFora + 13.4, p.cotovelo, 0], eixo: [1, 0, 0], raio: 23, dentro: 15.5, largura: 3.6, borda: 1.2, n: 20 }));
  um('parafusos-do-motor', 'antebraco', 'preto', coroa([porFora + 15.2, p.cotovelo, 0], 0, 1, 19.3, 6, 0.4, 2));
  um('cubo-de-fora', 'antebraco', 'usinado', revolucao([[10, -3], [10, 2], [8.4, 3.4], [3.8, 3.4], [3, 1.6]], { centro: [porFora + 13.2, p.cotovelo, 0], eixo: [1, 0, 0], n: 16 }));
  um('parafusos-da-face', 'antebraco', 'preto', juntar(parafuso([porFora + 11.8, p.cotovelo - 40, 0], [1, 0, 0], 2.2)));

  /* ---- antebraço: o berço sob o motor, o anel preto de dois gomos, o músculo com a janela dos conectores e o punho ---- */
  const anel = p.cotovelo - cotovelo.diametro / 2 - g - 3;
  um('anel-do-antebraco', 'antebraco', 'preto', revolucao([[29.5, -28], [31, -26], [31, -14], [27.5, -12.3], [31, -10.6], [31, -2], [29.5, 0]], { centro: [xo, anel, 0], eixo: [0, 1, 0], n: 20 }));
  um('berco-do-cotovelo', 'antebraco', 'prata', berco({ ca: xo + 3, a: 24.5, b: 26, de: anel - 1.5, n: 20, topo: (z) => p.cotovelo - Math.sqrt(36 ** 2 - z ** 2) }));
  um('parafusos-do-anel', 'antebraco', 'usinado', juntar(Array.from({ length: 6 }, (_, i) => {
    const t = (2 * Math.PI * i) / 6 + 0.15, c = Math.cos(t), s = Math.sin(t);
    return parafuso([xo + 31 * c, anel - 6, 31 * s], [c, 0, s], 1.7, 6);
  })));
  const altoDoPunho = punho.centro[1] + punho.espessura / 2, cima = anel - 27;
  const doAntebraco = [
    { h: altoDoPunho + 2, a: 21.5, b: 21.5, r: 21, ca: xo }, { h: altoDoPunho + 30, a: 23, b: 24, r: 21, ca: xo }, { h: cima - 54, a: 28.8, b: 31.5, r: 25, ca: xo + 1.2, cb: 1 }, { h: cima - 24, a: 30.6, b: 34, r: 28, ca: xo + 1.2, cb: 1 }, { h: cima, a: 29, b: 30, r: 28, ca: xo }];
  const vao = { u: 0.14, du: 0.3, h0: altoDoPunho + 30, h1: altoDoPunho + 100, fundo: 11, rampa: 2 };
  um('antebraco', 'antebraco', 'prata', concha({ secoes: densas(doAntebraco), borda: BORDA.casca, lados: 18, passos: 1, sulcos: [{ h: altoDoPunho + 18, ...LINHA }], rebaixos: [vao] }));
  const sa = pele(doAntebraco), chao = -vao.fundo;
  um('fundo-do-vao', 'antebraco', 'preto', placa(sa, { u: vao.u, du: 0.2, h0: vao.h0 + 2.5, h1: vao.h1 - 2.5, alto: chao + 3, verso: chao - 2, redondo: 0.25, n: 4, k: 4 }));
  /* os dois conectores, cada um com a porca serrilhada, a capa e o cabo que sobe para dentro da parede */
  for (const [i, u] of [[1, vao.u - 0.035], [2, vao.u + 0.035]]) {
    const em = (h, d = chao + 5) => sa(u, h, d).p, base = em(vao.h0 + 7), sobe = (h) => [base[0], h, base[2]];
    um(`conector-${i}`, 'antebraco', 'usinado', revolucao([[3.6, -5], [3.6, 3], [4.4, 3.6], [4.4, 7], [3.2, 7.6], [3.2, 9], [4.4, 9.6], [4.4, 14]], { centro: sobe(vao.h0 + 10 + i), eixo: [0, 1, 0], n: 8, vinco: 30 }));
    um(`capa-${i}`, 'antebraco', 'borracha', revolucao([[3.9, 0], [3.9, 8], [2.6, 13]], { centro: sobe(vao.h0 + 23 + i), eixo: [0, 1, 0], n: 10 }));
    um(`cabo-${i}`, 'antebraco', 'borracha', cabo([sobe(vao.h0 + 34 + i), em(vao.h0 + 45, chao + 6), em(vao.h1 - 12, chao + 4), em(vao.h1 - 1, chao - 4)], 2.3, { lados: 6, passos: 3 }));
  }
  um('berco-dos-conectores', 'antebraco', 'usinado', placa(sa, { u: vao.u, du: 0.15, h0: vao.h0 + 14, h1: vao.h0 + 20, alto: chao + 3, verso: chao, redondo: 0.2, n: 4, k: 3 }));
  um('parafusos-do-vao', 'antebraco', 'preto', juntar([0.98, 0.3].flatMap((u) => [vao.h0 + 4, vao.h1 - 4].map((h) => naPele(sa, u, h, 0, 2)))));
  um('manga-do-punho', 'antebraco', 'usinado', revolucao([[22.5, -8.5], [25, -6.5], [25, 6.5], [22.5, 8.5]], { centro: [xo, punho.centro[1] - 2, 0], eixo: [0, 1, 0], n: 22, anel: true }));
  um('aro-do-punho', 'antebraco', 'usinado', aro({ centro: [xo, altoDoPunho + 0.5, 0], eixo: [0, 1, 0], raio: 23.4, dentro: 19, largura: 5, borda: 1.5, n: 20 }));

  maoEsquerda(a, um);
  return doisLados(esquerdo);
}
