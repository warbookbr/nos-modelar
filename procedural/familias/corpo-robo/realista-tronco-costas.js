/* realista-tronco-costas.js — as costas do tronco realista: duas omoplatas de cada lado de uma calha com travessas, as saídas de ar no alto de cada uma, a porta de manutenção com
   dobradiças num lado, a tomada de carga tampada no outro, a gaveta da bateria atravessada embaixo, com trava nas duas pontas, e um cabo só, que sai de um lado dela para a cintura. */
import { moldura } from './realista-tronco-casca.js';
import { LADOS, aro, chapa, cilindro, embutido, fio, friso, juntar, parafuso, placa, porAltura, retangulo, tira } from './realista-tronco-pecas.js';

/** A meia largura das duas omoplatas juntas, que é também a emenda com os flancos. */
export const traseira = (p) => porAltura([[p.cintura + 80, 40], [p.cintura + 150, 62], [p.ombro - 30, 82], [p.ombro + 46, 62]]);

export function costas(um, p, L) {
  const c = p.cintura, o = p.ombro, larga = traseira(p);
  const fora = 4.4, baixo = c + 147, alto = o + 47;
  for (const s of LADOS) {
    const lado = s > 0 ? 'E' : 'D';
    um(`omoplata.${lado}`, 'tronco', 'prata', tira(L, { atras: true, x0: (h) => s * 11, x1: (h) => s * larga(h), h0: (k) => baixo + 12 * k, h1: (k) => alto - 6 * k, fora, grossura: 6.6, borda: 2.4, n: 6, m: 6 }));
    /* a saída de ar quente sobe na diagonal, no alto */
    um(`saida-de-ar.${lado}`, 'tronco', 'preto', juntar([0, 1, 2].map((i) => friso(L, [20, 35, 50].map((x) => [L.uDeX(s * x, o + 22 - 11 * i, true), o + 18 - 11 * i + (x - 20) * 0.35]), fora, 2.3))));
    um(`parafusos-da-omoplata.${lado}`, 'tronco', 'preto', juntar([[18, o + 36], [58, o + 31]].map(([x, h]) => embutido(L, L.uDeX(s * x, h, true), h, fora))));
  }
  um('calha-das-costas', 'tronco', 'preto', tira(L, { atras: true, x0: () => -8, x1: () => 8, h0: baixo, h1: alto - 3, fora: 1.4, grossura: 3.4, borda: 1.5, n: 1, m: 7 }));
  um('travessas-da-calha', 'tronco', 'prata', juntar([0, 1].map((i) => tira(L, { atras: true, x0: () => -9, x1: () => 9, h0: c + 184 + i * 40, h1: c + 192 + i * 40, fora: 3.4, grossura: 3, borda: 1.6, n: 1, m: 1 }))));

  /* a porta de manutenção, de um lado, e a tomada de carga, do outro */
  const porta = (x, h) => [L.uDeX(x, h, true), h];
  const centro = c + 186;
  const volta = (mx, mh) => { const q = retangulo(40, centro, mx, mh, 7, 2, 2); return (k) => porta(...q[Math.round(k * q.length) % q.length]); };
  um('aro-da-porta', 'tronco', 'preto', moldura(L, { de: volta(20, 23), ate: volta(17.8, 20.8), n: 20, corte: [[0, 3], [0.25, 5.4], [0.75, 5.4], [1, 3]] }));
  um('porta-de-manutencao', 'tronco', 'prata', tira(L, { atras: true, x0: () => 24.5, x1: () => 55.5, h0: centro - 18.5, h1: centro + 18.5, fora: 6, grossura: 3, borda: 1.6, n: 3, m: 3 }));
  um('dobradicas-da-porta', 'tronco', 'preto', juntar([-11, 11].map((d) => cilindro({ centro: L.afastado(L.uDeX(59, centro + d, true), centro + d, 6), eixo: [0, 1, 0], raio: 3.4, de: -7, ate: 7, borda: 1, n: 12 }))));
  um('fecho-da-porta', 'tronco', 'preto', juntar(embutido(L, L.uDeX(31, centro, true), centro, 6, 4.4)));
  const u = L.uDeX(-40, centro, true), n = L.normal(u, centro), no = (mm) => L.afastado(u, centro, mm);
  um('tomada-de-carga', 'tronco', 'preto', aro({ centro: no(6), eixo: n, raio: 17, dentro: 11, largura: 7, borda: 2, n: 24 }));
  um('tampa-da-tomada', 'tronco', 'borracha', cilindro({ centro: no(4), eixo: n, raio: 11.5, de: -1, ate: 6.5, borda: 2.5, n: 20 }));
  um('parafusos-da-tomada', 'tronco', 'preto', juntar([-1, 1].flatMap((a) => [1].map((b) => embutido(L, L.uDeX(-40 + a * 16, centro + b * 17, true), centro + b * 17, fora, 2.4)))));

  gaveta(um, p);
}

