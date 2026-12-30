/* realista-nivel-perto-bracos.js — os braços e as mãos do nível de computador: ombro em garfo com os discos, braço, cotovelo, antebraço e a mão de um osso só, com quatro dedos separados de uma dobra e o polegar saindo de um volume na palma. A pose dos dedos sai das caixas do pegar e do medir. Milímetro, lado esquerdo e o espelho. */
import { aneis, cilindro, contorno, juntar, prisma, voltaRedonda } from './realista-nivel-perto-formas.js';
import { cruz, escalar, menos, soma, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { doisLados } from './realista-partes.js';
import { circulo } from './realista-solidos.js';

const rad = (g) => (g * Math.PI) / 180;

/* os quatro dedos no plano (x relativo à face da palma, y), da raiz à ponta com uma dobra, do mínimo ao indicador: o indicador quase reto, porque a caixa do pegar
 * passa por dentro dele, e o mínimo curvado. Nenhum desce de 470, o topo do medidor. Entre um e outro sobram 4 mm, para lerem separados. */
export const DEDOS = Object.freeze([
  { z: -27, largura: 12, pontos: [[10.5, 516], [9, 495], [-4.5, 481]] },
  { z: -10.5, largura: 12.5, pontos: [[10.5, 516], [10, 494], [-1, 478.5]] },
  { z: 6.5, largura: 12.5, pontos: [[10.5, 516], [10.5, 493.5], [3, 477]] },
  { z: 23.5, largura: 12, pontos: [[10.5, 516], [10.5, 495], [8, 477.5]] },
]);
const MEIA = [7.5, 6.6, 4.6];

/* a barra de seção retangular pelos `pontos`: `lado` é a direção da largura e as meias medidas de cada seção são `[largura, grossura]` */
function barra(pontos, meias, lado) {
  return aneis(pontos.map((p, i) => {
    const t = unitario(menos(pontos[Math.min(pontos.length - 1, i + 1)], pontos[Math.max(0, i - 1)]));
    const u = unitario(menos(lado, vezes(t, escalar(lado, t)))), v = cruz(t, u), [a, b] = meias[i];
    return [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, q]) => soma(p, soma(vezes(u, s * a), vezes(v, q * b))));
  }), { vinco: 50 });
}
const dedo = (face, d) => barra(d.pontos.map(([x, y]) => [face + x, y, d.z]), MEIA.map((m, i) => [(d.largura / 2) * (i === 2 ? 0.8 : 1), m]), [0, 0, 1]);

