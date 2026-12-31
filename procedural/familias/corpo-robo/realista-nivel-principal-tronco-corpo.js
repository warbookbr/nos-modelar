/* realista-nivel-principal-tronco-corpo.js — a cintura, o peito, os flancos e as costas do nível principal, nas medidas de `realista-tronco*.js`, com as formas enxutas. Ficam as saídas de ar,
   a portinhola, o conector e a caixa lombar; os parafusos saem. Milímetro. */
import { loft } from './realista-tronco-casca.js';
import { traseira } from './realista-tronco-costas.js';
import { corpoDoTronco } from './realista-tronco-peito.js';
import { LADOS, porAltura, retangulo } from './realista-tronco-pecas.js';
import { bloco, casco, juntar, molduraLoft, placaLoft, torno, tubo } from './realista-nivel-principal-tronco-formas.js';
import { partes } from './realista-nivel-principal-tronco-cabeca.js';

const canto = (k, n = 4) => Math.abs(k) ** n;
const FORA = 3.6;

export function cintura(um, p, g, motor) {
  const de = motor.centro[1] + motor.espessura / 2 + g, c = p.cintura;
  um('disco-da-cintura', 'tronco', 'preto', torno([[63, de, 1], [66.5, de + 3.5], [66.5, c + 47]], { n: 16, tampas: [false, false] }));
  um('flange-da-cintura', 'tronco', 'usinado', torno([[68, c + 46.5], [68, c + 51], [66, c + 53, 1]], { n: 16, tampas: [false, true] }));
  um('nucleo-da-cintura', 'tronco', 'preto', torno([[23, c + 50], [23, c + 60], [19, c + 65.5], [23, c + 71], [23, c + 82]], { n: 5, tampas: [false, false] }));
  um('disco-de-cima', 'tronco', 'preto', torno([[56, c + 75, 1], [63, c + 80], [63, c + 83], [59, c + 86, 1]], { n: 16, tampas: [true, true] }));
  um('saia-da-cintura', 'tronco', 'preto', torno([[61, de - 8, 1], [65.5, de - 3], [61, de + 2, 1]], { n: 16, anel: true }));
  const corte = [[c + 49, -26], [c + 49, 43], [c + 56, 43], [c + 80, 35], [c + 80, -26]];
  um('garfo-da-cintura', 'tronco', 'preto', juntar(LADOS.map((s) => bloco(corte, { eixo: 0, de: s * 28, ate: s * 50, borda: 3.5, dois: true }))));
  um('pinos-do-garfo', 'tronco', 'preto', juntar(LADOS.map((s) => torno([[8, -4], [8, 2.4], [6.4, 4, 1]], { centro: [s * 39, c + 61, 41], eixo: [0, 0, 1], n: 5, tampas: [false, true] }))));
  const C = loft([{ h: c + 36, a: 75, b: 72, r: 72 }, { h: c + 62, a: 77, b: 74, r: 74 }, { h: c + 92, a: 70, b: 68, r: 68 }]);
  const ponta = (s) => Math.max(0, Math.abs(2 * s - 1) - 0.62) / 0.38;
  um('carenagem-da-cintura', 'tronco', 'prata', placaLoft(C, (s, t) => { const a = c + 47 + 18 * ponta(s) ** 2, b = c + 82 - 3 * ponta(s) ** 2; return [0.22 + 0.56 * s, a + (b - a) * t]; },
    [0, 0.13, 0.31, 0.5, 0.69, 0.87, 1], [0, 1], { fora: 0, borda: 3.5, parede: 8 }));
}

/* a casca simétrica sobre a frente: a meia largura `meia(h)` e as beiradas em função de `k`, de -1 a 1 */
function escudo(L, { meia, baixo, alto }, S, T, opcoes) {
  return placaLoft(L, (s, t) => { const k = 2 * s - 1, h = baixo(k) + (alto(k) - baixo(k)) * t; return [L.uDeX(k * meia(h), h), h]; }, S, T, opcoes);
}
const LARGO = [0, 0.07, 0.21, 0.36, 0.5, 0.64, 0.79, 0.93, 1];
/* as placas de baixo dobram menos e levam menos paradas */
const CURTO = [0, 0.09, 0.3, 0.5, 0.7, 0.91, 1];

