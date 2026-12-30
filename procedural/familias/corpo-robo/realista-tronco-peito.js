/* realista-tronco-peito.js — o peito e os flancos do tronco realista, em planos: o miolo preto, o peitoral com a quilha na linha dos ombros e a beirada de baixo em V aberto, o ventre um
   degrau para dentro, o flanco chato de cada lado com a tampa de serviço, o respiro e a tomada de carga, e os colares dos motores de ombro. */
import { casca } from './carcaca-solidos.js';
import { facetada, naGrade } from './realista-tronco-facetas.js';
import { LINHA } from './realista-solidos.js';
import { LADOS, aro, chapa, cilindro, juntar, parafusos, retangulo } from './realista-tronco-pecas.js';

/** A seção do tronco na altura `h`: meia largura e fundo da face da frente, meia largura do flanco, onde o flanco começa e acaba, e meia largura e fundo das costas. */
export function secoesDoTronco(p) {
  const c = p.cintura, o = p.ombro;
  /*           h       xf  zf   xs   za  zc   xb  zb */
  const T = [[c + 82, 30, 58, 62, 30, 34, 36, 58], [c + 140, 36, 76, 84, 40, 42, 48, 74], [o - 18, 46, 96, 112, 48, 50, 58, 86], [o + 26, 44, 89, 114, 42, 48, 56, 84], [o + 53, 30, 56, 84, 26, 32, 40, 60]];
  return (h) => {
    let i = 1; while (i < T.length - 1 && T[i][0] < h) i += 1;
    const t = Math.max(0, Math.min(1, (h - T[i - 1][0]) / (T[i][0] - T[i - 1][0])));
    const [, xf, zf, xs, za, zc, xb, zb] = T[i].map((v, e) => T[i - 1][e] + (v - T[i - 1][e]) * t);
    return { xf, zf, xs, za, zc, xb, zb };
  };
}

export function peito(um, p, flange) {
  const c = p.cintura, o = p.ombro, S = secoesDoTronco(p);
  /* o miolo: as mesmas seções 6 mm para dentro; é o que se vê no fundo das emendas */
  const anel = (h) => {
    const q = S(h), d = 5.8, meio = [[q.xf, q.zf - d], [q.xs - d, q.za - 1], [q.xs - d, -q.zc + 1], [q.xb, -q.zb + d]];
    return [...meio, ...meio.slice().reverse().map(([x, z]) => [-x, z])].map(([x, z]) => [x, h, z]);
  };
  um('miolo-do-peito', 'tronco', 'preto', casca([c + 79, c + 100, c + 140, o - 18, o + 26, o + 50].map(anel), 40));

  /* o peitoral: a quilha em o-18 quebra o peito em dois planos, e a frente chata quebra para os lados em dois chanfros */
  const frente = (h, k, recuo = 0) => { const q = S(h), s = Math.sign(k), a = Math.abs(k); return [s * (a <= 1 ? q.xf * a : q.xf + (q.xs - q.xf) * (a - 1) * 0.93), h, (a <= 1 ? q.zf : q.zf - (q.zf - q.za) * (a - 1) * 0.93) - recuo]; };
  const colunas = [-2, -1, 1, 2];
  const baixo = { '-2': c + 172, '-1': c + 147, 1: c + 147, 2: c + 172 }, cima = { '-2': o + 40, '-1': o + 50, 1: o + 50, 2: o + 40 };
  const gradeP = colunas.map((k) => [baixo[k], o - 18, o + 26, cima[k]].map((h) => frente(h, k, -2)));
  um('peitoral', 'tronco', 'prata', facetada(gradeP, { fora: [0, 0, 1], grossura: 9, raio: 2.8 }));
  /* a placa das clavículas é o degrau de cima: assenta no plano de cima do peitoral, com a beirada de baixo descendo no meio */
  const gradeC = [-1.55, -0.85, 0.85, 1.55].map((k) => [Math.abs(k) > 1 ? o + 14 : o - 4, o + 26, Math.abs(k) > 1 ? o + 39 : o + 46].map((h) => frente(h, k, -7)));
  um('placa-das-claviculas', 'tronco', 'prata', facetada(gradeC, { fora: [0, 0, 1], grossura: 8, raio: 2.2 }));
  parafusos(um, 'do-peito', 'tronco', [[0.3, 1.25], [2.7, 1.25]].map(([i, j]) => naGrade(gradeC, i, j, [0, 0, 1])), 3);
  parafusos(um, 'da-quilha', 'tronco', [[1.14, 0.2], [1.86, 0.2]].map(([i, j]) => naGrade(gradeP, i, j, [0, 0, 1])), 3);
  /* a cinta escura da emenda: a divisa entre a placa de cima e o degrau de baixo */
  um('friso-do-peito', 'tronco', 'preto', facetada([-1.92, -1, 1, 1.92].map((k) => { const h = Math.abs(k) > 1 ? c + 164 : c + 141; return [h - 3, h + 8].map((y) => frente(y, k, 4)); }), { fora: [0, 0, 1], grossura: 4, raio: 1.2 }));

  const gradeV = colunas.map((k) => { const l = Math.abs(k) > 1; return [c + 86, c + 112, l ? c + 166 : c + 142].map((h) => frente(h, k * (l ? 0.98 : 0.96), 2)); });
  um('ventre', 'tronco', 'prata', facetada(gradeV, { fora: [0, 0, 1], grossura: 6, raio: 2.2 }));
  um('fenda-do-ventre', 'tronco', 'preto', chapa(retangulo(0, c + 103, 17, 4, 3.6, 2), { eixo: 2, de: S(c + 103).zf - 6, ate: S(c + 103).zf - 1, borda: 1 }));
  parafusos(um, 'do-ventre', 'tronco', [[0.45, 0.55], [2.55, 0.55]].map(([i, j]) => naGrade(gradeV, i, j, [0, 0, 1])), 2.6);

  for (const s of LADOS) flanco(um, p, S, s, s > 0 ? 'E' : 'D', flange);
}

