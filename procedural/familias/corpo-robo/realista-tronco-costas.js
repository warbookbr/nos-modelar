/* realista-tronco-costas.js — as costas do tronco realista, em três degraus curvos: as duas placas de fundo de cada lado de uma calha, o dorso, largo nos ombros, com a grelha de aletas finas no
   alto, e o módulo integrado no pé do dorso, com o fecho. Um cabo só sai por baixo do módulo e entra num prensa-cabo da carenagem da cintura. */
import { cinta, escudo } from './realista-tronco-peito.js';
import { LADOS, cilindro, fio, juntar, parafusos, placa, porAltura } from './realista-tronco-pecas.js';

const canto = (k, n = 4) => Math.abs(k) ** n;

export function costas(um, p, L) {
  const c = p.cintura, o = p.ombro;
  const lugar = (x, h, fora) => { const u = L.uDeX(x, h, true); return { centro: L.afastado(u, h, fora), eixo: L.normal(u, h) }; };

  /* as placas de fundo, que dobram para os lados até os flancos */
  const larga = porAltura([[c + 134, 44], [c + 170, 67], [o, 82], [o + 30, 72], [o + 50, 52]]);
  for (const s of LADOS) {
    const lado = s > 0 ? 'E' : 'D';
    um(`omoplata.${lado}`, 'tronco', 'prata', placa(L, { onde: (a, t) => {
      const base = c + 141 + 12 * canto(2 * a - 1) , topo = o + 46 - 4 * a - 6 * canto(2 * a - 1, 6), h = base + (topo - base) * t;
      return [L.uDeX(s * (7 + (larga(h) - 7) * a), h, true), h];
    }, fora: 3, grossura: 6, borda: 2.6, n: 6, m: 8, degraus: 2 }));
  }
  parafusos(um, 'das-costas', 'tronco', LADOS.flatMap((s) => [[s * (larga(o + 24) - 9), o + 24]].map(([x, h]) => lugar(x, h, 3))), 2.8);
  um('calha-das-costas', 'tronco', 'preto', escudo(L, { atras: true, meia: () => 9, baixo: () => c + 138, alto: () => o + 44, fora: -0.6, grossura: 4, borda: 1.5, n: 1, m: 4, degraus: 2 }));
  /* a placa lombar fecha as costas do ventre */
  cinta(um, L, 'placa-lombar', 0.5, { meia: porAltura([[c + 86, 0.13], [c + 106, 0.17], [c + 126, 0.17], [c + 140, 0.14]]), baixo: (k) => c + 87 + 7 * canto(k, 6), alto: (k) => c + 134 - 6 * canto(k, 6), fora: 4 });

  /* em cada placa de fundo, a saída de ar: a boca em pé, na curva, com o lábio usinado e o miolo preto */
  for (const s of LADOS) {
    const lado = s > 0 ? 'E' : 'D';
    const boca = (nome, material, meiaX, meiaH, fora, grossura) => um(`${nome}.${lado}`, 'tronco', material, placa(L, { onde: (a, t) => {
      const h = o - 12 + meiaH * (2 * t - 1), x = s * (larga(o - 12) - 12 + meiaX * (2 * a - 1) * (1 - 0.45 * canto(2 * t - 1, 4)));
      return [L.uDeX(x, h, true), h];
    }, fora, grossura, borda: 1.6, n: 1, m: 4, degraus: 2 }));
    boca('labio-da-saida', 'usinado', 6.5, 23, 4.6, 4);
    boca('boca-da-saida', 'preto', 3.6, 19, 5.4, 3);
  }

  /* o dorso: o primeiro degrau, um trapézio de cantos moles, largo nos ombros */
  const meiaD = porAltura([[c + 140, 28], [c + 170, 38], [o - 20, 46], [o + 12, 55], [o + 32, 52], [o + 46, 40]]);
  um('dorso', 'tronco', 'prata', escudo(L, { atras: true, meia: meiaD, baixo: (k) => c + 145 + 12 * canto(k), alto: (k) => o + 43 - 9 * canto(k, 6), fora: 13, grossura: 13, borda: 5, n: 12, m: 7 }));
  parafusos(um, 'do-dorso', 'tronco', LADOS.map((s) => lugar(s * (meiaD(o + 26) - 10), o + 26, 13)), 3);
  /* a grelha: a boca escura e as aletas finas em pé, que acompanham a curva */
  um('boca-da-grelha', 'tronco', 'preto', escudo(L, { atras: true, meia: porAltura([[o - 8, 30], [o + 6, 37], [o + 22, 34]]), baixo: (k) => o - 8 + 6 * canto(k), alto: (k) => o + 22 - 5 * canto(k), fora: 14, grossura: 4, borda: 1.2, n: 8, m: 2, degraus: 2 }));
  um('aletas-da-grelha', 'tronco', 'usinado', juntar([-1.5, -0.5, 0.5, 1.5].map((i) => escudo(L, { atras: true, meia: () => 1, baixo: () => o - 4 + Math.abs(i) * 0.8, alto: () => o + 18 - Math.abs(i) * 0.8, de: () => i * 12 - 2, ate: () => i * 12 + 2, fora: 15.6, grossura: 3, borda: 0.8, n: 1, m: 2, degraus: 2 }))));

  /* o módulo integrado: o segundo degrau, no pé do dorso */
  const meiaM = porAltura([[c + 122, 28], [c + 140, 39], [c + 180, 42], [c + 200, 35]]);
  const baixoM = (k) => c + 126 + 9 * canto(k, 6), altoM = (k) => o - 17 - 9 * canto(k, 6);
  um('junta-do-modulo', 'tronco', 'preto', escudo(L, { atras: true, meia: (h) => meiaM(h) + 2.6, baixo: (k) => baixoM(k) - 2.6, alto: (k) => altoM(k) + 2.6, fora: 14.4, grossura: 8, borda: 1.4, n: 8, m: 4, degraus: 2 }));
  um('modulo-das-costas', 'tronco', 'prata', escudo(L, { atras: true, meia: meiaM, baixo: baixoM, alto: altoM, fora: 24, grossura: 12, borda: 5, n: 11, m: 6, degraus: 2 }));
  /* o indicador de carga: um filete deitado no canal, entre dois lábios */
  const filete = (meia, de, ate, fora, grossura) => escudo(L, { atras: true, meia: () => meia, baixo: () => c + de, alto: () => c + ate, fora, grossura, borda: 0.8, n: 4, m: 1, degraus: 2 });
  um('canal-do-modulo', 'tronco', 'borracha', juntar(filete(25, 184, 187, 26, 4), filete(25, 192.5, 195.5, 26, 4)));
  um('luz-do-modulo', 'tronco', 'luz', filete(22, 187.6, 191.9, 24.8, 2.4));
  um('fecho-do-modulo', 'tronco', 'borracha', escudo(L, { atras: true, meia: () => 20, baixo: (k) => c + 141 + 3 * canto(k), alto: (k) => c + 155 - 3 * canto(k), fora: 27, grossura: 5, borda: 2, n: 4, m: 1, degraus: 2 }));
  parafusos(um, 'do-modulo', 'tronco', LADOS.flatMap((s) => [c + 142, c + 206].map((h) => lugar(s * (meiaM(h) - 8), h, 24))), 2.6);

  /* o cabo de força: conector sob o módulo, o cabo e o prensa-cabo na carenagem da cintura */
  const q = lugar(20, c + 127, 17), x = q.centro[0], z = q.centro[2];
  um('conector-do-cabo', 'tronco', 'preto', cilindro({ centro: [x, c + 121, z], eixo: [0, 1, 0], raio: 8, de: -8, ate: 8, borda: 1.6, n: 20 }));
  um('porca-do-conector', 'tronco', 'usinado', cilindro({ centro: [x, c + 111, z], eixo: [0, 1, 0], raio: 6.6, de: -3.5, ate: 3, borda: 1, n: 12 }));
  um('cabo-da-bateria', 'tronco', 'borracha', fio([[x, c + 110, z], [x + 2, c + 96, z - 9], [x + 7, c + 78, z - 9], [34, c + 65, -79], [34, c + 62, -70]], 5.2, { lados: 6, passos: 3 }));
  um('prensa-do-cabo', 'tronco', 'preto', cilindro({ centro: [34, c + 62, -70], eixo: [0.42, 0, -0.91], raio: 8, de: -4, ate: 7, borda: 1.5, n: 20 }));
}
