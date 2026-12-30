/* realista-tronco-peito.js — o peito e os flancos do tronco realista, em cascas curvas sobre uma superfície só: o peitoral, que avança sobre a casca das costelas com degrau e espessura, a quebra
   escura no diafragma, o ventre e, de cada lado, o flanco com a tampa de serviço rente e o colar do motor de ombro. */
import { miolo } from './realista-tronco-casca.js';
import { LADOS, aro, cilindro, juntar, loft, parafusos, placa, porAltura } from './realista-tronco-pecas.js';

/** A superfície do tronco: fina sobre a cintura, apertada no diafragma, larga e cheia no peito e fechando em cúpula sob o pescoço. */
export function corpoDoTronco(p) {
  const c = p.cintura, o = p.ombro;
  return loft([
    { h: c + 80, a: 62, b: 55, r: 42 }, { h: c + 108, a: 72, b: 62, r: 44, c: 1 }, { h: c + 136, a: 78, b: 64, r: 46, c: 1 }, { h: c + 166, a: 94, b: 72, r: 50, c: 3 },
    { h: o - 36, a: 110, b: 79, r: 54, c: 4 }, { h: o + 2, a: 117, b: 80, r: 54, c: 3 }, { h: o + 28, a: 106, b: 72, r: 50 }, { h: o + 45, a: 82, b: 60, r: 42, c: -3 }, { h: o + 52, a: 58, b: 46, r: 32, c: -4 }]);
}

/**
 * Uma casca sobre a superfície, simétrica: a meia largura `meia(h)`, e as beiradas de baixo e de cima em função de `k`, de -1 (lado -x) a 1. `atras` leva para as costas.
 */
export function escudo(L, { meia, baixo, alto, atras = false, de = () => -1, ate = () => 1, ...q }) {
  return placa(L, { ...q, onde: (s, t) => {
    const k0 = de(t), k = k0 + (ate(t) - k0) * s, h = baixo(k) + (alto(k) - baixo(k)) * t;
    return [L.uDeX(k * meia(h), h, atras), h];
  } });
}
/* de 0 nas pontas a 1 no meio, com a queda junto das pontas: a beirada que arredonda os cantos */
const canto = (k, n = 4) => Math.abs(k) ** n;

/** Uma placa do ventre ou da lombar: a meia abertura `meia(h)` em fração da volta, em torno de `meio` (0 na frente, 0,5 atrás). */
export function cinta(um, L, nome, meio, { meia, baixo, alto, fora }) {
  um(nome, 'tronco', 'prata', placa(L, { onde: (s, t) => { const k = 2 * s - 1, h = baixo(k) + (alto(k) - baixo(k)) * t; return [meio + k * meia(h), h]; }, fora, grossura: 7, borda: 3.2, n: 20, m: 3, degraus: 2 }));
}

export function peito(um, p, L, flange) {
  const c = p.cintura, o = p.ombro;
  um('miolo-do-peito', 'tronco', 'preto', miolo(L, { fora: -3.2, borda: 8, n: 16, m: 4 }));

  /* o peitoral: largo nos ombros, a beirada de baixo num arco que sobe para os flancos */
  const meiaA = porAltura([[c + 180, 62], [c + 205, 84], [o - 14, 97], [o + 15, 99], [o + 36, 82], [o + 50, 52]]);
  const baixoA = (k) => c + 183 + 34 * Math.abs(k) ** 1.25 + 6 * canto(k, 6), altoA = (k) => o + 46 - 4 * k * k - 8 * canto(k, 6);
  um('peitoral', 'tronco', 'prata', escudo(L, { meia: meiaA, baixo: baixoA, alto: altoA, fora: 8, grossura: 10, borda: 4, n: 16, m: 8 }));
  /* a placa das clavículas é o degrau de cima, com a beirada de baixo descendo no meio */
  const meiaC = porAltura([[o + 2, 50], [o + 18, 86], [o + 32, 80], [o + 50, 52]]);
  um('placa-das-claviculas', 'tronco', 'prata', escudo(L, { meia: meiaC, baixo: (k) => o + 6 + 20 * Math.abs(k) ** 1.4 + 5 * canto(k, 6), alto: (k) => o + 47 - 4 * k * k - 8 * canto(k, 6), fora: 11.5, grossura: 7, borda: 3, n: 14, m: 2, degraus: 2 }));
  /* as costelas passam por baixo do peitoral e levam a beirada até o diafragma, em arco ao contrário */
  const meiaB = porAltura([[c + 134, 56], [c + 160, 80], [c + 185, 93], [c + 225, 96]]);
  const baixoB = (k) => c + 152 - 13 * k * k + 6 * canto(k, 6), altoB = (k) => c + 212 + 18 * k * k;
  um('casca-das-costelas', 'tronco', 'prata', escudo(L, { meia: meiaB, baixo: baixoB, alto: altoB, fora: 2.6, grossura: 6, borda: 2.8, n: 16, m: 4, degraus: 2 }));
  /* o ventre, abaixo da quebra: dá a volta até quase o lado, e a beirada de cima acompanha a das costelas */
  cinta(um, L, 'ventre', 0, { meia: porAltura([[c + 86, 0.15], [c + 104, 0.19], [c + 130, 0.2], [c + 146, 0.17]]), baixo: (k) => c + 85 + 13 * Math.abs(k) ** 1.4, alto: (k) => c + 149 - 14 * k * k - 3 * canto(k, 6), fora: 3.4 });

  parafusos(um, 'do-peito', 'tronco', LADOS.map((s) => { const h = o + 30, u = L.uDeX(s * (meiaC(h) - 9), h); return { centro: L.afastado(u, h, 11.5), eixo: L.normal(u, h) }; }), 3);

  for (const s of LADOS) flanco(um, p, L, s, s > 0 ? 'E' : 'D', flange);
}

