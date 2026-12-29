/* realista-tronco.js — o tronco, o pescoço e a cabeça do nível realista. O tronco é um miolo preto com o peito, o ventre, os dois flancos e as costas em placas separadas por vãos,
   a bateria nas costas, o colar dos motores de ombro e a cintura mecânica com escoras e cabos. A cabeça tem uma espinha preta de fora a fora, com a crista de luz que aponta para onde
   ela olha e uma janela de sensores sem olho nem boca. Contrato: `tronco(ficha, arranjo)` devolve `{ nome, osso, material, vertices, faces, normais }`, em mm no repouso. */
import { loft, miolo, placa } from './realista-tronco-casca.js';
import { BORDA, aro, cabo, chapa, juntar, parafuso as cabeca, perfil, revolucao } from './realista-solidos.js';

/* a largura que muda com a altura, numa curva que passa pelos pontos `[altura, valor]`, para a beirada da placa não quebrar */
const porAltura = (dados) => { const f = perfil(dados); return (h) => f(h)[0]; };
const LADOS = [1, -1];
/* o disco de bordas chanfradas e o anel, com os lados contados para o teto de triângulos */
const cilindro = ({ centro, eixo, raio, de, ate, borda = 2, n = 20 }) => revolucao([[raio - borda, de], [raio, de + borda], [raio, ate - borda], [raio - borda, ate]], { centro, eixo, n });
const parafuso = ({ centro, eixo, raio = 2.8 }) => cabeca({ centro, eixo, raio });
/* o friso: um cordão fino que acompanha o loft, pelos pontos `[u, h]` */
const friso = (L, pontos, fora, raio) => cabo(pontos.map(([u, h]) => L.afastado(u, h, fora)), raio, { lados: 6, passos: 1 });
const fio = (pontos, raio, { lados = 6, passos = 3 } = {}) => cabo(pontos, raio, { lados, passos });
const suave = (t) => t * t * (3 - 2 * t);
/* o parafuso assentado numa placa que está a `fora` mm do loft */
const embutido = (L, u, h, fora, raio = 3.4) => parafuso({ centro: L.afastado(u, h, fora), eixo: L.normal(u, h), raio });
/* a tira de luz ou de moldura, entre dois `x` (número ou função da altura) e duas alturas */
const tira = (L, { x0, x1, atras = false, ...q }) => {
  const de = (x) => (typeof x === 'function' ? (h) => L.uDeX(x(h), h, atras) : (h) => L.uDeX(x, h, atras));
  return placa(L, { u0: de(x0), u1: de(x1), ...q });
};

export function tronco(f, a) {
  const { p, folga: g, motores, pescoco, cabeca } = a;
  const meio = [];
  const um = (nome, osso, material, q) => meio.push({ nome, osso, material, ...q });
  cintura(um, p, g);
  peito(um, p, motores['ombro-inclinar.E']);
  costas(um, p);
  pescocoECabeca(um, f.altura, pescoco, cabeca, a.topoDoTronco, g);
  return meio;
}

/* o miolo preto e as placas do peito, do ventre e dos flancos, com os colares dos motores de ombro */
function corpo(p) {
  const c = p.cintura, o = p.ombro;
  return loft([
    { h: c + 50, a: 52, b: 46, r: 30 }, { h: c + 83, a: 64, b: 54, r: 36 }, { h: c + 135, a: 86, b: 68, r: 46, c: 2 }, { h: o - 52, a: 110, b: 82, r: 52, c: 4 },
    { h: o - 8, a: 121, b: 85, r: 54, c: 2 }, { h: o + 24, a: 113, b: 76, r: 50 }, { h: o + 44, a: 84, b: 60, r: 44, c: -2 }, { h: o + 52, a: 52, b: 46, r: 32, c: -4 }]);
}

