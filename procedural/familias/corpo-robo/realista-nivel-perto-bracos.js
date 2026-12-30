/* realista-nivel-perto-bracos.js — os braços e as mãos do nível de computador: ombro em garfo com os discos, braço, cotovelo, antebraço e a mão de um osso só, com os quatro dedos num volume curvado e o polegar separado. A pose dos dedos sai das caixas do pegar e do medir. Milímetro, lado esquerdo e o espelho. */
import { aneis, cilindro, contorno, juntar, prisma, tubo, voltaRedonda } from './realista-nivel-perto-formas.js';
import { doisLados } from './realista-partes.js';
import { circulo } from './realista-solidos.js';

const rad = (g) => (g * Math.PI) / 180;

/* o caminho dos dedos no plano (x relativo à face da palma, y) em quatro alturas do leque, do mínimo (z -35) ao indicador (z 30): o indicador quase reto, porque a
 * caixa do pegar passa por dentro dele, e o mínimo curvado. Nenhum desce de 470, o topo do medidor. */
export const DEDOS = Object.freeze([
  { z: -35, pontos: [[10.5, 514], [9.5, 494], [3, 482], [-6.5, 478.5]] },
  { z: -15, pontos: [[10.5, 514], [10, 494], [4.5, 481], [-3, 478]] },
  { z: 6, pontos: [[10.5, 514], [10, 494], [7, 481], [2, 477.5]] },
  { z: 30, pontos: [[10.5, 514], [9.5, 495], [8.5, 483], [7.5, 477.5]] },
]);
const MEIA = [8.5, 8, 7, 4.8];

function dedos(face, estacoes) {
  /* a seção atravessada: o dorso com três sulcos entre os dedos e a palma lisa */
  const zs = [-35, -27, -17.5, -8, 4, 13, 22, 30], sulco = new Set([-17.5, 4, 22]);
  const emZ = (z, k) => {
    let i = 1; while (i < DEDOS.length - 1 && DEDOS[i].z < z) i += 1;
    const [a, b] = [DEDOS[i - 1], DEDOS[i]], t = Math.max(0, Math.min(1, (z - a.z) / (b.z - a.z)));
    return [0, 1].map((e) => a.pontos[k][e] + (b.pontos[k][e] - a.pontos[k][e]) * t);
  };
  const anel = (k) => {
    const no = (z, lado, meia) => {
      const [x, y] = emZ(z, k), [x0, y0] = emZ(z, Math.max(0, k - 1)), [x1, y1] = emZ(z, Math.min(3, k + 1)), l = Math.hypot(x1 - x0, y1 - y0) || 1;
      return [face + x - ((y1 - y0) / l) * lado * meia, y + ((x1 - x0) / l) * lado * meia, z];
    };
    return [...zs.map((z) => no(z, 1, MEIA[k] * (sulco.has(z) ? 0.4 : z === -35 || z === 30 ? 0.6 : 1))), no(30, -1, MEIA[k] * 0.6), no(-35, -1, MEIA[k] * 0.6)];
  };
  return aneis(estacoes.map(anel), { vinco: 50 });
}

export function bracos(f, a) {
  const { p, folga: g, motores, mao } = a, xo = p.ladoDoOmbro;
  const inclinar = motores['ombro-inclinar.E'], abrir = motores['ombro-abrir.E'], giro = motores['braco.E'], cotovelo = motores['antebraco.E'], punho = motores['mao.E'];
  const esquerdo = [];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });

  /* ---- ombro: o flange que vem do tronco, o garfo sobre o motor de abrir e os discos */
  const doTronco = inclinar.centro[0] + inclinar.espessura / 2, face = abrir.centro[0] - abrir.diametro / 2;
  um('flange-do-ombro', 'ombro-inclinar', 'prata', prisma(0, circulo([p.ombro, 0], 40, 6).map(([y, z]) => [Math.max(p.ombro - 36, y), Math.max(-31.2, Math.min(31.2, z))]), doTronco + 1.5, face + 1.6));
  const R = abrir.diametro / 2 + g, meiaZ = abrir.espessura / 2 + g, fora = R + 8, meia = meiaZ + 9;
  um('ponte-do-ombro', 'ombro-abrir', 'prata', aneis(Array.from({ length: 5 }, (_, i) => {
    const t = rad(-67.5 + 45 * i), no = (r, z) => [xo + r * Math.cos(t), p.ombro + r * Math.sin(t), z];
    return [no(R, -meia), no(fora - 6, -meia), no(fora, -meia + 9), no(fora, meia - 9), no(fora - 6, meia), no(R, meia)];
  }), { vinco: 50 }));
  const dentro = face - 0.4, baixo = giro.centro[1] + 3;
  const lado = contorno([...circulo([xo, p.ombro], fora - 0.5, 8).map(([x, y]) => [Math.max(dentro, x), y]), [xo - 26, baixo + 2], [xo + 26, baixo + 2]]);
  um('faces-do-ombro', 'ombro-abrir', 'prata', juntar([-1, 1].map((s) => prisma(2, lado, Math.min(s * meiaZ, s * meia), Math.max(s * meiaZ, s * meia)))));
  const disco = (nome, material, raio, h0, h1, n, lados_ = [1], q = {}) => um(nome, 'ombro-abrir', material, juntar(lados_.map((s) => cilindro([xo, p.ombro, 0], 2, raio, Math.min(s * (meia + h0), s * (meia + h1)), Math.max(s * (meia + h0), s * (meia + h1)), n, { lado: s, ...q }))));
  disco('gaxeta-da-tampa', 'preto', 30.5, -1, 1.6, 8);
  disco('anel-da-tampa', 'prata', 27, 0, 3.6, 8, [-1, 1]);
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
  um('aro-do-cotovelo', 'antebraco', 'preto', cilindro([porFora + 13, p.cotovelo, 0], 0, 23, porFora + 11, porFora + 14.8, 8));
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
  um('dedos', 'mao', 'prata', dedos(F, [0, 1, 3]));
  um('polegar', 'mao', 'prata', tubo([[F + 12, 536, 23], [F + 11, 505, 43], [F + 7.5, 474, 52]], [11, 9.5, 5.5], 5, [true, true]));

  return doisLados(esquerdo);
}