/* o flanco vai de trás das costelas até as costas, com a tampa de serviço rente num rebaixo, e o colar leva o motor de ombro para fora */
function flanco(um, p, L, s, lado, flange) {
  const c = p.cintura, o = p.ombro;
  const frente = porAltura([[c + 134, 52], [c + 162, 74], [c + 190, 86], [o, 92], [o + 30, 78], [o + 50, 52]]);
  const tras = porAltura([[c + 134, 50], [c + 170, 66], [o, 78], [o + 30, 68], [o + 50, 50]]);
  const u0 = (h) => L.uDeX(frente(h), h), u1 = (h) => L.uDeX(tras(h), h, true);
  const baixo = (k) => c + 141 + 9 * Math.sin(Math.PI * k), alto = (k) => o + 44 - 4 * Math.sin(Math.PI * k);
  const onde = (k, t) => { const h = baixo(k) + (alto(k) - baixo(k)) * t; return [s * (u0(h) + (u1(h) - u0(h)) * k), h]; };
  const [ka, kb, ta, tb] = [0.22, 0.78, 0.1, 0.46], dentro = (x, a, b) => x > a - 1e-6 && x < b + 1e-6;
  um(`flanco.${lado}`, 'tronco', 'prata', placa(L, { onde, fora: (k, t) => (dentro(k, ka, kb) && dentro(t, ta, tb) ? 0.6 : 3.6), se: [ka - 0.02, ka, kb, kb + 0.02], te: [ta - 0.012, ta, tb, tb + 0.012], grossura: 6, borda: 2.6, n: 2, m: 5, degraus: 2 }));
  const tampa = (k, t) => onde(ka + 0.012 + (kb - ka - 0.024) * k, ta + 0.007 + (tb - ta - 0.014) * t);
  um(`tampa-de-servico.${lado}`, 'tronco', 'prata', placa(L, { onde: tampa, fora: 3.6, grossura: 4, borda: 1.4, n: 3, m: 3, degraus: 2 }));
  parafusos(um, `da-tampa.${lado}`, 'tronco', [[0.5, 0.14], [0.5, 0.86]].map(([k, t]) => { const [u, h] = tampa(k, t); return { centro: L.afastado(u, h, 3.6), eixo: L.normal(u, h) }; }), 2.4);
  const [u, h] = tampa(0.5, 0.5), no = { centro: L.afastado(u, h, 3.6), eixo: L.normal(u, h) };
  if (s > 0) {
    um('tomada-de-carga', 'tronco', 'usinado', aro({ ...no, raio: 10, dentro: 6, largura: 4.4, borda: 1.2, n: 18 }));
    um('tampa-da-tomada', 'tronco', 'borracha', cilindro({ ...no, raio: 6.6, de: -3, ate: 3, borda: 1.6, n: 14 }));
  } else um('respiro-do-flanco', 'tronco', 'preto', juntar([-5, 5].map((d) => placa(L, { onde: (a, t) => [tampa(0.25 + 0.5 * a, 0.5)[0], h + d - 1.6 + 3.2 * t], fora: 4.2, grossura: 2.4, borda: 1, n: 2, m: 1, degraus: 2 }))));
  /* o colar do ombro, torneado em dois raios, e o aro preto na boca dele */
  const [x, y, z] = flange.centro, r = flange.diametro / 2, borda = x + flange.espessura / 2;
  um(`colar-do-ombro.${lado}`, 'tronco', 'prata', aro({ centro: [s * (borda - 19), y, z], eixo: [1, 0, 0], raio: r + 4, dentro: r - 1, largura: 18, borda: 6, n: 24 }));
  um(`aro-do-ombro.${lado}`, 'tronco', 'preto', aro({ centro: [s * (borda - 5.25), y, z], eixo: [1, 0, 0], raio: r + 2, dentro: r - 2, largura: 13.5, borda: 2, n: 22 }));
}
