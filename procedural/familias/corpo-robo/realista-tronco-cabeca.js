/* realista-tronco-cabeca.js — o pescoço e a cabeça do realista. O pescoço sai do colar no alto do tronco: a coluna preta esculpida, larga embaixo, leva o tambor do eixo de inclinar,
   que as duas faces do crânio abraçam; não há êmbolo rígido, e o curso inteiro fica livre. A cabeça é um miolo preto sob uma calota com aba na testa, com a placa preta larga do rosto
   em moldura de dois degraus, os sensores atrás do vidro, as cápsulas laterais, o queixo de cada lado, a nuca e os filetes de luz. */
import { calota, miolo, moldura } from './realista-tronco-casca.js';
import { solido } from './carcaca-solidos.js';
import { LADOS, aro, chapa, cilindro, concha, fio, juntar, loft, parafusos, placa, porAltura, retangulo, revolucao } from './realista-tronco-pecas.js';

/* o colar é torneado e achatado na profundidade */
const achatar = (q, fz, c) => solido(q.vertices.map(([x, y, z]) => [x, y, c + z * fz]), q.faces, 35);
/* o contorno de um disco no plano (y, z) */
const roda = (y, z, r, n = 12) => Array.from({ length: n }, (_, i) => [y + r * Math.cos((2 * Math.PI * i) / n), z + r * Math.sin((2 * Math.PI * i) / n)]);

export function pescocoECabeca(um, H, { pescoco, cabeca, topoDoTronco: topo, folga: g }) {
  um('colar-do-pescoco', 'tronco', 'preto', achatar(revolucao([[84, topo - 10], [80, topo - 1], [70, topo + 3], [64, topo + 3.5], [59, topo + 9], [53, topo + 11], [49, pescoco - g - 4], [45, pescoco - g - 1.5], [44, pescoco - g]], { n: 24, vinco: 45 }), 0.76, -5));
  parafusos(um, 'do-colar', 'tronco', [34, -34, 180].map((a) => { const s = Math.sin((a * Math.PI) / 180), k = Math.cos((a * Math.PI) / 180); return { centro: [74 * s, topo + 1.8, -5 + 74 * 0.76 * k], eixo: [0, 1, 0] }; }), 2.6);
  const z = -5, eixoZ = -6;
  um('giro-do-pescoco', 'pescoco', 'prata', revolucao([[47, pescoco], [49, pescoco + 1.5], [49, pescoco + 4.5], [46, pescoco + 6]], { n: 32 }));
  /* o giro é centrado no eixo de girar; a saia cobre por fora a boca do colar, com folga em toda a volta */
  um('saia-do-pescoco', 'pescoco', 'preto', revolucao([[43, pescoco + 0.2], [47, pescoco + 0.2], [47, pescoco - 3], [49.6, pescoco - 1.5], [49.6, pescoco + 3], [43, pescoco + 3]], { n: 28, anel: true }));
  /* a coluna: larga no pé, cintada no meio e subindo até o tambor */
  um('coluna-do-pescoco', 'pescoco', 'preto', concha({
    secoes: [{ h: pescoco + 4, a: 47, b: 40, r: 26, cb: z }, { h: pescoco + 11, a: 43, b: 36, r: 22, cb: z - 1 }, { h: pescoco + 21, a: 30, b: 25, r: 14, cb: z - 2 }, { h: pescoco + 27.4, a: 27, b: 20, r: 6, cb: eixoZ }],
    borda: 2.5, lados: 18, passos: 2, sulcos: [{ h: pescoco + 15, largura: 4, fundo: 3 }] }));
  /* os dois tendões: a nervura que vai do pé ao tambor, de cada lado */
  um('tendoes-do-pescoco', 'pescoco', 'borracha', juntar(LADOS.map((s) => fio([[s * 38, pescoco + 4, 10], [s * 29, pescoco + 17, 13], [s * 23, cabeca - 2, 10]], 5, { lados: 8, passos: 5 }))));
  um('cabos-do-pescoco', 'pescoco', 'borracha', juntar(LADOS.map((s) => fio([[s * 14, pescoco + 6, -43], [s * 12, pescoco + 18, -37], [s * 10, cabeca - 4, -18]], 3.6, { lados: 8, passos: 4 }))));
  um('tambor-da-cabeca', 'pescoco', 'preto', revolucao([[6.8, -30], [11, -30], [12.4, -28.5], [12.4, -10], [10.8, -8.5], [10.8, 8.5], [12.4, 10], [12.4, 28.5], [11, 30], [6.8, 30]], { centro: [0, cabeca, eixoZ], eixo: [1, 0, 0], n: 18, anel: true }));

  /* ---- o que é da cabeça ---- */
  um('eixo-da-cabeca', 'cabeca', 'prata', cilindro({ centro: [0, cabeca, eixoZ], eixo: [1, 0, 0], raio: 5, de: -41, ate: 41, borda: 1, n: 16 }));
  um('faces-do-cranio', 'cabeca', 'preto', juntar(LADOS.map((s) => chapa([...roda(cabeca, eixoZ, 13, 12).filter(([y]) => y < cabeca + 4), [cabeca + 22, eixoZ - 20], [cabeca + 22, eixoZ + 20]].sort((a, b) => Math.atan2(a[0] - cabeca - 6, a[1] - eixoZ) - Math.atan2(b[0] - cabeca - 6, b[1] - eixoZ)), { eixo: 0, de: Math.min(s * 32, s * 43), ate: Math.max(s * 32, s * 43), borda: 2 }))));
  um('mancais-da-cabeca', 'cabeca', 'prata', juntar(LADOS.map((s) => aro({ centro: [s * 43.5, cabeca, eixoZ], eixo: [1, 0, 0], raio: 9.5, dentro: 4, largura: 4, borda: 1.2, n: 14 }))));
  cranio(um, H, cabeca + 12);
}

