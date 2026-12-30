/* realista-nivel-principal-pernas.js — a bacia, as pernas e os pés do nível principal, em até 5.700 triângulos, com as tabelas de medida do realista em poucas seções. Os parafusos, os rebaixos, os
   pinos dos olhais, os prensa-cabos, as nervuras do garfo e as mordidas de lado saem; ficam os recortes grandes (os rasgos transversais, as placas e a tampa da coxa, a caixa de trás da canela), as hastes e o
   sapato com sola e colarinho. Contrato de `realista-nivel-principal.js`. Milímetro, lado esquerdo e o espelho. */
import { aneis, contorno, juntar, prisma, remendo, tubo } from './realista-nivel-perto-formas.js';
import { anelDeAltura, anelDeFundo, oitavado, torno, varrida } from './realista-nivel-principal-pernas-formas.js';
import { perfil } from './realista-pernas-loft.js';
import { naVolta } from './realista-pernas-pecas.js';
import { doisLados } from './realista-partes.js';
import { circulo } from './realista-solidos.js';

const RAD = Math.PI / 180;

export function pernas(f, a) {
  const { p, folga: g, motores } = a, x = p.ladoDoQuadril;
  const inclinar = motores['quadril-inclinar.E'], abrir = motores['quadril-abrir.E'], girar = motores['coxa.E'], joelho = motores['canela.E'], tornozelo = motores['tornozelo.E'], lado = motores['pe.E'], cintura = motores.tronco;
  const meio = [], esquerdo = [];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });
  const doMeio = (nome, material, q) => meio.push({ nome, osso: 'bacia', material, ...q });

  /* ---- bacia: a casca, com o rasgo sob a mesa ---- */
  const teto = cintura.centro[1] - cintura.espessura / 2 + 0.3, miolo = inclinar.centro[0] + inclinar.espessura / 2 + 0.5;
  const linhasDaBacia = perfil([
    [p.quadril - 50, 21, 32, 36, 2.3], [p.quadril - 36, 33, 46, 49, 2.5], [p.quadril - 10, miolo, 54, 57, 2.8], [p.quadril + 30, miolo, 56, 58, 3],
    [p.quadril + 44, 42, 57, 58, 3.1], [p.quadril + 53, 51, 58, 59, 3.3], [p.quadril + 61, 70, 59, 60, 3.4], [p.quadril + 68, 87, 60, 62, 3.6], [teto - 10, 92, 60, 62, 3.8], [teto, 87, 56, 58, 3.6],
  ]);
  const bacia = ([h, entra = 0]) => { const [w, tras, frente, e] = linhasDaBacia(h); return anelDeAltura(h, { u: 0, v: 0, um: w - entra, ua: w - entra, vm: tras - entra, va: frente - entra, e }, 16); };
  doMeio('bacia', 'prata', aneis([
    [p.quadril - 50, 4], [p.quadril - 40], [p.quadril - 14], [p.quadril + 30], [p.quadril + 50], [p.quadril + 66], [teto - 11.6], [teto - 10, 2], [teto - 8.4], [teto, 2.5],
  ].map(bacia), { vinco: 50 }));
  doMeio('aros-dos-motores', 'preto', juntar([-1, 1].map((s) => torno([s * miolo, p.quadril, 0], 0, [[37, -2], [37, 2.2]].map(([r, h]) => [r, s * h]), 10, { tampas: [false, true] }))));

  /* ---- quadril: o colar, a capa da frente com o disco no aro escuro, a aba por cima ---- */
  const R = abrir.diametro / 2 + g, zf = abrir.espessura / 2 + g;
  const baixoDaCapa = girar.centro[1] - girar.espessura / 2 + 4, altoDoColar = p.quadril - abrir.diametro / 2 - g + 0.5;
  const doColar = perfil([[baixoDaCapa, 43.4, 43.8], [baixoDaCapa + 12, 44.6, 45.6], [altoDoColar - 11, 45.6, 46], [altoDoColar, 39, 39.5]]);
  um('colar-do-quadril', 'quadril-abrir', 'prata', aneis([[baixoDaCapa, 1], [baixoDaCapa + 12], [altoDoColar]].map(([h, entra = 0]) => {
    const [ua, va] = doColar(h), um_ = Math.min(40.6, 40.6 - 0.2 * (h - (altoDoColar - 7)));
    const cabe = (r) => Math.max(r, girar.diametro / 2 + 1.6) - entra;
    return anelDeAltura(h, { u: x, v: 0, um: cabe(um_), ua: cabe(ua), vm: cabe(ua), va: cabe(va), e: 2.15 }, 14);
  })));
  const daCapa = perfil([
    [altoDoColar - 14, 42, 45, 46.9], [p.quadril - 30, 42.4, 47, 47], [p.quadril - 6, 42.4, 47.5, 47.8], [p.quadril + 14, 40, 44, 47.5], [p.quadril + 29, 29, 32, 41.5], [p.quadril + 38, 11, 13, 39.5],
  ]);
  um('capa-do-quadril', 'quadril-abrir', 'prata', aneis([[altoDoColar - 14, 2], [p.quadril - 8], [p.quadril + 16], [p.quadril + 29], [p.quadril + 37, 2]].map(([h, entra = 0]) => {
    const [dentro, fora, frente] = daCapa(h), v = (frente + zf - 0.5) / 2, m = (frente - zf + 0.5) / 2;
    return anelDeAltura(h, { u: x, v, um: dentro - 0.6 - entra, ua: fora - entra, vm: m - entra * 0.3, va: m - entra * 0.6, e: 2.3, ev: 3 }, 14);
  })));
  um('tampa-do-quadril', 'quadril-abrir', 'prata', torno([x + 1, p.quadril - 3, 48], 2, [[20.8, -2], [20.8, 0.8], [19.6, 1.9]], 14, { tampas: [false, true], vinco: 35 }));
  um('aro-da-tampa-do-quadril', 'quadril-abrir', 'preto', torno([x + 1, p.quadril - 3, 48], 2, [[22.6, -2], [22.6, 1]], 14, { tampas: [false, true] }));
  um('aba-do-quadril', 'quadril-abrir', 'prata', varrida([[R + 0.4, -20], [R + 2.3, -18], [R + 2.3, zf - 0.8], [R + 0.4, zf + 0.8]], -20, 92, 4,
    (t, r, z) => [x + r * Math.cos(t), p.quadril + r * Math.sin(t), z]));
  um('flange-do-quadril', 'quadril-inclinar', 'usinado', torno([0, p.quadril, 0], 0, [[33, inclinar.centro[0] + inclinar.espessura / 2 + 2.5], [33, x - abrir.diametro / 2 + 4]], 8, { tampas: [false, false] }));
  um('tampa-de-tras-do-quadril', 'quadril-inclinar', 'preto', torno([x, p.quadril, -abrir.espessura / 2 - 3], 2, [[31, 4], [31, -1.5], [29.5, -3]], 10, { tampas: [false, true], vinco: 35 }));

  /* ---- coxa: a casca com a divisão transversal, as duas placas da frente e a tampa de fora ---- */
  const alto = girar.centro[1] - girar.espessura / 2 - g, raioDoJoelho = joelho.diametro / 2 + 1.5, meiaDoJoelho = joelho.espessura / 2 - 1;
  const linhasDaCoxa = perfil([
    [p.joelho + 40, x, 23, 23, 29, 34, 3.2], [p.joelho + 62, x, 24.6, 24.8, 32, 40, 3], [p.joelho + 100, x, 29, 31, 37, 43, 2.7], [p.joelho + 150, x, 36, 41, 44, 47, 2.4],
    [p.joelho + 195, x, 40, 45, 46, 49, 2.4], [alto - 14, x, 42, 44, 44.5, 46.5, 2.2], [alto, x, 42, 43.4, 43.5, 43.8, 2.15],
  ]);
  const voltaDaCoxa = (h, entra = 0) => { const [u, um_, ua, vm, va, e] = linhasDaCoxa(h); return { u, v: 0, um: um_ - entra, ua: ua - entra, vm: vm - entra, va: va - entra, e }; };
  const corte = p.joelho + 172;
  um('coxa', 'coxa', 'prata', aneis([[p.joelho + 40, 2], [p.joelho + 62], [p.joelho + 120], [corte - 1.6], [corte, 1.8], [corte + 1.6], [alto - 12], [alto, 0.6]].map(([h, entra]) => anelDeAltura(h, voltaDaCoxa(h, entra), 14))));
  um('gola-da-coxa', 'coxa', 'borracha', torno([x, alto, 0], 1, [[girar.diametro / 2 + 2, -2.5], [girar.diametro / 2 + 2, 3], [girar.diametro / 2 + 0.2, 0.5]], 14, { tampas: [false, true] }));
  /* a placa sobre a coxa: o remendo de `n` por `m` pontos entre os ângulos `graus(s)`, com s de 0 (embaixo) a 1 */
  const placa = (de, ate, graus, fora, n, m, coluna = (s) => s) => remendo({ afastado: (t, h, d) => { const [px, pz] = naVolta(voltaDaCoxa(h), t, d); return [px, h, pz]; } },
    (s, t) => { const [g0, g1] = graus(t); return [g0 + (g1 - g0) * coluna(s), de + (ate - de) * t]; }, { n, m, fora, grossura: fora + 1.4, vinco: 40 });
  /* a abertura da placa da frente, que muda em reta do pé ao alto dela */
  const rec = (embaixo, emCima) => (t) => { const m = embaixo + (emCima - embaixo) * t; return [90 - m, 90 + m]; };
  um('placa-de-cima-da-coxa', 'coxa', 'prata', placa(corte + 8, alto - 8, rec(26, 42), 2.4, 4, 2));
  um('placa-de-baixo-da-coxa', 'coxa', 'prata', placa(p.joelho + 66, corte - 9, rec(24, 36), 2.4, 4, 3));
  um('contorno-da-tampa-da-coxa', 'coxa', 'preto', placa(corte - 76, corte - 14, () => [-34, 30], 1.3, 4, 2));
  /* as colunas do meio são as do contorno: em outro ângulo, a faceta dele sai por cima da tampa */
  um('tampa-da-coxa', 'coxa', 'prata', placa(corte - 72, corte - 18, () => [-29, 25], 2.3, 4, 2, (s) => [0, 16.33 / 54, 37.67 / 54, 1][Math.round(s * 3)]));

  /* ---- joelho: o tambor escuro preso à coxa pela metade de trás, os dois aros e o cabo ---- */
  const apoio = [90, 120, 150, 180, 204].map((t) => [p.joelho + raioDoJoelho * Math.sin(t * RAD), raioDoJoelho * Math.cos(t * RAD)]);
  um('apoio-do-joelho', 'coxa', 'prata', prisma(0, contorno([...apoio, [p.joelho, -20], [p.joelho + 56, -24], [p.joelho + 56, 18], [p.joelho + 42, 20]]), x - meiaDoJoelho, x + meiaDoJoelho, { chanfro: 5, vinco: 50 }));
  um('colo-do-joelho', 'coxa', 'preto', prisma(0, [[p.joelho + 36, 10], [p.joelho + 36, 30], [p.joelho + 50, 30], [p.joelho + 50, 10]], x - 15, x + 15));
  um('aros-do-joelho', 'coxa', 'preto', juntar([-1, 1].map((s) => torno([x + s * 14, p.joelho, 0], 0, [[40, -3.5], [45.4, -2], [45.4, 2], [40, 3.5]], 14, { tampas: [false, false], vinco: 40 }))));
  um('cabo-do-joelho', 'coxa', 'borracha', tubo([[x, p.joelho + 90, -28], [x, p.joelho + 70, -44], [x, p.joelho + 51, -34]], 4.2, 3));
  um('conector-do-joelho', 'coxa', 'preto', prisma(0, [[p.joelho + 38, -38], [p.joelho + 38, -24], [p.joelho + 54, -24], [p.joelho + 54, -38]], x - 13, x + 13));

  /* ---- canela: as bochechas, a casca cheia com o rasgo, a caixa atrás, os cabos, o garfo, as hastes ---- */
  const cimo = p.joelho - joelho.diametro / 2 - g - 1, meiaDaCanela = 42, chapaDoGarfo = 7.5, faceDoJoelho = joelho.espessura / 2 + g;
  /* a chapa de um lado: de `perto` a `longe` do plano do meio da perna, com o chanfro só na face de fora */
  const chapaDeLado = (s, c, perto_, longe, chanfro, vinco = 40) => prisma(0, c, Math.min(x + s * perto_, x + s * longe), Math.max(x + s * perto_, x + s * longe), { chanfro, lados: [s], vinco });
  const bochecha = contorno([...circulo([p.joelho, 0], 36, 7).filter(([h]) => h > p.joelho - 20), [p.joelho - 24, 30], [p.joelho - 24, -30], [cimo - 40, -24], [cimo - 40, 23]]);
  um('bochechas-do-joelho', 'canela', 'prata', juntar([-1, 1].map((s) => chapaDeLado(s, bochecha, faceDoJoelho, faceDoJoelho + 8, 3))));
  um('tampas-do-joelho', 'canela', 'preto', juntar([-1, 1].map((s) => torno([x + s * (faceDoJoelho + 8), p.joelho, 0], 0, (s > 0 ? [[27, -1.5], [27, 1.8], [25.2, 3.4]] : [[27, -1.5], [27, 3.4]]).map(([r, h]) => [r, s * h]), s > 0 ? 12 : 8, { tampas: [false, true], vinco: 35 }))));
  const linhasDaCanela = perfil([[108, 21, 3, 15, 3], [140, 29, 0, 19, 3], [160, 35, -8, 21, 3.4], [178, 41, -24, 22, 3.8], [210, 42, -35, 26, 3.2], [252, 42, -43, 29, 2.8], [295, 40, -42, 31, 2.8], [cimo, 35.5, -30, 27, 4]]);
  um('canela', 'canela', 'prata', aneis([[108, 4], [112], [148], [194.4], [196, 1.8], [197.6], [262], [302], [cimo - 5], [cimo, 4]].map(([h, entra = 0]) => {
    const [w, tras, frente, e] = linhasDaCanela(h), m = (frente - tras) / 2;
    return anelDeAltura(h, { u: x, v: (frente + tras) / 2, um: w - entra, ua: w - entra, vm: m - entra, va: m - entra, e }, 14);
  })));
  um('junta-da-caixa-da-canela', 'canela', 'borracha', prisma(2, oitavado(x, 250, 26, 46, 10), -46, -40, { tampas: [true, false] }));
  um('caixa-da-canela', 'canela', 'prata', prisma(2, oitavado(x, 250, 23.5, 43.5, 10), -55, -43, { chanfro: 3.5, lados: [-1], tampas: [true, false], vinco: 40 }));
  um('tampa-da-caixa-da-canela', 'canela', 'prata', prisma(2, oitavado(x, 250, 14, 31, 6), -57.5, -53, { tampas: [true, false] }));
  um('cabos-da-canela', 'canela', 'borracha', juntar([-7, 7].map((dx) => tubo([[x + dx, 206, -46], [x + dx, 185, -40], [x + dx * 0.8, 170, -16]], 3, 3))));
  um('cabos-de-cima-da-canela', 'canela', 'borracha', juntar([-7, 7].map((dx) => tubo([[x + dx, 290, -48], [x + dx, 312, -43], [x + dx * 0.8, 318, -20]], 3, 3))));
  const garfo = contorno([...circulo([p.tornozelo, 0], 14, 8), [215, -22], [215, 19], [130, -17], [130, 16]]);
  um('garfo-da-canela', 'canela', 'prata', juntar([-1, 1].map((s) => chapaDeLado(s, garfo, meiaDaCanela - chapaDoGarfo, meiaDaCanela + 0.6, 2.4, 50))));
  const dentroDoGarfo = meiaDaCanela - chapaDoGarfo;
  um('alma-do-garfo', 'canela', 'preto', prisma(2, [[x - dentroDoGarfo - 1, p.tornozelo + 33.5], [x + dentroDoGarfo + 1, p.tornozelo + 33.5], [x + dentroDoGarfo + 1, 150], [x + 24, 172], [x - 24, 172], [x - dentroDoGarfo - 1, 150]], -5, 1));
  /* a barra escura no pé do vão do garfo, por fora do giro do tornozelo */
  um('barra-do-tornozelo', 'canela', 'preto', prisma(0, [[p.tornozelo + 31.5, -11], [p.tornozelo + 35, -11], [p.tornozelo + 35, 11], [p.tornozelo + 31.5, 11]], x - dentroDoGarfo - 0.5, x + dentroDoGarfo + 0.5));
  um('mancal-do-tornozelo', 'canela', 'usinado', torno([0, p.tornozelo, 0], 0, [[13, x - dentroDoGarfo - 0.5], [13, x - 25.5]], 5, { tampas: [false, true] }));
  um('pinos-do-tornozelo', 'canela', 'usinado', juntar([-1, 1].map((s) => torno([x + s * meiaDaCanela, p.tornozelo, 0], 0, [[9, -1], [9, 1.4]].map(([r, h]) => [r, s * h]), 5, { tampas: [false, true] }))));
  um('travessas-do-garfo', 'canela', 'preto', juntar([[108, -8, 6], [166, -12, 5]].map(([h, z, raio]) => torno([x, h, z], 0, [[raio, 4 - meiaDaCanela], [raio, meiaDaCanela - 4]], 4, { tampas: [false, false] }))));
  const bielas = [-13, 13].map((dx) => [[x + dx, 108, -18], [x + dx, 168, -20]]);
  um('olhais-das-bielas', 'canela', 'preto', juntar(bielas.flat().map(([cx, cy, cz]) => prisma(0, [[cy - 5.5, cz - 5.5], [cy + 5.5, cz - 5.5], [cy + 5.5, cz + 5.5], [cy - 5.5, cz + 5.5]], cx - 3.5, cx + 3.5))));
  um('bielas-da-canela', 'canela', 'usinado', juntar(bielas.map((l) => tubo(l, 2.8, 4))));
  um('camisas-das-bielas', 'canela', 'preto', juntar(bielas.map(([[bx]]) => torno([bx, 0, -19.4], 1, [[5, 134], [5, 161]], 5))));

  /* ---- tornozelo: o cubo que prende o motor de lado ao de inclinar ---- */
  um('cubo-do-tornozelo', 'tornozelo', 'preto', juntar(
    torno([0, p.tornozelo, 0], 0, [[9, lado.centro[0] + lado.diametro / 2 - 5], [9, tornozelo.centro[0] - tornozelo.espessura / 2 - 1.5]], 4, { tampas: [false, true] }),
    torno([x, p.tornozelo, 0], 2, [[7, -lado.espessura / 2 - 1.2], [7, lado.espessura / 2 + 1.2]], 5),
  ));

  /* ---- pé: o sapato contínuo, a sola por baixo e o colarinho em volta do tornozelo ---- */
  const planta = perfil([
    [p.calcanhar, 25, 30], [p.calcanhar + 9, 34.5, 42], [-42, 38.5, 45], [-18, 40, 38.7], [8, 40.5, 36.7], [36, 41.5, 41], [62, 40.5, 37], [88, 37, 29.5], [108, 32, 23.5], [p.ponta, 21, 19],
  ]);
  const voltaDoPe = (z, entra, de, ate, largura, ev) => {
    const w = planta(z)[0] + largura - entra, m = (de + ate) / 2, alt = (ate - de) / 2;
    return { u: x, v: m, um: w, ua: w, vm: alt - entra * 0.35, va: alt - entra, e: 2.7, ev };
  };
  /* meia volta de fase na sola: o chão toca numa face chata, e não numa linha de pontos */
  const chata = ({ u, v, um: a_, ua, vm, va, e, ev }, z, n) => Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * (i + 0.5)) / n, q = (k, v_) => Math.sign(k) * Math.min(1, Math.abs(k) / Math.cos(Math.PI / n)) ** (2 / v_), c = q(Math.cos(t), e), d = q(Math.sin(t), ev);
    return [u + c * (c < 0 ? a_ : ua), v + d * (d < 0 ? vm : va), z];
  });
  um('sola', 'pe', 'borracha', aneis([[p.calcanhar + 1, 4], [p.calcanhar + 9], [12], [p.ponta - 9], [p.ponta - 1, 4]].map(([z, entra = 0]) => chata(voltaDoPe(z, entra, 0, 13, -1.2, 7), z, 10))));
  um('sapato', 'pe', 'preto', aneis([[p.calcanhar, 6], [p.calcanhar + 7, 0.5], [-42], [-14], [36], [54.4], [56, 1.8], [57.6], [88], [p.ponta - 9], [p.ponta, 5]]
    .map(([z, entra = 0]) => anelDeFundo(z, voltaDoPe(z, entra, 7, planta(z)[1], 0, 2.5), 12))));
  /* o colarinho é oval, mais estreito de lado para caber entre as chapas do garfo, e aberto para fora onde vai o motor de inclinar */
  const noColar = (t, r, h) => [x + 0.72 * r * Math.cos(t), h, r * Math.sin(t)];
  um('colar-do-pe', 'pe', 'borracha', juntar(
    varrida([[24, 33], [31.5, 33], [31.5, 46.5], [28.5, 50], [24, 50]], 56, 304, 6, noColar),
    varrida([[24.5, 31], [32, 31], [31, 36], [24.5, 36]], -64, 64, 2, noColar),
  ));
  const z0 = lado.espessura / 2 + g, orelha = contorno([[x - 17, 28], [x + 17, 28], ...circulo([x, p.tornozelo], 10.5, 10).filter(([, h]) => h > p.tornozelo - 2)]);
  um('orelhas-do-pe', 'pe', 'preto', juntar([-1, 1].map((s) => prisma(2, orelha, Math.min(s * z0, s * (z0 + 6.5)), Math.max(s * z0, s * (z0 + 6.5))))));
  um('pinos-do-pe', 'pe', 'usinado', juntar([-1, 1].map((s) => torno([x, p.tornozelo, s * (z0 + 6.5)], 2, [[6, -2], [6, 1.2]].map(([r, h]) => [r, s * h]), 6, { tampas: [false, true] }))));

  return [...meio, ...doisLados(esquerdo)];
}