/* a gaveta da bateria entra pela traseira, atravessada: é o degrau baixo das costas, com a face, o puxador embutido, uma trava em cada ponta e os trilhos à vista */
function gaveta(um, p) {
  const c = p.cintura, y0 = c + 92, y1 = c + 143, meio = (y0 + y1) / 2;
  /* o corte visto de cima, em (z, x) */
  const corte = (dx, dz) => [[-40, -62 - dx], [-84 - dz, -68 - dx], [-97 - dz, -54 - dx], [-100 - dz, -24], [-100 - dz, 24], [-97 - dz, 54 + dx], [-84 - dz, 68 + dx], [-40, 62 + dx]];
  um('gaveta-da-bateria', 'tronco', 'prata', chapa(corte(0, 0), { eixo: 1, de: y0, ate: y1, borda: 6 }));
  um('batente-da-gaveta', 'tronco', 'preto', chapa(corte(3.5, -13), { eixo: 1, de: y0 - 4, ate: y1 + 4, borda: 2 }));
  um('tampa-da-gaveta', 'tronco', 'prata', chapa(retangulo(0, meio, 44, 18, 9, 2), { eixo: 2, de: -103.5, ate: -96, borda: 2.5 }));
  um('puxador-da-gaveta', 'tronco', 'preto', chapa(retangulo(0, meio + 2, 21, 6, 5.8, 3), { eixo: 2, de: -105, ate: -101, borda: 1.5 }));
  um('parafusos-da-gaveta', 'tronco', 'preto', juntar(LADOS.flatMap((s) => [0].map((d) => parafuso([s * 36, meio + d, -103.5], [0, 0, -1], 3)))));
  um('travas-da-gaveta', 'tronco', 'preto', juntar(LADOS.map((s) => [
    chapa(retangulo(s * 57, meio, 5.5, 16, 5, 1), { eixo: 2, de: -103, ate: -90, borda: 2 }),
    cilindro({ centro: [s * 57, meio + 9, -100], eixo: [0, 0, 1], raio: 3.2, de: -5.5, ate: 0, borda: 1, n: 10 })])));
  um('tomada-da-gaveta', 'tronco', 'preto', cilindro({ centro: [66, meio - 6, -66], eixo: [1, 0, 0], raio: 9, de: -4, ate: 13, borda: 2, n: 20 }));
  um('cabo-da-bateria', 'tronco', 'borracha', fio([[76, meio - 6, -66], [84, meio - 10, -62], [83, c + 84, -48], [76, c + 70, -34], [66, c + 64, -22]], 4.5, { lados: 8 }));
  um('prensa-do-cabo', 'tronco', 'preto', cilindro({ centro: [66, c + 64, -22], eixo: [0.94, 0, -0.34], raio: 8, de: -4, ate: 5, borda: 1.5, n: 20 }));
}