function flanco(um, p, S, s, lado, flange) {
  const c = p.cintura, o = p.ombro, fora = [s, 0, 0];
  const no = (h, k) => { const q = S(h); return [s * q.xs, h, q.za - (q.za + q.zc) * k]; };
  const grade = [-0.02, 1.02].map((k) => [c + 90, c + 140, o - 18, o + 26, o + (k < 0.5 ? 40 : 36)].map((h) => no(h, k)));
  um(`flanco.${lado}`, 'tronco', 'prata', facetada(grade, { fora, grossura: 8, raio: 2.6 }));
  /* a tampa de serviço, um degrau para fora, com a sua junta escura */
  const tampa = (folga, sobe) => [0.18, 0.82].map((k) => [c + 106 - folga, c + 140, c + 174 + folga].map((h) => { const [x, y, z] = no(h, k); return [x + s * sobe, y, z + (k < 0.5 ? folga : -folga)]; }));
  um(`junta-da-tampa.${lado}`, 'tronco', 'preto', facetada(tampa(LINHA.largura, 1.2), { fora, grossura: 3, raio: 1.2 }));
  const t = tampa(0, 4);
  um(`tampa-de-servico.${lado}`, 'tronco', 'prata', facetada(t, { fora, grossura: 4, raio: 1.8 }));
  parafusos(um, `da-tampa.${lado}`, 'tronco', [[0.2, 1.75], [0.8, 1.75]].map(([i, j]) => naGrade(t, i, j, fora)), 2.6);
  const meio = naGrade(t, 0.5, 0.8, fora);
  if (s > 0) {
    um('tomada-de-carga', 'tronco', 'preto', aro({ ...meio, raio: 12, dentro: 7.5, largura: 7, borda: 1.8, n: 20 }));
    um('tampa-da-tomada', 'tronco', 'borracha', cilindro({ ...meio, raio: 8, de: -2, ate: 4.5, borda: 2, n: 16 }));
  } else um('respiro-do-flanco', 'tronco', 'preto', juntar([-7, 7].map((d) => { const [x, y, z] = meio.centro; return chapa(retangulo(y + d, z, 3, 16, 2.8, 1), { eixo: 0, de: Math.min(x - 2, x + 1.6 * s), ate: Math.max(x + 2, x + 1.6 * s), borda: 0.8 }); })));
  /* o colar que leva o motor de ombro para fora do tronco, com o aro preto na boca */
  const [x, y, z] = flange.centro, r = flange.diametro / 2, borda = x + flange.espessura / 2;
  um(`colar-do-ombro.${lado}`, 'tronco', 'prata', aro({ centro: [s * (borda - 19), y, z], eixo: [1, 0, 0], raio: r + 4, dentro: r - 1, largura: 18, borda: 5, n: 24 }));
  um(`aro-do-ombro.${lado}`, 'tronco', 'preto', aro({ centro: [s * (borda - 5.25), y, z], eixo: [1, 0, 0], raio: r + 2, dentro: r - 2, largura: 13.5, borda: 2, n: 24 }));
}
