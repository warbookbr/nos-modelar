/* realista-tronco-cabeca.js — o pescoço e a cabeça do realista. O pescoço sai de um sino no alto do tronco e leva a coluna, o mancal do eixo de inclinar e dois atuadores com o pivô sob
   o crânio. A cabeça é um miolo preto sob uma calota que fecha no alto, a nuca em faixa, a moldura em degrau com os sensores atrás dela e os filetes de estado dos lados e atrás. */
import { calota, miolo, moldura } from './realista-tronco-casca.js';
import { solido } from './carcaca-solidos.js';
import { LADOS, aro, chapa, cilindro, embutido, fio, friso, juntar, loft, parafuso, placa, porAltura, retangulo, revolucao } from './realista-tronco-pecas.js';

/* o sino é torneado e achatado na profundidade */
const achatar = (q, fz, c) => solido(q.vertices.map(([x, y, z]) => [x, y, c + z * fz]), q.faces, 35);

export function pescocoECabeca(um, H, { pescoco, cabeca, topoDoTronco: topo, folga: g }) {
  um('sino-do-pescoco', 'tronco', 'preto', achatar(revolucao([[86, topo - 10], [80, topo - 2], [68, topo + 2], [57, topo + 7], [52, topo + 13], [50, pescoco - g - 2], [48, pescoco - g]], { n: 26 }), 0.74, -5));
  um('parafusos-do-sino', 'tronco', 'prata', juntar([35, -35, 180].map((a) => { const s = Math.sin((a * Math.PI) / 180), k = Math.cos((a * Math.PI) / 180); return parafuso([68 * s, topo + 2.5, -5 + 68 * 0.74 * k], [s * 0.3, 1, k * 0.3], 3); })));
  const z = -5, eixoZ = -6;
  um('giro-do-pescoco', 'pescoco', 'prata', revolucao([[43, pescoco], [45, pescoco + 2], [45, pescoco + 6], [42, pescoco + 8]], { centro: [0, 0, z], n: 32 }));
  /* a saia do giro cobre por fora a boca do sino */
  um('saia-do-pescoco', 'pescoco', 'preto', revolucao([[43, pescoco + 0.2], [51.5, pescoco + 0.2], [51.5, pescoco - 4.5], [54, pescoco - 3], [54, pescoco + 3.5], [43, pescoco + 3.5]], { centro: [0, 0, z], n: 28, anel: true }));
  um('coluna-do-pescoco', 'pescoco', 'preto', revolucao([[41, pescoco + 6], [41, pescoco + 13], [37, pescoco + 15], [41, pescoco + 17], [41, pescoco + 21], [35, pescoco + 22]], { centro: [0, 0, z], n: 28 }));
  um('mancal-da-cabeca', 'pescoco', 'preto', aro({ centro: [0, cabeca, eixoZ], eixo: [1, 0, 0], raio: 11, dentro: 7, largura: 28, borda: 2, n: 24 }));
  um('berco-do-mancal', 'pescoco', 'preto', chapa(retangulo(-6, 0, 15, 14, 6, 2), { eixo: 1, de: pescoco + 20, ate: cabeca - 7.6, borda: 2 }));
  um('cabos-do-pescoco', 'pescoco', 'borracha', juntar(LADOS.map((s) => fio([[s * 15, pescoco + 8, -44], [s * 13, pescoco + 22, -48], [s * 8, pescoco + 26, -28]], 3, { lados: 6, passos: 4 }))));
  /* os atuadores: a camisa presa no giro, o êmbolo e o olhal em volta do pino do crânio */
  const za = -19;
  um('camisas-dos-atuadores', 'pescoco', 'preto', juntar(LADOS.map((s) => cilindro({ centro: [s * 41, 0, za], eixo: [0, 1, 0], raio: 6.5, de: pescoco + 4, ate: pescoco + 18, n: 16 }))));
  um('embolos-dos-atuadores', 'pescoco', 'prata', juntar(LADOS.map((s) => [
    cilindro({ centro: [s * 41, 0, za], eixo: [0, 1, 0], raio: 3.2, de: pescoco + 16, ate: cabeca - 6, borda: 0.8, n: 10 }),
    aro({ centro: [s * 41, cabeca, za], eixo: [1, 0, 0], raio: 7.5, dentro: 5, largura: 6, borda: 1.2, n: 14 })])));

  /* ---- o que é da cabeça ---- */
  um('eixo-da-cabeca', 'cabeca', 'prata', cilindro({ centro: [0, cabeca, eixoZ], eixo: [1, 0, 0], raio: 5, de: -23, ate: 23, borda: 1, n: 24 }));
  um('tampas-do-eixo', 'cabeca', 'prata', juntar(LADOS.map((s) => cilindro({ centro: [s * 19.5, cabeca, eixoZ], eixo: [1, 0, 0], raio: 8.5, de: -3.5, ate: 3.5, n: 14 }))));
  um('orelhas-do-cranio', 'cabeca', 'preto', juntar(LADOS.map((s) => [
    chapa([[cabeca - 4, eixoZ - 7], [cabeca + 20, eixoZ - 10], [cabeca + 20, eixoZ + 10], [cabeca - 4, eixoZ + 7]], { eixo: 0, de: Math.min(s * 17, s * 22), ate: Math.max(s * 17, s * 22), borda: 1.5 }),
    chapa([[cabeca - 4, za - 5], [cabeca + 20, za - 8], [cabeca + 20, za + 10], [cabeca - 4, za + 5]], { eixo: 0, de: Math.min(s * 29, s * 34), ate: Math.max(s * 29, s * 34), borda: 1.5 })])));
  um('pinos-do-cranio', 'cabeca', 'preto', juntar(LADOS.map((s) => [
    cilindro({ centro: [s * 40, cabeca, za], eixo: [1, 0, 0], raio: 2.6, de: -8, ate: 8, borda: 0.6, n: 8 }),
    cilindro({ centro: [s * 47.6, cabeca, za], eixo: [1, 0, 0], raio: 5, de: -1.6, ate: 1.6, borda: 1, n: 12 })])));
  cranio(um, H, cabeca + 12);
}

