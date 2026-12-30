/* realista-tronco-costas.js — as costas do tronco realista sobre a casca do peito: duas omoplatas de cada lado de uma coluna escura com travessas, as ventilações inclinadas no alto de cada
   uma, a tampa articulada com dobradiças num lado, o conector tampado no outro, a caixa lombar atravessada embaixo, com trava nas duas pontas, e um cabo só, que sai de um lado dela para
   a carenagem da cintura. */
import { moldura } from './realista-tronco-casca.js';
import { LADOS, aro, cabo, chapa, cilindro, fio, juntar, placa, porAltura, retangulo, revolucao } from './realista-tronco-pecas.js';

/** A meia largura das duas omoplatas juntas, que é também a emenda com os flancos. */
export const traseira = (p) => porAltura([[p.cintura + 80, 40], [p.cintura + 150, 62], [p.ombro - 30, 82], [p.ombro + 46, 62]]);
/* as omoplatas ficam à mesma altura da superfície que os flancos, para a emenda ser só um vão fino */
const FORA = 3.6;

/* o parafuso assentado em `centro`: arruela baixa, cabeça e o sextavado fundo */
const parafuso = (centro, eixo, raio = 3.2) => revolucao([[raio, -1], [raio, 0.8], [raio * 0.6, 1.2], [raio * 0.42, 0.1]], { centro, eixo, n: 8, vinco: 30 });

export function costas(um, p, L) {
  const c = p.cintura, o = p.ombro, larga = traseira(p);
  const baixo = c + 147, alto = o + 47;
  const embutido = (u, h, fora, raio) => parafuso(L.afastado(u, h, fora), L.normal(u, h), raio);
  /* a placa das costas entre dois `x`, em função da altura */
  const tira = ({ x0, x1, ...q }) => placa(L, { u0: (h) => L.uDeX(x0(h), h, true), u1: (h) => L.uDeX(x1(h), h, true), ...q });

  for (const s of LADOS) {
    const lado = s > 0 ? 'E' : 'D';
    um(`omoplata.${lado}`, 'tronco', 'prata', tira({ x0: () => s * 11, x1: (h) => s * larga(h), h0: (k) => baixo + 12 * k, h1: (k) => alto - 6 * k, fora: FORA, grossura: 6.6, borda: 2.4, n: 6, m: 6, degraus: 2 }));
    /* a saída de ar quente sobe na diagonal, no alto */
    um(`saida-de-ar.${lado}`, 'tronco', 'preto', juntar([0, 1, 2].map((i) => cabo([20, 35, 50].map((x) => L.afastado(L.uDeX(s * x, o + 22 - 11 * i, true), o + 18 - 11 * i + (x - 20) * 0.35, FORA)), 2.3, { lados: 6, passos: 2 }))));
    um(`parafusos-da-omoplata.${lado}`, 'tronco', 'preto', juntar([[18, o + 36], [58, o + 31]].map(([x, h]) => embutido(L.uDeX(s * x, h, true), h, FORA))));
  }
  um('calha-das-costas', 'tronco', 'preto', tira({ x0: () => -8, x1: () => 8, h0: baixo, h1: alto - 3, fora: 0.6, grossura: 3.4, borda: 1.5, n: 1, m: 7, degraus: 2 }));
  um('travessas-da-calha', 'tronco', 'prata', juntar([0, 1].map((i) => tira({ x0: () => -9, x1: () => 9, h0: c + 184 + i * 40, h1: c + 192 + i * 40, fora: 2.6, grossura: 3, borda: 1.6, n: 1, m: 1, degraus: 2 }))));

  /* a tampa articulada, de um lado, e o conector, do outro */
  const centro = c + 186;
  const volta = (mx, mh) => { const q = retangulo(40, centro, mx, mh, 7, 2, 2); return (k) => { const [x, h] = q[Math.round(k * q.length) % q.length]; return [L.uDeX(x, h, true), h]; }; };
  um('aro-da-porta', 'tronco', 'preto', moldura(L, { de: volta(20, 23), ate: volta(17.8, 20.8), n: 20, corte: [[0, 2.2], [0.25, 4.6], [0.75, 4.6], [1, 2.2]] }));
  um('porta-de-manutencao', 'tronco', 'prata', tira({ x0: () => 24.5, x1: () => 55.5, h0: centro - 18.5, h1: centro + 18.5, fora: FORA + 1.6, grossura: 3, borda: 1.6, n: 3, m: 3, degraus: 2 }));
  um('dobradicas-da-porta', 'tronco', 'usinado', juntar([-11, 11].map((d) => cilindro({ centro: L.afastado(L.uDeX(59, centro + d, true), centro + d, FORA + 1.6), eixo: [0, 1, 0], raio: 3.4, de: -7, ate: 7, borda: 1, n: 12 }))));
  um('fecho-da-porta', 'tronco', 'preto', embutido(L.uDeX(31, centro, true), centro, FORA + 1.6, 4.4));
  const u = L.uDeX(-40, centro, true), n = L.normal(u, centro), no = (mm) => L.afastado(u, centro, mm);
  um('conector-das-costas', 'tronco', 'usinado', aro({ centro: no(FORA + 1.6), eixo: n, raio: 17, dentro: 11, largura: 7, borda: 2, n: 24 }));
  um('tampa-do-conector', 'tronco', 'borracha', cilindro({ centro: no(FORA - 0.4), eixo: n, raio: 11.5, de: -1, ate: 6.5, borda: 2.5, n: 20 }));
  um('parafusos-do-conector', 'tronco', 'preto', juntar([-1, 1].map((k) => embutido(L.uDeX(-40 + k * 16, centro + 17, true), centro + 17, FORA, 2.4))));

  caixaLombar(um, p);
}