/* a meia largura do rosto pela altura, em milímetro medido sobre a volta, e a volta inteira que essa medida usa */
const VOLTA = 430;

function cranio(um, H, base) {
  const alto = H - 5 - base, em = (t) => base + alto * t;
  const L = loft([
    { h: em(0), a: 40, b: 44, r: 18, c: 4 }, { h: em(0.1), a: 52, b: 58, r: 24, c: 5 }, { h: em(0.28), a: 61, b: 68, r: 30, c: 3 }, { h: em(0.48), a: 65, b: 72, r: 40, c: 0 },
    { h: em(0.66), a: 63, b: 71, r: 46, c: -3 }, { h: em(0.82), a: 55, b: 62, r: 46, c: -5 }, { h: em(0.93), a: 40, b: 46, r: 36, c: -6 }, { h: em(0.98), a: 24, b: 28, r: 23, c: -6 }, { h: em(1), a: 11, b: 13, r: 11, c: -6 }]);
  um('miolo-da-cabeca', 'cabeca', 'preto', miolo(L, { borda: 6, n: 20, m: 4, ate: em(0.96) }));
  /* a beirada da calota: aba alta na testa, desce atrás da moldura e passa por cima das cápsulas */
  const beira = porAltura([[0, em(0.715)], [0.1, em(0.71)], [0.165, em(0.66)], [0.215, em(0.57)], [0.3, em(0.55)], [0.4, em(0.4)], [0.5, em(0.37)]]);
  const borda = (u) => beira(Math.min(u, 1 - u));
  um('calota', 'cabeca', 'prata', calota(L, { h0: borda, fora: 5.5, grossura: 7.5, borda: 3, n: 32, m: 5 }));
  parafusos(um, 'da-calota', 'cabeca', [0.34, 0.66].map((u) => ({ centro: L.afastado(u, borda(u) + 9, 5.5), eixo: L.normal(u, borda(u) + 9) })), 2.8);
  um('crista-da-calota', 'cabeca', 'luz', placa(L, { onde: (s, t) => [-0.006 + 0.012 * s, em(0.745 + 0.17 * t)], fora: 6.6, grossura: 2.5, borda: 1, n: 1, m: 4 }));

  /* ---- o rosto: a placa preta larga, que vira para os lados ---- */
  const W = porAltura([[em(0.07), 40], [em(0.14), 53], [em(0.28), 67], [em(0.52), 76], [em(0.6), 74], [em(0.66), 62]]);
  um('placa-do-rosto', 'cabeca', 'preto', placa(L, { u0: (h) => -W(h) / VOLTA, u1: (h) => W(h) / VOLTA, h0: em(0.07), h1: em(0.66), fora: 2.6, grossura: 6, borda: 2.4, n: 12, m: 8 }));
  const contorno = [[40, 0.07], [57, 0.17], [68, 0.3], [76, 0.52], [74, 0.6], [62, 0.66], [30, 0.668], [0, 0.668], [-30, 0.668], [-62, 0.66], [-74, 0.6], [-76, 0.52], [-68, 0.3], [-57, 0.17], [-40, 0.07], [0, 0.062]];
  const volta = (mais) => (k) => {
    const x = (((k % 1) + 1) % 1) * contorno.length, i = Math.floor(x), t = x - i, [a, b] = [contorno[i % contorno.length], contorno[(i + 1) % contorno.length]];
    const X = a[0] + (b[0] - a[0]) * t, T = a[1] + (b[1] - a[1]) * t, dx = X, dy = (T - 0.365) * alto, d = Math.hypot(dx, dy);
    return [(X + (mais * dx) / d) / VOLTA, em(T) + (mais * dy) / d];
  };
  um('moldura-de-fora', 'cabeca', 'prata', moldura(L, { de: volta(6), ate: volta(0), n: 34, vinco: 35, corte: [[0, -1], [0, 3], [0.25, 5], [0.75, 5], [1, 3.6], [1, -1]] }));
  um('moldura-de-dentro', 'cabeca', 'borracha', moldura(L, { de: volta(0.2), ate: volta(-4.5), n: 34, corte: [[0, -1], [0, 3.8], [0.4, 4.2], [1, 2.4], [1, -1]] }));
  /* os filetes de luz: um em cada beirada do rosto, de cima a baixo, onde nenhum olho fica */
  um('filetes-do-rosto', 'cabeca', 'luz', juntar(LADOS.map((s) => placa(L, { onde: (a, t) => { const h = em(0.27 + 0.29 * t); return [s * (55 + 5 * a) / VOLTA, h]; }, fora: 4, grossura: 3, borda: 1, n: 1, m: 3 }))));

  /* atrás do vidro, um bloco de sensores só, em pé e fora do meio, para não formar par nem traço de rosto: a moldura fina, a câmera, a auxiliar em diagonal e os emissores */
  const no = (x, h, fora) => { const u = x / VOLTA; return { centro: L.afastado(u, h, fora), eixo: L.normal(u, h) }; };
  const col = -21;
  const caixa = (mx, mh) => { const q = retangulo(col, em(0.37), mx, mh, 7, 2, 1); return (k) => { const [x, h] = q[Math.round(k * q.length) % q.length]; return [x / VOLTA, h]; }; };
  um('moldura-dos-sensores', 'cabeca', 'prata', moldura(L, { de: caixa(13.5, 25), ate: caixa(11, 22.5), n: 16, corte: [[0, -0.4], [0.3, 4.4], [0.7, 4.4], [1, 2.4]] }));
  um('fundo-dos-sensores', 'cabeca', 'borracha', placa(L, { onde: (a, t) => [(col - 11.5 + 23 * a) / VOLTA, em(0.37) - 23 + 46 * t], fora: 3.3, grossura: 3, borda: 1, n: 2, m: 5 }));
  um('canhao-da-camera', 'cabeca', 'prata', aro({ ...no(col, em(0.45), 3.8), raio: 8.5, dentro: 6, largura: 4, borda: 1.1, n: 20 }));
  um('lente-da-camera', 'cabeca', 'preto', revolucao([[6.4, -1], [5.4, 1.4], [2.8, 2.8]], { ...no(col, em(0.45), 3.4), n: 16 }));
  um('camera-auxiliar', 'cabeca', 'preto', aro({ ...no(col + 3.5, em(0.315), 3.8), raio: 4.6, dentro: 2.4, largura: 3, borda: 0.8, n: 12 }));
  um('emissores', 'cabeca', 'prata', juntar([[-5, 0.305], [-3, 0.235], [4, 0.235]].map(([x, t]) => cilindro({ ...no(col + x, em(t), 3.6), raio: 2, de: -1, ate: 1.2, borda: 0.6, n: 8 }))));

  /* as cápsulas de cada lado: o microfone e a antena, com um filete em arco para quem está ao lado */
  for (const s of LADOS) {
    const lado = s > 0 ? 'E' : 'D', q = no(s * 108, em(0.36), 0);
    um(`capsula.${lado}`, 'cabeca', 'preto', revolucao([[25, -5], [25, 5], [22, 9], [13, 9.5], [12, 7]], { ...q, n: 20 }));
    um(`aro-da-capsula.${lado}`, 'cabeca', 'prata', aro({ centro: q.centro.map((v, e) => v + q.eixo[e] * 9), eixo: q.eixo, raio: 19, dentro: 15.5, largura: 3, borda: 0.9, n: 20 }));
    /* o filete acompanha o alto da cápsula, em arco: inteiro ou em pé, leria como olho ou como sinal */
    um(`luz-da-capsula.${lado}`, 'cabeca', 'luz', fio([-52, -26, 0, 26, 52].map((g) => [q.centro[0] + q.eixo[0] * 10, q.centro[1] + 18 * Math.cos((g * Math.PI) / 180), q.centro[2] + 18 * Math.sin((g * Math.PI) / 180)]), 2.2, { lados: 6, passos: 2 }));
    um(`microfone.${lado}`, 'cabeca', 'borracha', juntar([-4.5, 0, 4.5].map((d) => { const y = q.centro[1] + d, z = q.centro[2], m = d ? 6 : 8; return chapa([[y - 1.4, z - m], [y + 1.4, z - m], [y + 1.4, z + m], [y - 1.4, z + m]], { eixo: 0, de: q.centro[0] + q.eixo[0] * 8.6 - 2, ate: q.centro[0] + q.eixo[0] * 8.6 + 2, borda: 0.6 }); })));
    /* o queixo: a placa clara de baixo, do rosto até a nuca */
    um(`queixo.${lado}`, 'cabeca', 'prata', placa(L, { onde: (a, t) => { const u = 0.19 + 0.17 * a; return [s * u, em(0.06 + 0.04 * a) + (em(0.2) - em(0.06 + 0.04 * a)) * t]; }, fora: 4.6, grossura: 6, borda: 2.4, n: 8, m: 2 }));
  }
  parafusos(um, 'do-queixo', 'cabeca', LADOS.map((s) => ({ centro: L.afastado(s * 0.325, em(0.15), 4.6), eixo: L.normal(s * 0.325, em(0.15)) })), 2.4);

  /* a nuca: a placa de trás, com o respiro, e o filete que segue o robô */
  um('nuca', 'cabeca', 'prata', placa(L, { onde: (s, t) => { const u = 0.39 + 0.22 * s, a = em(0.09), b = borda(u) - 4; return [u, a + (b - a) * t]; }, fora: 4, grossura: 6, borda: 2.6, n: 8, m: 3 }));
  um('respiro-da-nuca', 'cabeca', 'preto', juntar([0, 1].map((i) => placa(L, { onde: (s, t) => [0.455 + 0.09 * s, em(0.15 + 0.065 * i) + 3.4 * t], fora: 4.8, grossura: 2.4, borda: 1, n: 1, m: 1 }))));
  um('filete-de-tras', 'cabeca', 'luz', placa(L, { onde: (a, t) => [0.43 + 0.14 * a, em(0.56) + 4.6 * t], fora: 6.8, grossura: 2.5, borda: 1.2, n: 6, m: 1 }));
}