function cranio(um, H, base) {
  const alto = H - 5 - base, em = (t) => base + alto * t;
  const L = loft([
    { h: em(0), a: 38, b: 45, r: 28, c: 4 }, { h: em(0.09), a: 50, b: 58, r: 33, c: 5 }, { h: em(0.26), a: 60, b: 68, r: 42, c: 3 }, { h: em(0.45), a: 64, b: 73, r: 52, c: 0 },
    { h: em(0.63), a: 62, b: 72, r: 55, c: -3 }, { h: em(0.8), a: 53, b: 62, r: 51, c: -5 }, { h: em(0.91), a: 40, b: 47, r: 40, c: -6 }, { h: em(0.97), a: 25, b: 30, r: 25, c: -6 }, { h: em(1), a: 11, b: 13, r: 11, c: -6 }]);
  um('miolo-da-cabeca', 'cabeca', 'preto', miolo(L, { borda: 5, n: 16, m: 5, ate: em(0.96) }));
  /* a beirada da calota: alta na testa, desce pelos lados e chega mais baixo atrás */
  const beira = porAltura([[0, em(0.66)], [0.08, em(0.65)], [0.14, em(0.56)], [0.22, em(0.36)], [0.32, em(0.25)], [0.5, em(0.22)]]);
  const borda = (u) => beira(Math.min(u, 1 - u));
  um('calota', 'cabeca', 'prata', calota(L, { h0: borda, fora: 4, grossura: 6, borda: 2.6, n: 44, m: 7 }));
  um('nuca', 'cabeca', 'prata', placa(L, { onde: (s, t) => { const de = 0.134 + 0.028 * t, u = de + (1 - 2 * de) * s, a = em(0.06) + 7 * Math.max(0, Math.abs(2 * s - 1) - 0.6) / 0.4, b = borda(u) - 1.6; return [u, a + (b - a) * t]; }, fora: 3, grossura: 5, borda: 2, n: 14, m: 2 }));
  um('respiro-da-nuca', 'cabeca', 'preto', juntar([0, 1].map((i) => friso(L, [0.455, 0.5, 0.545].map((u) => [u, em(0.105 + 0.055 * i)]), 3, 1.8))));
  um('parafusos-da-cabeca', 'cabeca', 'preto', juntar([0.27, 0.73].map((u) => embutido(L, u, borda(u) + 8, 4, 2.6))));

  /* a emenda entre a tampa de trás e a frente da calota, fina, de um lado ao outro */
  um('emenda-da-calota', 'cabeca', 'preto', fio(Array.from({ length: 21 }, (_, i) => { const u = 0.215 + (0.57 * i) / 20; return L.afastado(u, borda(u) + (em(0.78) - borda(u)) * Math.abs(Math.sin((Math.PI * i) / 20)) ** 0.6, 3.9); }), 0.9, { lados: 4, passos: 1 }));
  /* a moldura: o degrau claro de fora e o escuro de dentro; a abertura é mais larga em cima */
  const volta = (mais) => {
    const meio = em(0.335), q = retangulo(0, meio, 52 - mais, alto * 0.285 - mais, 21 - mais * 0.6, 5, 2);
    return (k) => { const [x, h] = q[Math.round(k * q.length) % q.length]; return [L.uDeX(x * (1 + (0.13 * (h - meio)) / (alto * 0.285)), h), h]; };
  };
  um('moldura-de-fora', 'cabeca', 'prata', moldura(L, { de: volta(0), ate: volta(6), n: 32, corte: [[0, -1], [0, 3.6], [0.3, 5.6], [0.75, 5.6], [1, 4.2], [1, -1]] }));
  um('moldura-de-dentro', 'cabeca', 'preto', moldura(L, { de: volta(6.8), ate: volta(11.5), n: 32, corte: [[0, -1], [0, 3], [0.35, 3.4], [1, 1.6], [1, -1]] }));
  /* atrás da moldura: a câmera e a sua auxiliar de um lado e o sensor de distância, em pé, do outro, para nada formar par */
  const no = (x, h, fora) => { const u = L.uDeX(x, h); return { centro: L.afastado(u, h, fora), eixo: L.normal(u, h) }; };
  const lente = (x, h, r) => [aro({ ...no(x, h, 1.6), raio: r + 3, dentro: r, largura: 4.5, borda: 1, n: 20 }), revolucao([[r + 0.4, -1], [r * 0.85, 1.6], [r * 0.5, 3]], { ...no(x, h, 1), n: 16 })];
  um('canhoes-das-cameras', 'cabeca', 'prata', juntar([[11, em(0.42), 8.5], [15, em(0.215), 4]].map(([x, h, r]) => lente(x, h, r)[0])));
  um('lentes-das-cameras', 'cabeca', 'preto', juntar([[11, em(0.42), 8.5], [15, em(0.215), 4]].map(([x, h, r]) => lente(x, h, r)[1])));
  const pilha = (mx, mh) => { const q = retangulo(-14, em(0.34), mx, mh, mx - 0.2, 4, 2); return (k) => { const [x, h] = q[Math.round(k * q.length) % q.length]; return [L.uDeX(x, h), h]; }; };
  um('aro-do-sensor', 'cabeca', 'prata', moldura(L, { de: pilha(7.5, 19), ate: pilha(5.2, 16.5), n: 28, corte: [[0, -0.4], [0.3, 3], [0.7, 3], [1, -0.4]] }));
  um('janelas-do-sensor', 'cabeca', 'borracha', juntar([-9, 0, 9].map((d) => aro({ ...no(-14, em(0.34) + d, 0.4), raio: 3.4, dentro: 1.4, largura: 3, borda: 0.8, n: 8 }))));

  /* o filete de estado: um de cada lado, para quem está ao lado, e um atrás, no alto da calota, para quem segue o robô */
  um('filetes-laterais', 'cabeca', 'luz', juntar(LADOS.map((s) => placa(L, { onde: (a, b) => [s * (0.285 + 0.07 * a), em(0.135 + 0.028 * b) - 2 * a], fora: 3.8, grossura: 2.5, borda: 1, n: 2, m: 1 }))));
  um('filete-de-tras', 'cabeca', 'luz', placa(L, { onde: (a, b) => [0.43 + 0.14 * a, em(0.655 + 0.03 * b)], fora: 4.8, grossura: 2.5, borda: 1.2, n: 6, m: 1 }));
}
