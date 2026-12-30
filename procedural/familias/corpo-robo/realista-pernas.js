/* realista-pernas.js — a bacia e as pernas do nível realista: a bacia compacta com o flange no alto e o miolo que abriga os motores de inclinar, o bloco de cada quadril na frente do motor de abrir,
   que fica à vista atrás, a coxa em placas, o joelho de tambor escuro, a canela cheia com a caixa de cabos e as bielas atrás, e o sapato contínuo.
   Contrato: `pernas(ficha, arranjo)` devolve `{ nome, osso, material, vertices, faces, normais }` dos ossos de `arranjo.volumes.pernas`, dos dois lados, em mm no repouso. Os motores já vêm prontos.
   O osso de cada peça segue o que gira: o bloco do quadril vai no `quadril-abrir`, a tampa de trás do motor de abrir no `quadril-inclinar`, o apoio do joelho na `coxa`. */
import { doisLados, gola } from './realista-partes.js';
import { BORDA, LINHA, aro, casco as contornoConvexo, chapa, cabo, circulo, juntar, parafuso, rente, revolucao, tampa } from './realista-solidos.js';
import { malha, oval, perfil, faixa } from './realista-pernas-loft.js';
import { embutido, placa } from './realista-pernas-pecas.js';

const RAD = Math.PI / 180;
/* o retângulo de cantos cortados, para chapa: (a, b) do centro, meias medidas e o corte */
const oitavado = (a, b, ma, mb, c) => [[a - ma, b - mb + c], [a - ma + c, b - mb], [a + ma - c, b - mb], [a + ma, b - mb + c], [a + ma, b + mb - c], [a + ma - c, b + mb], [a - ma + c, b + mb], [a - ma, b + mb - c]];

/* a abertura em graus de uma placa da frente, que muda em reta do pé ao alto dela */
const rec = (de, ate, embaixo, emCima) => (h) => { const m = embaixo + (emCima - embaixo) * ((h - de) / (ate - de)); return [90 - m, 90 + m]; };