export function peito(um, p, L, flange) {
  const c = p.cintura, o = p.ombro;
  um('miolo-do-peito', 'tronco', 'preto', casco([c + 81, c + 136, o - 36, o + 20, o + 50].map((h) => Array.from({ length: 8 }, (_, i) => L.afastado(i / 8, h, -5.4)))));

  const meiaA = porAltura([[c + 180, 62], [c + 205, 84], [o - 14, 97], [o + 15, 99], [o + 36, 82], [o + 50, 52]]);
  um('peitoral', 'tronco', 'prata', escudo(L, { meia: meiaA, baixo: (k) => c + 183 + 34 * Math.abs(k) ** 1.25 + 6 * canto(k, 6), alto: (k) => o + 46 - 4 * k * k - 8 * canto(k, 6) },
    LARGO, [0, 0.25, 0.55, 0.8, 1], { fora: 8, borda: 3.6, queda: 3.6, parede: 9 }));
  const meiaC = porAltura([[o + 2, 50], [o + 18, 86], [o + 32, 80], [o + 50, 52]]);
  um('placa-das-claviculas', 'tronco', 'prata', escudo(L, { meia: meiaC, baixo: (k) => o + 6 + 20 * Math.abs(k) ** 1.4 + 5 * canto(k, 6), alto: (k) => o + 47 - 4 * k * k - 8 * canto(k, 6) },
    CURTO, [0, 1], { fora: 11.5, borda: 2.8, queda: 3, parede: 6 }));
  const meiaB = porAltura([[c + 134, 56], [c + 160, 80], [c + 185, 93], [c + 225, 96]]);
  um('casca-das-costelas', 'tronco', 'prata', escudo(L, { meia: meiaB, baixo: (k) => c + 152 - 13 * k * k + 6 * canto(k, 6), alto: (k) => c + 212 + 18 * k * k },
    CURTO, [0, 0.33, 0.67, 1], { fora: 2.6, borda: 2.6, queda: 2.8, parede: 5.5 }));
  const meiaV = porAltura([[c + 86, 0.15], [c + 104, 0.19], [c + 130, 0.2], [c + 160, 0.18]]);
  const baixoV = (k) => c + 85 + 13 * Math.abs(k) ** 1.4, altoV = (k) => c + 159 - 13 * k * k - 2 * canto(k, 6);
  um('ventre', 'tronco', 'prata', placaLoft(L, (s, t) => { const k = 2 * s - 1, h = baixoV(k) + (altoV(k) - baixoV(k)) * t; return [k * meiaV(h), h]; },
    [0, 0.14, 0.34, 0.66, 0.86, 1], [0, 0.5, 1], { fora: (s, t) => 3.4 - 2.2 * t ** 3, borda: 3, queda: 3.2, parede: 6 }));
  for (const s of LADOS) um(`ilharga.${s > 0 ? 'E' : 'D'}`, 'tronco', 'prata', placaLoft(L, (a, t) => { const h = c + 99 - 3 * a + 47 * t, d = meiaV(h) + 0.006; return [s * (d + (0.375 - d) * a), h]; },
    partes(2), partes(1), { fora: (a, t) => 3 - 1.4 * t ** 3, borda: 2.2, queda: 2.4, parede: 5 }));
  for (const s of LADOS) flanco(um, p, L, s, s > 0 ? 'E' : 'D', flange);
}

