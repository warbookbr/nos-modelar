/* realista-tronco.js — o tronco do nível realista, com o pescoço e a cabeça. O tronco é um miolo preto com o peito, o ventre e dois flancos em placas de vão fino, a tampa de serviço
   rebaixada em cada flanco, os colares dos motores de ombro e a cintura de dois discos e quatro hastes sob uma carcaça aberta na frente. As costas, o pescoço e a cabeça têm arquivo
   próprio. Contrato: `tronco(ficha, arranjo)` devolve `{ nome, osso, material, vertices, faces, normais }`, em mm no repouso. */
import { miolo } from './realista-tronco-casca.js';
import { pescocoECabeca } from './realista-tronco-cabeca.js';
import { costas, traseira } from './realista-tronco-costas.js';
import { LADOS, aro, chapa, cilindro, embutido, juntar, loft, placa, porAltura, retangulo, revolucao, tira } from './realista-tronco-pecas.js';

export function tronco(f, a) {
  const { p, folga: g, motores } = a;
  const meio = [];
  const um = (nome, osso, material, q) => meio.push({ nome, osso, material, ...q });
  const L = corpo(p);
  cintura(um, p, g, motores.tronco);
  peito(um, p, L, motores['ombro-inclinar.E']);
  costas(um, p, L);
  pescocoECabeca(um, f.altura, a);
  return meio;
}

/* o miolo do peito: estreito sobre a cintura, largo na linha dos ombros e fechando sob o colar do pescoço */
function corpo(p) {
  const c = p.cintura, o = p.ombro;
  return loft([
    { h: c + 81, a: 62, b: 57, r: 50 }, { h: c + 112, a: 74, b: 62, r: 44 }, { h: c + 164, a: 94, b: 71, r: 46, c: 2 }, { h: o - 50, a: 110, b: 82, r: 52, c: 4 },
    { h: o - 8, a: 121, b: 85, r: 54, c: 2 }, { h: o + 24, a: 113, b: 76, r: 50 }, { h: o + 44, a: 86, b: 62, r: 44, c: -2 }, { h: o + 52, a: 58, b: 48, r: 32, c: -4 }]);
}

function peito(um, p, L, flange) {
  const c = p.cintura, o = p.ombro;
  um('miolo-do-peito', 'tronco', 'preto', miolo(L, { fora: -2.6, borda: 8, n: 18, m: 5 }));
  /* a meia largura da placa da frente: estreita no ventre, abre no peito e volta a fechar na clavícula */
  const frente = porAltura([[c + 80, 30], [c + 115, 38], [c + 150, 60], [o - 35, 84], [o + 10, 82], [o + 46, 58]]);
  const divisa = (s) => c + 140 - 22 * Math.sin(Math.PI * s);
  um('peitoral', 'tronco', 'prata', tira(L, { x0: (h) => -frente(h), x1: frente, h0: (s) => divisa(s) + 0.9, h1: (s) => o + 46 - 7 * Math.sin(Math.PI * s), fora: 5, grossura: 7, borda: 2.6, n: 10, m: 8 }));
  um('ventre', 'tronco', 'prata', tira(L, { x0: (h) => -frente(h), x1: frente, h0: c + 86, h1: (s) => divisa(s) - 0.9, fora: 4.4, grossura: 6.4, borda: 2.4, n: 9, m: 3 }));
  um('parafusos-do-peito', 'tronco', 'preto', juntar(LADOS.flatMap((s) => [[o + 27, 14, 5]].map(([h, dentro, fora]) => embutido(L, L.uDeX(s * (frente(h) - dentro), h), h, fora)))));
  for (const s of LADOS) flanco(um, p, L, frente, s, s > 0 ? 'E' : 'D', flange);
}