/* a caixa lombar entra pela traseira, atravessada: é o degrau baixo das costas, com a face, o puxador embutido, uma trava em cada ponta e os trilhos à vista */
function caixaLombar(um, p) {
  const c = p.cintura, y0 = c + 92, y1 = c + 143, meio = (y0 + y1) / 2;
  /* o corte visto de cima, em (z, x) */
  const corte = (dx, dz) => [[-40, -62 - dx], [-84 - dz, -68 - dx], [-97 - dz, -54 - dx], [-100 - dz, -24], [-100 - dz, 24], [-97 - dz, 54 + dx], [-84 - dz, 68 + dx], [-40, 62 + dx]];
  um('caixa-lombar', 'tronco', 'prata', chapa(corte(0, 0), { eixo: 1, de: y0, ate: y1, borda: 6 }));
  um('batente-da-caixa', 'tronco', 'preto', chapa(corte(3.5, -13), { eixo: 1, de: y0 - 4, ate: y1 + 4, borda: 2 }));
  um('tampa-da-caixa', 'tronco', 'prata', chapa(retangulo(0, meio, 44, 18, 9, 2), { eixo: 2, de: -103.5, ate: -96, borda: 2.5 }));
  um('puxador-da-caixa', 'tronco', 'preto', chapa(retangulo(0, meio + 2, 21, 6, 5.8, 3), { eixo: 2, de: -105, ate: -101, borda: 1.5 }));
  um('parafusos-da-caixa', 'tronco', 'preto', juntar(LADOS.map((s) => parafuso([s * 36, meio, -103.5], [0, 0, -1], 3))));
  um('travas-da-caixa', 'tronco', 'preto', juntar(LADOS.map((s) => [
    chapa(retangulo(s * 57, meio, 5.5, 16, 5, 1), { eixo: 2, de: -103, ate: -90, borda: 2 }),
    cilindro({ centro: [s * 57, meio + 9, -100], eixo: [0, 0, 1], raio: 3.2, de: -5.5, ate: 0, borda: 1, n: 10 })])));

  /* o cabo sai do lado da caixa, desce até a cintura e entra no prensa-cabo, na face da carenagem */
  um('tomada-da-caixa', 'tronco', 'preto', cilindro({ centro: [66, meio - 6, -66], eixo: [1, 0, 0], raio: 9, de: -4, ate: 13, borda: 2, n: 20 }));
  um('cabo-da-bateria', 'tronco', 'borracha', fio([[76, meio - 6, -66], [85, meio - 10, -62], [87, c + 84, -50], [83, c + 70, -35], [73, c + 64, -24]], 4.5, { lados: 8 }));
  um('prensa-do-cabo', 'tronco', 'preto', cilindro({ centro: [72.5, c + 64, -23.6], eixo: [0.95, 0, -0.31], raio: 8, de: -4, ate: 5, borda: 1.5, n: 20 }));
}