function peito(um, p, flange) {
  const c = p.cintura, o = p.ombro, L = corpo(p);
  um('miolo-do-peito', 'tronco', 'preto', miolo(L, { borda: 8, n: 22, m: 8 }));
  /* a meia largura da placa da frente: estreita no ventre, abre no peito e volta a fechar na clavícula */
  const frente = porAltura([[c + 50, 30], [c + 100, 36], [c + 140, 58], [o - 35, 84], [o + 10, 82], [o + 46, 58]]);
  const divisa = (s) => c + 128 - 24 * Math.sin(Math.PI * s);
  um('peitoral', 'tronco', 'prata', tira(L, { x0: (h) => -frente(h), x1: frente, h0: (s) => divisa(s) + 2, h1: (s) => o + 46 - 7 * Math.sin(Math.PI * s), fora: 5, grossura: 7, borda: 3.5, n: 12, m: 10 }));
  um('ventre', 'tronco', 'prata', tira(L, { x0: (h) => -frente(h), x1: frente, h0: c + 58, h1: (s) => divisa(s) - 2, fora: 4, grossura: 6, n: 8, m: 4 }));
  um('entrada-de-ar', 'tronco', 'preto', juntar([0, 1, 2].map((i) => friso(L, [-1, 0, 1].map((k) => [L.uDeX(k * (16 - i * 2), c + 92 - i * 9), c + 92 - i * 9]), 4.5, 2.2))));
  um('parafusos-do-peito', 'tronco', 'preto', juntar(LADOS.flatMap((s) => [[o + 27, 14], [c + 150, 12]].map(([h, dentro]) => embutido(L, L.uDeX(s * (frente(h) - dentro), h), h, 5)))));
  for (const s of LADOS) {
    const L_ = s > 0 ? 'E' : 'D';
    /* o flanco vai da emenda da frente à das costas */
    um(`flanco.${L_}`, 'tronco', 'prata', placa(L, { u0: (h) => s * L.uDeX(frente(h) + 4.5, h), u1: (h) => s * L.uDeX(traseira(p)(h) + 4, h, true), h0: (t) => c + 66 + 18 * Math.sin(Math.PI * t), h1: (t) => o + 46 - 6 * Math.sin(Math.PI * t), fora: 4, grossura: 7, borda: BORDA.placa, n: 9, m: 9 }));
    um(`aletas.${L_}`, 'tronco', 'preto', juntar([0, 1, 2].map((i) => friso(L, [0.215, 0.252, 0.29].map((u) => [s * (u - (u - 0.252) * i * 0.1), c + 134 - i * 11]), 4, 2.6))));
    um(`parafusos-do-flanco.${L_}`, 'tronco', 'preto', juntar([[0.14, o + 26], [0.17, c + 112], [0.34, c + 112], [0.36, o + 26]].map(([u, h]) => embutido(L, s * u, h, 4))));
    /* o colar que leva o motor de ombro para fora do tronco, com o aro preto na boca */
    const [x, y, z] = flange.centro, r = flange.diametro / 2, borda = x + flange.espessura / 2;
    um(`colar-do-ombro.${L_}`, 'tronco', 'prata', aro({ centro: [s * (borda - 19), y, z], eixo: [1, 0, 0], raio: r + 4, dentro: r - 1, largura: 18, borda: 5, n: 22 }));
    um(`aro-do-ombro.${L_}`, 'tronco', 'preto', aro({ centro: [s * (borda - 6.5), y, z], eixo: [1, 0, 0], raio: r + 2, dentro: r - 1, largura: 7, borda: 2, n: 22 }));
  }
}

/* a meia largura da placa das costas */
const traseira = (p) => porAltura([[p.cintura + 60, 34], [p.cintura + 130, 56], [p.ombro - 30, 78], [p.ombro + 46, 62]]);

/* as costas: a placa, a bateria saliente com alça, grade e conector, e os dois cabos até a cintura */
function costas(um, p) {
  const c = p.cintura, o = p.ombro, L = corpo(p), larga = traseira(p);
  um('placa-das-costas', 'tronco', 'prata', tira(L, { atras: true, x0: (h) => -larga(h), x1: larga, h0: c + 62, h1: o + 47, fora: 4, grossura: 7, borda: 3.5, n: 10, m: 9 }));
  /* a bateria é um bloco chanfrado, mais largo em cima, com a tampa presa por quatro parafusos */
  const zb = -93, yb = o - 122, yt = o + 6;
  const corte = [[-44, yb], [44, yb], [56, yb + 20], [58, yt - 14], [44, yt], [-44, yt], [-58, yt - 14], [-56, yb + 20]];
  um('bateria', 'tronco', 'prata', chapa(corte, { eixo: 2, de: zb - 26, ate: -74, borda: 9 }));
  um('junta-da-bateria', 'tronco', 'preto', chapa(corte.map(([x, y]) => [x * 1.05, (y - (yb + yt) / 2) * 1.05 + (yb + yt) / 2]), { eixo: 2, de: -89, ate: -78, borda: 2 }));
  um('tampa-da-bateria', 'tronco', 'prata', chapa([[-38, yb + 40], [38, yb + 40], [44, yb + 52], [44, yt - 18], [32, yt - 8], [-32, yt - 8], [-44, yt - 18], [-44, yb + 52]], { eixo: 2, de: zb - 30, ate: zb - 20, borda: 3 }));
  um('parafusos-da-bateria', 'tronco', 'preto', juntar(LADOS.flatMap((s) => [yb + 53, yt - 21].map((y) => parafuso({ centro: [s * 35, y, zb - 30], eixo: [0, 0, -1], raio: 4 })))));
  um('grade-da-bateria', 'tronco', 'preto', juntar([0, 1, 2].map((i) => cabo([[-32, yb + 13 + i * 9, zb - 26], [32, yb + 13 + i * 9, zb - 26]], 2.4, { lados: 6, passos: 1 }))));
  um('alca', 'tronco', 'preto', fio([[-34, yt - 6, zb - 16], [-33, yt + 14, zb - 24], [-22, yt + 22, zb - 26], [22, yt + 22, zb - 26], [33, yt + 14, zb - 24], [34, yt - 6, zb - 16]], 5.5, { lados: 8, passos: 3 }));
  um('conectores', 'tronco', 'preto', juntar(
    [14, 32].map((x) => cilindro({ centro: [x, 0, zb - 14], eixo: [0, 1, 0], raio: 7.5, de: yb - 14, ate: yb + 6, borda: 2, n: 12 })),
    chapa([[8, c + 2], [38, c + 2], [38, c + 20], [8, c + 20]], { eixo: 2, de: -62, ate: -40, borda: 3 })));
  um('cabos-das-costas', 'tronco', 'borracha', juntar(
    fio([[14, yb - 10, zb - 14], [12, yb - 38, zb - 14], [14, c + 45, -76], [15, c + 16, -58]], 5),
    fio([[32, yb - 10, zb - 14], [38, yb - 36, zb - 8], [36, c + 46, -70], [30, c + 16, -58]], 5)));
}

