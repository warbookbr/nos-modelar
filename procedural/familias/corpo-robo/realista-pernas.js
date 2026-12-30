/* realista-pernas.js — a bacia e as pernas do nível realista: a cintura pélvica em trapézio que desce pelos lados dos quadris e deixa os tambores à vista, a carcaça do quadril que
   nasce no motor e entra na coxa, a coxa em placas, o joelho de tambor escuro preso por trás, a canela com o atuador atrás e o módulo por fora, e o pé com peito, contraforte e colar.
   Contrato: `pernas(ficha, arranjo)` devolve `{ nome, osso, material, vertices, faces, normais }` dos ossos de `arranjo.volumes.pernas`, dos dois lados, em mm no repouso. Os motores já vêm prontos.
   O osso de cada peça segue o que gira: a carcaça do quadril vai no `quadril-abrir`, a tampa de trás do motor de abrir no `quadril-inclinar`, o apoio do joelho na `coxa`. */
import { doisLados, gola } from './realista-partes.js';
import { BORDA, LINHA, aro, casco as contornoConvexo, chapa, cabo, circulo, juntar, rente, revolucao, tampa } from './realista-solidos.js';
import { malha, oval, perfil, faixa } from './realista-pernas-loft.js';
import { atuador, bloco, embutido, placa } from './realista-pernas-pecas.js';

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

  /* ---- bacia: o miolo entre os motores de inclinar e, por cima dos quadris, a cintura pélvica em trapézio, com uma aba de cada lado que desce por fora dos tambores ---- */
  const teto = cintura.centro[1] - cintura.espessura / 2 + 0.3, miolo = inclinar.centro[0] + inclinar.espessura / 2 + 0.5;
  /* o mais baixo que a cintura pélvica chega por cima dos quadris: a volta da carcaça e do motor em torno do eixo de flexão mais a folga */
  const baixo = p.quadril + 56, borda = x + abrir.diametro / 2 + 14;
  doMeio('bacia', 'prata', bloco([[p.quadril - 50, 21, 36, 32], [p.quadril - 40, 26, 46, 42], [p.quadril - 24, miolo, 55, 52], [baixo + 3, miolo, 57, 55]], { r: 9, borda: 4 }));
  doMeio('cintura-pelvica', 'prata', bloco([[baixo, borda - 6, 52, 50], [baixo + 6, borda, 59, 57], [baixo + 13, borda, 59, 57], [teto - 4, 110, 58, 56], [teto, 105, 54, 53]], { r: 13, borda: 2.5, sulcos: [baixo + 20] }));
  doMeio('abas-dos-quadris', 'preto', juntar([-1, 1].map((s) => chapa([[baixo + 8, -44], [baixo + 8, 44], [p.quadril + 34, 40], [p.quadril + 12, 22], [p.quadril + 12, -22], [p.quadril + 34, -40]],
    { eixo: 0, de: Math.min(s * (borda - 7), s * borda), ate: Math.max(s * (borda - 7), s * borda), borda: 3 }))));
  /* na metade de trás, o arco que acompanha a volta do tambor e fecha o vão entre ele e a cintura */
  doMeio('misulas-dos-quadris', 'preto', juntar([-1, 1].map((s) => chapa([[miolo - 2, baixo + 3], [borda - 1, baixo + 3], [borda - 1, p.quadril + 26], [borda - 8, p.quadril + 26], [borda - 14, p.quadril + 41], [x + 20, p.quadril + 52], [x, p.quadril + 55], [miolo + 16, p.quadril + 55]].map(([px, py]) => [s * px, py]),
    { eixo: 2, de: -42, ate: -10, borda: 3 }))));
  doMeio('rasgos-das-abas', 'prata', juntar([-1, 1].flatMap((s) => [-9, 9].map((z) => cabo([[s * (borda - 1.4), p.quadril + 26, z], [s * (borda - 1.4), p.quadril + 44, z]], 2.2, { lados: 6, passos: 1 })))));
  /* o escudo da frente e a tampa de serviço de trás, placas sobrepostas que descem da cintura até o miolo */
  const escudo = [[-48, teto - 6], [48, teto - 6], [36, baixo], [23, p.quadril - 16], [13, p.quadril - 34], [-13, p.quadril - 34], [-23, p.quadril - 16], [-36, baixo]];
  doMeio('escudo-da-bacia', 'prata', chapa(escudo, { eixo: 2, de: 54, ate: 62, borda: 3.5 }));
  doMeio('tampa-de-servico-da-bacia', 'prata', chapa(oitavado(0, p.quadril + 47, 34, 33, 11), { eixo: 2, de: -61, ate: -52, borda: 3 }));
  doMeio('venezianas-da-bacia', 'preto', juntar([0, 1, 2].map((i) => cabo([[-17, p.quadril + 34 + i * 9, -60.6], [17, p.quadril + 34 + i * 9, -60.6]], 2, { lados: 6, passos: 1 }))));
  parafusos(doMeio, 'da-bacia', [
    ...[-1, 1].flatMap((s) => [
      [[s * 37, teto - 14, 61.6], [0, 0, 1], 4.6], [[s * 96, baixo + 11, 59], [0, 0, 1], 4.4], [[s * 25, p.quadril + 72, -60.8], [0, 0, -1], 4.4],
      [[s * borda, baixo + 2, 26], [s, 0, 0], 4.4],
    ]),
    [[0, p.quadril - 24, 61.6], [0, 0, 1], 4.6],
  ]);
  /* o anel preto de cada lado do miolo, onde o motor de inclinar sai para o quadril */
  doMeio('aros-dos-motores', 'preto', juntar([-1, 1].map((s) => aro({ centro: [s * (miolo - 0.4), p.quadril, 0], eixo: [1, 0, 0], raio: 38.8, dentro: 35.7, largura: 3.2, n: 20 }))));

  /* ---- quadril: uma carcaça só, que embrulha o motor de girar e sobe pela frente do motor de abrir até o eixo dele; o tambor fica à vista por cima ---- */
  const R = abrir.diametro / 2 + g, zf = abrir.espessura / 2 + g;
  const baixoDaCapa = girar.centro[1] - girar.espessura / 2 + 4, altoDoColar = p.quadril - abrir.diametro / 2 - g + 0.5;
  const doColar = perfil([[baixoDaCapa, 43.4, 43.8], [baixoDaCapa + 12, 44.6, 45.6], [altoDoColar - 11, 45.4, 46], [altoDoColar, 44, 46]]);
  const daFrente = perfil([
    /* altura, meia largura, frente */
    [altoDoColar, 42, 46], [p.quadril - 24, 34, 47], [p.quadril, 30, 47], [p.quadril + 14, 27, 46.5], [p.quadril + 23, 21, 45.5], [p.quadril + 28, 11, 44],
  ]);
  um('carcaca-do-quadril', 'quadril-abrir', 'prata', malha({ de: baixoDaCapa, ate: p.quadril + 28, passo: 15, borda: 3, extras: [altoDoColar - 0.2, altoDoColar + 0.2], secao: (h, entra) => {
    if (h < altoDoColar) {
      /* por dentro, o colar se afasta no alto, para a perna fechada não bater no miolo da bacia */
      const [ua, va] = doColar(h), um_ = Math.min(40.6, 40.6 - 0.2 * (h - (altoDoColar - 7)));
      return oval({ u: x, v: 0, um: um_ - entra, ua: ua - entra, vm: ua - entra, va: va - entra, e: 2.15 }, 26);
    }
    const [w, frente] = daFrente(h);
    return oval({ u: x, v: (frente + zf) / 2, um: Math.min(w, 40) - entra, ua: w - entra, vm: (frente - zf) / 2 - entra * 0.4, va: (frente - zf) / 2 - entra * 0.6, e: 2.6, ev: 4 }, 26);
  } }));
  /* a face de fora, que abraça o tambor e liga a frente ao colar */
  um('face-de-fora-do-quadril', 'quadril-abrir', 'prata', faixa({ de: 4, ate: zf - 6, passo: 40, borda: 3.5, centro: [x, p.quadril], dentro: () => R - 0.5, fora: () => R + 2.6, angulos: [-72, 12], n: 9 }));
  um('cubo-do-quadril', 'quadril-abrir', 'preto', aro({ centro: [x, p.quadril, 47.6], eixo: [0, 0, 1], raio: 21, dentro: 14, largura: 4, borda: 1.4, n: 20 }));
  um('miolo-do-cubo-do-quadril', 'quadril-abrir', 'prata', tampa({ centro: [x, p.quadril, 47.6], eixo: [0, 0, 1], raio: 11, altura: 1.6, borda: 1, sulco: 0, n: 12 }));
  parafusos(de('quadril-abrir'), 'da-carcaca-do-quadril', [...[-1, 1].map((s) => [[x + s * 24, p.quadril - 35, 46.3], [0, 0, 1], 4.4]), ...[-30].map((t) => [[x + (R + 2.6) * Math.cos(t * RAD), p.quadril + (R + 2.6) * Math.sin(t * RAD), 26], [Math.cos(t * RAD), Math.sin(t * RAD), 0], 4.2])]);
  /* o flange de saída do motor de inclinar, que leva o de abrir e fecha a fresta entre os dois */
  um('flange-do-quadril', 'quadril-inclinar', 'preto', toco([0, p.quadril, 0], [1, 0, 0], 34, inclinar.centro[0] + inclinar.espessura / 2 + 2.45, x - abrir.diametro / 2 + 6.5, 24, 0.8));
  /* atrás do motor de abrir: o degrau em aro, a caixa de ligação deslocada para baixo e o cabo que volta ao flange */
  const zt = -abrir.espessura / 2;
  um('degrau-do-motor-do-quadril', 'quadril-inclinar', 'preto', aro({ centro: [x, p.quadril, zt - 2], eixo: [0, 0, 1], raio: 33, dentro: 27, largura: 5, borda: 1.4, n: 26 }));
  um('caixa-de-ligacao-do-quadril', 'quadril-inclinar', 'prata', chapa(oitavado(x + 15, p.quadril - 2, 8, 19, 4), { eixo: 2, de: zt - 9, ate: zt + 1, borda: 2.5 }));
  um('aletas-do-motor-do-quadril', 'quadril-inclinar', 'preto', juntar([-15, -7, 1].map((dx) => cabo([[x + dx, p.quadril - 14, zt - 0.5], [x + dx, p.quadril + 16, zt - 0.5]], 2.6, { lados: 6, passos: 1 }))));
  um('cabo-do-motor-do-quadril', 'quadril-inclinar', 'borracha', cabo([[x + 15, p.quadril - 17, zt - 6], [x + 10, p.quadril - 28, zt - 7], [x - 12, p.quadril - 31, zt - 6], [x - 33, p.quadril - 28, zt - 4], [x - 38.5, p.quadril - 24, -37]], 3.4, { lados: 8, passos: 3 }));
  um('prensa-cabo-do-quadril', 'quadril-inclinar', 'prata', toco([x - 38.5, p.quadril - 24, -37], [0, 0.5, 1], 5, -4, 3, 10));
  parafusos(de('quadril-inclinar'), 'do-motor-do-quadril', [-9, 13].map((dy) => [[x + 15, p.quadril - 2 + dy, zt - 9], [0, 0, -1], 3.6]));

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
  um('gola-da-coxa', 'coxa', 'preto', gola(x, alto, girar.diametro / 2, { parede: 1.2, n: 18 }));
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
    [112, 35.6, 0, 15.5, 3.6], [135, 36, -1, 18, 3.5], [160, 37.5, -8, 21, 3.5], [178, 41, -22, 23, 3.8], [210, 42, -34, 27, 3.2], [252, 42, -42, 30, 2.8], [295, 40, -42, 31, 2.8], [cimo, 35.5, -30, 27, 4],
  ]);
  const voltaDaCanela = (h) => { const [w, tras, frente, e] = linhasDaCanela(h), m = (frente - tras) / 2; return { u: x, v: (frente + tras) / 2, um: w, ua: w, vm: m, va: m, e }; };
  um('canela', 'canela', 'prata', malha({ de: 112, ate: cimo, passo: 32, borda: BORDA.casca, sulcos: [{ h: 196, w: LINHA.largura, d: LINHA.fundo }], secao: (h, entra) => {
    const q = voltaDaCanela(h);
    return oval({ ...q, um: q.um - entra, ua: q.ua - entra, vm: q.vm - entra, va: q.va - entra, mordidas: [{ t: 0, meia: 3.6, fundo: 1.8 }, { t: 180, meia: 3.6, fundo: 1.8 }] }, 20);
  } }));
  um('placa-de-cima-da-canela', 'canela', 'prata', placa(voltaDaCanela, 205, cimo - 8, rec(205, cimo - 8, 26, 44), { alto: 2.6 }));
  um('placa-de-baixo-da-canela', 'canela', 'prata', placa(voltaDaCanela, 122, 187, rec(122, 187, 42, 24), { alto: 2.4 }));
  const naFrente = (h, dx, d) => { const q = voltaDaCanela(h); return [[x + dx, h, q.v + q.va * (1 - (Math.abs(dx) / q.ua) ** q.e) ** (1 / q.e) + d], [0, 0, 1]]; };
  parafusos(de('canela'), 'da-placa-da-canela', [...[-1, 1].flatMap((s) => [[...naFrente(cimo - 19, s * 16, 2.2), 4.4], [...naFrente(132, s * 9, 2), 3.8]])]);
  um('rasgos-da-canela', 'canela', 'preto', juntar([-7, 7].map((dx) => cabo([150, 174].map((h) => [x + dx, h, naFrente(h, dx, 1.6)[0][2]]), 2.4, { lados: 6, passos: 2 }))));
  /* o módulo do acionamento por fora, com as aletas, e o cabo que sai dele para dentro da casca */
  const fora = x + 49;
  um('junta-do-modulo-da-canela', 'canela', 'borracha', chapa(oitavado(258, -9, 36, 21, 8), { eixo: 0, de: x + 36, ate: x + 44, borda: 1.5 }));
  um('modulo-da-canela', 'canela', 'preto', chapa(oitavado(258, -9, 33, 18.5, 8), { eixo: 0, de: x + 39, ate: fora, borda: 4 }));
  um('aletas-do-modulo', 'canela', 'prata', juntar([-8, 0, 8].map((dz) => cabo([[fora, 240, -9 + dz], [fora, 268, -9 + dz]], 1.9, { lados: 6, passos: 1 }))));
  um('cabo-do-modulo', 'canela', 'borracha', cabo([[x + 44, 288, -12], [x + 45, 305, -17], [x + 40, 312, -27], [x + 30, 312, -31]], 3.6, { lados: 8, passos: 4 }));
  parafusos(de('canela'), 'do-modulo-da-canela', [281, 233].map((h) => [[fora, h, -9], [1, 0, 0], 3.8]));
  const garfo = contornoConvexo([...circulo([p.tornozelo, 0], 14, 14), [215, -22], [215, 19], [130, -17], [130, 16]]);
  um('garfo-da-canela', 'canela', 'prata', juntar([-1, 1].map((s) => chapa(garfo,
    { eixo: 0, de: Math.min(x + s * (meiaDaCanela - chapaDoGarfo), x + s * meiaDaCanela), ate: Math.max(x + s * (meiaDaCanela - chapaDoGarfo), x + s * meiaDaCanela), borda: 3 }))));
  um('nervuras-do-garfo', 'canela', 'preto', juntar([-1, 1].map((s) => chapa([[104, -4], [110, -7], [168, -9], [174, -5], [174, 3], [168, 7], [110, 4.5], [104, 2]],
    { eixo: 0, de: Math.min(x + s * (meiaDaCanela - 2), x + s * (meiaDaCanela + 1.2)), ate: Math.max(x + s * (meiaDaCanela - 2), x + s * (meiaDaCanela + 1.2)), borda: 0.8 }))));
  um('pinos-do-tornozelo', 'canela', 'preto', juntar([-1, 1].map((s) => tampa({ centro: [x + s * meiaDaCanela, p.tornozelo, 0], eixo: [s, 0, 0], raio: 10, altura: 1.6, borda: 1, sulco: 0, n: 8 }))));
  parafusos(de('canela'), 'do-garfo', [-1, 1].flatMap((s) => [[[x + s * meiaDaCanela, p.tornozelo, 0].map((v, e) => (e ? v : v + s * 1.6)), [s, 0, 0], 4.4], [[x + s * meiaDaCanela, 194, 2], [s, 0, 0], 4.4]]));
  /* o atuador de trás, do alto da panturrilha ao pé do garfo, cada pivô entre duas orelhas presas à casca */
  const pivoAlto = [x, 232, -51], pivoBaixo = [x, 121, -23];
  const haste = atuador(pivoAlto, pivoBaixo);
  um('camisa-do-atuador', 'canela', 'preto', haste.preto);
  um('haste-do-atuador', 'canela', 'prata', haste.prata);
  um('orelhas-do-atuador', 'canela', 'prata', juntar([-1, 1].flatMap((s) => [
    chapa(contornoConvexo([...circulo([pivoAlto[1], pivoAlto[2]], 8, 6), [252, -38], [214, -32]]), { eixo: 0, de: Math.min(x + s * 6.8, x + s * 11.5), ate: Math.max(x + s * 6.8, x + s * 11.5), borda: 1.5 }),
    chapa(contornoConvexo([...circulo([pivoBaixo[1], pivoBaixo[2]], 8, 6), [138, 1], [113, 3]]), { eixo: 0, de: Math.min(x + s * 6.8, x + s * 11.5), ate: Math.max(x + s * 6.8, x + s * 11.5), borda: 1.5 }),
  ])));
  um('travessa-do-garfo', 'canela', 'preto', toco([x, 121, 0], [1, 0, 0], 8, 4 - meiaDaCanela, meiaDaCanela - 4, 14, 1.5));
  um('eixos-do-atuador', 'canela', 'prata', juntar([pivoAlto, pivoBaixo].map((c) => toco(c, [1, 0, 0], 3.4, -13.2, 13.2, 8))));

  /* ---- tornozelo: o osso dele é o motor de lado e o cubo que o prende ao de inclinar ---- */
  um('cubo-do-tornozelo', 'tornozelo', 'preto', juntar(
    toco([0, p.tornozelo, 0], [1, 0, 0], 9, lado.centro[0] + lado.diametro / 2 - 5, tornozelo.centro[0] - tornozelo.espessura / 2 - 1.5, 12, 1.5),
    toco([x, p.tornozelo, 0], [0, 0, 1], 7, -lado.espessura / 2 - 1.2, lado.espessura / 2 + 1.2, 14, 1.5),
  ));

  /* ---- pé: a sola e a vira como apoio; o cabedal com o peito e o calcanhar mais altos que o vão do tornozelo, a placa do peito, o contraforte, a biqueira e o colar ---- */
  const mx = f.pe.largura / 2;
  const planta = perfil([
    /* z, meia largura, altura do cabedal */
    [p.calcanhar, 27, 33], [p.calcanhar + 12, 36, 44], [-38, 39, 43], [-24, 40, 39], [0, 39.5, 36.5], [27, 40.5, 49], [42, 41, 50], [60, mx - 0.5, 44], [88, mx, 36], [112, 37, 29], [p.ponta, 23, 23],
  ]);
  const cabedal = (ini, fim, base, teto_, largura, { n = 18, ...opcoes }) => malha({ de: ini, ate: fim, eixo: 2, passo: 17, ...opcoes, secao: (z, entra) => {
    const [w] = planta(z), b = base, t = teto_(z), m = (b + t) / 2, alt = (t - b) / 2;
    return oval({ u: x, v: m, um: w + largura - entra, ua: w + largura - entra, vm: alt - entra * 0.35, va: alt - entra, e: 2.9, ev: opcoes.ev ?? 2.5 }, n);
  } });
  um('sola', 'pe', 'borracha', cabedal(p.calcanhar, p.ponta, 0, () => 12, 0, { passo: 30, borda: 3, redondo: 9, ev: 9, n: 15 }));
  um('vira-da-sola', 'pe', 'preto', cabedal(p.calcanhar + 1, p.ponta - 1, 10.5, () => 15, -0.2, { passo: 30, borda: 1.5, redondo: 8, ev: 6, n: 15 }));
  um('sapato', 'pe', 'preto', cabedal(p.calcanhar + 2, p.ponta - 3, 12, (z) => planta(z)[1], -1.6, { borda: 5, redondo: 18, sulcos: [{ h: 66, w: LINHA.largura, d: LINHA.fundo }] }));
  um('biqueira', 'pe', 'borracha', cabedal(74, p.ponta - 0.6, 12, (z) => planta(z)[1] + 2.4, 0, { borda: 2.5, redondo: 10, n: 18 }));
  const noPeito = (z) => { const [w] = planta(z), t = planta(z)[1], m = (12 + t) / 2, alt = (t - 12) / 2; return { u: x, v: m, um: w - 1.6, ua: w - 1.6, vm: alt, va: alt, e: 2.9, ev: 2.5 }; };
  um('placa-do-peito-do-pe', 'pe', 'prata', placa(noPeito, 30, 71, (z) => { const m = 56 - 30 * ((z - 30) / 41); return [90 - m, 90 + m]; }, { eixo: 2, alto: 2, borda: 2, passo: 13 }));
  const doContraforte = perfil([[p.calcanhar + 0.6, 27, 36], [p.calcanhar + 10, 37, 54], [-42, 40, 55], [-30, 40, 46]]);
  um('contraforte', 'pe', 'borracha', malha({ de: p.calcanhar + 0.6, ate: -30, eixo: 2, passo: 10, borda: 3, redondo: 7, secao: (z, entra) => {
    const [w, t] = doContraforte(z), m = (14 + t) / 2, alt = (t - 14) / 2;
    return oval({ u: x, v: m, um: w - 0.4 - entra, ua: w - 0.4 - entra, vm: alt - entra * 0.35, va: alt - entra, e: 3, ev: 2.8 }, 16);
  } }));
  parafusos(de('pe'), 'do-peito-do-pe', [-9, 9].map((dx) => [[x + dx, planta(61)[1] + 1.7, 61], [0, 1, 0.3], 3.6]));
  um('costuras-do-pe', 'pe', 'borracha', juntar([-1, 1].map((s) => cabo([-28, 0, 30, 62].map((z) => [x + s * (planta(z)[0] - 2), 23 + (z > 30 ? 3 : 0), z]), 1.1, { lados: 4, passos: 3 }))));
  /* o colar em que o tornozelo entra, aberto para fora onde vai o motor de inclinar */
  um('colar-do-pe', 'pe', 'preto', juntar(
    faixa({ eixo: 1, de: 33, ate: 50, borda: 3.5, centro: [x, 0], dentro: () => 24, fora: () => 31, angulos: [56, 304], n: 12 }),
    faixa({ eixo: 1, de: 31, ate: 35.2, borda: 1.4, centro: [x, 0], dentro: () => 24.5, fora: () => 31.5, angulos: [-64, 64], n: 9 }),
  ));
  const z0 = lado.espessura / 2 + g;
  um('orelhas-do-pe', 'pe', 'preto', juntar([-1, 1].map((s) => chapa(orelha(x, p.tornozelo), { eixo: 2, de: Math.min(s * z0, s * (z0 + 6.5)), ate: Math.max(s * z0, s * (z0 + 6.5)), borda: 2.5 }))));
  um('pinos-do-pe', 'pe', 'prata', juntar([-1, 1].map((s) => rente({ centro: [x, p.tornozelo, s * (z0 + 6.5)], eixo: [0, 0, s], raio: 6, altura: 1.2, n: 8 }))));

  return [...meio, ...doisLados(esquerdo)];
}

/* o contorno (x, y) de uma orelha: meia roda no eixo e os dois pés no cabedal */
const orelha = (x, y) => [[x - 17, 28], [x + 17, 28], ...circulo([x, y], 10.5, 10).slice(0, 6)];
