/* realista-nivel-principal-tronco-cabeca.js — o pescoço e a cabeça do nível principal, nas medidas de `realista-tronco-cabeca.js`, com as formas enxutas. Os parafusos saem. O capacete e o
   visor são o que mais se olha e levam a maior parte dos triângulos. Milímetro. */
import { loft } from './realista-tronco-casca.js';
import { base, noRetangulo } from './realista-solidos.js';
import { LADOS, porAltura, retangulo } from './realista-tronco-pecas.js';
import { bloco, calotaLoft, casco, juntar, molduraLoft, placaLoft, torno, tubo } from './realista-nivel-principal-tronco-formas.js';

const VOLTA = 430;
/** `n` partes iguais de 0 a 1. */
export const partes = (n) => Array.from({ length: n + 1 }, (_, i) => i / n);

export function pescocoECabeca(um, H, { pescoco, cabeca, topoDoTronco: topo, folga: g }) {
  um('colar-do-pescoco', 'tronco', 'preto', torno([[80, topo - 10], [65, topo + 4.5], [47.5, topo + 15], [43.5, pescoco - g]], { n: 16, tampas: [false, true], achatar: { z: -5, f: 0.78 } }));
  const eixoZ = -6;
  um('giro-do-pescoco', 'pescoco', 'usinado', torno([[47, pescoco, 1], [49.4, pescoco + 3], [46, pescoco + 6, 1]], { n: 14, tampas: [false, true] }));
  um('saia-do-pescoco', 'pescoco', 'preto', torno([[46, pescoco - 3, 1], [49.6, pescoco - 1.5], [49.6, pescoco + 1, 1]], { n: 12, tampas: [false, false] }));
  const secao = ([h, a, b, r, cb]) => Array.from({ length: 10 }, (_, i) => { const [p] = noRetangulo(b, a, r, (i + 0.5) / 10); return [p[1], h, cb + p[0]]; });
  um('coluna-do-pescoco', 'pescoco', 'preto', casco([[pescoco + 4, 42, 36, 30, -4], [pescoco + 13, 28.5, 24, 21, 0], [pescoco + 27, 24, 15, 10, 1]].map(secao)));
  um('labio-do-pescoco', 'pescoco', 'preto', torno([[5.6, -22, 1], [7.2, -19], [7.2, 19], [5.6, 22, 1]], { centro: [0, cabeca - 5.5, 9.5], eixo: [1, 0, 0], n: 6, tampas: [false, false] }));
  um('cabo-do-pescoco', 'pescoco', 'borracha', tubo([[17, pescoco + 5, -34], [21, pescoco + 17, -31], [20, cabeca - 3, -19]], 3.4, { lados: 3, passos: 2 }));
  um('tambor-da-cabeca', 'pescoco', 'preto', torno([[11, -30, 1], [12.4, -28.5], [12.4, 28.5], [11, 30, 1]], { centro: [0, cabeca, eixoZ], eixo: [1, 0, 0], n: 6, tampas: [false, false] }));

  const roda = (y, z, r) => Array.from({ length: 6 }, (_, i) => [y + r * Math.cos((2 * Math.PI * i) / 6), z + r * Math.sin((2 * Math.PI * i) / 6)]);
  const face = [...roda(cabeca, eixoZ, 13).filter(([y]) => y < cabeca + 4), [cabeca + 22, eixoZ - 20], [cabeca + 22, eixoZ + 20]].sort((a, b) => Math.atan2(a[0] - cabeca - 6, a[1] - eixoZ) - Math.atan2(b[0] - cabeca - 6, b[1] - eixoZ));
  um('faces-do-cranio', 'cabeca', 'preto', juntar(LADOS.map((s) => bloco(face, { eixo: 0, de: s * 32, ate: s * 43, borda: 2 }))));
  um('mancais-da-cabeca', 'cabeca', 'usinado', juntar(LADOS.map((s) => torno([[4, -2], [9.5, 0], [4, 2]], { centro: [s * 43.5, cabeca, eixoZ], eixo: [1, 0, 0], n: 8, anel: true }))));
  cranio(um, H, cabeca + 12);
}

