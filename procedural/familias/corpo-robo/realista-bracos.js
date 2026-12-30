/* realista-bracos.js — a parte dos braços do nível realista: o flange que fecha o vão até o peito, o ombro arredondado em garfo, o braço com rebaixo preto e cabo grosso com conector nas duas pontas, o cotovelo,
   o antebraço com o berço que abraça o motor e a abertura dos conectores e, em `realista-bracos-mao.js`, a mão.
   Contrato: `bracos(ficha, arranjo)` devolve `{ nome, osso, material, vertices, faces, normais }` dos ossos de `arranjo.volumes.bracos`, dos dois lados. A palma se chama `mao.E` e
   `mao.D` e tem a face de dentro plana em `arranjo.mao.face`, que é o que as medidas do pegar leem. */
import { casca, faixa, prisma } from './carcaca-solidos.js';
import { maoEsquerda } from './realista-bracos-mao.js';
import { densas, naPele, parafuso, pele, placa } from './realista-bracos-pele.js';
import { doisLados, gola } from './realista-partes.js';
import { BORDA, LINHA, aro, cabo, casco, chapa, circulo, concha, juntar, rente, revolucao } from './realista-solidos.js';

const fita = (centro, eixo, raio, dentro, meia) => aro({ centro, eixo, raio, dentro, largura: 2 * meia, borda: meia * 0.6, n: 26 });
const rad = (g) => (g * Math.PI) / 180;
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

