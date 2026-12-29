/* realista-pernas.js — a bacia e as pernas do nível realista: a bacia larga e curta com flange no alto e o miolo que abriga os motores de inclinar, a capa do quadril que desce até a coxa,
   a coxa de duas meias conchas com a abertura de onde saem os cabos, o joelho com o anel dentado atrás, a canela cheia com a caixa em relevo e as bielas, e o pé com sola, biqueira e colar.
   Contrato: `pernas(ficha, arranjo)` devolve `{ nome, osso, material, vertices, faces, normais }` dos ossos de `arranjo.volumes.pernas`, dos dois lados, em mm no repouso. Os motores já vêm prontos.
   O osso de cada peça segue o que gira: a capa do quadril vai no `quadril-abrir`, a tampa de trás do motor de abrir no `quadril-inclinar`, o anel do joelho na `coxa`. */
import { doisLados } from './realista-partes.js';
import { BORDA, LINHA, aro, casco as contornoConvexo, chapa, cabo, circulo, juntar, parafuso, rente, revolucao, tampa } from './realista-solidos.js';
import { malha, oval, perfil, faixa, janela } from './realista-pernas-loft.js';

const RAD = Math.PI / 180;
/* o retângulo de cantos cortados, para chapa: (a, b) do centro, meias medidas e o corte */
const oitavado = (a, b, ma, mb, c) => [[a - ma, b - mb + c], [a - ma + c, b - mb], [a + ma - c, b - mb], [a + ma, b - mb + c], [a + ma, b + mb - c], [a + ma - c, b + mb], [a - ma + c, b + mb], [a - ma, b + mb - c]];