export function bracos(f, a) {
  const { p, folga: g, motores, mao } = a, xo = p.ladoDoOmbro;
  const inclinar = motores['ombro-inclinar.E'], abrir = motores['ombro-abrir.E'], giro = motores['braco.E'], cotovelo = motores['antebraco.E'], punho = motores['mao.E'];
  const esquerdo = [];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });

  /* ---- ombro: o flange que vem do tronco, o garfo sobre o motor de abrir e os discos */
  const doTronco = inclinar.centro[0] + inclinar.espessura / 2, face = abrir.centro[0] - abrir.diametro / 2;
  um('flange-do-ombro', 'ombro-inclinar', 'prata', prisma(0, circulo([p.ombro, 0], 40, 6).map(([y, z]) => [Math.max(p.ombro - 36, y), Math.max(-31.2, Math.min(31.2, z))]), doTronco + 1.5, xo - (abrir.diametro / 2) * Math.cos(Math.PI / 6) + 1.6));
  const R = abrir.diametro / 2 + g, meiaZ = abrir.espessura / 2 + g, fora = R + 8, meia = meiaZ + 9;
  um('ponte-do-ombro', 'ombro-abrir', 'prata', aneis(Array.from({ length: 5 }, (_, i) => {
    const t = rad(-67.5 + 45 * i), no = (r, z) => [xo + r * Math.cos(t), p.ombro + r * Math.sin(t), z];
    return [no(R, -meia), no(fora - 6, -meia), no(fora, -meia + 9), no(fora, meia - 9), no(fora - 6, meia), no(R, meia)];
  }), { vinco: 50 }));
  const dentro = face - 0.4, baixo = giro.centro[1] + 3;
  const lado = contorno([...circulo([xo, p.ombro], fora - 0.5, 10).map(([x, y]) => [Math.max(dentro, x), y]), [xo - 26, baixo + 2], [xo + 26, baixo + 2]]);
  um('faces-do-ombro', 'ombro-abrir', 'prata', juntar([-1, 1].map((s) => prisma(2, lado, Math.min(s * meiaZ, s * meia), Math.max(s * meiaZ, s * meia)))));
  const disco = (nome, material, raio, h0, h1, n, lados_ = [1], q = {}) => um(nome, 'ombro-abrir', material, juntar(lados_.map((s) => cilindro([xo, p.ombro, 0], 2, raio, Math.min(s * (meia + h0), s * (meia + h1)), Math.max(s * (meia + h0), s * (meia + h1)), n, { lado: s, ...q }))));
  disco('gaxeta-da-tampa', 'preto', 30.5, -1, 1.6, 10);
  disco('anel-da-tampa', 'prata', 27, 0, 3.6, 10, [-1, 1]);
  const base = giro.centro[1] - giro.espessura / 2;
  um('colar-do-braco', 'ombro-abrir', 'prata', aneis([[base + 3.5, 34, 34.5, 34, xo], [giro.centro[1] + 13.6, 36.5, 38, 36, xo]].map(voltaRedonda(8))));

  /* ---- braço */
  const topo = base - g;
  const doBraco = [[p.cotovelo + 8, 19, 20, 19, xo, -3], [topo - 36, 33.5, 37, 31, xo + 1.5, 1], [topo, 30.5, 32.5, 30, xo, 0]];
  um('braco', 'braco', 'prata', aneis(doBraco.map(voltaRedonda(8))));
  um('gola-do-braco', 'braco', 'preto', cilindro([xo, topo, 0], 1, giro.diametro / 2 + 2.6, topo - 2, topo + 2.9, 6));
  const dentroDoCotovelo = cotovelo.centro[0] - cotovelo.espessura / 2;

  /* ---- antebraço */
  const porFora = cotovelo.centro[0] + cotovelo.espessura / 2 + g;
  const capsula = [[-52, 4, 18], [-6, 7, 31], [31, 4, 13]].map(([h, m, largo]) => [p.cotovelo + h, m, largo, m, porFora + m, 0]);
  um('face-do-cotovelo', 'antebraco', 'prata', aneis(capsula.map(([h, m, largo, , cx]) => Array.from({ length: 6 }, (_, i) => [cx + m * Math.cos((Math.PI * i) / 3), h, largo * Math.sin((Math.PI * i) / 3)]))));
  um('aro-do-cotovelo', 'antebraco', 'preto', cilindro([porFora + 13, p.cotovelo, 0], 0, 23, porFora + 11, porFora + 14.8, 10));
  const anel = p.cotovelo - cotovelo.diametro / 2 - g - 3;
  um('anel-do-antebraco', 'antebraco', 'preto', cilindro([xo, anel - 14, 0], 1, 31, anel - 28, anel, 8));
  um('berco-do-cotovelo', 'antebraco', 'prata', aneis([-25, 0, 25].map((z) => {
    const y = p.cotovelo - Math.sqrt(36 ** 2 - z ** 2), w = 24.5 * Math.sqrt(1 - (z / 34) ** 2);
    return [[xo + 3 - w, anel - 1.5, z], [xo + 3 + w, anel - 1.5, z], [xo + 3 + w, y, z], [xo + 3 - w, y, z]];
  })));
  const altoDoPunho = punho.centro[1] + punho.espessura / 2, cima = anel - 27;
  const doAntebraco = [[altoDoPunho - 0.8, 21.5, 21.5, 21, xo, 0], [cima - 30, 30.6, 34, 28, xo + 1.2, 1], [cima, 29, 30, 28, xo, 0]];
  um('antebraco', 'antebraco', 'prata', aneis(doAntebraco.map(voltaRedonda(8))));
  um('manga-do-punho', 'antebraco', 'prata', cilindro([xo, punho.centro[1] - 2, 0], 1, 25, punho.centro[1] - 10.5, punho.centro[1] + 6.5, 8, { fase: 0 }));

  /* ---- mão: um osso só */
  const F = mao.face, baseDaMao = punho.centro[1] - punho.espessura / 2 - g;
  um('pescoco-da-mao', 'mao', 'preto', cilindro([xo, baseDaMao, 0], 1, punho.diametro / 2 + 2.6, baseDaMao - 3, baseDaMao + 2.9, 6));
  /* a palma: a face chapada no plano em que a caixa do pegar encosta */
  um('mao', 'mao', 'preto', prisma(0, [[baseDaMao - 6, -20], [baseDaMao - 4, 6], [baseDaMao - 18, 27], [516, 25], [512, -30], [baseDaMao - 24, -30]], F + 1, F + 7));
  um('dorso-da-mao', 'mao', 'prata', aneis([[511, 8.5, 33, 8, F + 13.5, -3], [531, 14, 33.5, 13, F + 19, -2], [baseDaMao - 1.5, 9, 22, 9, F + 14, 0]].map(voltaRedonda(6))));
  DEDOS.forEach((d, i) => um(`dedo-${i + 1}`, 'mao', 'prata', dedo(F, d)));
  /* o polegar nasce de um volume largo na palma e dobra uma vez */
  um('polegar', 'mao', 'prata', barra([[F + 11, 548, 14], [F + 12, 524, 34], [F + 11, 503, 45], [F + 7.5, 476, 52]], [[10, 9], [11.5, 10.5], [8, 8], [5, 5]], [1, 0, 0]));

  return doisLados(esquerdo);
}