export function pernas(f, a) {
  const { p, folga: g, motores } = a, x = p.ladoDoQuadril;
  const inclinar = motores['quadril-inclinar.E'], abrir = motores['quadril-abrir.E'], girar = motores['coxa.E'], joelho = motores['canela.E'], tornozelo = motores['tornozelo.E'], lado = motores['pe.E'], cintura = motores.tronco;
  const meio = [], esquerdo = [];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });
  const doMeio = (nome, material, q) => meio.push({ nome, osso: 'bacia', material, ...q });
  /* os parafusos de um grupo, cada um [centro, eixo, raio]: os anéis escuros numa peça e as cabeças noutra */
  const parafusos = (por, nome, lista) => {
    const l = lista.map((q) => embutido(...q));
    por(`rebaixos-${nome}`, 'preto', juntar(l.map((q) => q.rebaixo))); por(`parafusos-${nome}`, 'prata', juntar(l.map((q) => q.cabeca)));
  };
  const de = (osso) => (nome, material, q) => um(nome, osso, material, q);
  /* a peça miúda de revolução: quatro anéis, com a borda chanfrada */
  const toco = (centro, eixo, raio, de_, ate, n = 8, b = 0.9) => revolucao([[raio - b, de_], [raio, de_ + b], [raio, ate - b], [raio - b, ate]], { centro, eixo, n });
  const pino = (centro, eixo, raio = 2.6) => parafuso({ centro, eixo, raio });
  /* o olhal: o anel da ponta de uma haste, de eixo x, com o pino que o prende; o anel sai numa peça e os pinos noutra */
  const olhal = ([cx, cy, cz], raio = 6.5) => ({
    anel: toco([cx, cy, cz], [1, 0, 0], raio, -3.5, 3.5, 8),
    pinos: juntar([-1, 1].map((s) => rente({ centro: [cx + s * 3.9, cy, cz], eixo: [s, 0, 0], raio: raio * 0.45, altura: 1.2, n: 6 }))),
  });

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
  doMeio('parafusos-da-mesa', 'usinado', juntar([-1, 1].flatMap((sx) => [
    ...[-1, 1].map((sz) => pino([sx * 66, teto - 0.4, sz * 40], [0, 1, 0], 4)),
    pino([sx * 70, p.quadril + 76, naBacia(p.quadril + 76, 70, 1)], [0, 0, 1], 3.2), pino([sx * 70, p.quadril + 76, naBacia(p.quadril + 76, 70, -1)], [0, 0, -1], 3.2),
  ])));
  /* o anel preto de cada lado do miolo, onde o motor de inclinar sai para o quadril */
  doMeio('aros-dos-motores', 'preto', juntar([-1, 1].map((s) => aro({ centro: [s * (miolo + 0.3), p.quadril, 0], eixo: [1, 0, 0], raio: 37.2, dentro: 34.8, largura: 4.4, n: 24 }))));
  /* os parafusos da frente do miolo, que prendem a casca nos motores */
  doMeio('parafusos-do-miolo', 'usinado', juntar([[-22, 56.8], [32, 57.8]].map(([dy, z]) => pino([0, p.quadril + dy, z], [0, 0, 1], 3.2))));

  /* ---- quadril: a capa moldada. O colar redondo embrulha o motor de girar; dele sobe a face abaulada que cobre a frente do motor de abrir, e a aba passa por cima e por fora ---- */
  const R = abrir.diametro / 2 + g, c = [x, p.quadril], zf = abrir.espessura / 2 + g;
  /* o colar começa 4 mm acima da face do motor de girar e deixa à vista a gola da coxa, o anel escuro da junta */
  const baixoDaCapa = girar.centro[1] - girar.espessura / 2 + 4, altoDoColar = p.quadril - abrir.diametro / 2 - g + 0.5;
  um('colar-do-quadril', 'quadril-abrir', 'prata', malha({ de: baixoDaCapa, ate: altoDoColar, passo: 14, borda: 1, secao: (h, entra) => {
    /* por dentro, o colar se afasta no alto, para a perna fechada não bater no miolo da bacia */
    const [ua, va] = perfil([[baixoDaCapa, 43.4, 43.8], [baixoDaCapa + 12, 44.6, 45.6], [altoDoColar - 11, 45.6, 46], [altoDoColar, 39, 39.5]])(h), um_ = Math.min(40.6, 40.6 - 0.2 * (h - (altoDoColar - 7)));
    return oval({ u: x, v: 0, um: um_ - entra, ua: ua - entra, vm: ua - entra, va: va - entra, e: 2.15 }, 32);
  } }));
  const contornoDaCapa = perfil([
    /* altura, dentro, fora, frente */
    [altoDoColar - 14, 42, 45, 46.9], [p.quadril - 30, 42.4, 47, 47], [p.quadril - 6, 42.4, 47.5, 47.8], [p.quadril + 14, 40, 44, 47.5], [p.quadril + 29, 29, 32, 41.5], [p.quadril + 38, 11, 13, 39.5],
  ]);
  um('capa-do-quadril', 'quadril-abrir', 'prata', malha({ de: altoDoColar - 14, ate: p.quadril + 38, passo: 14, borda: BORDA.casca, secao: (h, entra) => {
    const [dentro, fora, frente] = contornoDaCapa(h), v = (frente + zf - 0.5) / 2, m = (frente - zf + 0.5) / 2;
    return oval({ u: x, v, um: dentro - entra, ua: fora - entra, vm: m - entra * 0.3, va: m - entra * 0.6, e: 2.3, ev: 3 }, 24);
  } }));
  um('tampa-do-quadril', 'quadril-abrir', 'prata', tampa({ centro: [x + 1, p.quadril - 3, 48], eixo: [0, 0, 1], raio: 21, altura: 1.8, borda: 1.2, sulco: 0, n: 22 }));
  um('aro-da-tampa-do-quadril', 'quadril-abrir', 'preto', aro({ centro: [x + 1, p.quadril - 3, 48.4], eixo: [0, 0, 1], raio: 22.4, dentro: 20.5, largura: 2, n: 20 }));
  um('aba-do-quadril', 'quadril-abrir', 'prata', faixa({ de: -20, ate: zf + 0.8, passo: 25, borda: 4.5, centro: c, dentro: () => R + 0.4, fora: () => R + 2.3, angulos: [-20, 92], n: 12 }));
  um('parafusos-da-capa', 'quadril-abrir', 'usinado', juntar(
    ...[-14, 14].map((d) => pino([x + d, p.quadril - 33, 46.6], [0, 0, 1])),
    ...[10, 62].map((t) => pino([x + (R + 3) * Math.cos(t * RAD), p.quadril + (R + 3) * Math.sin(t * RAD), -12], [Math.cos(t * RAD), Math.sin(t * RAD), 0])),
  ));
  /* o flange de saída do motor de inclinar, que leva o de abrir; entra 4 mm na borda redonda dele para fechar a fresta entre os dois */
  um('flange-do-quadril', 'quadril-inclinar', 'usinado', toco([0, p.quadril, 0], [1, 0, 0], 33, inclinar.centro[0] + inclinar.espessura / 2 + 2.5, x - abrir.diametro / 2 + 4, 24, 0.8));
  /* a tampa preta de trás do motor de abrir, com os parafusos */
  um('tampa-de-tras-do-quadril', 'quadril-inclinar', 'preto', tampa({ centro: [x, p.quadril, -abrir.espessura / 2 - 3], eixo: [0, 0, -1], raio: 31, altura: 3, fundura: 4, borda: 1.5, sulco: 0, n: 22 }));
  um('parafusos-do-motor-do-quadril', 'quadril-inclinar', 'usinado', juntar([45, 135, 225, 315].map((t) => pino([x + 18 * Math.cos(t * RAD), p.quadril + 18 * Math.sin(t * RAD), -abrir.espessura / 2 - 6], [0, 0, -1]))));

  /* ---- coxa: a casca com a divisão transversal, a placa da frente em duas, a tampa rebaixada por fora ---- */
  const alto = girar.centro[1] - girar.espessura / 2 - g, raioDoJoelho = joelho.diametro / 2 + 1.5, meiaDoJoelho = joelho.espessura / 2 - 1;
  const linhasDaCoxa = perfil([
    /* altura, centro x, dentro, fora, trás, frente, canto */
    [p.joelho + 40, x, 23, 23, 29, 34, 3.2], [p.joelho + 62, x, 24.6, 24.8, 32, 40, 3], [p.joelho + 100, x, 29, 31, 37, 43, 2.7], [p.joelho + 150, x, 36, 41, 44, 47, 2.4],
    [p.joelho + 195, x, 40, 45, 46, 49, 2.4], [alto - 14, x, 42, 44, 44.5, 46.5, 2.2], [alto, x, 42, 43.4, 43.5, 43.8, 2.15],
  ]);
  const voltaDaCoxa = (h) => { const [u, um_, ua, vm, va, e] = linhasDaCoxa(h); return { u, v: 0, um: um_, ua, vm, va, e }; };
  const corte = p.joelho + 172;
  um('coxa', 'coxa', 'prata', malha({ de: p.joelho + 40, ate: alto, passo: 32, borda: 2, sulcos: [{ h: corte, w: LINHA.largura, d: LINHA.fundo }], secao: (h, entra) => {
    const q = voltaDaCoxa(h);
    return oval({ ...q, um: q.um - entra, ua: q.ua - entra, vm: q.vm - entra, va: q.va - entra, mordidas: [{ t: 0, meia: 3.6, fundo: 1.8 }, { t: 180, meia: 3.6, fundo: 1.8 }] }, 22);
  } }));
  um('gola-da-coxa', 'coxa', 'borracha', gola(x, alto, girar.diametro / 2, { parede: 1.2, n: 18 }));
  um('placa-de-cima-da-coxa', 'coxa', 'prata', placa(voltaDaCoxa, corte + 8, alto - 8, rec(corte + 8, alto - 8, 26, 42), { alto: 2.4 }));
  um('placa-de-baixo-da-coxa', 'coxa', 'prata', placa(voltaDaCoxa, p.joelho + 66, corte - 9, rec(p.joelho + 66, corte - 9, 24, 36), { alto: 2.4 }));
  um('contorno-da-tampa-da-coxa', 'coxa', 'preto', placa(voltaDaCoxa, corte - 76, corte - 14, [-34, 30], { alto: 0.7, borda: 1.6 }));
  um('tampa-da-coxa', 'coxa', 'prata', placa(voltaDaCoxa, corte - 72, corte - 18, [-29, 25], { alto: 1.7, borda: 1.6 }));
  const naCoxa = (h, t, d) => { const q = voltaDaCoxa(h), c = Math.cos(t * RAD), s = Math.sin(t * RAD), k = (v, n) => Math.sign(v) * Math.abs(v) ** (2 / n);
    const px = k(c, q.e) * (c < 0 ? q.um : q.ua), pz = k(s, q.e) * (s < 0 ? q.vm : q.va), r = Math.hypot(px, pz);
    return [[q.u + px * (1 + d / r), h, pz * (1 + d / r)], [c, 0, s]]; };
  parafusos(de('coxa'), 'da-coxa', [
    ...[corte - 64, corte - 26].map((h) => [...naCoxa(h, 16, 1.5), 4.2]),
    ...[66, 114].map((t) => [...naCoxa(alto - 18, t, 2.2), 4.4]), ...[68, 112].map((t) => [...naCoxa(p.joelho + 78, t, 2.2), 4]),
  ]);

  /* ---- joelho: o tambor escuro à vista na frente, preso à coxa pela metade de trás; o cabo desce por trás até o conector ---- */
  const noArco = (t, r, dx = 0) => [x + dx, p.joelho + r * Math.sin(t * RAD), r * Math.cos(t * RAD)];
  const apoio = [88, 112, 136, 160, 184, 204].map((t) => { const [, y, z] = noArco(t, raioDoJoelho); return [y, z]; });
  um('apoio-do-joelho', 'coxa', 'prata', chapa(contornoConvexo([...apoio, [p.joelho, -20], [p.joelho + 56, -24], [p.joelho + 56, 18], [p.joelho + 42, 20]]), { eixo: 0, de: x - meiaDoJoelho, ate: x + meiaDoJoelho, borda: 6 }));
  um('colo-do-joelho', 'coxa', 'preto', chapa(contornoConvexo([[p.joelho + 36, 10], [p.joelho + 36, 30], [p.joelho + 50, 30], [p.joelho + 50, 10]]), { eixo: 0, de: x - 15, ate: x + 15, borda: 4 }));
  um('aros-do-joelho', 'coxa', 'preto', juntar([-1, 1].map((s) => aro({ centro: [x + s * 14, p.joelho, 0], eixo: [1, 0, 0], raio: 45.4, dentro: 40, largura: 7, borda: 2, n: 22 }))));
  um('conector-do-joelho', 'coxa', 'preto', chapa(oitavado(p.joelho + 46, -31, 8, 8, 3), { eixo: 0, de: x - 13, ate: x + 13, borda: 2.5 }));
  um('cabo-do-joelho', 'coxa', 'borracha', cabo([[x, p.joelho + 90, -28], [x, p.joelho + 78, -42], [x, p.joelho + 64, -43], [x, p.joelho + 51, -34]], 4.2, { lados: 8, passos: 4 }));
  um('prensa-cabo-da-coxa', 'coxa', 'preto', toco([x, p.joelho + 87, -28], [0, -0.75, -0.66], 6.5, -4, 4, 10));
  parafusos(de('coxa'), 'do-apoio-do-joelho', [-1, 1].flatMap((s) => [[p.joelho + 46, -12]].map(([y, z]) => [[x + s * meiaDoJoelho, y, z], [s, 0, 0], 4])));

  /* ---- canela: as bochechas abraçam o motor do joelho, a casca desce cheia até o garfo, com a placa na frente, o módulo por fora e o atuador atrás ---- */
  const cimo = p.joelho - joelho.diametro / 2 - g - 1, meiaDaCanela = 42, chapaDoGarfo = 7.5;
  const faceDoJoelho = joelho.espessura / 2 + g;
  um('bochechas-do-joelho', 'canela', 'prata', juntar([-1, 1].map((s) => chapa(contornoConvexo([...circulo([p.joelho, 0], 36, 14), [cimo - 40, -24], [cimo - 40, 23]]),
    { eixo: 0, de: Math.min(x + s * faceDoJoelho, x + s * (faceDoJoelho + 8)), ate: Math.max(x + s * faceDoJoelho, x + s * (faceDoJoelho + 8)), borda: 3.5 }))));
  um('tampas-do-joelho', 'canela', 'preto', juntar([-1, 1].map((s) => tampa({ centro: [x + s * (faceDoJoelho + 8), p.joelho, 0], eixo: [s, 0, 0], raio: 27, altura: 3.4, borda: 2, sulco: 0, n: 18 }))));
  parafusos(de('canela'), 'da-tampa-do-joelho', [-1, 1].flatMap((s) => [90, 270].map((t) => [[x + s * (faceDoJoelho + 11.4), p.joelho + 14 * Math.sin(t * RAD), 14 * Math.cos(t * RAD)], [s, 0, 0], 3.8])));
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
  um('parafusos-da-caixa-da-canela', 'canela', 'usinado', juntar([-1, 1].flatMap((s) => [-1, 1].map((t) => pino([x + s * 17, 250 + t * 35, -55], [0, 0, -1], 3)))));
  um('prensa-cabos-da-canela', 'canela', 'preto', juntar([-7, 7].map((dx) => toco([x + dx, 205, -46], [0, 1, 0], 4.5, -5, 3))));
  um('cabos-da-canela', 'canela', 'borracha', juntar([-7, 7].map((dx) => cabo([[x + dx, 203, -46], [x + dx, 188, -41], [x + dx * 0.8, 176, -28], [x + dx * 0.8, 170, -18]], 3, { lados: 6, passos: 2 }))));
  um('cabos-de-cima-da-canela', 'canela', 'borracha', juntar([-7, 7].map((dx) => cabo([[x + dx, 290, -48], [x + dx, 306, -46], [x + dx * 0.8, 317, -34], [x + dx * 0.8, 318, -22]], 3, { lados: 6, passos: 1 }))));
  const garfo = contornoConvexo([...circulo([p.tornozelo, 0], 14, 20), [215, -22], [215, 19], [130, -17], [130, 16]]);
  um('garfo-da-canela', 'canela', 'prata', juntar([-1, 1].map((s) => chapa(garfo,
    { eixo: 0, de: Math.min(x + s * (meiaDaCanela - chapaDoGarfo), x + s * meiaDaCanela), ate: Math.max(x + s * (meiaDaCanela - chapaDoGarfo), x + s * meiaDaCanela), borda: 3 }))));
  /* a alma escura no vão do garfo, da meia-cana do tornozelo até dentro da casca: de frente não se vê o fundo */
  const dentroDoGarfo = meiaDaCanela - chapaDoGarfo;
  um('alma-do-garfo', 'canela', 'preto', chapa([[x - dentroDoGarfo - 1, p.tornozelo + 33.5], [x + dentroDoGarfo + 1, p.tornozelo + 33.5], [x + dentroDoGarfo + 1, 150], [x + 24, 172], [x - 24, 172], [x - dentroDoGarfo - 1, 150]], { eixo: 2, de: -5, ate: 1, borda: 1.5 }));
  um('meia-cana-do-tornozelo', 'canela', 'preto', faixa({ eixo: 0, de: x - dentroDoGarfo - 0.5, ate: x + dentroDoGarfo + 0.5, borda: 1.5, centro: [0, p.tornozelo], dentro: () => 31.5, fora: () => 35.6, angulos: [66, 112], n: 9 }));
  um('mancal-do-tornozelo', 'canela', 'usinado', toco([0, p.tornozelo, 0], [1, 0, 0], 13, x - dentroDoGarfo - 0.5, x - 25.5, 16, 1.5));
  um('nervuras-do-garfo', 'canela', 'prata', juntar([-1, 1].map((s) => chapa([[118, -4], [122, -7.5], [168, -9], [172, -5], [172, 3], [168, 7], [122, 5.5], [118, 2]],
    { eixo: 0, de: Math.min(x + s * (meiaDaCanela - 2), x + s * (meiaDaCanela + 1.2)), ate: Math.max(x + s * (meiaDaCanela - 2), x + s * (meiaDaCanela + 1.2)), borda: 0.8 }))));
  um('pinos-do-tornozelo', 'canela', 'usinado', juntar([-1, 1].map((s) => tampa({ centro: [x + s * meiaDaCanela, p.tornozelo, 0], eixo: [s, 0, 0], raio: 9, altura: 1.4, borda: 1, sulco: 0, n: 14 }))));
  um('parafusos-do-garfo', 'canela', 'usinado', juntar([-1, 1].flatMap((s) => [98, 186].map((h) => pino([x + s * meiaDaCanela, h, 0], [s, 0, 0], 3.4)))));
  /* as travessas do garfo e as duas bielas presas nelas e no alto pelos olhais */
  const travessa = (h, z, raio) => toco([x, h, z], [1, 0, 0], raio, 4 - meiaDaCanela, meiaDaCanela - 4, 12);
  um('travessas-do-garfo', 'canela', 'preto', juntar(travessa(108, -8, 6), travessa(166, -12, 5)));
  const bielas = [-13, 13].map((dx) => [[x + dx, 108, -18], [x + dx, 168, -20]]);
  const olhais = bielas.flatMap((l) => l.map((q) => olhal(q)));
  um('olhais-das-bielas', 'canela', 'preto', juntar(olhais.map((q) => q.anel)));
  um('pinos-dos-olhais', 'canela', 'usinado', juntar(olhais.map((q) => q.pinos)));
  um('bielas-da-canela', 'canela', 'usinado', juntar(bielas.map(([de, ate]) => cabo([de, ate], 2.8, { lados: 8, passos: 1 }))));
  um('camisas-das-bielas', 'canela', 'preto', juntar(bielas.map(([[bx]]) => toco([bx, 0, -19.4], [0, 1, 0], 5, 134, 161, 10))));

  /* ---- tornozelo: o osso dele é o motor de lado e o cubo que o prende ao de inclinar ---- */
  um('cubo-do-tornozelo', 'tornozelo', 'preto', juntar(
    toco([0, p.tornozelo, 0], [1, 0, 0], 9, lado.centro[0] + lado.diametro / 2 - 5, tornozelo.centro[0] - tornozelo.espessura / 2 - 1.5, 12, 1.5),
    toco([x, p.tornozelo, 0], [0, 0, 1], 7, -lado.espessura / 2 - 1.2, lado.espessura / 2 + 1.2, 14, 1.5),
  ));

  /* ---- pé: um sapato contínuo, de bico fino, com a sola embutida por baixo e a gola em volta do tornozelo ---- */
  const planta = perfil([
    /* z, meia largura, altura do cabedal */
    [p.calcanhar, 25, 30], [p.calcanhar + 9, 34.5, 42], [-42, 38.5, 45], [-18, 40, 39.8], [8, 40.5, 37.8], [36, 41.5, 41], [62, 40.5, 37], [88, 37, 29.5], [108, 32, 23.5], [p.ponta, 21, 19],
  ]);
  const cabedal = (ini, fim, base, teto_, largura, { n = 22, ev = 2.5, ...opcoes }) => malha({ de: ini, ate: fim, eixo: 2, passo: 17, ...opcoes, secao: (z, entra) => {
    const [w] = planta(z), t_ = teto_(z), m = (base + t_) / 2, alt = (t_ - base) / 2;
    return oval({ u: x, v: m, um: w + largura - entra, ua: w + largura - entra, vm: alt - entra * 0.35, va: alt - entra, e: 2.7, ev }, n);
  } });
  um('sola', 'pe', 'borracha', cabedal(p.calcanhar + 1, p.ponta - 1, 0, () => 13, -1.2, { passo: 24, borda: 4, redondo: 10, ev: 7, n: 18 }));
  um('sapato', 'pe', 'preto', cabedal(p.calcanhar, p.ponta, 7, (z) => planta(z)[1], 0, { borda: 5, redondo: 12, sulcos: [{ h: 56, w: LINHA.largura, d: LINHA.fundo }] }));
  /* a gola em que o tornozelo entra, aberta para fora onde vai o motor de inclinar */
  /* a gola é oval, mais estreita de lado, para caber entre as chapas do garfo */
  const ovalDaGola = (h, g_, r) => [x + 0.72 * r * Math.cos(g_ * RAD), r * Math.sin(g_ * RAD)];
  um('colar-do-pe', 'pe', 'borracha', juntar(
    faixa({ eixo: 1, de: 33, ate: 50, borda: 4, ponto: ovalDaGola, dentro: () => 24, fora: () => 31.5, angulos: [56, 304], n: 12 }),
    faixa({ eixo: 1, de: 31, ate: 36, borda: 1.6, ponto: ovalDaGola, dentro: () => 24.5, fora: () => 32, angulos: [-64, 64], n: 7 }),
  ));
  const z0 = lado.espessura / 2 + g;
  um('orelhas-do-pe', 'pe', 'preto', juntar([-1, 1].map((s) => chapa(orelha(x, p.tornozelo), { eixo: 2, de: Math.min(s * z0, s * (z0 + 6.5)), ate: Math.max(s * z0, s * (z0 + 6.5)), borda: 2.5 }))));
  um('pinos-do-pe', 'pe', 'usinado', juntar([-1, 1].map((s) => rente({ centro: [x, p.tornozelo, s * (z0 + 6.5)], eixo: [0, 0, s], raio: 6, altura: 1.2, n: 16 }))));

  return [...meio, ...doisLados(esquerdo)];
}

/* o contorno (x, y) de uma orelha: meia roda no eixo e os dois pés no cabedal */
const orelha = (x, y) => [[x - 17, 28], [x + 17, 28], ...circulo([x, y], 10.5, 10).slice(0, 6)];