/* a cintura: a coroa sobre o motor, a coluna com dois anéis, quatro escoras de haste e camisa e o prato que leva o peito */
function cintura(um, p, g) {
  const c = p.cintura, base = c, y = (cy) => ({ centro: [0, 0, 0], eixo: [0, 1, 0], de: base + cy[0], ate: base + cy[1] });
  um('coroa-da-cintura', 'tronco', 'preto', cilindro({ ...y([0, 10]), raio: 48, borda: 3, n: 28 }));
  um('coluna-da-cintura', 'tronco', 'preto', cilindro({ ...y([8, 52]), raio: 27, borda: 2, n: 16 }));
  um('aneis-da-cintura', 'tronco', 'prata', juntar([21, 36].map((h) => aro({ centro: [0, c + h, 0], eixo: [0, 1, 0], raio: 34, dentro: 25, largura: 7, borda: 2, n: 22 }))));
  um('prato-do-peito', 'tronco', 'preto', cilindro({ ...y([48, 62]), raio: 54, borda: 3, n: 28 }));
  um('aro-do-prato', 'tronco', 'prata', aro({ centro: [0, c + 52, 0], eixo: [0, 1, 0], raio: 56.5, dentro: 50, largura: 5, borda: 1.5, n: 28 }));
  const escoras = [[38, 17], [-38, 17], [38, -17], [-38, -17]];
  um('escoras-da-cintura', 'tronco', 'preto', juntar(escoras.map(([x, z]) => cabo([[x, c + 6, z], [x * 0.95, c + 30, z * 0.95]], 7.5, { lados: 10, passos: 1 }))));
  um('hastes-da-cintura', 'tronco', 'prata', juntar(escoras.map(([x, z]) => cabo([[x * 0.95, c + 27, z * 0.95], [x * 0.88, c + 54, z * 0.88]], 4.2, { lados: 8, passos: 1 }))));
  um('cabos-da-cintura', 'tronco', 'borracha', juntar(LADOS.map((s) => fio([[s * 12, c + 8, 40], [s * 26, c + 24, 46], [s * 20, c + 42, 40], [s * 16, c + 56, 34]], 4))));
}