/* o flanco vai da emenda da frente à das costas, com a tampa de serviço num rebaixo de 3 mm, presa por dois parafusos, e o puxador de unha */
function flanco(um, p, L, frente, s, lado, flange) {
  const c = p.cintura, o = p.ombro, tras = traseira(p);
  const u0 = (h) => L.uDeX(frente(h) + 1.8, h), u1 = (h) => L.uDeX(tras(h) + 1.8, h, true);
  const baixo = (k) => c + 88 + 8 * Math.sin(Math.PI * k), alto = (k) => o + 46 - 6 * Math.sin(Math.PI * k);
  const onde = (k, t) => { const h = baixo(k) + (alto(k) - baixo(k)) * t; return [s * (u0(h) + (u1(h) - u0(h)) * k), h]; };
  const [ka, kb, ta, tb] = [0.24, 0.76, 0.12, 0.52], dentro = (x, a, b) => x > a - 1e-6 && x < b + 1e-6;
  um(`flanco.${lado}`, 'tronco', 'prata', placa(L, { onde, fora: (k, t) => (dentro(k, ka, kb) && dentro(t, ta, tb) ? 1.2 : 4.4), se: [ka - 0.025, ka, kb, kb + 0.025], te: [ta - 0.014, ta, tb, tb + 0.014], grossura: 6.6, borda: 2.4, n: 4, m: 6 }));
  const tampa = (k, t) => onde(ka + 0.025 + (kb - ka - 0.05) * k, ta + 0.014 + (tb - ta - 0.028) * t);
  um(`tampa-de-servico.${lado}`, 'tronco', 'prata', placa(L, { onde: tampa, fora: 3.6, grossura: 3.2, borda: 2, n: 4, m: 4 }));
  um(`parafusos-da-tampa.${lado}`, 'tronco', 'preto', juntar([[0.5, 0.12], [0.5, 0.88]].map(([k, t]) => embutido(L, ...tampa(k, t), 3.6, 3))));
  um(`unha-da-tampa.${lado}`, 'tronco', 'preto', placa(L, { onde: (k, t) => tampa(0.16 + 0.1 * k, 0.36 + 0.28 * t), fora: 4.3, grossura: 2, borda: 1, n: 1, m: 2 }));
  um(`parafusos-do-flanco.${lado}`, 'tronco', 'preto', juntar([[0.215, 5 / 6], [0.785, 1 / 6]].map(([k, t]) => embutido(L, ...onde(k, t), 4.4))));
  /* o colar que leva o motor de ombro para fora do tronco, com o aro preto na boca e os parafusos que o fecham */
  const [x, y, z] = flange.centro, r = flange.diametro / 2, borda = x + flange.espessura / 2;
  um(`colar-do-ombro.${lado}`, 'tronco', 'prata', aro({ centro: [s * (borda - 19), y, z], eixo: [1, 0, 0], raio: r + 4, dentro: r - 1, largura: 18, borda: 5, n: 24 }));
  um(`aro-do-ombro.${lado}`, 'tronco', 'preto', aro({ centro: [s * (borda - 3.25), y, z], eixo: [1, 0, 0], raio: r + 2, dentro: r - 2, largura: 13.5, borda: 2, n: 24 }));
  }

/* a cintura, de baixo para cima: o disco que assenta no motor, o núcleo fino com quatro hastes, o disco de cima e a carcaça que cobre atrás e os lados e deixa a frente aberta */
function cintura(um, p, g, motor) {
  const de = motor.centro[1] + motor.espessura / 2 + g, c = p.cintura;
  um('disco-da-cintura', 'tronco', 'preto', revolucao([[56, de], [59, de + 2.5], [59, c + 46], [56.5, c + 48]], { eixo: [0, 1, 0], n: 28 }));
  um('aro-da-cintura', 'tronco', 'prata', aro({ centro: [0, c + 50, 0], eixo: [0, 1, 0], raio: 62, dentro: 50, largura: 5, borda: 1.5, n: 28 }));
  um('nucleo-da-cintura', 'tronco', 'preto', revolucao([[30, c + 46], [30, c + 56], [27, c + 60], [27, c + 68], [30, c + 72], [30, c + 84]], { eixo: [0, 1, 0], n: 20 }));
  um('disco-de-cima', 'tronco', 'preto', revolucao([[52, c + 76], [56, c + 79], [56, c + 82], [54, c + 84]], { eixo: [0, 1, 0], n: 28 }));
  /* a saia do disco desce por fora do motor, sem encostar, e fecha a fresta por onde se via através da cintura */
  um('saia-da-cintura', 'tronco', 'preto', revolucao([[50, de + 0.2], [61, de + 0.2], [61, de - 8], [64, de - 6.5], [64, de + 4], [50, de + 4]], { eixo: [0, 1, 0], n: 28, anel: true }));
  /* cada haste: a camisa preta embaixo, o êmbolo claro e os dois olhais */
  const hastes = [[18, 44], [-18, 44], [43, 14], [-43, 14]];
  const reta = (x, z, a, b, raio) => cilindro({ centro: [x, 0, z], eixo: [0, 1, 0], raio, de: a, ate: b, n: 10 });
  um('camisas-da-cintura', 'tronco', 'preto', juntar(hastes.map(([x, z]) => reta(x, z, c + 51, c + 66, 6.5))));
  um('embolos-da-cintura', 'tronco', 'prata', juntar(hastes.map(([x, z]) => reta(x, z, c + 64, c + 79, 3.6))));
  /* a carcaça é um quarto de volta para cada lado de trás, com a beirada de baixo subindo nas pontas */
  const C = loft([{ h: c + 36, a: 68, b: 68, r: 68 }, { h: c + 92, a: 68, b: 68, r: 68 }]);
  const ponta = (s) => Math.max(0, Math.abs(2 * s - 1) - 0.62) / 0.38;
  um('carenagem-da-cintura', 'tronco', 'prata', placa(C, { u0: 0.2, u1: 0.8, h0: (s) => c + 47 + 18 * ponta(s) ** 2, h1: (s) => c + 82 - 3 * ponta(s) ** 2, fora: 0, grossura: 5, borda: 2.4, n: 14, m: 2 }));
  um('parafusos-da-carenagem', 'tronco', 'preto', juntar([0.235, 0.765].map((u) => embutido(C, u, c + 72, 0, 3))));
}
