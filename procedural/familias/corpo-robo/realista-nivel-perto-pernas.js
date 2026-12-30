/* realista-nivel-perto-pernas.js — a bacia e as pernas do nível de computador, com as tabelas de medida do realista em poucas seções: bacia, motores do quadril à vista, coxa, joelho de tambor, canela com a tampa de trás, garfo, bielas e sapato. Milímetro, lado esquerdo e o espelho. */
import { aneis, cilindro, contorno, juntar, prisma, tubo } from './realista-nivel-perto-formas.js';
import { oval, perfil } from './realista-pernas-loft.js';
import { doisLados } from './realista-partes.js';
import { circulo } from './realista-solidos.js';

const RAD = Math.PI / 180;
const oitavado = (a, b, ma, mb, c) => [[a - ma, b - mb + c], [a - ma + c, b - mb], [a + ma - c, b - mb], [a + ma, b - mb + c], [a + ma, b + mb - c], [a + ma - c, b + mb], [a - ma + c, b + mb], [a - ma, b + mb - c]];
/* o anel de uma volta oval na altura h */
const anel = (h, q, n) => oval(q, n).map(([x, z]) => [x, h, z]);

export function pernas(f, a) {
  const { p, folga: g, motores } = a, x = p.ladoDoQuadril;
  const inclinar = motores['quadril-inclinar.E'], abrir = motores['quadril-abrir.E'], girar = motores['coxa.E'], joelho = motores['canela.E'], tornozelo = motores['tornozelo.E'], lado = motores['pe.E'], cintura = motores.tronco;
  const meio = [], esquerdo = [];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });

  /* ---- bacia: a tabela do realista */
  const teto = cintura.centro[1] - cintura.espessura / 2 + 0.3, miolo = inclinar.centro[0] + inclinar.espessura / 2 + 0.5;
  const linhas = perfil([
    [p.quadril - 50, 21, 32, 36, 2.3], [p.quadril - 36, 33, 46, 49, 2.5], [p.quadril - 10, miolo, 54, 57, 2.8], [p.quadril + 30, miolo, 56, 58, 3],
    [p.quadril + 44, 42, 57, 58, 3.1], [p.quadril + 53, 51, 58, 59, 3.3], [p.quadril + 61, 70, 59, 60, 3.4], [p.quadril + 68, 87, 60, 62, 3.6], [teto - 10, 92, 60, 62, 3.8], [teto, 87, 56, 58, 3.6],
  ]);
  meio.push({ nome: 'bacia', osso: 'bacia', material: 'prata', ...aneis([p.quadril - 50, p.quadril - 24, p.quadril + 41, p.quadril + 62, teto].map((h) => {
    const [w, tras, frente, e] = linhas(h);
    return anel(h, { u: 0, v: 0, um: w, ua: w, vm: tras, va: frente, e }, 8);
  })) });
  meio.push({ nome: 'aros-dos-motores', osso: 'bacia', material: 'preto', ...juntar([-1, 1].map((s) => cilindro([s * miolo, p.quadril, 0], 0, 37, Math.min(s * (miolo - 2.5), s * (miolo + 1.9)), Math.max(s * (miolo - 2.5), s * (miolo + 1.9)), 5))) });

  /* ---- quadril */
  const R = abrir.diametro / 2 + g, zf = abrir.espessura / 2 + g;
  const baixoDaCapa = girar.centro[1] - girar.espessura / 2 + 4, altoDoColar = p.quadril - abrir.diametro / 2 - g + 0.5;
  const doColar = perfil([[baixoDaCapa, 43.4, 43.8], [baixoDaCapa + 12, 44.6, 45.6], [altoDoColar - 11, 45.6, 46], [altoDoColar, 39, 39.5]]);
  um('colar-do-quadril', 'quadril-abrir', 'prata', aneis([baixoDaCapa, altoDoColar].map((h) => {
    const [ua, va] = doColar(h), um_ = Math.min(40.6, 40.6 - 0.2 * (h - (altoDoColar - 7)));
    return anel(h, { u: x, v: 0, um: um_, ua, vm: ua, va, e: 2.15 }, 8);
  })));
  const daCapa = perfil([[altoDoColar - 14, 40.6, 45, 46.9], [p.quadril - 30, 40.8, 47, 47], [p.quadril - 6, 40.8, 47.5, 47.8], [p.quadril + 14, 38.8, 44, 47.5], [p.quadril + 29, 29, 32, 41.5], [p.quadril + 38, 11, 13, 39.5]]);
  um('capa-do-quadril', 'quadril-abrir', 'prata', aneis([altoDoColar - 14, p.quadril + 12, p.quadril + 36].map((h) => {
    const [dentro, fora, frente] = daCapa(h), v = (frente + zf - 0.5) / 2, m = (frente - zf + 0.5) / 2;
    return anel(h, { u: x, v, um: dentro, ua: fora, vm: m, va: m, e: 2.3, ev: 3 }, 8);
  })));
  um('tampa-do-quadril', 'quadril-abrir', 'prata', cilindro([x + 1, p.quadril - 3, 48], 2, 22, 46, 49.4, 8));
  um('flange-do-quadril', 'quadril-inclinar', 'prata', cilindro([0, p.quadril, 0], 0, 31.4, inclinar.centro[0] + inclinar.espessura / 2 + 2.4, x - abrir.diametro / 2 + 5.5, 6));
  um('tampa-de-tras-do-quadril', 'quadril-inclinar', 'preto', cilindro([x, p.quadril, 0], 2, 31, -abrir.espessura / 2 - 6, -abrir.espessura / 2 + 1, 8));

  /* ---- coxa */
  const alto = girar.centro[1] - girar.espessura / 2 - g, raioDoJoelho = joelho.diametro / 2 + 1.5, meiaDoJoelho = joelho.espessura / 2 - 1;
  const daCoxa = perfil([
    [p.joelho + 40, x, 23, 23, 29, 34, 3.2], [p.joelho + 62, x, 24.6, 24.8, 32, 40, 3], [p.joelho + 100, x, 29, 31, 37, 43, 2.7], [p.joelho + 150, x, 36, 41, 44, 47, 2.4],
    [p.joelho + 195, x, 40, 45, 46, 49, 2.4], [alto - 14, x, 42, 44, 44.5, 46.5, 2.2], [alto, x, 42, 43.4, 43.5, 43.8, 2.15],
  ]);
  const voltaDaCoxa = (h, entra = 0) => { const [u, um_, ua, vm, va, e] = daCoxa(h); return anel(h, { u, v: 0, um: um_ - entra, ua: ua - entra, vm: vm - entra, va: va - entra, e }, 8); };
  um('coxa', 'coxa', 'prata', aneis([voltaDaCoxa(p.joelho + 40), voltaDaCoxa(p.joelho + 165), voltaDaCoxa(alto, 1)]));
  um('gola-da-coxa', 'coxa', 'preto', cilindro([x, alto + 2, 0], 1, girar.diametro / 2 + 2.6, alto - 3, alto + 2.9, 6));

  /* ---- joelho: o tambor escuro preso à coxa pela metade de trás */
  const apoio = [90, 150, 204].map((t) => [p.joelho + raioDoJoelho * Math.sin(t * RAD), raioDoJoelho * Math.cos(t * RAD)]);
  um('apoio-do-joelho', 'coxa', 'prata', prisma(0, contorno([...apoio, [p.joelho, -20], [p.joelho + 56, -24], [p.joelho + 56, 18], [p.joelho + 42, 20]]), x - meiaDoJoelho, x + meiaDoJoelho));
  um('aro-do-joelho', 'coxa', 'preto', cilindro([x, p.joelho, 0], 0, 45.4, x - 17.5, x + 17.5, 8));

  /* ---- canela */
  const cimo = p.joelho - joelho.diametro / 2 - g - 1, meiaDaCanela = 42, chapaDoGarfo = 7.5, faceDoJoelho = joelho.espessura / 2 + g;
  const bochecha = [[p.joelho + 36, 0], [p.joelho + 18, 31], [cimo - 40, 23], [cimo - 40, -24], [p.joelho + 18, -31]];
  um('bochechas-do-joelho', 'canela', 'prata', juntar([-1, 1].map((s) => prisma(0, bochecha, Math.min(x + s * faceDoJoelho, x + s * (faceDoJoelho + 8)), Math.max(x + s * faceDoJoelho, x + s * (faceDoJoelho + 8))))));
  um('tampas-do-joelho', 'canela', 'preto', juntar([-1, 1].map((s) => { const c0 = x + s * (faceDoJoelho + 8); return cilindro([x, p.joelho, 0], 0, 27, c0 - (s > 0 ? 1.5 : 3.4), c0 + (s > 0 ? 3.4 : 1.5), 8); })));
  const linhasDaCanela = perfil([[108, 21, 3, 15, 3], [140, 29, 0, 19, 3], [160, 35, -8, 21, 3.4], [178, 41, -24, 22, 3.8], [210, 42, -35, 26, 3.2], [252, 42, -43, 29, 2.8], [295, 40, -42, 31, 2.8], [cimo, 35.5, -30, 27, 4]]);
  const voltaDaCanela = (h, entra = 0) => {
    const [w, tras, frente, e] = linhasDaCanela(h), m = (frente - tras) / 2;
    return anel(h, { u: x, v: (frente + tras) / 2, um: w - entra, ua: w - entra, vm: m - entra, va: m - entra, e }, 8);
  };
  um('canela', 'canela', 'prata', aneis([voltaDaCanela(108, 2), voltaDaCanela(182), voltaDaCanela(272), voltaDaCanela(cimo, 3)]));
  um('caixa-da-canela', 'canela', 'prata', prisma(2, [[x - 23.5, 214], [x - 14, 206.5], [x + 14, 206.5], [x + 23.5, 214], [x + 23.5, 286], [x + 14, 293.5], [x - 14, 293.5], [x - 23.5, 286]], -55, -41));
  const garfo = [[215, 19], [215, -22], [130, -17], [p.tornozelo - 12, -8], [p.tornozelo - 12, 8], [130, 16]];
  um('garfo-da-canela', 'canela', 'prata', juntar([-1, 1].map((s) => prisma(0, garfo, Math.min(x + s * (meiaDaCanela - chapaDoGarfo), x + s * meiaDaCanela), Math.max(x + s * (meiaDaCanela - chapaDoGarfo), x + s * meiaDaCanela)))));
  const dentroDoGarfo = meiaDaCanela - chapaDoGarfo;
  um('alma-do-garfo', 'canela', 'preto', prisma(2, [[x - dentroDoGarfo - 1, p.tornozelo + 33.5], [x + dentroDoGarfo + 1, p.tornozelo + 33.5], [x + 26, 172], [x - 26, 172]], -5, 1));
  um('bielas-da-canela', 'canela', 'prata', juntar([-13, 13].map((dx) => tubo([[x + dx, 108, -12], [x + dx, 170, -20]], 3.6, 3, [true, true]))));

  /* ---- tornozelo */
  um('cubo-do-tornozelo', 'tornozelo', 'preto', cilindro([0, p.tornozelo, 0], 0, 10, lado.centro[0] - lado.diametro / 2, tornozelo.centro[0] - tornozelo.espessura / 2 - 1.5, 6));

  /* ---- pé: o sapato e a sola do realista em poucas seções */
  const planta = perfil([[p.calcanhar, 25, 30], [p.calcanhar + 9, 34.5, 42], [-42, 38.5, 45], [-18, 40, 39.8], [8, 40.5, 37.8], [36, 41.5, 41], [62, 40.5, 37], [88, 37, 29.5], [108, 32, 23.5], [p.ponta, 21, 19]]);
  const pe = (zs, base_, teto_, largura, ev, n, volta_ = oval) => aneis(zs.map(([z, entra]) => {
    const [w] = planta(z), t = teto_(z), m = (base_ + t) / 2, alt = (t - base_) / 2;
    return volta_({ u: x, v: m, um: w + largura - entra, ua: w + largura - entra, vm: alt - entra * 0.35, va: alt - entra, e: 3.6, ev }, n).map(([px, py]) => [px, py, z]);
  }), { vinco: 45 });
  /* meia volta de fase: a face de baixo da sola é uma aresta, e não um ponto, e é ela que apoia o peso */
  const chata = ({ u, v, um: a, ua, vm, va, e, ev }, n) => Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * (i + 0.5)) / n, q = (k, x) => Math.sign(k) * Math.abs(k / Math.cos(Math.PI / n)) ** (2 / x), c = q(Math.cos(t), e), d = q(Math.sin(t), ev);
    return [u + c * (c < 0 ? a : ua) * (d < 0 && Math.abs(c) < 0.9 ? 1.3 : 1), v + d * (d < 0 ? vm : 0.82 * va)];
  });
  um('sola', 'pe', 'preto', pe([[p.calcanhar, 6], [-30, 0], [34, 0], [88, 0], [p.ponta, 5]], 0, (z) => planta(z)[1], 0, 2.5, 8, chata));
  /* a gola em que o tornozelo entra, aberta para fora */
  um('colar-do-pe', 'pe', 'preto', aneis(Array.from({ length: 5 }, (_, i) => {
    const t = (60 + (240 * i) / 4) * RAD, no = (r, y) => [x + 0.72 * r * Math.cos(t), y, r * Math.sin(t)];
    return [no(24, 33), no(31.5, 33), no(29, 50), no(24, 50)];
  })));
  const z0 = lado.espessura / 2 + g, orelha = [[x - 17, 28], [x + 17, 28], [x + 8, p.tornozelo + 10], [x - 8, p.tornozelo + 10]];
  um('orelhas-do-pe', 'pe', 'preto', juntar([-1, 1].map((s) => prisma(2, orelha, Math.min(s * z0, s * (z0 + 6.5)), Math.max(s * z0, s * (z0 + 6.5))))));

  return [...meio, ...doisLados(esquerdo)];
}
