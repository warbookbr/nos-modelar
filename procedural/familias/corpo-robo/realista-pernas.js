/* realista-pernas.js — a bacia e as pernas do nível realista: o escudo entre os quadris, a concha que sobe por cima do quadril, a coxa que afina até o joelho, a canela de perfil de perna aberta embaixo sobre a haste e o pé em sapato.
   Contrato: `pernas(ficha, arranjo)` devolve `{ nome, osso, material, vertices, faces, normais }` dos ossos de `arranjo.volumes.pernas`, dos dois lados, em mm no repouso. Os motores já vêm prontos.
   O osso de cada peça segue o que gira: a concha do quadril vai no `quadril-abrir`, a tampa de trás do motor de abrir no `quadril-inclinar`, a tampa de dentro do joelho na `coxa`. */
import { doisLados } from './realista-partes.js';
import { BORDA, LINHA, aro, casco as contornoConvexo, chapa, cilindro, cabo, circulo, juntar, parafuso, rente, tampa } from './realista-solidos.js';
import { malha, oval, perfil, faixa } from './realista-pernas-loft.js';

export function pernas(f, a) {
  const { p, folga: g, motores } = a, x = p.ladoDoQuadril;
  const inclinar = motores['quadril-inclinar.E'], abrir = motores['quadril-abrir.E'], girar = motores['coxa.E'], joelho = motores['canela.E'], tornozelo = motores['tornozelo.E'], lado = motores['pe.E'], cintura = motores.tronco;
  const meio = [], esquerdo = [];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });
  const doMeio = (nome, material, q) => meio.push({ nome, osso: 'bacia', material, ...q });
  const pino = (centro, eixo, raio = 2.6) => parafuso({ centro, eixo, raio });
  /* o disco baixo sem rego, para o que se vê menos */
  const disco = (centro, eixo, raio, altura, n = 18) => rente({ centro, eixo, raio, altura, n });

  /* ---- bacia: o escudo estreito entre os quadris, com a mesa larga por cima deles ---- */
  const meia = inclinar.centro[0] + inclinar.espessura / 2 - 1, topo = cintura.centro[1] - cintura.espessura / 2;
  const escudo = perfil([
    /* altura, meia largura, trás, frente, quanto o canto é cheio */
    [p.quadril - 56, 13, 17, 30, 2.4], [p.quadril - 46, 23, 28, 45, 2.6], [p.quadril - 20, 31, 42, 56, 3], [p.quadril + 14, meia, 50, 62, 3.6],
    [p.quadril + 46, meia, 52, 60, 4], [p.quadril + 62, meia, 53, 58, 4],
  ]);
  const secaoDoEscudo = (h, entra) => { const [w, tras, frente, e] = escudo(h); return oval({ u: 0, v: 0, um: w - entra, ua: w - entra, vm: tras - entra, va: frente - entra, e }, 26); };
  doMeio('bacia', 'prata', malha({ de: p.quadril - 56, ate: p.quadril + 62, passo: 16, borda: 7, secao: secaoDoEscudo }));
  doMeio('mesa-da-bacia', 'prata', malha({ de: p.quadril + 62.8, ate: topo + 5.5, passo: 6, borda: 4.5, secao: (h, entra) => oval({ u: 0, v: 0, um: 50 - entra, ua: 50 - entra, vm: 54 - entra, va: 58 - entra, e: 4.2 }, 24) }));
  doMeio('friso-da-bacia', 'preto', malha({ de: p.quadril + 57, ate: p.quadril + 65, borda: 1, secao: (h, entra) => oval({ u: 0, v: 0, um: meia + 7 - entra, ua: meia + 7 - entra, vm: 50 - entra, va: 55 - entra, e: 4 }, 18) }));
  /* a portinhola da frente, de ponta para baixo, e a de trás */
  doMeio('portinhola-da-bacia', 'prata', chapa([[-17, p.quadril + 34], [-21, p.quadril + 4], [0, p.quadril - 24], [21, p.quadril + 4], [17, p.quadril + 34]], { eixo: 2, de: 55, ate: 64.2, borda: 3 }));
  doMeio('tampa-de-tras-da-bacia', 'preto', chapa([[-22, p.quadril + 40], [-22, p.quadril + 6], [-13, p.quadril - 4], [13, p.quadril - 4], [22, p.quadril + 6], [22, p.quadril + 40]], { eixo: 2, de: -55, ate: -46, borda: 2.5 }));
  for (const s of [-1, 1]) doMeio(`parafuso-de-tras-${s}`, 'prata', pino([s * 14, p.quadril + 32, -55], [0, 0, -1]));

  /* ---- quadril: a concha abaulada que cobre o motor de abrir pela frente, sobe por cima dele e desce por fora, com a tampa redonda rente ---- */
  const R = abrir.diametro / 2 + g, c = [x, p.quadril], zf = abrir.espessura / 2 + g;
  const contornoDaConcha = perfil([
    /* altura, dentro, fora, frente */
    [p.quadril - 80, 39, 41, 8], [p.quadril - 64, 41.5, 44, 10], [p.quadril - 40, 42, 46, 10], [p.quadril - 12, 42.5, 47.5, 10.2], [p.quadril + 14, 41, 45, 10.2], [p.quadril + 31, 30, 32, 8.5], [p.quadril + 43, 11, 12, 4.5],
  ]);
  um('concha-do-quadril', 'quadril-abrir', 'prata', malha({ de: p.quadril - 80, ate: p.quadril + 43, passo: 20, borda: BORDA.casca, sulcos: [{ h: p.quadril - 40, w: LINHA.largura, d: LINHA.fundo }], secao: (h, entra) => {
    const [dentro, fora, frente] = contornoDaConcha(h);
    return oval({ u: x, v: zf + 1, um: Math.min(dentro, x - 42.6) - entra, ua: fora - entra, vm: 1.6, va: frente - entra, e: 2.3, ev: 2.1 }, 20);
  } }));
  um('tampa-do-quadril', 'quadril-abrir', 'prata', tampa({ centro: [x + 1, p.quadril + 1, zf + 11], eixo: [0, 0, 1], raio: 25, altura: 1.2, borda: 1, n: 18 }));
  um('aro-da-tampa-do-quadril', 'quadril-abrir', 'preto', aro({ centro: [x + 1, p.quadril + 1, zf + 10.8], eixo: [0, 0, 1], raio: 28, dentro: 24.5, largura: 2.4, n: 22 }));
  /* a aba de cima e de fora, concêntrica com o motor de abrir, que cobre a metade da frente dele */
  um('aba-do-quadril', 'quadril-abrir', 'prata', faixa({ de: -22, ate: zf + 3, passo: 60, borda: 4.5, centro: c, dentro: () => R + 0.6, fora: () => R + 2.5, angulos: [-18, 100], n: 14 }));
  um('parafuso-do-quadril', 'quadril-abrir', 'preto', juntar([-9, 9].map((d) => pino([x + d + 2, p.quadril - 56, zf + 8.6], [0, 0, 1]))));
  /* a tampa preta de trás do motor de abrir, com os parafusos */
  um('tampa-de-tras-do-quadril', 'quadril-inclinar', 'preto', disco([x, p.quadril, -abrir.espessura / 2 - 3], [0, 0, -1], 32, 3.5, 22));
  um('parafusos-do-motor-do-quadril', 'quadril-inclinar', 'prata', juntar([45, 135, 225, 315].map((t) => pino([x + 21 * Math.cos(t * Math.PI / 180), p.quadril + 21 * Math.sin(t * Math.PI / 180), -abrir.espessura / 2 - 6.6], [0, 0, -1]))));

  /* ---- coxa: cheia em cima, afinando em curva longa até o joelho ---- */
  const alto = girar.centro[1] - girar.espessura / 2 - g;
  const linhasDaCoxa = [
    /* altura, centro x, dentro, fora, trás, frente, canto */
    [p.joelho + 47, x - 4, 22, 24, 24, 41, 3], [p.joelho + 62, x - 4, 23, 26, 26, 42, 2.8], [p.joelho + 100, x - 3, 26, 31, 32, 40, 2.5], [p.joelho + 150, x - 1, 34, 40, 42, 46, 2.4],
    [p.joelho + 195, x, 40, 45, 45, 51, 2.5], [alto - 14, x, 41, 44, 45, 50, 2.6], [alto, x, 39, 42, 42, 47, 2.5],
  ];
  const coxa = perfil(linhasDaCoxa);
  const secaoDaCoxa = (h, entra) => { const [cx, um_, ua, vm, va, e] = coxa(h); return oval({ u: cx, v: 0, um: um_ - entra, ua: ua - entra, vm: vm - entra, va: va - entra, e }, 24); };
  const linha = alto - 42;
  um('coxa', 'coxa', 'prata', malha({ de: p.joelho + 47, ate: alto, passo: 19, borda: BORDA.casca, sulcos: [{ h: linha, w: LINHA.largura, d: LINHA.fundo }], secao: secaoDaCoxa }));
  /* o lábio da frente, que desce sobre o motor do joelho */
  um('labio-do-joelho', 'coxa', 'prata', faixaDoJoelho({ x: joelho.centro[0], y: p.joelho, r: joelho.diametro / 2 - 1 }));
  um('tampa-de-dentro-do-joelho', 'coxa', 'preto', disco([joelho.centro[0] - joelho.espessura / 2, p.joelho, 0], [-1, 0, 0], 19.5, 3));
  um('parafusos-do-joelho', 'coxa', 'prata', juntar([30, 150, 270].map((t) => pino([joelho.centro[0] - joelho.espessura / 2 - 3.1, p.joelho + 13 * Math.sin(t * Math.PI / 180), 13 * Math.cos(t * Math.PI / 180)], [-1, 0, 0]))));
  /* dois parafusos na linha de fora e um friso preto longo atrás */
  um('parafusos-da-coxa', 'coxa', 'preto', juntar([linha - 24, p.joelho + 92].map((h) => { const [cx, , ua] = coxa(h); return pino([cx + ua - 0.3, h, 0], [1, 0, 0], 3); })));
  /* a placa de trás, de ponta para baixo */
  um('placa-de-tras-da-coxa', 'coxa', 'prata', faixa({
    de: p.joelho + 92, ate: linha - 8, passo: 28, borda: 2.5, n: 7, deitado: true, dentro: () => -1.5, fora: () => 2,
    angulos: (h) => { const t = Math.min(1, (h - p.joelho - 92) / 60), meio = 9 + 31 * Math.sin(t * Math.PI / 2); return [270 - meio, 270 + meio]; },
    ponto: (h, t, d) => { const [cx, um_, ua, vm, va, e] = coxa(h); return naOval({ u: cx, v: 0, um: um_, ua, vm, va, e }, t, d); },
  }));

  /* ---- canela: perfil de perna, o disco de fora no joelho, o peito da canela sobreposto, e embaixo só a haste e o braço de fora ---- */
  const fora = joelho.centro[0] + joelho.espessura / 2 + g, cimo = p.joelho - joelho.diametro / 2 - g - 1;
  const canela = perfil([
    /* altura, centro x, dentro, fora, trás, frente, canto */
    [152, x + 9, 11, 15, 12, 13, 2.4], [185, x + 6, 15, 18, 17, 17, 2.4], [215, x + 3, 22, 25, 27, 23, 2.3], [250, x + 1, 26, 30, 40, 26, 2.3], [285, x, 28, 31, 46, 28, 2.5], [315, x, 26, 28, 39, 28, 2.8], [cimo, x, 23, 27, 30, 26, 2.8],
  ]);
  const secaoDaCanela = (h, entra) => { const [cx, um_, ua, vm, va, e] = canela(h); return oval({ u: cx, v: 0, um: um_ - entra, ua: ua - entra, vm: vm - entra, va: va - entra, e }, 22); };
  um('canela', 'canela', 'prata', malha({ de: 152, ate: cimo, passo: 19, borda: BORDA.casca, sulcos: [{ h: 226, w: LINHA.largura, d: LINHA.fundo }], secao: secaoDaCanela }));
  /* o peito da canela: uma placa de ponta embaixo, um degrau acima da perna */
  um('peito-da-canela', 'canela', 'prata', faixa({
    de: 205, ate: cimo + 2, borda: 2.5, passo: 19, n: 9,
    angulos: (h) => { const t = Math.min(1, (h - 205) / 75), meio = 14 + 56 * Math.sin(t * Math.PI / 2); return [90 - meio, 90 + meio]; },
    ponto: (h, t, d) => { const [cx, um_, ua, vm, va, e] = canela(h); return naOval({ u: cx, v: 0, um: um_, ua, vm, va, e }, t, d); }, dentro: () => -1.5, fora: () => 3.4, deitado: true,
  }));
  /* a escotilha de trás, preta, com a grade de ar */
  um('escotilha-da-canela', 'canela', 'preto', faixa({
    de: 232, ate: 296, borda: 3, passo: 32, n: 7, angulos: () => [243, 297],
    ponto: (h, t, d) => { const [cx, um_, ua, vm, va, e] = canela(h); return naOval({ u: cx, v: 0, um: um_, ua, vm, va, e }, t, d); }, dentro: () => -2, fora: () => 2.2, deitado: true,
  }));
  um('grade-da-canela', 'canela', 'borracha', juntar([246, 255, 264].map((h) => { const [cx, , , vm] = canela(h); return cabo([[cx - 9, h, -vm - 0.4], [cx, h, -vm - 1.1], [cx + 9, h, -vm - 0.4]], 1.5, { lados: 5, passos: 2 }); })));
  um('parafusos-da-canela', 'canela', 'preto', juntar([[240, 1], [292, 1]].map(([h, s]) => { const [cx, um_, ua] = canela(h); return pino([cx + (s > 0 ? ua : -um_) - s * 0.3, h, -6], [s, 0, 0], 3); })));
  /* o disco de fora do joelho e a perna dele, que entra na canela */
  const perna = contornoConvexo([...circulo([p.joelho, 0], 37, 22), [cimo - 46, -22], [cimo - 46, 17]]);
  um('disco-do-joelho', 'canela', 'prata', chapa(perna, { eixo: 0, de: fora, ate: fora + 9.5, borda: 5 }));
  um('tampa-do-joelho', 'canela', 'prata', tampa({ centro: [fora + 9.5, p.joelho, 0], eixo: [1, 0, 0], raio: 27, altura: 1.8, borda: 1.2, n: 20 }));
  um('ombreira-do-joelho', 'canela', 'prata', malha({ de: cimo - 70, ate: cimo - 8, passo: 40, borda: 6, secao: (h, entra) => oval({ u: fora - 6, v: -3, um: 13 - entra, ua: 14 - entra, vm: 19 - entra, va: 18 - entra, e: 2.6 }, 14) }));

  /* o braço de fora: sai de dentro da canela e desce até o pino do motor do tornozelo */
  const face = tornozelo.centro[0] + tornozelo.espessura / 2;
  const braco = perfil([
    /* altura, centro x, meia largura, trás, frente */
    [p.tornozelo + 2, face + 1.8, 3.6, 18, 18], [p.tornozelo + 28, x + 39, 6.5, 19, 15], [125, x + 27, 8.5, 24, 16], [168, x + 16, 11, 30, 19], [212, x + 8, 15, 33, 22],
  ]);
  um('braco-do-tornozelo', 'canela', 'prata', malha({ de: p.tornozelo + 2, ate: 212, passo: 26, borda: 3, secao: (h, entra) => { const [cx, w, tras, frente] = braco(h); return oval({ u: cx, v: 0, um: w - entra, ua: w - entra, vm: tras - entra, va: frente - entra, e: 3 }, 14); } }));
  um('pino-do-tornozelo', 'canela', 'prata', cilindro({ centro: [0, p.tornozelo, 0], eixo: [1, 0, 0], raio: 15, de: face - 1, ate: face + 5.6, borda: 2.5, n: 14 }));
  um('miolo-do-tornozelo', 'canela', 'preto', disco([face + 5.6, p.tornozelo, 0], [1, 0, 0], 7, 0.6, 12));
  /* a haste preta por dentro: o fuso com a bucha em cima e o garfo embaixo, e o cabo ao lado */
  um('haste-da-canela', 'canela', 'preto', juntar(
    malha({ de: 134, ate: 200, borda: 3, secao: (h, entra) => oval({ u: x + 2, v: -4, um: 11 - entra, ua: 11 - entra, vm: 12 - entra, va: 11 - entra, e: 4 }, 14) }),
    chapa([[p.tornozelo + 28.5, -12], [138, -11], [138, 3], [104, 5], [p.tornozelo + 28.5, 2]], { eixo: 0, de: x - 6, ate: x + 10, borda: 3.5 }),
    cilindro({ centro: [0, p.tornozelo + 36, -5], eixo: [1, 0, 0], raio: 9, de: x - 9, ate: x + 13, borda: 2, n: 10 }),
  ));
  um('pinos-da-haste', 'canela', 'prata', juntar(pino([x + 13, p.tornozelo + 36, -5], [1, 0, 0], 4), pino([x + 13, 146, -4], [1, 0, 0], 3), pino([x - 9, p.tornozelo + 36, -5], [-1, 0, 0], 4)));
  um('cabo-da-canela', 'canela', 'borracha', cabo([[x - 8, 210, -18], [x - 13, 165, -20], [x - 9, 128, -15], [x - 1, p.tornozelo + 36, -10]], 3.2, { lados: 6, passos: 3 }));

  /* ---- tornozelo: o osso dele é o motor de lado e o cubo que o prende ao de inclinar ---- */
  um('cubo-do-tornozelo', 'tornozelo', 'preto', juntar(
    cilindro({ centro: [0, p.tornozelo, 0], eixo: [1, 0, 0], raio: 12, de: lado.centro[0] + lado.diametro / 2 - 6, ate: tornozelo.centro[0] - tornozelo.espessura / 2 - 1.5, borda: 1.5, n: 10 }),
    cilindro({ centro: [x, p.tornozelo, 0], eixo: [0, 0, 1], raio: 8, de: -lado.espessura / 2 - 1.2, ate: lado.espessura / 2 + 1.2, borda: 1.5, n: 8 }),
  ));

  /* ---- o pé em sapato: a sola, o cabedal com o contraforte no calcanhar e o bico baixo, e as duas orelhas do eixo de lado ---- */
  const mx = f.pe.largura / 2;
  const planta = perfil([
    /* z, meia largura, altura do cabedal */
    [p.calcanhar, 27, 33], [p.calcanhar + 12, 36, 47], [-36, 39, 47], [-25, 40, 36], [0, 39.5, 35], [27, 40.5, 36.5], [42, 41, 45], [60, mx - 0.5, 43.5], [88, mx, 37.5], [112, 37, 32], [p.ponta, 23, 24],
  ]);
  const cabedal = (de, ate, base, teto, largura, opcoes) => malha({ de, ate, eixo: 2, passo: 17, ...opcoes, secao: (z, entra) => {
    const [w] = planta(z), b = base, t = teto(z), m = (b + t) / 2, alt = (t - b) / 2;
    return oval({ u: x, v: m, um: w + largura - entra, ua: w + largura - entra, vm: alt - entra * 0.35, va: alt - entra, e: 2.9, ev: opcoes.ev ?? 2.5 }, 18);
  } });
  um('sola', 'pe', 'borracha', cabedal(p.calcanhar, p.ponta, 0, () => 11, 0, { passo: 30, borda: 3, redondo: 9, ev: 9 }));
  um('sapato', 'pe', 'preto', cabedal(p.calcanhar + 1.5, p.ponta - 2, 9, (z) => planta(z)[1], -0.6, { borda: 5, redondo: 18, sulcos: [{ h: 66, w: LINHA.largura, d: LINHA.fundo }] }));
  const z0 = lado.espessura / 2 + g;
  um('orelhas-do-pe', 'pe', 'preto', juntar([-1, 1].map((s) => chapa(orelha(x, p.tornozelo), { eixo: 2, de: Math.min(s * z0, s * (z0 + 6.5)), ate: Math.max(s * z0, s * (z0 + 6.5)), borda: 2.5 }))));
  um('pinos-do-pe', 'pe', 'prata', juntar([-1, 1].map((s) => disco([x, p.tornozelo, s * (z0 + 6.5)], [0, 0, s], 6, 1.2, 10))));

  return [...meio, ...doisLados(esquerdo)];
}

/* o contorno (x, y) de uma orelha: meia roda no eixo e os dois pés no cabedal */
const orelha = (x, y) => [[x - 17, 30], [x + 17, 30], ...circulo([x, y], 10.5, 14).slice(0, 8)];

/* o ponto da volta oval no ângulo `t` (graus, 0 em +x, 90 na frente), afastado `d` mm */
const naOval = (s, t, d) => oval({ ...s, um: s.um + d, ua: s.ua + d, vm: s.vm + d, va: s.va + d }, 360)[((Math.round(t) % 360) + 360) % 360];

/* a casca da frente do joelho, um arco em volta do eixo no plano (z, y) que estreita para os lados; a canela nunca passa por ali, porque só dobra para trás */
const faixaDoJoelho = ({ x, y, r }) => faixa({
  eixo: 0, de: x - 23, ate: x + 20, passo: 9, borda: 5, centro: [0, y], n: 9, dentro: () => r + 0.5, fora: () => r + 5.5,
  angulos: (h) => { const t = Math.min(1, Math.abs(h - x + 1.5) / 21.5) ** 4; return [-22 + 34 * t, 80 - 16 * t]; },
});