/* o pescoço sai de um colar no alto do tronco; a cabeça gira nele e inclina no eixo logo acima */
function pescocoECabeca(um, H, pescoco, cabeca, topo, g) {
  um('colar-do-pescoco', 'tronco', 'preto', revolucao([[56, topo - 5], [54, topo + 4], [43, topo + 11], [36, topo + 18], [33, pescoco - g - 2], [31, pescoco - g]], { centro: [0, 0, -4], eixo: [0, 1, 0], n: 28 }));
  um('pescoco', 'pescoco', 'preto', cilindro({ centro: [0, 0, -5], eixo: [0, 1, 0], raio: 25, de: pescoco, ate: cabeca - 13.5, borda: 3 }));
  um('fole-do-pescoco', 'pescoco', 'borracha', juntar([8, 15].map((h) => aro({ centro: [0, pescoco + h, -5], eixo: [0, 1, 0], raio: 29, dentro: 23, largura: 4.5, borda: 1.5, n: 14 }))));
  um('cabos-do-pescoco', 'pescoco', 'borracha', juntar(LADOS.map((s) => fio([[s * 10, pescoco + 4, -33], [s * 15, pescoco + 11, -35], [s * 11, cabeca - 15, -31]], 3))));
  um('munhao-da-cabeca', 'cabeca', 'preto', cilindro({ centro: [0, 0, -5], eixo: [0, 1, 0], raio: 18, de: cabeca - 9, ate: cabeca + 8, borda: 8, n: 16 }));
  /* o pino do eixo em que a cabeça inclina, com as duas tampas à vista; gira sobre si e não encosta no pescoço */
  um('eixo-da-cabeca', 'cabeca', 'preto', cilindro({ centro: [0, cabeca, -6], eixo: [1, 0, 0], raio: 11, de: -28, ate: 28, borda: 2, n: 18 }));
  um('tampas-do-eixo', 'cabeca', 'prata', juntar(LADOS.map((s) => cilindro({ centro: [0, cabeca, -6], eixo: [1, 0, 0], raio: 8, de: Math.min(s * 27, s * 32), ate: Math.max(s * 27, s * 32), borda: 1.5, n: 14 }))));

  const base = cabeca + 2, alto = H - base, em = (t) => base + alto * t;
  const L = loft([
    { h: em(0), a: 30, b: 36, r: 22, c: 8 }, { h: em(0.12), a: 50, b: 58, r: 32, c: 7 }, { h: em(0.4), a: 62, b: 72, r: 44, c: 2 },
    { h: em(0.68), a: 62, b: 72, r: 50, c: -3 }, { h: em(0.86), a: 49, b: 59, r: 46, c: -7 }, { h: em(0.94), a: 33, b: 41, r: 32, c: -9 }, { h: em(0.975), a: 14, b: 18, r: 14, c: -10 }]);
  um('miolo-da-cabeca', 'cabeca', 'preto', miolo(L, { borda: 5, n: 24, m: 8 }));
  /* a tampa do alto fecha o vão onde as duas calotas se encontram */
  um('tampa-do-alto', 'cabeca', 'preto', miolo(L, { de: em(0.935), ate: em(0.975), fora: 2.2, borda: 2, n: 18, m: 2 }));
  /* a beirada de cada casca na frente: fecha no queixo, abre em volta da janela e volta a fechar ao lado da crista */
  const meia = porAltura([[em(0), 15], [em(0.13), 29], [em(0.42), 47], [em(0.56), 43], [em(0.66), 27], [em(0.77), 14], [H, 9]]);
  /* a emenda que separa a calota da queixada sobe da nuca até o alto da janela */
  const corte = (t) => em(0.43 - 0.2 * suave(t));
  for (const s of LADOS) {
    const L_ = s > 0 ? 'E' : 'D';
    um(`casca-da-cabeca.${L_}`, 'cabeca', 'prata', placa(L, { u0: (h) => s * L.uDeX(meia(h), h), u1: s * 0.478, h0: (t) => corte(t) + 2.5, h1: em(0.972), fora: 3, grossura: 6, borda: BORDA.placa, n: 14, m: 12 }));
    um(`queixada.${L_}`, 'cabeca', 'prata', placa(L, { u0: (h) => s * L.uDeX(meia(h), h), u1: s * 0.478, h0: (t) => em(0.07) + alto * 0.08 * t, h1: (t) => corte(t) - 2.5, fora: 3, grossura: 6, borda: BORDA.placa, n: 13, m: 3 }));
    um(`luz-da-tempora.${L_}`, 'cabeca', 'luz', friso(L, [0.165, 0.2, 0.235].map((u) => [s * u, em(0.5) - (u - 0.165) * 30]), 3.5, 2));
    um(`respiro-da-cabeca.${L_}`, 'cabeca', 'preto', juntar([0, 1, 2].map((i) => friso(L, [0.31, 0.35, 0.39].map((u) => [s * (u + i * 0.006), em(0.55 - i * 0.055)]), 3.2, 2))));
    um(`parafusos-da-cabeca.${L_}`, 'cabeca', 'preto', juntar([[0.25, em(0.74)], [0.42, em(0.14)]].map(([u, h]) => embutido(L, s * u, h, 3, 3))));
  }
  um('moldura-da-janela', 'cabeca', 'preto', tira(L, { x0: (h) => -meia(h) + 5, x1: (h) => meia(h) - 5, h0: em(0.27), h1: em(0.57), fora: 3.5, grossura: 6, borda: 3.5, n: 10, m: 6 }));
  um('crista-de-luz', 'cabeca', 'luz', tira(L, { x0: -3.2, x1: 3.2, h0: em(0.64), h1: em(0.972), fora: 4.2, grossura: 5, borda: 1.5, n: 2, m: 10 }));
}
