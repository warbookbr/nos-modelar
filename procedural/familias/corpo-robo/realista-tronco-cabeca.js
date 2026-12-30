/* realista-tronco-cabeca.js — o pescoço e a cabeça do realista. O pescoço é uma coluna só, que sai de um colar em curva no alto do tronco e leva o tambor do eixo de inclinar, à vista atrás;
   as duas faces do crânio abraçam o tambor, e o curso inteiro fica livre. A cabeça é um miolo preto sob uma calota com aba na testa, com o vidro escuro do rosto em moldura de dois degraus,
   a câmera atrás do vidro, as cápsulas laterais, o queixo de cada lado, a nuca e a luz embutida em canais, nenhum deles em lugar de olho. */
import { calota, miolo, moldura } from './realista-tronco-casca.js';
import { solido } from './carcaca-solidos.js';
import { base } from './realista-solidos.js';
import { LADOS, aro, chapa, cilindro, concha, fio, juntar, loft, parafusos, placa, porAltura, retangulo, revolucao } from './realista-tronco-pecas.js';

/* o colar é torneado e achatado na profundidade */
const achatar = (q, fz, c) => solido(q.vertices.map(([x, y, z]) => [x, y, c + z * fz]), q.faces, 35);
/* o contorno de um disco no plano (y, z) */
const roda = (y, z, r, n = 12) => Array.from({ length: n }, (_, i) => [y + r * Math.cos((2 * Math.PI * i) / n), z + r * Math.sin((2 * Math.PI * i) / n)]);

export function pescocoECabeca(um, H, { pescoco, cabeca, topoDoTronco: topo, folga: g }) {
  /* o colar é uma curva só, do alto do tronco até a boca do giro */
  um('colar-do-pescoco', 'tronco', 'preto', achatar(revolucao([[80, topo - 10], [76, topo - 2], [68, topo + 3], [59, topo + 7], [52, topo + 11], [47.5, topo + 16], [45, pescoco - g - 1.5], [44, pescoco - g]], { n: 22, vinco: 50 }), 0.78, -5));
  const eixoZ = -6;
  um('giro-do-pescoco', 'pescoco', 'usinado', revolucao([[47, pescoco], [49.4, pescoco + 1.8], [49.4, pescoco + 4], [46, pescoco + 6]], { n: 32 }));
  /* o giro é centrado no eixo de girar; a saia cobre por fora a boca do colar, com folga em toda a volta */
  um('saia-do-pescoco', 'pescoco', 'preto', revolucao([[43, pescoco + 0.2], [47, pescoco + 0.2], [47, pescoco - 3], [49.6, pescoco - 1.5], [49.6, pescoco + 1], [43, pescoco + 1]], { n: 18, anel: true }));
  /* a coluna: uma só, que afina do giro ao tambor e vai para a frente, deixando o pivô à vista atrás */
  um('coluna-do-pescoco', 'pescoco', 'preto', concha({
    secoes: [{ h: pescoco + 4, a: 42, b: 36, r: 30, cb: -4 }, { h: pescoco + 10, a: 32, b: 28, r: 24, cb: -1 }, { h: pescoco + 18, a: 25, b: 20, r: 18, cb: 1 }, { h: pescoco + 27, a: 24, b: 15, r: 10, cb: 1 }],
    borda: 2.5, lados: 18, passos: 2 }));
  /* a travessa roliça diante do tambor e fecha a fresta por onde se via através do pescoço */
  um('labio-do-pescoco', 'pescoco', 'preto', cilindro({ centro: [0, cabeca - 5.5, 9.5], eixo: [1, 0, 0], raio: 6.5, de: -22, ate: 22, borda: 3, n: 14 }));
  /* o cabo de dados sobe por trás, fino, de um lado do pivô */
  um('cabo-do-pescoco', 'pescoco', 'borracha', fio([[17, pescoco + 5, -34], [21, pescoco + 17, -31], [20, cabeca - 3, -19]], 3.4, { lados: 6, passos: 3 }));
  um('tambor-da-cabeca', 'pescoco', 'preto', revolucao([[6.8, -30], [11, -30], [12.4, -28.5], [12.4, -10], [10.8, -8.5], [10.8, 8.5], [12.4, 10], [12.4, 28.5], [11, 30], [6.8, 30]], { centro: [0, cabeca, eixoZ], eixo: [1, 0, 0], n: 12, anel: true }));

  /* ---- o que é da cabeça ---- */
  um('eixo-da-cabeca', 'cabeca', 'usinado', cilindro({ centro: [0, cabeca, eixoZ], eixo: [1, 0, 0], raio: 5, de: -41, ate: 41, borda: 1, n: 16 }));
  um('faces-do-cranio', 'cabeca', 'preto', juntar(LADOS.map((s) => chapa([...roda(cabeca, eixoZ, 13, 8).filter(([y]) => y < cabeca + 4), [cabeca + 22, eixoZ - 20], [cabeca + 22, eixoZ + 20]].sort((a, b) => Math.atan2(a[0] - cabeca - 6, a[1] - eixoZ) - Math.atan2(b[0] - cabeca - 6, b[1] - eixoZ)), { eixo: 0, de: Math.min(s * 32, s * 43), ate: Math.max(s * 32, s * 43), borda: 2 }))));
  um('mancais-da-cabeca', 'cabeca', 'usinado', juntar(LADOS.map((s) => aro({ centro: [s * 43.5, cabeca, eixoZ], eixo: [1, 0, 0], raio: 9.5, dentro: 4, largura: 4, borda: 1.2, n: 10 }))));
  cranio(um, H, cabeca + 12);
}