export function bracos(f, a) {
  const { p, folga: g, motores, mao } = a, xo = p.ladoDoOmbro;
  const abrir = motores['ombro-abrir.E'], giro = motores['braco.E'], cotovelo = motores['antebraco.E'], punho = motores['mao.E'];
  const esquerdo = [];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });

  /* ---- ombro: o flange parafusado que vem do tronco ---- */
  const inclinar = motores['ombro-inclinar.E'], doTronco = inclinar.centro[0] + inclinar.espessura / 2, face = abrir.centro[0] - abrir.diametro / 2;
  /* o flange cresce em cima e embaixo, para fechar o vão até o peito, e fica estreito em z, onde as faces do ombro passam; o espigão dele entra por dentro do aro do tronco */
  um('flange-do-ombro', 'ombro-inclinar', 'preto', juntar(
    revolucao([[33, doTronco + 1.5], [33, doTronco + 4]], { centro: [0, p.ombro, 0], eixo: [1, 0, 0], n: 20 }),
    chapa(circulo([p.ombro, 0], 40, 20).map(([y, z]) => [y, Math.max(-31.2, Math.min(31.2, z))]), { eixo: 0, de: doTronco + 3.1, ate: face + 0.4, borda: 2 }),
  ));

  /* o garfo: as duas faces sobre o motor de abrir e a ponte por fora e por cima, com o mesmo raio de borda, num volume contínuo */
  const R = abrir.diametro / 2 + g, meiaZ = abrir.espessura / 2 + g, fora = R + 8, B = 12, meia = meiaZ + 9;
  const arco = (raio, z) => Array.from({ length: 13 }, (_, i) => { const t = rad(-78 + (186 * i) / 12); return [xo + raio * Math.cos(t), p.ombro + raio * Math.sin(t), z]; });
  const borda = [0, 1, 2, 3].map((i) => { const t = rad(30 * i); return { z: meia - B * (1 - Math.sin(t)), r: fora - B * (1 - Math.cos(t)) }; });
  const secoes = [...borda.slice().reverse().map((q) => ({ z: -q.z, r: q.r })), ...borda];
  um('ponte-do-ombro', 'ombro-abrir', 'prata', faixa(secoes.map((q) => arco(q.r - 0.15, q.z)), secoes.map((q) => arco(R, q.z)), 50));
  const dentroDoOmbro = face - 0.4, baixo = giro.centro[1] + 3;
  const perfilDaFace = casco([...circulo([xo, p.ombro], fora, 32).map(([x, y]) => [Math.max(dentroDoOmbro, x), y]), [xo - 31, baixo + 9], [xo - 18, baixo - 3], [xo + 19, baixo - 3], [xo + 33, baixo + 9]]);
  um('faces-do-ombro', 'ombro-abrir', 'prata', juntar([-1, 1].map((s) => casca([[meiaZ, 0], [meia - 7, 0.6], [meia - 2.6, 3.6], [meia, 8.5]].map(([z, entra]) => perfilDaFace.map(([x, y]) => { const dx = x - xo, dy = y - p.ombro, l = Math.hypot(dx, dy); return [x < dentroDoOmbro + 1e-6 ? x : x - (dx / l) * entra, y - (dy / l) * entra, s * z]; })), 50))));
  const naPonte = (t, z, d) => [xo + (fora + d) * Math.cos(rad(t)), p.ombro + (fora + d) * Math.sin(rad(t)), z];
  const porta = (d) => [-19, -16, 16, 19].map((z) => [-24, -12, 0, 12, 24].map((t) => naPonte(t, z, Math.abs(z) > 17 ? d - 0.8 : d)));
  um('portinhola-do-ombro', 'ombro-abrir', 'prata', faixa(porta(1.2), porta(-1.5), 50));
  um('parafusos-da-portinhola', 'ombro-abrir', 'preto', juntar([-18, 18].flatMap((t) => [-12, 12].map((z) => parafuso(naPonte(t, z, 1.2), [Math.cos(rad(t)), Math.sin(rad(t)), 0], 1.9)))));
  /* a tampa: o anel com a coroa de parafusos, a gaxeta e o miolo de doze lados com a trava atravessada */
  for (const s of [-1, 1]) {
    const L = s < 0 ? 'atras' : 'frente', em = (h) => [xo, p.ombro, s * (meia + h)];
    um(`anel-da-tampa-${L}`, 'ombro-abrir', 'prata', revolucao([[32, -3], [32, 0.8], [30.4, 2.4]], { centro: em(0), eixo: [0, 0, s], n: 32 }));
    um(`coroa-da-tampa-${L}`, 'ombro-abrir', 'preto', coroa(em(2.4), 2, s, 26.5, 6, Math.PI / 6, 2.6));
    um(`gaxeta-da-tampa-${L}`, 'ombro-abrir', 'preto', revolucao([[21.5, 0], [21.5, 2.5], [20.8, 3]], { centro: em(0), eixo: [0, 0, s], n: 24 }));
    um(`miolo-da-tampa-${L}`, 'ombro-abrir', 'prata', revolucao([[19, 0], [19, 3.6], [16.5, 5.2], [9, 5.2], [8, 3.8]], { centro: em(0), eixo: [0, 0, s], n: 12, vinco: 25 }));
    um(`trava-da-tampa-${L}`, 'ombro-abrir', 'preto', prisma(2, casco([...circulo([xo - 8, p.ombro - 8], 2.4, 6), ...circulo([xo + 8, p.ombro + 8], 2.4, 6)]), s * (meia + 2), s * (meia + 4.8)));
  }

  /* o colar sobre o motor de girar, que deixa uma faixa preta à vista embaixo */
  const baseDoGiro = giro.centro[1] - giro.espessura / 2;
  const doColar = [{ h: baseDoGiro + 3.5, a: 34, b: 34.5, r: 34, ca: xo }, { h: giro.centro[1], a: 37, b: 38, r: 37, ca: xo }, { h: giro.centro[1] + 13.6, a: 36, b: 38, r: 36, ca: xo }];
  um('colar-do-braco', 'ombro-abrir', 'prata', concha({ secoes: doColar, borda: 3, lados: 20, passos: 1 }));
  const sc = pele(doColar);
  um('parafusos-do-colar', 'ombro-abrir', 'preto', juntar([0, 0.17, 0.33, 0.5, 0.67, 0.83].map((u) => naPele(sc, u, baseDoGiro + 10, 0.1, 2))));

  /* ---- braço: cheio em cima e fino antes do cotovelo, com o rebaixo preto embutido logo acima dele ---- */
  const topo = baseDoGiro - g;
  const doBraco = [
    { h: p.cotovelo + 8, a: 20, b: 21, r: 19, ca: xo, cb: -3 }, { h: p.cotovelo + 38, a: 21.5, b: 23, r: 20, ca: xo, cb: -4 }, { h: p.cotovelo + 72, a: 26, b: 27, r: 21, ca: xo + 1, cb: -3 },
    { h: topo - 48, a: 31.5, b: 33, r: 25, ca: xo + 1 }, { h: topo - 20, a: 32.5, b: 34.5, r: 28, ca: xo }, { h: topo, a: 31, b: 33, r: 29, ca: xo }];
  const rebaixo = { u: 0.19, du: 0.24, h0: p.cotovelo + 46, h1: p.cotovelo + 108, fundo: 5, rampa: 2.5 };
  um('braco', 'braco', 'prata', concha({ secoes: densas(doBraco), borda: BORDA.casca, lados: 16, passos: 1, rebaixos: [rebaixo] }));
  um('gola-do-braco', 'braco', 'preto', gola(xo, topo, giro.diametro / 2));
  const sb = pele(doBraco);
  um('rebaixo-do-braco', 'braco', 'preto', placa(sb, { u: rebaixo.u, du: 0.15, h0: rebaixo.h0 + 5, h1: rebaixo.h1 - 5, alto: -3, verso: -6.5 }));
  um('parafusos-do-rebaixo', 'braco', 'prata', juntar(naPele(sb, rebaixo.u, rebaixo.h0 + 12, -3, 2), naPele(sb, rebaixo.u, rebaixo.h1 - 12, -3, 2)));
  um('tampa-do-braco', 'braco', 'prata', placa(sb, { u: 0.96, du: 0.17, h0: p.cotovelo + 68, h1: topo - 24, alto: 1.3 }));
  um('parafusos-do-braco', 'braco', 'preto', juntar(naPele(sb, 0.96, p.cotovelo + 77, 1.3), naPele(sb, 0.96, topo - 33, 1.3), ...[0.07, 0.38, 0.62].map((u) => naPele(sb, u, topo - 8, 0, 2.2))));

  /* ---- cubo do cotovelo, do lado de dentro: o anel parafusado e o miolo, do osso do braço ---- */
  const dentro = cotovelo.centro[0] - cotovelo.espessura / 2;
  um('cubo-do-cotovelo', 'braco', 'prata', revolucao([[19.5, -1], [19.5, 1.6], [18.2, 2.8], [13, 2.8], [12, 0.6]], { centro: [dentro, p.cotovelo, 0], eixo: [-1, 0, 0], n: 24, anel: true }));
  um('parafusos-do-cubo', 'braco', 'preto', coroa([dentro - 2.8, p.cotovelo, 0], 0, -1, 15.8, 8, 0.4, 2));
  um('miolo-do-cotovelo', 'braco', 'prata', revolucao([[10, -1], [10, 2.4], [8.6, 3.8], [4.4, 3.8], [3.6, 2], [2.4, 4.4]], { centro: [dentro, p.cotovelo, 0], eixo: [-1, 0, 0], n: 16 }));
  um('parafusos-do-miolo', 'braco', 'preto', coroa([dentro - 3.8, p.cotovelo, 0], 0, -1, 6.6, 3, 0.2, 1.2));

  /* o cabo grosso, com um conector sextavado em cada ponta: sai da parede do braço em cima, passa pelas presilhas e entra no miolo do motor */
  const saida = sb(0.68, p.cotovelo + 84, 0).p, alto = [Math.max(152.8 - 180 + xo, saida[0] - 1), p.cotovelo + 76, saida[2] - 1], plugue = [dentro - 4.8, p.cotovelo + 1, -10.5];
  const conector = (centro, eixo) => revolucao([[5.4, -6], [6.8, -5], [6.8, 1], [5.6, 1.6], [5.6, 4], [5, 5]], { centro, eixo, n: 8, vinco: 30 });
  um('cabo-do-cotovelo', 'braco', 'borracha', cabo([[alto[0], alto[1], alto[2]], [alto[0], p.cotovelo + 55, -31], [dentro - 5.6, p.cotovelo + 31, -31], [dentro - 5.4, p.cotovelo + 12, -20], plugue], 4.6, { lados: 8, passos: 3 }));
  um('conector-do-cubo', 'braco', 'preto', conector(plugue, [0, 0.5, -0.866]));
  um('conector-do-braco', 'braco', 'preto', conector([alto[0], alto[1] + 2, alto[2]], [0, -1, 0]));
  um('tomada-do-braco', 'braco', 'prata', revolucao([[6, -9], [7.6, -6], [7.6, 4], [6.4, 5.5]], { centro: [alto[0] + 1.5, alto[1] + 10, alto[2]], eixo: [-0.35, -1, 0], n: 10 }));
  um('presilha-de-cima', 'braco', 'prata', juntar(presilha([alto[0], p.cotovelo + 55, -31], 1, -1), prisma(2, casco([...circulo([alto[0] + 1, p.cotovelo + 55], 3, 6), ...circulo([saida[0] + 3, p.cotovelo + 55], 3, 6)]), -28, -24)));
  um('presilha-de-baixo', 'braco', 'prata', juntar(presilha([dentro - 5.3, p.cotovelo + 19, -25], 1, -1), prisma(0, casco([...circulo([p.cotovelo + 19, -25], 3.4, 6), ...circulo([p.cotovelo + 26, -18], 3.4, 6)]), dentro - 4, dentro + 0.5), parafuso([dentro - 4, p.cotovelo + 26, -18], [-1, 0, 0], 1.7)));

  /* a face de fora, que leva o antebraço */
  const porFora = cotovelo.centro[0] + cotovelo.espessura / 2 + g;
  um('face-do-cotovelo', 'antebraco', 'prata', chapa(casco([...circulo([p.cotovelo, 0], 30, 28), [p.cotovelo - 54, -23], [p.cotovelo - 54, 23]]), { eixo: 0, de: porFora, ate: porFora + 9, borda: 4.5 }));
  um('aro-do-cotovelo', 'antebraco', 'prata', aro({ centro: [porFora + 10, p.cotovelo, 0], eixo: [1, 0, 0], raio: 27, dentro: 19, largura: 4, borda: 1.2, n: 24 }));
  um('parafusos-do-motor', 'antebraco', 'preto', coroa([porFora + 12, p.cotovelo, 0], 0, 1, 23, 8, 0.4, 2.3));
  um('tampa-do-cotovelo', 'antebraco', 'preto', rente({ centro: [porFora + 9.2, p.cotovelo, 0], eixo: [1, 0, 0], raio: 19.5, n: 24 }));
  um('cubo-de-fora', 'antebraco', 'prata', revolucao([[9, -1], [9, 3], [7.4, 4.4], [3.6, 4.4], [3, 2.6]], { centro: [porFora + 10.4, p.cotovelo, 0], eixo: [1, 0, 0], n: 20 }));
  um('parafusos-do-cubo-de-fora', 'antebraco', 'prata', coroa([porFora + 10.9, p.cotovelo, 0], 0, 1, 14, 4, 0.8, 2));
  um('parafusos-da-face', 'antebraco', 'preto', juntar([[-33, -15], [-33, 15], [-47, -14], [-47, 14]].map(([y, z]) => parafuso([porFora + 9, p.cotovelo + y, z], [1, 0, 0], 2.2))));

  /* ---- antebraço: o anel preto de dois gomos, o cone com a abertura dos conectores e o punho ---- */
  const anel = p.cotovelo - cotovelo.diametro / 2 - g - 3;
  um('anel-do-antebraco', 'antebraco', 'preto', revolucao([[29.5, -28], [31, -26], [31, -14], [27.5, -12.3], [31, -10.6], [31, -2], [29.5, 0]], { centro: [xo, anel, 0], eixo: [0, 1, 0], n: 28 }));
  const berco = (raio) => Array.from({ length: 9 }, (_, i) => { const z = -25 + (50 * i) / 8; return [p.cotovelo - Math.sqrt(raio ** 2 - z ** 2), z]; });
  um('berco-do-cotovelo', 'antebraco', 'prata', chapa([...berco(36), [anel - 1, 26], [anel - 1, -26]], { eixo: 0, de: xo - 21, ate: porFora + 3, borda: 3 }));
  um('parafusos-do-berco', 'antebraco', 'preto', juntar([-19, 19].map((z) => parafuso([porFora + 3, anel + 7, z], [1, 0, 0], 2))));
  um('parafusos-do-anel', 'antebraco', 'prata', juntar(Array.from({ length: 7 }, (_, i) => {
    const t = (2 * Math.PI * i) / 7 + 0.15, c = Math.cos(t), s = Math.sin(t);
    return parafuso([xo + 31 * c, anel - 6, 31 * s], [c, 0, s], 1.7, 6);
  })));
  const altoDoPunho = punho.centro[1] + punho.espessura / 2, cima = anel - 27;
  const doAntebraco = [
    { h: altoDoPunho + 2, a: 23, b: 23, r: 22.5, ca: xo }, { h: altoDoPunho + 34, a: 25.5, b: 26.5, r: 22, ca: xo }, { h: cima - 40, a: 30, b: 31.5, r: 23, ca: xo + 1, cb: 1 }, { h: cima, a: 29, b: 30, r: 27, ca: xo }];
  const vao = { u: 0.14, du: 0.31, h0: altoDoPunho + 30, h1: altoDoPunho + 100, fundo: 11, rampa: 2 };
  um('antebraco', 'antebraco', 'prata', concha({ secoes: densas(doAntebraco), borda: BORDA.casca, lados: 16, passos: 1, sulcos: [{ h: altoDoPunho + 18, ...LINHA }], rebaixos: [vao] }));
  const sa = pele(doAntebraco), chao = -vao.fundo;
  um('fundo-do-vao', 'antebraco', 'preto', placa(sa, { u: vao.u, du: 0.2, h0: vao.h0 + 2.5, h1: vao.h1 - 2.5, alto: chao + 3, verso: chao - 2, redondo: 0.25 }));
  /* os dois conectores, cada um com a porca serrilhada, a capa e o cabo que sobe para dentro da parede */
  for (const [i, u] of [[1, vao.u - 0.035], [2, vao.u + 0.035]]) {
    const em = (h, d = chao + 5) => sa(u, h, d).p, base = em(vao.h0 + 7), sobe = (h) => [base[0], h, base[2]];
    um(`conector-${i}`, 'antebraco', 'prata', revolucao([[3.6, -5], [3.6, 3], [4.4, 3.6], [4.4, 7], [3.2, 7.6], [3.2, 9], [4.4, 9.6], [4.4, 14]], { centro: sobe(vao.h0 + 10 + i), eixo: [0, 1, 0], n: 8, vinco: 30 }));
    um(`capa-${i}`, 'antebraco', 'borracha', revolucao([[3.9, 0], [3.9, 8], [2.6, 13]], { centro: sobe(vao.h0 + 23 + i), eixo: [0, 1, 0], n: 10 }));
    um(`cabo-${i}`, 'antebraco', 'borracha', cabo([sobe(vao.h0 + 34 + i), em(vao.h0 + 45, chao + 6), em(vao.h1 - 12, chao + 4), em(vao.h1 - 1, chao - 4)], 2.3, { lados: 6, passos: 3 }));
  }
  um('berco-dos-conectores', 'antebraco', 'prata', placa(sa, { u: vao.u, du: 0.15, h0: vao.h0 + 14, h1: vao.h0 + 20, alto: chao + 3, verso: chao, redondo: 0.2, n: 4, k: 3 }));
  um('parafusos-do-vao', 'antebraco', 'preto', juntar([0.98, 0.3].flatMap((u) => [vao.h0 + 4, vao.h1 - 4].map((h) => naPele(sa, u, h, 0, 2)))));
  um('tampa-do-antebraco', 'antebraco', 'prata', placa(sa, { u: 0.55, du: 0.2, h0: altoDoPunho + 36, h1: cima - 14, alto: 1.4 }));
  um('grade-do-antebraco', 'antebraco', 'preto', juntar([0, 1].map((i) => placa(sa, { u: 0.55, du: 0.1, h0: altoDoPunho + 56 + i * 17, h1: altoDoPunho + 63 + i * 17, alto: 2.2, verso: 0, redondo: 0.25, n: 4, k: 3 }))));
  um('parafusos-do-antebraco', 'antebraco', 'preto', juntar(naPele(sa, 0.55, altoDoPunho + 43, 1.4, 2), naPele(sa, 0.55, cima - 22, 1.4, 2), naPele(sa, 0.97, altoDoPunho + 10, 0, 2), naPele(sa, 0.53, altoDoPunho + 10, 0, 2)));
  um('manga-do-punho', 'antebraco', 'prata', revolucao([[23.5, -9.5], [26.6, -7.5], [26.6, 7.5], [23.5, 9.5]], { centro: [xo, punho.centro[1] - 2, 0], eixo: [0, 1, 0], n: 24, anel: true }));
  um('aro-do-punho', 'antebraco', 'preto', fita([xo, altoDoPunho + 0.5, 0], [0, 1, 0], 24.8, 20, 2.5));

  maoEsquerda(a, um);
  return doisLados(esquerdo);
}