export function pernas(f, a) {
  const { p, folga: g, motores } = a, x = p.ladoDoQuadril;
  const inclinar = motores['quadril-inclinar.E'], abrir = motores['quadril-abrir.E'], girar = motores['coxa.E'], joelho = motores['canela.E'], tornozelo = motores['tornozelo.E'], lado = motores['pe.E'], cintura = motores.tronco;
  const meio = [], esquerdo = [];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });
  const doMeio = (nome, material, q) => meio.push({ nome, osso: 'bacia', material, ...q });
  const pino = (centro, eixo, raio = 2.6) => parafuso({ centro, eixo, raio });
  /* o disco baixo sem rego, para o que se vê menos */
  const disco = (centro, eixo, raio, altura, n = 18) => rente({ centro, eixo, raio, altura, n });
  /* a peça miúda de revolução: quatro anéis, com a borda chanfrada */
  const toco = (centro, eixo, raio, de, ate, n = 8, b = 0.9) => revolucao([[raio - b, de], [raio, de + b], [raio, ate - b], [raio - b, ate]], { centro, eixo, n });
  /* o olhal: o anel da ponta de uma haste, de eixo x, com o pino que o prende */
  const olhal = ([cx, cy, cz], raio = 6.5) => juntar(
    toco([cx, cy, cz], [1, 0, 0], raio, -3.5, 3.5, 8),
    disco([cx - 3.9, cy, cz], [-1, 0, 0], raio * 0.45, 1.2, 6), disco([cx + 3.9, cy, cz], [1, 0, 0], raio * 0.45, 1.2, 6),
  );

  /* ---- bacia: uma casca só. O miolo, estreito, abriga os dois motores de inclinar; no alto ela abre na mesa larga e curta, por cima das capas dos quadris ---- */
  const teto = cintura.centro[1] - cintura.espessura / 2 + 0.3, miolo = inclinar.centro[0] + inclinar.espessura / 2 + 0.5;
  const linhasDaBacia = perfil([
    /* altura, meia largura, trás, frente, canto */
    [p.quadril - 50, 21, 32, 36, 2.3], [p.quadril - 36, 33, 46, 49, 2.5], [p.quadril - 10, miolo, 54, 57, 2.8], [p.quadril + 30, miolo, 56, 58, 3],
    [p.quadril + 44, 42, 57, 58, 3.1], [p.quadril + 53, 51, 58, 59, 3.3], [p.quadril + 61, 70, 59, 60, 3.4], [p.quadril + 68, 87, 60, 62, 3.6], [teto - 10, 92, 60, 62, 3.8], [teto, 87, 56, 58, 3.6],
  ]);
  const secaoDaBacia = (h, entra) => { const [w, tras, frente, e] = linhasDaBacia(h); return oval({ u: 0, v: 0, um: w - entra, ua: w - entra, vm: tras - entra, va: frente - entra, e }, 32); };
  doMeio('bacia', 'prata', malha({ de: p.quadril - 50, ate: teto, passo: 13, borda: 4, sulcos: [{ h: teto - 10, w: LINHA.largura * 0.8, d: 2 }], secao: secaoDaBacia }));
  /* os parafusos do flange, nos cantos da mesa, e os da mesa no miolo */
  /* a face da frente (1) ou de trás (-1) da bacia em (x, h), para o parafuso assentar nela */
  const naBacia = (h, px, s) => { const [w, tras, frente, e] = linhasDaBacia(h); return s * ((s > 0 ? frente : tras) * (1 - (Math.abs(px) / w) ** e) ** (1 / e) - 0.2); };
  doMeio('parafusos-da-mesa', 'preto', juntar([-1, 1].flatMap((sx) => [
    ...[-1, 1].map((sz) => pino([sx * 66, teto - 0.4, sz * 40], [0, 1, 0], 4)),
    pino([sx * 70, p.quadril + 76, naBacia(p.quadril + 76, 70, 1)], [0, 0, 1], 3.2), pino([sx * 70, p.quadril + 76, naBacia(p.quadril + 76, 70, -1)], [0, 0, -1], 3.2),
  ])));
  /* o anel preto de cada lado do miolo, onde o motor de inclinar sai para o quadril */
  doMeio('aros-dos-motores', 'preto', juntar([-1, 1].map((s) => aro({ centro: [s * (miolo + 0.3), p.quadril, 0], eixo: [1, 0, 0], raio: 38.8, dentro: 36, largura: 4.4, n: 24 }))));
  /* os parafusos da frente do miolo, que prendem a casca nos motores */
  doMeio('parafusos-do-miolo', 'preto', juntar([[-22, 56.8], [32, 57.8]].map(([dy, z]) => pino([0, p.quadril + dy, z], [0, 0, 1], 3.2))));

  /* ---- quadril: a capa moldada. O colar redondo embrulha o motor de girar; dele sobe a face abaulada que cobre a frente do motor de abrir, e a aba passa por cima e por fora ---- */
  const R = abrir.diametro / 2 + g, c = [x, p.quadril], zf = abrir.espessura / 2 + g;
  const baixoDaCapa = girar.centro[1] - girar.espessura / 2, altoDoColar = p.quadril - abrir.diametro / 2 - g + 0.5;
  um('colar-do-quadril', 'quadril-abrir', 'prata', malha({ de: baixoDaCapa, ate: altoDoColar, passo: 14, borda: 1, secao: (h, entra) => {
    /* por dentro, o colar se afasta no alto, para a perna fechada não bater no miolo da bacia */
    const [ua, va] = perfil([[baixoDaCapa, 43.4, 43.8], [baixoDaCapa + 12, 44.6, 45.6], [altoDoColar - 11, 45.6, 46], [altoDoColar, 39, 39.5]])(h), um_ = Math.min(40.6, 40.6 - 1.1 * (h - (altoDoColar - 7)));
    return oval({ u: x, v: 0, um: um_ - entra, ua: ua - entra, vm: ua - entra, va: va - entra, e: 2.15 }, 32);
  } }));
  const contornoDaCapa = perfil([
    /* altura, dentro, fora, frente */
    [altoDoColar - 14, 42, 45, 45.6], [p.quadril - 30, 42.4, 47, 47], [p.quadril - 6, 42.4, 47.5, 47.8], [p.quadril + 14, 40, 44, 47.5], [p.quadril + 29, 29, 32, 41.5], [p.quadril + 38, 11, 13, 39.5],
  ]);
  um('capa-do-quadril', 'quadril-abrir', 'prata', malha({ de: altoDoColar - 14, ate: p.quadril + 38, passo: 14, borda: BORDA.casca, secao: (h, entra) => {
    const [dentro, fora, frente] = contornoDaCapa(h), v = (frente + zf - 0.5) / 2, m = (frente - zf + 0.5) / 2;
    return oval({ u: x, v, um: dentro - entra, ua: fora - entra, vm: m - entra * 0.3, va: m - entra * 0.6, e: 2.3, ev: 3 }, 24);
  } }));
  um('tampa-do-quadril', 'quadril-abrir', 'prata', tampa({ centro: [x + 1, p.quadril - 3, 48], eixo: [0, 0, 1], raio: 21, altura: 1.8, borda: 1.2, sulco: 0, n: 22 }));
  um('aro-da-tampa-do-quadril', 'quadril-abrir', 'preto', aro({ centro: [x + 1, p.quadril - 3, 48.4], eixo: [0, 0, 1], raio: 22.4, dentro: 20.5, largura: 2, n: 20 }));
  um('aba-do-quadril', 'quadril-abrir', 'prata', faixa({ de: -20, ate: zf + 0.8, passo: 25, borda: 4.5, centro: c, dentro: () => R + 0.4, fora: () => R + 2.3, angulos: [-20, 92], n: 12 }));
  um('parafusos-da-capa', 'quadril-abrir', 'preto', juntar(
    ...[-14, 14].map((d) => pino([x + d, p.quadril - 33, 46.6], [0, 0, 1])),
    ...[10, 62].map((t) => pino([x + (R + 3) * Math.cos(t * RAD), p.quadril + (R + 3) * Math.sin(t * RAD), -12], [Math.cos(t * RAD), Math.sin(t * RAD), 0])),
  ));
  /* o flange de saída do motor de inclinar, que leva o de abrir e fecha a fresta entre os dois */
  um('flange-do-quadril', 'quadril-inclinar', 'preto', toco([0, p.quadril, 0], [1, 0, 0], 34, inclinar.centro[0] + inclinar.espessura / 2 + 2.5, x - abrir.diametro / 2 + 0.6, 24, 0.8));
  /* a tampa preta de trás do motor de abrir, com os parafusos */
  um('tampa-de-tras-do-quadril', 'quadril-inclinar', 'preto', tampa({ centro: [x, p.quadril, -abrir.espessura / 2 - 3], eixo: [0, 0, -1], raio: 31, altura: 3, fundura: 4, borda: 1.5, sulco: 0, n: 22 }));
  um('parafusos-do-motor-do-quadril', 'quadril-inclinar', 'prata', juntar([45, 135, 225, 315].map((t) => pino([x + 18 * Math.cos(t * RAD), p.quadril + 18 * Math.sin(t * RAD), -abrir.espessura / 2 - 6], [0, 0, -1]))));

  /* ---- coxa: duas meias conchas com a costura nos dois lados, cheia em cima, afinando até o joelho, com a abertura atrás ---- */
  const alto = girar.centro[1] - girar.espessura / 2 - g, raioDoJoelho = joelho.diametro / 2 + 1.5, meiaDoJoelho = joelho.espessura / 2 - 1;
  const linhasDaCoxa = perfil([
    /* altura, centro x, dentro, fora, trás, frente, canto */
    [p.joelho + 40, x, 23, 23, 29, 42.6, 3.2], [p.joelho + 62, x, 23.6, 23.8, 30, 42.8, 3], [p.joelho + 100, x, 27, 29, 34, 43, 2.7], [p.joelho + 150, x, 35, 40, 43, 47, 2.4],
    [p.joelho + 195, x, 40, 45, 46, 50, 2.4], [alto - 14, x, 42, 44, 44.5, 46.5, 2.2], [alto, x, 42, 43.4, 43.5, 43.8, 2.15],
  ]);
  const boca = [p.joelho + 46, p.joelho + 116];
  const secaoDaCoxa = (h, entra) => {
    const [cx, um_, ua, vm, va, e] = linhasDaCoxa(h), aberta = janela(h, boca[0] - 6, boca[1], 7);
    return oval({ u: cx, v: 0, um: um_ - entra, ua: ua - entra, vm: vm - entra, va: va - entra, e, mordidas: [{ t: 0, meia: 3.6, fundo: 2 }, { t: 180, meia: 3.6, fundo: 2 }, { t: 270, meia: 34, fundo: 13 * aberta }] }, 24);
  };
  um('coxa', 'coxa', 'prata', malha({ de: p.joelho + 40, ate: alto, passo: 26, borda: 1.6, extras: [boca[0], boca[0] + 4, boca[1] - 7, boca[1]], secao: secaoDaCoxa }));
  /* o fundo escuro da abertura, um palmo para dentro da casca */
  um('fundo-da-abertura-da-coxa', 'coxa', 'preto', malha({ de: boca[0] - 6, ate: boca[1] - 6, borda: 4, passo: 14, secao: (h, entra) => {
    const vm = linhasDaCoxa(h)[3];
    return oval({ u: x, v: -(vm - 13), um: 13 - entra, ua: 13 - entra, vm: 1.8 - entra * 0.2, va: 4, e: 4 }, 12);
  } }));
  /* o bujão de serviço na meia concha da frente, por fora */
  const naCoxa = (h, z) => { const [cx, , ua, , va, e] = linhasDaCoxa(h); return cx + ua * (1 - (Math.abs(z) / va) ** e) ** (1 / e); };
  um('bujao-da-coxa', 'coxa', 'preto', tampa({ centro: [naCoxa(p.joelho + 150, 15) - 0.3, p.joelho + 150, 15], eixo: [1, 0, 0.2], raio: 7.5, altura: 1.4, borda: 1, sulco: 0, n: 14 }));
  um('parafusos-da-coxa', 'coxa', 'preto', juntar([p.joelho + 100, p.joelho + 225].flatMap((h) => [-14, 14].map((z) => pino([naCoxa(h, z) - 0.2, h, z], [1, 0, 0])))));

  /* ---- joelho: a orelha da coxa segura o motor pela metade da frente; atrás ficam à vista o motor, o anel dentado, os pinos e os conectores ---- */
  const frenteDaOrelha = circulo([p.joelho, 0], raioDoJoelho, 36).filter(([, z]) => z >= -4);
  um('orelha-do-joelho', 'coxa', 'prata', chapa(contornoConvexo([...frenteDaOrelha, [p.joelho - 42, -4], [p.joelho + 56, -22], [p.joelho + 52, 30]]), { eixo: 0, de: x - meiaDoJoelho, ate: x + meiaDoJoelho, borda: 6 }));
  um('aros-do-joelho', 'coxa', 'prata', juntar([-1, 1].map((s) => aro({ centro: [x + s * 12.5, p.joelho, 0], eixo: [1, 0, 0], raio: 45.2, dentro: 39, largura: 4, n: 24 }))));
  const noArco = (t, r, dx = 0) => [x + dx, p.joelho + r * Math.sin(t * RAD), r * Math.cos(t * RAD)];
  um('anel-dentado', 'coxa', 'preto', juntar(
    Array.from({ length: 11 }, (_, i) => 108 + i * 14).map((t) => toco(noArco(t, 42), [1, 0, 0], 3.4, -8.5, 8.5)),
    toco([x, p.joelho, 0], [1, 0, 0], 42, -10, 10, 24, 1.5),
  ));
  um('pinos-do-joelho', 'coxa', 'prata', juntar([-1, 1].flatMap((s) => [128, 208].map((t) => { const [, y, z] = noArco(t, 36); return toco([x + s * 21, y, z], [1, 0, 0], 3.6, -3.5, 3.5); }))));
  /* os dois cabos saem do fundo da abertura, descem por trás do anel e entram nos conectores parafusados nele */
  const conector = [-5.5, 5.5].map((dx) => noArco(146, 41, dx));
  um('conectores-do-joelho', 'coxa', 'prata', juntar(conector.map((q) => toco(q, [0, 1, -0.55], 4.4, -5, 4, 10))));
  um('cabos-do-joelho', 'coxa', 'borracha', juntar(conector.map(([cx, cy, cz]) => cabo([[cx, p.joelho + 94, -16], [cx, p.joelho + 74, -28], [cx, p.joelho + 50, -30], [cx, cy + 9, cz - 4], [cx, cy + 3, cz - 1.5]], 3.4, { lados: 8, passos: 2 }))));
  /* a tampa da frente em garfo: as duas pontas descem pelos lados e o meio fica cavado */
  const arcoDoJoelho = (de, ate, fora, angulos) => faixa({ eixo: 0, de, ate, passo: 30, borda: 3, centro: [0, p.joelho], n: 8, dentro: () => raioDoJoelho - 0.6, fora: () => raioDoJoelho + fora, angulos });
  um('garfo-do-joelho', 'coxa', 'prata', juntar(
    arcoDoJoelho(x - meiaDoJoelho + 1, x + meiaDoJoelho - 1, 4.2, [24, 74]),
    ...[-1, 1].map((s) => arcoDoJoelho(Math.min(x + s * 10, x + s * (meiaDoJoelho - 1.4)), Math.max(x + s * 10, x + s * (meiaDoJoelho - 1.4)), 3.8, [-36, 36])),
  ));
  um('parafusos-do-garfo-do-joelho', 'coxa', 'preto', juntar([-15, 15].map((dx) => { const q = noArco(62, 0); const t = 30 * RAD; return pino([q[0] + dx, p.joelho + (raioDoJoelho + 4) * Math.sin(t), (raioDoJoelho + 4) * Math.cos(t)], [0, Math.sin(t), Math.cos(t)]); })));

  /* ---- canela: as bochechas abraçam o motor do joelho, o corpo cheio desce até a meia canela e o garfo de duas chapas segue até o tornozelo ---- */
  const cimo = p.joelho - joelho.diametro / 2 - g - 1, meiaDaCanela = 42, chapaDoGarfo = 7.5;
  const faceDoJoelho = joelho.espessura / 2 + g;
  um('bochechas-do-joelho', 'canela', 'prata', juntar([-1, 1].map((s) => chapa(contornoConvexo([...circulo([p.joelho, 0], 36, 18), [cimo - 40, -24], [cimo - 40, 23]]),
    { eixo: 0, de: Math.min(x + s * faceDoJoelho, x + s * (faceDoJoelho + 8)), ate: Math.max(x + s * faceDoJoelho, x + s * (faceDoJoelho + 8)), borda: 3.5 }))));
  um('tampas-do-joelho', 'canela', 'prata', juntar([-1, 1].map((s) => tampa({ centro: [x + s * (faceDoJoelho + 8), p.joelho, 0], eixo: [s, 0, 0], raio: 25, altura: 1.5, borda: 1.2, sulco: 0, n: 18 }))));
  um('parafusos-da-tampa-do-joelho', 'canela', 'preto', juntar([-1, 1].flatMap((s) => [40, 160, 280].map((t) => pino([x + s * (faceDoJoelho + 9.5), p.joelho + 14 * Math.sin(t * RAD), 14 * Math.cos(t * RAD)], [s, 0, 0])))));
  const linhasDaCanela = perfil([
    /* altura, meia largura, trás (z), frente (z), canto */
    [108, 21, 3, 15, 3], [140, 29, 0, 19, 3], [160, 35, -8, 21, 3.4], [178, 41, -24, 22, 3.8], [210, 42, -35, 26, 3.2], [252, 42, -43, 29, 2.8], [295, 40, -42, 31, 2.8], [cimo, 35.5, -30, 27, 4],
  ]);
  const secaoDaCanela = (h, entra) => {
    const [w, tras, frente, e] = linhasDaCanela(h), meiaFunda = (frente - tras) / 2;
    return oval({ u: x, v: (frente + tras) / 2, um: w - entra, ua: w - entra, vm: meiaFunda - entra, va: meiaFunda - entra, e, mordidas: [{ t: 0, meia: 3.6, fundo: 1.8 }, { t: 180, meia: 3.6, fundo: 1.8 }] }, 24);
  };
  um('canela', 'canela', 'prata', malha({ de: 108, ate: cimo, passo: 30, borda: BORDA.casca, sulcos: [{ h: 196, w: LINHA.largura, d: LINHA.fundo }], secao: secaoDaCanela }));
  /* a caixa em relevo atrás, sobre a junta de borracha, com os parafusos e o prensa-cabo */
  um('junta-da-caixa-da-canela', 'canela', 'borracha', chapa(oitavado(x, 250, 26, 46, 10), { eixo: 2, de: -46, ate: -40, borda: 1.5 }));
  um('caixa-da-canela', 'canela', 'prata', chapa(oitavado(x, 250, 23.5, 43.5, 10), { eixo: 2, de: -55, ate: -43, borda: 4.5 }));
  um('tampa-da-caixa-da-canela', 'canela', 'prata', chapa(oitavado(x, 250, 14, 31, 6), { eixo: 2, de: -57.5, ate: -53, borda: 2 }));
  um('parafusos-da-caixa-da-canela', 'canela', 'preto', juntar([-1, 1].flatMap((s) => [-1, 1].map((t) => pino([x + s * 17, 250 + t * 35, -55], [0, 0, -1], 3)))));
  um('prensa-cabos-da-canela', 'canela', 'preto', juntar([-7, 7].map((dx) => toco([x + dx, 205, -46], [0, 1, 0], 4.5, -5, 3))));
  um('cabos-da-canela', 'canela', 'borracha', juntar([-7, 7].map((dx) => cabo([[x + dx, 203, -46], [x + dx, 188, -41], [x + dx * 0.8, 176, -28], [x + dx * 0.8, 170, -18]], 3, { lados: 6, passos: 2 }))));
  um('cabos-de-cima-da-canela', 'canela', 'borracha', juntar([-7, 7].map((dx) => cabo([[x + dx, 290, -48], [x + dx, 306, -46], [x + dx * 0.8, 317, -34], [x + dx * 0.8, 318, -22]], 3, { lados: 6, passos: 1 }))));
  const garfo = contornoConvexo([...circulo([p.tornozelo, 0], 14, 20), [215, -22], [215, 19], [130, -17], [130, 16]]);
  um('garfo-da-canela', 'canela', 'prata', juntar([-1, 1].map((s) => chapa(garfo,
    { eixo: 0, de: Math.min(x + s * (meiaDaCanela - chapaDoGarfo), x + s * meiaDaCanela), ate: Math.max(x + s * (meiaDaCanela - chapaDoGarfo), x + s * meiaDaCanela), borda: 3 }))));
  um('nervuras-do-garfo', 'canela', 'prata', juntar([-1, 1].map((s) => chapa([[118, -4], [122, -7.5], [168, -9], [172, -5], [172, 3], [168, 7], [122, 5.5], [118, 2]],
    { eixo: 0, de: Math.min(x + s * (meiaDaCanela - 2), x + s * (meiaDaCanela + 1.2)), ate: Math.max(x + s * (meiaDaCanela - 2), x + s * (meiaDaCanela + 1.2)), borda: 0.8 }))));
  um('pinos-do-tornozelo', 'canela', 'preto', juntar([-1, 1].map((s) => tampa({ centro: [x + s * meiaDaCanela, p.tornozelo, 0], eixo: [s, 0, 0], raio: 9, altura: 1.4, borda: 1, sulco: 0, n: 14 }))));
  um('parafusos-do-garfo', 'canela', 'preto', juntar([-1, 1].flatMap((s) => [98, 186].map((h) => pino([x + s * meiaDaCanela, h, 0], [s, 0, 0], 3.4)))));
  /* as travessas do garfo e as duas bielas presas nelas e no alto pelos olhais */
  const travessa = (h, z, raio) => toco([x, h, z], [1, 0, 0], raio, 4 - meiaDaCanela, meiaDaCanela - 4, 12);
  um('travessas-do-garfo', 'canela', 'preto', juntar(travessa(108, -8, 6), travessa(166, -12, 5)));
  const bielas = [-13, 13].map((dx) => [[x + dx, 108, -18], [x + dx, 168, -20]]);
  um('olhais-das-bielas', 'canela', 'preto', juntar(bielas.flatMap((l) => l.map((q) => olhal(q)))));
  um('bielas-da-canela', 'canela', 'prata', juntar(bielas.map(([de, ate]) => cabo([de, ate], 2.8, { lados: 8, passos: 1 }))));
  um('camisas-das-bielas', 'canela', 'preto', juntar(bielas.map(([[bx]]) => toco([bx, 0, -19.4], [0, 1, 0], 5, 134, 161, 10))));

  /* ---- tornozelo: o osso dele é o motor de lado e o cubo que o prende ao de inclinar ---- */
  um('cubo-do-tornozelo', 'tornozelo', 'preto', juntar(
    toco([0, p.tornozelo, 0], [1, 0, 0], 9, lado.centro[0] + lado.diametro / 2 - 5, tornozelo.centro[0] - tornozelo.espessura / 2 - 1.5, 12, 1.5),
    toco([x, p.tornozelo, 0], [0, 0, 1], 7, -lado.espessura / 2 - 1.2, lado.espessura / 2 + 1.2, 14, 1.5),
  ));

  /* ---- pé: a sola, o cabedal, a biqueira por cima dele, as costuras, o colar que recebe o tornozelo e as duas orelhas do eixo de lado ---- */
  const mx = f.pe.largura / 2;
  const planta = perfil([
    /* z, meia largura, altura do cabedal */
    [p.calcanhar, 27, 33], [p.calcanhar + 12, 36, 41], [-36, 39, 39], [-25, 40, 37], [0, 39.5, 36], [27, 40.5, 37], [42, 41, 39.5], [60, mx - 0.5, 40], [88, mx, 36], [112, 37, 30], [p.ponta, 23, 23],
  ]);
  const cabedal = (de, ate, base, teto_, largura, { n = 22, ...opcoes }) => malha({ de, ate, eixo: 2, passo: 15, ...opcoes, secao: (z, entra) => {
    const [w] = planta(z), b = base, t = teto_(z), m = (b + t) / 2, alt = (t - b) / 2;
    return oval({ u: x, v: m, um: w + largura - entra, ua: w + largura - entra, vm: alt - entra * 0.35, va: alt - entra, e: 2.9, ev: opcoes.ev ?? 2.5 }, n);
  } });
  um('sola', 'pe', 'borracha', cabedal(p.calcanhar, p.ponta, 0, () => 12, 0, { passo: 30, borda: 3, redondo: 9, ev: 9, n: 20 }));
  um('vira-da-sola', 'pe', 'preto', cabedal(p.calcanhar + 1, p.ponta - 1, 10.5, () => 15, -0.2, { passo: 30, borda: 1.5, redondo: 8, ev: 6, n: 20 }));
  um('sapato', 'pe', 'preto', cabedal(p.calcanhar + 2, p.ponta - 3, 12, (z) => planta(z)[1], -1.6, { borda: 5, redondo: 18, sulcos: [{ h: -30, w: LINHA.largura, d: 1.8 }] }));
  um('biqueira', 'pe', 'borracha', cabedal(66, p.ponta - 0.6, 12, (z) => planta(z)[1] + 1.6, 0, { borda: 2.5, redondo: 10, n: 22 }));
  um('costuras-do-pe', 'pe', 'borracha', juntar([-1, 1].map((s) => cabo([-62, -30, 0, 30, 62].map((z) => [x + s * (planta(z)[0] - 2), 22 + (z > 30 ? 3 : 0), z]), 1.1, { lados: 4, passos: 2 }))));
  um('colar-do-pe', 'pe', 'borracha', aro({ centro: [x, 33.5, 0], eixo: [0, 1, 0], raio: 32, dentro: 22, largura: 7, borda: 3, n: 28 }));
  const z0 = lado.espessura / 2 + g;
  um('orelhas-do-pe', 'pe', 'preto', juntar([-1, 1].map((s) => chapa(orelha(x, p.tornozelo), { eixo: 2, de: Math.min(s * z0, s * (z0 + 6.5)), ate: Math.max(s * z0, s * (z0 + 6.5)), borda: 2.5 }))));
  um('pinos-do-pe', 'pe', 'prata', juntar([-1, 1].map((s) => disco([x, p.tornozelo, s * (z0 + 6.5)], [0, 0, s], 6, 1.2, 12))));

  return [...meio, ...doisLados(esquerdo)];
}

/* o contorno (x, y) de uma orelha: meia roda no eixo e os dois pés no cabedal */
const orelha = (x, y) => [[x - 17, 28], [x + 17, 28], ...circulo([x, y], 10.5, 12).slice(0, 7)];