function flanco(um, p, L, s, lado, flange) {
  const c = p.cintura, o = p.ombro;
  const frente = porAltura([[c + 134, 52], [c + 162, 74], [c + 190, 86], [o, 92], [o + 30, 78], [o + 50, 52]]);
  const tras = traseira(p);
  const u0 = (h) => L.uDeX(frente(h), h), u1 = (h) => L.uDeX(tras(h) + 1.8, h, true);
  const baixo = (k) => c + 141 + 9 * Math.sin(Math.PI * k), alto = (k) => o + 44 - 4 * Math.sin(Math.PI * k);
  const onde = (k, t) => { const h = baixo(k) + (alto(k) - baixo(k)) * t; return [s * (u0(h) + (u1(h) - u0(h)) * k), h]; };
  const [ka, kb, ta, tb] = [0.22, 0.78, 0.1, 0.46];
  um(`flanco.${lado}`, 'tronco', 'prata', placaLoft(L, onde, [0, 0.33, 0.67, 1], [0, 0.3, 0.68, 1], { fora: 3.6, borda: 2.4, queda: 2.6, parede: 5.6 }));
  /* a tampa de serviço fica saliente sobre o flanco, com a beirada curta: o rebaixo do realista não cabe no orçamento */
  const tampa = (k, t) => onde(ka + 0.012 + (kb - ka - 0.024) * k, ta + 0.007 + (tb - ta - 0.014) * t);
  um(`tampa-de-servico.${lado}`, 'tronco', 'prata', placaLoft(L, tampa, partes(2), partes(2), { fora: 4.8, borda: 1.4, queda: 1.6 }));
  const [u, h] = tampa(0.5, 0.5), no = { centro: L.afastado(u, h, 4.6), eixo: L.normal(u, h) };
  if (s > 0) {
    um('tomada-de-carga', 'tronco', 'usinado', torno([[6, -2.2], [10.4, 0.4], [6, 2.2]], { ...no, n: 10, anel: true }));
    um('tampa-da-tomada', 'tronco', 'borracha', torno([[6.6, -2], [5, 3, 1]], { ...no, n: 6, tampas: [false, true] }));
  } else um('respiro-do-flanco', 'tronco', 'preto', juntar([-5, 5].map((d) => placaLoft(L, (a, t) => [tampa(0.25 + 0.5 * a, 0.5)[0], h + d - 1.6 + 3.2 * t], partes(2), [0, 1], { fora: 5.4, borda: 0 }))));
  const [x, y, z] = flange.centro, r = flange.diametro / 2, borda = x + flange.espessura / 2;
  um(`colar-do-ombro.${lado}`, 'tronco', 'prata', torno([[r - 1, -9], [r + 4, -4.5], [r + 4, 4.5], [r - 1, 9]], { centro: [s * (borda - 19), y, z], eixo: [s, 0, 0], n: 14, anel: true }));
  um(`aro-do-ombro.${lado}`, 'tronco', 'preto', torno([[r - 2, -6.75], [r + 2.2, 1], [r - 2, 6.75]], { centro: [s * (borda - 5.25), y, z], eixo: [s, 0, 0], n: 12, anel: true }));
}

export function costas(um, p, L) {
  const c = p.cintura, o = p.ombro, larga = traseira(p);
  const baixo = c + 147, alto = o + 47;
  /* a placa das costas entre dois `x`, em função da altura, e de `h0` a `h1` em função de `k` */
  const tira = ({ x0, x1, h0, h1 }, S, T, opcoes) => placaLoft(L, (k, t) => {
    const a = typeof h0 === 'function' ? h0(k) : h0, b = typeof h1 === 'function' ? h1(k) : h1, h = a + (b - a) * t;
    const ua = L.uDeX(x0(h), h, true), ub = L.uDeX(x1(h), h, true);
    return [ua + (ub - ua) * k, h];
  }, S, T, opcoes);

  for (const s of LADOS) {
    const lado = s > 0 ? 'E' : 'D';
    um(`omoplata.${lado}`, 'tronco', 'prata', tira({ x0: () => s * 11, x1: (h) => s * larga(h), h0: (k) => baixo + 12 * k, h1: (k) => alto - 6 * k }, [0, 0.28, 0.66, 1], [0, 0.3, 0.7, 1], { fora: FORA, borda: 2.4, queda: 2.6, parede: 6 }));
    um(`saida-de-ar.${lado}`, 'tronco', 'preto', juntar([0, 1, 2].map((i) => {
      const pt = (x) => [L.uDeX(s * x, o + 22 - 11 * i, true), o + 18 - 11 * i + (x - 20) * 0.35];
      return placaLoft(L, (k, t) => { const [u, h] = pt(19 + 32 * k); return [u, h - 2.2 + 4.4 * t]; }, [0, 1], [0, 1], { fora: FORA + 1.3, borda: 0, fundo: 4.5 });
    })));
  }
  um('calha-das-costas', 'tronco', 'preto', tira({ x0: () => -8, x1: () => 8, h0: baixo, h1: alto - 3 }, [0, 1], partes(4), { fora: 0.6, borda: 1.5, queda: 1.6 }));
  um('travessas-da-calha', 'tronco', 'prata', juntar([0, 1].map((i) => tira({ x0: () => -9, x1: () => 9, h0: c + 184 + i * 40, h1: c + 192 + i * 40 }, [0, 1], [0, 1], { fora: 2.6, borda: 1.4, queda: 1.6 }))));

  const centro = c + 186;
  const volta = (mx, mh) => { const q = retangulo(40, centro, mx, mh, 7, 1, 0); return (k) => { const [x, h] = q[Math.round(k * q.length) % q.length]; return [L.uDeX(x, h, true), h]; }; };
  um('aro-da-porta', 'tronco', 'preto', molduraLoft(L, partes(8).slice(0, -1), volta(20, 23), volta(17.8, 20.8), { alto: 4.6, altoDentro: 4.6, pe: 2.2, chanfro: 0.4, semPe: true }));
  um('porta-de-manutencao', 'tronco', 'prata', tira({ x0: () => 24.5, x1: () => 55.5, h0: centro - 18.5, h1: centro + 18.5 }, partes(2), partes(1), { fora: FORA + 1.6, borda: 1.6, queda: 1.6 }));
  um('dobradicas-da-porta', 'tronco', 'usinado', juntar([-11, 11].map((d) => torno([[3.2, -7], [3.2, 7]], { centro: L.afastado(L.uDeX(59, centro + d, true), centro + d, FORA + 1.6), eixo: [0, 1, 0], n: 4 }))));
  const embutido = (x, h, fora, raio) => { const u = L.uDeX(x, h, true); return torno([[raio, -1], [raio, 0.8], [raio * 0.6, 1.2, 1]], { centro: L.afastado(u, h, fora), eixo: L.normal(u, h), n: 5, tampas: [false, false] }); };
  um('fecho-da-porta', 'tronco', 'preto', embutido(31, centro, FORA + 1.6, 4.4));
  const u = L.uDeX(-40, centro, true), n = L.normal(u, centro), no = (mm) => L.afastado(u, centro, mm);
  um('conector-das-costas', 'tronco', 'usinado', torno([[11, -3.5], [17.2, 1], [11, 3.5]], { centro: no(FORA + 1.6), eixo: n, n: 12, anel: true }));
  um('tampa-do-conector', 'tronco', 'borracha', torno([[11.5, 0], [9, 6.5, 1]], { centro: no(FORA - 0.4), eixo: n, n: 10, tampas: [false, true] }));

  caixaLombar(um, p);
}

