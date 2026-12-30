/* realista-pernas.js — a bacia e as pernas do nível realista: a bacia de peça única que abre em dois arcos por cima dos barris dos quadris, o barril de revolução em volta do eixo de inclinar,
   a carcaça do quadril que desce das faces do motor de abrir até a coxa, a coxa em placas, o joelho de tambor escuro, a canela com panturrilha e o garfo que sai de dentro dela, e o sapato contínuo.
   Contrato: `pernas(ficha, arranjo)` devolve `{ nome, osso, material, vertices, faces, normais }` dos ossos de `arranjo.volumes.pernas`, dos dois lados, em mm no repouso. Os motores já vêm prontos.
   O osso de cada peça segue o que gira: a carcaça do quadril vai no `quadril-abrir`, o barril no `quadril-inclinar`, o apoio do joelho na `coxa`. */
import { doisLados, gola } from './realista-partes.js';
import { LINHA, aro, casco as contornoConvexo, chapa, cabo, circulo, juntar, rente, revolucao, tampa } from './realista-solidos.js';
import { malha, oval, perfil, faixa } from './realista-pernas-loft.js';
import { atuador, embutido, placa } from './realista-pernas-pecas.js';
import { bacia, voltaDaBacia } from './realista-pernas-bacia.js';

const RAD = Math.PI / 180;
/* o raio do barril do quadril, em volta do eixo de inclinar */
const RAIO_DO_BARRIL = 47;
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

  /* ---- bacia: a peça única, do motor da cintura aos dois arcos por cima dos barris ---- */
  const teto = cintura.centro[1] - cintura.espessura / 2 + 0.3;
  const daBacia = { eixo: p.quadril, teto, raio: RAIO_DO_BARRIL + 2.8 }, naBacia = voltaDaBacia(daBacia);
  doMeio('bacia', 'prata', bacia(daBacia));
  /* o escudo da frente e a tampa de trás: placas que acompanham a casca, com o contorno em curva */
  const sobreABacia = (meia, de_, ate, alto) => faixa({ eixo: 0, de: -meia, ate: meia, passo: 12, borda: 2, n: 8, dentro: () => -1.2, fora: () => alto, ponto: (h, g_, r) => naBacia(h, g_, r),
    angulos: (h) => { const q = Math.abs(h / meia) ** 2.4, m = (de_ + ate) / 2, s = ((ate - de_) / 2) * (1 - 0.45 * q); return [m - s, m + s]; } });
  doMeio('escudo-da-bacia', 'prata', sobreABacia(27, -38, 58, 2));
  doMeio('tampa-de-servico-da-bacia', 'prata', sobreABacia(27, 122, 188, 2));
  parafusos(doMeio, 'da-bacia', [...[-1, 1].flatMap((s) => [[s * 18, 44], [s * 18, 135]]), [0, -26]].map(([px, g_]) => {
    const [z, y] = naBacia(px, g_, 0.9), [z1, y1] = naBacia(px, g_, 1.9);
    return [[px, y, z], [0, y1 - y, z1 - z], 3.8];
  }));

  /* ---- o barril, de revolução em volta do eixo de inclinar: o disco de dentro, o cubo e a tampa abaulada de fora, com a face usinada ---- */
  const noEixo = [0, p.quadril, 0], deX = [1, 0, 0], meia = abrir.diametro / 2;
  um('disco-de-dentro-do-barril', 'quadril-inclinar', 'usinado', toco(noEixo, deX, RAIO_DO_BARRIL, x - meia - 2.4, x - meia - 0.4, 24, 0.7));
  um('encaixe-do-disco-do-barril', 'quadril-inclinar', 'preto', toco(noEixo, deX, 27, x - meia - 4.25, x - meia - 1.6, 14, 0.5));
  um('cubo-de-dentro-do-barril', 'quadril-inclinar', 'preto', toco(noEixo, deX, 20, x - meia - 1, x - meia + 10, 14));
  um('cubo-de-fora-do-barril', 'quadril-inclinar', 'preto', toco(noEixo, deX, 20, x + meia - 1.5, x + 46.5, 14));
  um('tampa-do-barril', 'quadril-inclinar', 'preto', revolucao([[38, 45.6], [RAIO_DO_BARRIL, 49.2], [RAIO_DO_BARRIL, 50], [45, 51.8], [40, 54], [33, 55.2], [27.5, 55.2], [26.5, 53.6]], { centro: [x, p.quadril, 0], eixo: deX, n: 30 }));
  um('face-usinada-do-barril', 'quadril-inclinar', 'usinado', tampa({ centro: [x + 53.8, p.quadril, 0], eixo: deX, raio: 26, altura: 2, borda: 1.2, sulco: 0, n: 22 }));

  /* ---- quadril: as duas orelhas concêntricas ao eixo de abrir, nas faces do motor, e a carcaça que desce delas, envolve o motor de girar e entra na coxa ---- */
  const zo = abrir.espessura / 2 + 2.5, ze = zo + 6.5;
  /* cada orelha é um loft que começa dentro da carcaça, com a mesma largura dela, e acaba em meia roda concêntrica ao eixo de abrir: sem emenda em ponta */
  const daOrelha = perfil([
    /* altura sobre o eixo, meia largura de dentro e de fora, face */
    [-60, 10, 9, 30.4], [-56, 22, 20, 31.2], [-50, 28.5, 25.5, 32], [-42, 30.5, 26.4, ze], [-24, 30.5, 27, ze], [-8, 31, 30, ze], [0, 31, 31, ze], [12, 28.6, 28.6, ze], [22, 21.8, 21.8, ze], [28, 13.3, 13.3, ze - 1], [31, 5, 5, ze - 2.5],
  ]);
  um('orelhas-do-quadril', 'quadril-abrir', 'prata', juntar([-1, 1].map((s) => malha({ de: p.quadril - 60, ate: p.quadril + 31, borda: 1.6, extras: [-55, -49, -42, -16, 0, 9, 17, 24, 28].map((v) => p.quadril + v), secao: (h, entra) => {
    const [dentro, fora, face] = daOrelha(h - p.quadril), meia = (dentro + fora) / 2 - entra;
    return oval({ u: x + (fora - dentro) / 2, v: (s * (zo + face)) / 2, um: meia, ua: meia, vm: (face - zo) / 2 - entra * 0.6, va: (face - zo) / 2 - entra * 0.6, e: 2.6, ev: 4.5 }, 13);
  } }))));
  const doQuadril = perfil([
    /* altura sobre o eixo, meia largura de dentro e de fora, meio fundo de trás e da frente */
    [-97, 42.5, 43.4, 43.5, 43.8], [-86, 42.5, 43, 43.5, 46], [-76, 42.5, 41.5, 43, 45], [-74, 42.5, 41.5, 42.5, 44.5], [-67, 39.5, 36.2, 39.5, 40.5], [-59, 35, 29.8, 33.5, 34], [-52, 32, 26, 31, 31], [-44, 30.5, 24.8, 30, 30],
  ]);
  um('carcaca-do-quadril', 'quadril-abrir', 'preto', malha({ de: p.quadril - 97, ate: p.quadril - 44, passo: 8, borda: 1.2, secao: (h, entra) => {
    const [dentro, fora, tras, frente] = doQuadril(h - p.quadril);
    return oval({ u: x, v: 0, um: dentro - entra, ua: fora - entra, vm: tras - entra, va: frente - entra, e: 2.2 }, 22);
  } }));
  um('flange-do-quadril', 'quadril-abrir', 'preto', juntar([-1, 1].map((s) => rente({ centro: [x, p.quadril, s * (ze - 0.4)], eixo: [0, 0, s], raio: 17, altura: 2.4, n: 20 }))));
  um('miolo-do-flange-do-quadril', 'quadril-abrir', 'usinado', juntar([-1, 1].map((s) => rente({ centro: [x, p.quadril, s * (ze + 1.4)], eixo: [0, 0, s], raio: 8, altura: 1.8, n: 14 }))));

  /* ---- coxa: a casca com a divisão transversal, a placa da frente em duas, a tampa rebaixada por fora ---- */
  const alto = girar.centro[1] - girar.espessura / 2 - g, raioDoJoelho = joelho.diametro / 2 + 1.5, meiaDoJoelho = joelho.espessura / 2 - 1;
  const linhasDaCoxa = perfil([
    /* altura, centro x, dentro, fora, trás, frente, canto */
    [p.joelho + 40, x, 23, 23, 29, 34, 3.2], [p.joelho + 62, x, 24.6, 24.8, 32, 40, 3], [p.joelho + 100, x, 29, 31, 37, 43, 2.7], [p.joelho + 150, x, 36, 41, 44, 47, 2.4],
    [alto - 14, x, 42, 44, 44.5, 46.5, 2.2], [alto, x, 42, 43.4, 43.5, 43.8, 2.15],
  ]);
  const voltaDaCoxa = (h) => { const [u, um_, ua, vm, va, e] = linhasDaCoxa(h); return { u, v: 0, um: um_, ua, vm, va, e }; };
  const corte = p.joelho + 152;
  um('coxa', 'coxa', 'prata', malha({ de: p.joelho + 40, ate: alto, passo: 32, borda: 1.2, sulcos: [{ h: corte, w: LINHA.largura, d: LINHA.fundo }], secao: (h, entra) => {
    const q = voltaDaCoxa(h);
    return oval({ ...q, um: q.um - entra, ua: q.ua - entra, vm: q.vm - entra, va: q.va - entra, mordidas: [{ t: 0, meia: 3.6, fundo: 1.8 }, { t: 180, meia: 3.6, fundo: 1.8 }] }, 22);
  } }));
  um('gola-da-coxa', 'coxa', 'borracha', gola(x, alto, girar.diametro / 2, { parede: 1.2, sobe: 4, n: 18 }));
  um('placa-de-cima-da-coxa', 'coxa', 'prata', placa(voltaDaCoxa, corte + 7, alto - 7, rec(corte + 7, alto - 7, 30, 42), { alto: 2.4 }));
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
  /* a casca com a panturrilha: larga em cima, mais por fora que por dentro, e curva até o tornozelo, com o garfo saindo de dentro dela */
  const pe0 = p.tornozelo + 35;
  const linhasDaCanela = perfil([
    /* altura, meia largura de dentro e de fora, trás (z), frente (z), canto */
    [pe0, 32.5, 33, -10, 15, 2.5], [112, 36, 36.5, -13.5, 19.5, 2.5], [150, 36, 38, -18, 21.5, 2.5], [190, 37, 41.5, -28, 26, 2.4], [232, 40, 46, -41, 30.5, 2.3], [272, 41, 47.5, -45, 33, 2.3], [305, 38.5, 43.5, -39, 31.5, 2.5], [cimo, 34.5, 36, -28, 27, 3.2],
  ]);
  const voltaDaCanela = (h) => { const [dentro, foraW, tras, frente, e] = linhasDaCanela(h), m = (frente - tras) / 2; return { u: x, v: (frente + tras) / 2, um: dentro, ua: foraW, vm: m, va: m, e }; };
  um('canela', 'canela', 'prata', malha({ de: pe0, ate: cimo, passo: 17, borda: 6, sulcos: [{ h: 142, w: LINHA.largura, d: LINHA.fundo }], secao: (h, entra) => {
    const q = voltaDaCanela(h);
    return oval({ ...q, um: q.um - entra, ua: q.ua - entra, vm: q.vm - entra, va: q.va - entra }, 26);
  } }));
  /* a placa da frente, em gota: estreita no pé e cheia na altura da panturrilha */
  um('placa-da-canela', 'canela', 'prata', placa(voltaDaCanela, 156, cimo - 10, rec(156, cimo - 10, 17, 46), { alto: 2.2, n: 7, passo: 20 }));
  /* a janela oval de cada lado, com a borda escura */
  const oblonga = (de_, ate, t0, meiaA) => (h) => { const k = (2 * h - de_ - ate) / (ate - de_), m = meiaA * Math.max(0.25, (1 - Math.abs(k) ** 3) ** 0.5); return [t0 - m, t0 + m]; };
  um('tampa-do-lado-da-canela', 'canela', 'prata', placa(voltaDaCanela, 201, 291, oblonga(201, 291, -12, 24), { alto: 2.4, borda: 1.6, passo: 15, n: 7 }));
  const naFrente = (h, dx, d) => { const q = voltaDaCanela(h); return [[x + dx, h, q.v + q.va * (1 - (Math.abs(dx) / q.ua) ** q.e) ** (1 / q.e) + d], [0, 0, 1]]; };
  parafusos(de('canela'), 'da-placa-da-canela', [...[-1, 1].flatMap((s) => [[...naFrente(cimo - 22, s * 16, 2.2), 4], [...naFrente(172, s * 7, 2.2), 3.4]])]);
  /* o garfo nasce dentro da casca, entre as chapas vão a meia-cana que fecha a volta do tornozelo e o mancal de dentro */
  const dentroDoGarfo = 33.5, foraDoGarfo = 38.5;
  const garfo = contornoConvexo([...circulo([p.tornozelo, 0], 14, 14), [150, -17], [150, 19]]);
  um('garfo-da-canela', 'canela', 'prata', juntar([-1, 1].map((s) => chapa(garfo, { eixo: 0, de: Math.min(x + s * dentroDoGarfo, x + s * foraDoGarfo), ate: Math.max(x + s * dentroDoGarfo, x + s * foraDoGarfo), borda: 2 }))));
  um('meia-cana-do-tornozelo', 'canela', 'preto', faixa({ eixo: 0, de: x - dentroDoGarfo - 0.5, ate: x + dentroDoGarfo + 0.5, borda: 1.5, centro: [0, p.tornozelo], dentro: () => 31.5, fora: () => 35.6, angulos: [66, 112], n: 9 }));
  um('mancal-do-tornozelo', 'canela', 'usinado', toco([0, p.tornozelo, 0], [1, 0, 0], 13, x - dentroDoGarfo - 0.5, x - 25.5, 16, 1.5));
  um('pinos-do-tornozelo', 'canela', 'usinado', juntar([-1, 1].map((s) => rente({ centro: [x + s * foraDoGarfo, p.tornozelo, 0], eixo: [s, 0, 0], raio: 10, altura: 1.6, n: 14 }))));
  /* o atuador de trás, do alto da panturrilha ao pé do garfo, cada pivô entre duas orelhas presas à casca */
  const pivoAlto = [x, 232, -51], pivoBaixo = [x, 121, -23];
  const haste = atuador(pivoAlto, pivoBaixo);
  um('camisa-do-atuador', 'canela', 'preto', haste.preto);
  um('haste-do-atuador', 'canela', 'prata', haste.prata);
  um('orelhas-do-atuador', 'canela', 'prata', juntar([-1, 1].flatMap((s) => [
    chapa(contornoConvexo([...circulo([pivoAlto[1], pivoAlto[2]], 8, 6), [252, -38], [214, -32]]), { eixo: 0, de: Math.min(x + s * 6.8, x + s * 11.5), ate: Math.max(x + s * 6.8, x + s * 11.5), borda: 1.5 }),
    chapa(contornoConvexo([...circulo([pivoBaixo[1], pivoBaixo[2]], 8, 6), [138, 1], [113, 3]]), { eixo: 0, de: Math.min(x + s * 6.8, x + s * 11.5), ate: Math.max(x + s * 6.8, x + s * 11.5), borda: 1.5 }),
  ])));
  um('travessa-do-garfo', 'canela', 'preto', toco([x, 121, 0], [1, 0, 0], 8, -dentroDoGarfo - 1, dentroDoGarfo + 1, 14, 1.5));
  um('eixos-do-atuador', 'canela', 'prata', juntar([pivoAlto, pivoBaixo].map((c) => toco(c, [1, 0, 0], 3.4, -13.2, 13.2, 8))));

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