/* a meia largura do rosto pela altura, em milímetro medido sobre a volta, e a volta inteira que essa medida usa */
const VOLTA = 430;

function cranio(um, H, piso) {
  const alto = H - 5 - piso, em = (t) => piso + alto * t;
  const L = loft([
    { h: em(0), a: 40, b: 44, r: 18, c: 4 }, { h: em(0.1), a: 52, b: 58, r: 24, c: 5 }, { h: em(0.28), a: 61, b: 68, r: 30, c: 3 }, { h: em(0.48), a: 65, b: 72, r: 40, c: 0 },
    { h: em(0.66), a: 63, b: 71, r: 46, c: -3 }, { h: em(0.82), a: 55, b: 62, r: 46, c: -5 }, { h: em(0.93), a: 40, b: 46, r: 36, c: -6 }, { h: em(0.98), a: 24, b: 28, r: 23, c: -6 }, { h: em(1), a: 11, b: 13, r: 11, c: -6 }]);
  um('miolo-da-cabeca', 'cabeca', 'preto', miolo(L, { borda: 6, n: 14, m: 2, ate: em(0.96) }));
  /* a beirada da calota: aba alta na testa, desce atrás da moldura e passa por cima das cápsulas */
  const beira = porAltura([[0, em(0.715)], [0.1, em(0.71)], [0.165, em(0.66)], [0.215, em(0.57)], [0.3, em(0.55)], [0.4, em(0.4)], [0.5, em(0.37)]]);
  const borda = (u) => beira(Math.min(u, 1 - u));
  um('calota', 'cabeca', 'prata', calota(L, { h0: borda, fora: 5.5, grossura: 7.5, borda: 3, n: 40, m: 10 }));
  parafusos(um, 'da-calota', 'cabeca', [0.34, 0.66].map((u) => ({ centro: L.afastado(u, borda(u) + 9, 5.5), eixo: L.normal(u, borda(u) + 9) })), 2.8);

  /* ---- o rosto: a placa preta larga, que vira para os lados ---- */
  const W = porAltura([[em(0.07), 40], [em(0.14), 53], [em(0.28), 67], [em(0.52), 76], [em(0.6), 74], [em(0.66), 62]]);
  um('placa-do-rosto', 'cabeca', 'vidro', placa(L, { u0: (h) => -W(h) / VOLTA, u1: (h) => W(h) / VOLTA, h0: em(0.07), h1: em(0.66), fora: 2.6, grossura: 6, borda: 2.4, n: 15, m: 7 }));
  const contorno = [[40, 0.07], [57, 0.17], [68, 0.3], [76, 0.52], [74, 0.6], [62, 0.66], [30, 0.668], [0, 0.668], [-30, 0.668], [-62, 0.66], [-74, 0.6], [-76, 0.52], [-68, 0.3], [-57, 0.17], [-40, 0.07], [0, 0.062]];
  const volta = (mais) => (k) => {
    const x = (((k % 1) + 1) % 1) * contorno.length, i = Math.floor(x), t = x - i, [a, b] = [contorno[i % contorno.length], contorno[(i + 1) % contorno.length]];
    const X = a[0] + (b[0] - a[0]) * t, T = a[1] + (b[1] - a[1]) * t, dx = X, dy = (T - 0.365) * alto, d = Math.hypot(dx, dy);
    return [(X + (mais * dx) / d) / VOLTA, em(T) + (mais * dy) / d];
  };
  um('moldura-de-fora', 'cabeca', 'prata', moldura(L, { de: volta(6), ate: volta(0), n: 30, vinco: 35, corte: [[0, -1], [0.15, 5], [0.85, 5], [1, -1]] }));
  um('moldura-de-dentro', 'cabeca', 'borracha', moldura(L, { de: volta(0.2), ate: volta(-4.5), n: 28, corte: [[0, -1], [0.2, 4.2], [1, 2.4], [1, -1]] }));
  /* a luz da testa: um filete só, deitado entre dois lábios na beirada de cima do vidro, onde nenhum olho fica */
  const faixa = (w, de, ate, fora, grossura, borda = 0.7) => placa(L, { onde: (s, t) => { const k = 2 * s - 1; return [(k * w) / VOLTA, em(de + (ate - de) * t) - 3.5 * k * k]; }, fora, grossura, borda, n: 6, m: 1, degraus: 2 });
  um('canal-da-testa', 'cabeca', 'borracha', juntar(faixa(48, 0.578, 0.594, 5.6, 4), faixa(48, 0.626, 0.642, 5.6, 4)));
  um('luz-da-testa', 'cabeca', 'luz', faixa(45, 0.597, 0.623, 3.9, 2.4));

  /* atrás do vidro, um bloco de sensores só, em pé e fora do meio, para não formar par nem traço de rosto: a moldura fina, a câmera, a auxiliar em diagonal e os emissores */
  const no = (x, h, fora) => { const u = x / VOLTA; return { centro: L.afastado(u, h, fora), eixo: L.normal(u, h) }; };
  const col = -21;
  const caixa = (mx, mh) => { const q = retangulo(col, em(0.36), mx, mh, 8, 3, 1); return (k) => { const [x, h] = q[Math.round(k * q.length) % q.length]; return [x / VOLTA, h]; }; };
  um('moldura-dos-sensores', 'cabeca', 'prata', moldura(L, { de: caixa(13.5, 25), ate: caixa(11, 22.5), n: 20, corte: [[0, -0.4], [0.3, 4.4], [0.7, 4.4], [1, 2.4]] }));
  um('fundo-dos-sensores', 'cabeca', 'borracha', placa(L, { onde: (a, t) => [(col - 11.5 + 23 * a) / VOLTA, em(0.36) - 23 + 46 * t], fora: 3.3, grossura: 3, borda: 1, n: 1, m: 3, degraus: 2 }));
  um('canhao-da-camera', 'cabeca', 'usinado', aro({ ...no(col, em(0.43), 3.8), raio: 8.5, dentro: 6, largura: 4, borda: 1.1, n: 22 }));
  um('lente-da-camera', 'cabeca', 'vidro', revolucao([[6.4, -1], [5.4, 1], [3.6, 2], [1.6, 2.5]], { ...no(col, em(0.43), 3.4), n: 20 }));
  um('camera-auxiliar', 'cabeca', 'usinado', aro({ ...no(col + 3.5, em(0.305), 3.8), raio: 4.6, dentro: 2.4, largura: 3, borda: 0.8, n: 20 }));
  um('emissores', 'cabeca', 'usinado', juntar([[-4, 0.25], [4, 0.25]].map(([x, t]) => cilindro({ ...no(col + x, em(t), 3.6), raio: 2, de: -1, ate: 1.2, borda: 0.6, n: 8 }))));

  /* as cápsulas de cada lado: o microfone e a antena, com um filete em arco para quem está ao lado */
  for (const s of LADOS) {
    const lado = s > 0 ? 'E' : 'D', q = no(s * 108, em(0.36), 0);
    um(`capsula.${lado}`, 'cabeca', 'preto', revolucao([[25, -5], [25, 5], [22.5, 9], [20.6, 9.6], [20.2, 7], [15.8, 7], [15.4, 9.6], [13, 9.5], [12, 7]], { ...q, n: 16, vinco: 30 }));
    um(`aro-da-capsula.${lado}`, 'cabeca', 'prata', aro({ centro: q.centro.map((v, e) => v + q.eixo[e] * 5.5), eixo: q.eixo, raio: 26.5, dentro: 23.5, largura: 4, borda: 1.2, n: 18 }));
    /* o filete acompanha o alto da cápsula, em arco: inteiro ou em pé, leria como olho ou como sinal */
    const B = base(q.eixo, [0, 1, 0]), noArco = (g) => q.centro.map((x, e) => x + B.w[e] * 8.2 + 18 * (B.v[e] * Math.cos((g * Math.PI) / 180) + B.u[e] * Math.sin((g * Math.PI) / 180)));
    um(`luz-da-capsula.${lado}`, 'cabeca', 'luz', fio([-52, -26, 0, 26, 52].map(noArco), 1.6, { lados: 5, passos: 2 }));
    um(`microfone.${lado}`, 'cabeca', 'borracha', juntar([-3.5, 3.5].map((d) => { const y = q.centro[1] + d, z = q.centro[2], m = d ? 6 : 8; return chapa([[y - 1.4, z - m], [y + 1.4, z - m], [y + 1.4, z + m], [y - 1.4, z + m]], { eixo: 0, de: q.centro[0] + q.eixo[0] * 8.6 - 2, ate: q.centro[0] + q.eixo[0] * 8.6 + 2, borda: 0.6 }); })));
    /* o queixo: a placa clara de baixo, do rosto até a nuca */
    um(`queixo.${lado}`, 'cabeca', 'prata', placa(L, { onde: (a, t) => { const u = 0.19 + 0.17 * a; return [s * u, em(0.06 + 0.04 * a) + (em(0.2) - em(0.06 + 0.04 * a)) * t]; }, fora: 4.6, grossura: 6, borda: 2.4, n: 8, m: 2, degraus: 2 }));
  }
  parafusos(um, 'do-queixo', 'cabeca', LADOS.map((s) => ({ centro: L.afastado(s * 0.325, em(0.15), 4.6), eixo: L.normal(s * 0.325, em(0.15)) })), 2.4);

  /* a nuca: a placa de trás, com o respiro, e o filete que segue o robô */
  um('nuca', 'cabeca', 'prata', placa(L, { onde: (s, t) => { const u = 0.39 + 0.22 * s, a = em(0.09), b = borda(u) - 4; return [u, a + (b - a) * t]; }, fora: 4, grossura: 6, borda: 2.6, n: 9, m: 4, degraus: 2 }));
  um('respiro-da-nuca', 'cabeca', 'preto', juntar([-1, 0, 1].map((i) => placa(L, { onde: (s, t) => [0.5 + 0.022 * i - 0.004 + 0.008 * s, em(0.16) + (13 - 2 * Math.abs(i)) * t], fora: 4.5, grossura: 2, borda: 0.8, n: 1, m: 1, degraus: 2 }))));
  /* o filete de trás, no mesmo canal da testa */
  const atras = (meia, h, alto, fora, grossura) => placa(L, { onde: (a, t) => [0.5 + meia * (2 * a - 1), h + alto * t], fora, grossura, borda: 0.8, n: 6, m: 1, degraus: 2 });
  um('canal-de-tras', 'cabeca', 'borracha', juntar(atras(0.078, em(0.56) - 3.2, 2.8, 7.4, 4), atras(0.078, em(0.56) + 4.6, 2.8, 7.4, 4)));
  um('filete-de-tras', 'cabeca', 'luz', atras(0.07, em(0.56), 4.2, 6, 2.4));
}