function caixaLombar(um, p) {
  const c = p.cintura, y0 = c + 92, y1 = c + 143, meio = (y0 + y1) / 2;
  const corte = (dx, dz) => [[-40, -62 - dx], [-84 - dz, -68 - dx], [-97 - dz, -54 - dx], [-100 - dz, -24], [-100 - dz, 24], [-97 - dz, 54 + dx], [-84 - dz, 68 + dx], [-40, 62 + dx]];
  um('caixa-lombar', 'tronco', 'prata', bloco(corte(0, 0), { eixo: 1, de: y0, ate: y1, borda: 5, dois: true }));
  um('batente-da-caixa', 'tronco', 'preto', bloco(corte(3.5, -13), { eixo: 1, de: y0 - 4, ate: y1 + 4, borda: 2 }));
  um('tampa-da-caixa', 'tronco', 'prata', bloco(retangulo(0, meio, 44, 18, 9, 1), { de: -96, ate: -103.5, borda: 2.5 }));
  um('puxador-da-caixa', 'tronco', 'preto', bloco(retangulo(0, meio + 2, 21, 6, 5.8, 1), { de: -101, ate: -105, borda: 1.4 }));
  um('travas-da-caixa', 'tronco', 'preto', juntar(LADOS.map((s) => [
    bloco([[s * 57, meio - 16], [s * 57 + 5.5, meio - 11], [s * 57 + 5.5, meio + 11], [s * 57, meio + 16], [s * 57 - 5.5, meio + 11], [s * 57 - 5.5, meio - 11]], { de: -90, ate: -103, borda: 2 }),]).flat()));

  um('tomada-da-caixa', 'tronco', 'preto', torno([[9, -4], [8, 13, 1]], { centro: [66, meio - 6, -66], eixo: [1, 0, 0], n: 5, tampas: [false, true] }));
  um('cabo-da-bateria', 'tronco', 'borracha', tubo([[76, meio - 6, -66], [85, meio - 10, -62], [87, c + 84, -50], [83, c + 70, -35], [73, c + 64, -24]], 4.5, { lados: 4, passos: 2 }));
  um('prensa-do-cabo', 'tronco', 'preto', torno([[8, -4], [7, 5, 1]], { centro: [72.5, c + 64, -23.6], eixo: [0.95, 0, -0.31], n: 5, tampas: [false, true] }));
}
export { corpoDoTronco };