function cranio(um, H, piso) {
  const alto = H - 5 - piso, em = (t) => piso + alto * t;
  const L = loft([
    { h: em(0), a: 40, b: 44, r: 18, c: 4 }, { h: em(0.1), a: 52, b: 58, r: 24, c: 5 }, { h: em(0.28), a: 61, b: 68, r: 30, c: 3 }, { h: em(0.48), a: 65, b: 72, r: 40, c: 0 },
    { h: em(0.66), a: 63, b: 71, r: 46, c: -3 }, { h: em(0.82), a: 55, b: 62, r: 46, c: -5 }, { h: em(0.93), a: 40, b: 46, r: 36, c: -6 }, { h: em(0.98), a: 24, b: 28, r: 23, c: -6 }, { h: em(1), a: 11, b: 13, r: 11, c: -6 }]);
  um('miolo-da-cabeca', 'cabeca', 'preto', casco([0.012, 0.1, 0.42, 0.72].map((t) => Array.from({ length: 8 }, (_, i) => L.afastado(i / 8, em(t), t < 0.05 ? -3 : -0.5)))));

  const beira = porAltura([[0, em(0.715)], [0.1, em(0.71)], [0.165, em(0.66)], [0.215, em(0.57)], [0.3, em(0.55)], [0.4, em(0.4)], [0.5, em(0.37)]]);
  const borda = (u) => beira(Math.min(u, 1 - u));
  const meia = [0, 0.05, 0.1, 0.165, 0.215, 0.27, 0.32, 0.37, 0.43];
  const us = [...meia, 0.5, ...meia.slice(1).reverse().map((u) => 1 - u)];
  um('calota', 'cabeca', 'prata', calotaLoft(L, { h0: borda, us, ts: [0.04, 0.15, 0.33, 0.53, 0.74, 0.91], fora: 5.5, grossura: 7.5, borda: 2.6 }));

  /* o rosto: a beirada fica por baixo das molduras, então a placa não tem anel de borda */
  const W = porAltura([[em(0.07), 40], [em(0.14), 53], [em(0.28), 67], [em(0.52), 76], [em(0.6), 74], [em(0.66), 62]]);
  const alturas = [0.07, 0.19, 0.36, 0.52, 0.66];
  um('placa-do-rosto', 'cabeca', 'vidro', placaLoft(L, (s, t) => { const h = em(0.07 + 0.59 * t); return [((2 * s - 1) * W(h)) / VOLTA, h]; }, [0, 0.08, 0.19, 0.33, 0.5, 0.67, 0.81, 0.92, 1], alturas.map((t) => (t - 0.07) / 0.59), { fora: 2.6, borda: 0 }));
  const contorno = [[40, 0.07], [57, 0.17], [68, 0.3], [76, 0.52], [74, 0.6], [62, 0.66], [30, 0.668], [0, 0.668], [-30, 0.668], [-62, 0.66], [-74, 0.6], [-76, 0.52], [-68, 0.3], [-57, 0.17], [-40, 0.07], [0, 0.062]];
  const volta = (mais) => (k) => {
    const x = (((k % 1) + 1) % 1) * contorno.length, i = Math.floor(x + 1e-9), t = x - i, [a, b] = [contorno[i % contorno.length], contorno[(i + 1) % contorno.length]];
    const X = a[0] + (b[0] - a[0]) * t, T = a[1] + (b[1] - a[1]) * t, dx = X, dy = (T - 0.365) * alto, d = Math.hypot(dx, dy);
    return [(X + (mais * dx) / d) / VOLTA, em(T) + (mais * dy) / d];
  };
  /* as paradas são os cantos do contorno, mais o meio dos trechos compridos e curvos */
  const meios = [7];
  const ks = contorno.flatMap((_, i) => (meios.includes(i) ? [i, i + 0.5] : [i])).map((i) => i / contorno.length);
  um('moldura-de-fora', 'cabeca', 'prata', molduraLoft(L, ks, volta(6), volta(0), { alto: 5, pe: -1, chanfro: 0.17 }));
  um('moldura-de-dentro', 'cabeca', 'borracha', molduraLoft(L, ks, volta(0.2), volta(-4.5), { alto: 4.2, altoDentro: 2.6, pe: -1, chanfro: 0.2, semPe: true }));
  const faixa = (w, de, ate, fora) => placaLoft(L, (s, t) => { const k = 2 * s - 1; return [(k * w) / VOLTA, em(de + (ate - de) * t) - 3.5 * k * k]; }, partes(4), [0, 1], { fora, borda: 0 });
  um('canal-da-testa', 'cabeca', 'borracha', juntar(faixa(48, 0.578, 0.594, 5.6), faixa(48, 0.626, 0.642, 5.6)));
  um('luz-da-testa', 'cabeca', 'luz', faixa(45, 0.597, 0.623, 3.9));

  const no = (x, h, fora) => { const u = x / VOLTA; return { centro: L.afastado(u, h, fora), eixo: L.normal(u, h) }; };
  const col = -21;
  const caixa = (mx, mh) => { const q = retangulo(col, em(0.36), mx, mh, 8, 2, 0); return (k) => { const [x, h] = q[Math.round(k * q.length) % q.length]; return [x / VOLTA, h]; }; };
  um('moldura-dos-sensores', 'cabeca', 'prata', molduraLoft(L, partes(12).slice(0, -1), caixa(13.5, 25), caixa(11, 22.5), { alto: 4.4, altoDentro: 4.4, pe: -0.4, chanfro: 0.22, semPe: true }));
  um('fundo-dos-sensores', 'cabeca', 'borracha', placaLoft(L, (a, t) => [(col - 11.5 + 23 * a) / VOLTA, em(0.36) - 23 + 46 * t], [0, 1], partes(2), { fora: 3.3, borda: 0 }));
  um('canhao-da-camera', 'cabeca', 'usinado', torno([[6, -2], [8.8, -2], [8, 1.8], [6, 2]], { ...no(col, em(0.43), 3.8), n: 10, anel: true }));
  um('lente-da-camera', 'cabeca', 'vidro', torno([[6.4, -0.5], [4.4, 1.8]], { ...no(col, em(0.43), 3.4), n: 8, tampas: [false, false] }));
  um('camera-auxiliar', 'cabeca', 'usinado', torno([[2.4, -1.5], [4.7, 0.7], [2.4, 1.5]], { ...no(col + 3.5, em(0.305), 3.8), n: 8, anel: true }));
  um('emissores', 'cabeca', 'usinado', juntar([-4, 4].map((x) => torno([[2.2, -1], [1.6, 1.2, 1]], { ...no(col + x, em(0.25), 3.6), n: 4, tampas: [false, true] }))));

  for (const s of LADOS) {
    const lado = s > 0 ? 'E' : 'D', q = no(s * 108, em(0.36), 0);
    um(`capsula.${lado}`, 'cabeca', 'preto', torno([[25, -5], [24.4, 6.5], [19.8, 9.4, 1], [15.5, 6.5, 1], [12, 9, 1]], { ...q, n: 12, tampas: [false, true] }));
    um(`aro-da-capsula.${lado}`, 'cabeca', 'prata', torno([[23.5, -2], [26.6, 0], [23.5, 2]], { centro: q.centro.map((v, e) => v + q.eixo[e] * 5.5), eixo: q.eixo, n: 16, anel: true }));
    const B = base(q.eixo, [0, 1, 0]), noArco = (gr) => q.centro.map((x, e) => x + B.w[e] * 8.2 + 18 * (B.v[e] * Math.cos((gr * Math.PI) / 180) + B.u[e] * Math.sin((gr * Math.PI) / 180)));
    um(`luz-da-capsula.${lado}`, 'cabeca', 'luz', tubo([-52, -18, 18, 52].map(noArco), 1.6, { lados: 3, passos: 1 }));
    um(`microfone.${lado}`, 'cabeca', 'borracha', juntar([-3.5, 3.5].map((d) => { const y = q.centro[1] + d, z = q.centro[2], mz = d ? 6 : 8; return bloco([[y - 1.4, z - mz], [y + 1.4, z - mz], [y + 1.4, z + mz], [y - 1.4, z + mz]], { eixo: 0, de: q.centro[0] + q.eixo[0] * 6.6, ate: q.centro[0] + q.eixo[0] * 10.6, borda: 0.4 }); })));
    um(`queixo.${lado}`, 'cabeca', 'prata', placaLoft(L, (a, t) => { const u = 0.19 + 0.17 * a; return [s * u, em(0.06 + 0.04 * a) + (em(0.2) - em(0.06 + 0.04 * a)) * t]; }, partes(3), [0, 1], { fora: 4.6, borda: 2.2, queda: 2.4, parede: 5.4 }));
  }

  um('nuca', 'cabeca', 'prata', placaLoft(L, (s, t) => { const u = 0.39 + 0.22 * s, a = em(0.09), b = borda(u) - 4; return [u, a + (b - a) * t]; }, [0, 0.2, 0.4, 0.6, 0.8, 1], [0, 0.5, 1], { fora: 4, borda: 2.4, queda: 2.6, parede: 5.6 }));
  um('respiro-da-nuca', 'cabeca', 'preto', juntar([-1, 0, 1].map((i) => placaLoft(L, (s, t) => [0.5 + 0.022 * i - 0.0045 + 0.009 * s, em(0.16) + (13 - 2 * Math.abs(i)) * t], [0, 1], [0, 1], { fora: 4.8, borda: 0 }))));
  const atras = (meiaV, h, altura, fora) => placaLoft(L, (a, t) => [0.5 + meiaV * (2 * a - 1), h + altura * t], partes(3), [0, 1], { fora, borda: 0 });
  um('canal-de-tras', 'cabeca', 'borracha', juntar(atras(0.078, em(0.56) - 3.2, 2.8, 6.6), atras(0.078, em(0.56) + 4.6, 2.8, 6.6)));
  um('filete-de-tras', 'cabeca', 'luz', atras(0.07, em(0.56), 4.2, 5.8));
}
