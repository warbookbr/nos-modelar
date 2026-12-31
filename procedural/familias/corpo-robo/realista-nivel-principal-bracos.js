/* realista-nivel-principal-bracos.js — os braços e as mãos do nível principal, em até 6.100 triângulos nos dois lados. Peças próprias sobre as medidas e as seções do realista: ombro em
   garfo com os discos, braço, cotovelo com o cabo, antebraço com o painel dos conectores, punho e, em `realista-nivel-principal-bracos-mao.js`, a mão. Saem os parafusos, as presilhas
   e os rebaixos, que viram painéis escuros rentes. Contrato em `realista-nivel-principal.js`. Milímetro, lado esquerdo e o espelho. */
import { densas, pele } from './realista-bracos-pele.js';
import { faixa } from './carcaca-solidos.js';
import { gola, maoEsquerda } from './realista-nivel-principal-bracos-mao.js';
import { aneis, cilindro, contorno, juntar, prisma, tubo, voltaRedonda } from './realista-nivel-perto-formas.js';
import { doisLados } from './realista-partes.js';
import { circulo } from './realista-solidos.js';

const rad = (g) => (g * Math.PI) / 180;

/* o sólido de revolução dos pares `[raio, posição]` no eixo `e` em torno de `c`, com o sentido `s` */
const roda = (c, e, s, perfil, n, { vinco = 50, tampas = [false, true] } = {}) => aneis(perfil.map(([r, h]) => Array.from({ length: n }, (_, i) => {
  const t = (2 * Math.PI * (i + 0.5)) / n, q = [...c];
  q[e] += s * h; q[(e + 1) % 3] += r * Math.cos(t); q[(e + 2) % 3] += r * Math.sin(t);
  return q;
})), { vinco: Math.max(vinco, 372 / n), tampas });

export function bracos(f, a) {
  const { p, folga: g, motores } = a, xo = p.ladoDoOmbro;
  const inclinar = motores['ombro-inclinar.E'], abrir = motores['ombro-abrir.E'], giro = motores['braco.E'], cotovelo = motores['antebraco.E'], punho = motores['mao.E'];
  const esquerdo = [];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });

  /* ---- ombro */
  const doTronco = inclinar.centro[0] + inclinar.espessura / 2, face = abrir.centro[0] - abrir.diametro / 2;
  um('flange-do-ombro', 'ombro-inclinar', 'usinado', juntar(
    cilindro([0, p.ombro, 0], 0, 33, doTronco + 1.5, doTronco + 4, 8, { tampas: [true, false] }),
    prisma(0, circulo([p.ombro, 0], 40, 6).map(([y, z]) => [Math.max(p.ombro - 38.8, y), Math.max(-31.2, Math.min(31.2, z))]), doTronco + 3.1, face + 0.4, { chanfro: 1.8, lados: [1] }),
  ));

  const R = abrir.diametro / 2 + g, meiaZ = abrir.espessura / 2 + g, fora = R + 8, meia = meiaZ + 9;
  um('ponte-do-ombro', 'ombro-abrir', 'prata', aneis(Array.from({ length: 6 }, (_, i) => {
    const t = rad(-78 + (186 * i) / 5), no = (r, z) => [xo + r * Math.cos(t), p.ombro + r * Math.sin(t), z];
    return [no(R, -meia), no(fora - 11, -meia), no(fora - 3.4, -meia + 3.6), no(fora, -meia + 12), no(fora, meia - 12), no(fora - 3.4, meia - 3.6), no(fora - 11, meia), no(R, meia)];
  }), { vinco: 50 }));
  const dentro = face - 0.4, baixo = giro.centro[1] + 3;
  const lado = contorno([...circulo([xo, p.ombro], fora, 12).map(([x, y]) => [Math.max(dentro, x), y]), [xo - 31, baixo + 9], [xo - 18, baixo - 3], [xo + 19, baixo - 3], [xo + 33, baixo + 9]]);
  const recuado = (entra, z) => lado.map(([x, y]) => { const dx = x - xo, dy = y - p.ombro, l = Math.hypot(dx, dy); return [x < dentro + 1e-6 ? x : x - (dx / l) * entra, y - (dy / l) * entra, z]; });
  um('faces-do-ombro', 'ombro-abrir', 'prata', juntar([-1, 1].map((s) => aneis([[meiaZ, 0], [meia - 4.5, 0.7], [meia, 6.5]].map(([z, entra]) => recuado(entra, s * z)), { vinco: 55, tampas: [false, true] }))));

  /* a tampa: o disco com o miolo saliente, a gaxeta escura em volta e a trava atravessada */
  for (const s of [-1, 1]) {
    const L = s < 0 ? 'atras' : 'frente', c = [xo, p.ombro, s * meia];
    um(`gaxeta-da-tampa-${L}`, 'ombro-abrir', 'borracha', roda(c, 2, s, [[33.2, -1], [32.6, 1.1]], 12));
    um(`anel-da-tampa-${L}`, 'ombro-abrir', 'usinado', roda(c, 2, s, [[30.4, 0.4], [29.2, 2.8], [19.5, 2.8], [17.6, 5.4]], 12, { vinco: 40 }));
    um(`trava-da-tampa-${L}`, 'ombro-abrir', 'preto', prisma(2, contorno([...circulo([xo - 8, p.ombro - 8], 2.6, 4), ...circulo([xo + 8, p.ombro + 8], 2.6, 4)]), Math.min(s * (meia + 4), s * (meia + 6.2)), Math.max(s * (meia + 4), s * (meia + 6.2)), { tampas: [s < 0, s > 0] }));
  }

  const base = giro.centro[1] - giro.espessura / 2;
  um('colar-do-braco', 'ombro-abrir', 'prata', aneis([[base + 3.5, 34.8, 35.3, 34.8, xo], [giro.centro[1], 37, 38, 37, xo], [giro.centro[1] + 13.6, 36, 38, 36, xo]].map(voltaRedonda(12)), { vinco: 50 }));

  /* ---- braço */
  const topo = base - g;
  const doBraco = [[p.cotovelo + 8, 19, 20, 19, xo, -3], [p.cotovelo + 56, 23, 25, 21.5, xo, -3.5], [topo - 36, 33.5, 37, 31, xo + 1.5, 1], [topo, 30.5, 32.5, 30, xo, 0]];
  um('braco', 'braco', 'prata', aneis(doBraco.map(voltaRedonda(14)), { vinco: 50, tampas: [true, false] }));
  um('gola-do-braco', 'braco', 'borracha', gola(xo, topo, giro.diametro / 2, 10));
  const chapado = (secoes) => secoes.map(([h, A, B, r, ca, cb = 0]) => ({ h, a: A, b: B, r, ca, cb }));
  /* o painel escuro que faz de rebaixo: os próprios pontos da casca, das colunas `de` a `ate` da volta de 14, saindo 0,7 mm, para nenhuma faceta o furar */
  const painel = (secoes, de, ate, h0, h1) => {
    const lista = secoes.map(voltaRedonda(14));
    const na = (h, k, fora) => {
      let i = 1; while (i < lista.length - 1 && lista[i][k][1] < h) i += 1;
      const [q, s] = [lista[i - 1][k], lista[i][k]], t = (h - q[1]) / (s[1] - q[1]), v = q.map((x, e) => x + (s[e] - x) * t);
      const c = [secoes[i - 1][4] + (secoes[i][4] - secoes[i - 1][4]) * t, secoes[i - 1][5] + (secoes[i][5] - secoes[i - 1][5]) * t], d = Math.hypot(v[0] - c[0], v[2] - c[1]);
      return [v[0] + ((v[0] - c[0]) / d) * fora, v[1], v[2] + ((v[2] - c[1]) / d) * fora];
    };
    const alturas = [h0, ...secoes.map((q) => q[0]).filter((h) => h > h0 + 6 && h < h1 - 6), h1];
    const folha = (fora) => alturas.map((h, i) => Array.from({ length: ate - de + 1 }, (_, j) => na(h + (j > 0 && j < ate - de ? 0 : i === 0 ? 4 : i === alturas.length - 1 ? -4 : 0), de + j, fora)));
    const frente = folha(0.7), tras = folha(-2.5);
    return faixa(frente, tras, 50);
  };
  um('rebaixo-do-braco', 'braco', 'preto', painel(doBraco, 1, 3, p.cotovelo + 50, p.cotovelo + 102));

  /* o cubo do cotovelo, do lado de dentro, e o cabo com um conector em cada ponta */
  const dentroDoCotovelo = cotovelo.centro[0] - cotovelo.espessura / 2;
  um('cubo-do-cotovelo', 'braco', 'usinado', roda([dentroDoCotovelo, p.cotovelo, 0], 0, -1, [[19.5, -1], [19, 2.6], [9, 3.8]], 9));
  const saida = pele(chapado(doBraco))(0.68, p.cotovelo + 84, 0).p, alto = [Math.max(152.8 - 180 + xo, saida[0] - 1), p.cotovelo + 76, saida[2] - 1], plugue = [dentroDoCotovelo - 4.8, p.cotovelo + 1, -10.5];
  um('cabo-do-cotovelo', 'braco', 'borracha', tubo([alto, [alto[0], p.cotovelo + 56, -30], [dentroDoCotovelo - 5.6, p.cotovelo + 32, -31], [dentroDoCotovelo - 5.4, p.cotovelo + 11, -19], plugue], 4.6, 4));
  um('conector-do-cubo', 'braco', 'preto', tubo([[plugue[0], plugue[1] - 3, plugue[2] + 5.2], [plugue[0], plugue[1] + 2, plugue[2] - 3.4]], 6.6, 6, [true, true]));
  um('conector-do-braco', 'braco', 'preto', tubo([[alto[0] + 1.5, alto[1] + 9, alto[2]], [alto[0], alto[1] - 4, alto[2]]], 6.8, 6, [true, true]));

  /* ---- a face de fora do cotovelo, que leva o antebraço */
  const porFora = cotovelo.centro[0] + cotovelo.espessura / 2 + g;
  const capsula = [[-58, 3, 13], [-36, 5.8, 26], [2, 7, 31.3], [31, 4, 13]].map(([h, m, largo]) => [p.cotovelo + h, m, largo, m, porFora + m, 0]);
  um('face-do-cotovelo', 'antebraco', 'prata', aneis(capsula.map(voltaRedonda(8)), { vinco: 55 }));
  um('aro-do-cotovelo', 'antebraco', 'usinado', roda([porFora + 13.4, p.cotovelo, 0], 0, 1, [[23, -1.8], [21.8, 2], [10, 2.2], [9.6, 4.2]], 11));

  /* ---- antebraço */
  const anel = p.cotovelo - cotovelo.diametro / 2 - g - 3;
  um('anel-do-antebraco', 'antebraco', 'preto', roda([xo, anel, 0], 1, 1, [[31, -28], [31, 0]], 10, { tampas: [true, true] }));
  um('berco-do-cotovelo', 'antebraco', 'prata', aneis([-26, 0, 26].map((z) => {
    const y = p.cotovelo - Math.sqrt(36 ** 2 - z ** 2), w = 24.5 * Math.sqrt(1 - (z / 34) ** 2), x = xo + 3;
    return [[x - w * 0.9, anel - 1.5, z * 0.93], [x + w * 0.9, anel - 1.5, z * 0.93], [x + w, y - 3, z], [x + w * 0.85, y, z], [x - w * 0.85, y, z], [x - w, y - 3, z]];
  }), { vinco: 50 }));
  const altoDoPunho = punho.centro[1] + punho.espessura / 2, cima = anel - 27;
  const doAntebraco = [[altoDoPunho + 2, 21.5, 21.5, 21, xo, 0], [altoDoPunho + 30, 23, 24, 21, xo, 0], [cima - 54, 28.8, 31.5, 25, xo + 1.2, 1], [cima - 24, 30.6, 34, 28, xo + 1.2, 1], [cima, 29, 30, 28, xo, 0]];
  const pelaCasca = densas(chapado(doAntebraco)).filter((_, i) => i === 0 || i === 3 || i === 6 || i === 8).map((q) => [q.h, q.a, q.b, q.r, q.ca, q.cb]);
  um('antebraco', 'antebraco', 'prata', aneis(pelaCasca.map(voltaRedonda(14)), { vinco: 50, tampas: [false, true] }));
  /* o painel dos conectores, rente à casca, com os dois cabos e as pontas de metal */
  const sa = pele(chapado(doAntebraco)), h0 = altoDoPunho + 30, h1 = altoDoPunho + 100;
  um('fundo-do-vao', 'antebraco', 'preto', painel(pelaCasca, 0, 3, h0, h1));
  for (const [i, u] of [[1, 0.105], [2, 0.175]]) {
    const em = (h, d) => sa(u, h, d).p;
    um(`cabo-${i}`, 'antebraco', 'borracha', tubo([em(h0 + 24, -0.2), em(h0 + 42, 0.3), em(h1 - 3, -3.6)], 2.8, 5, [true, true]));
    um(`conector-${i}`, 'antebraco', 'usinado', tubo([em(h0 + 9, -0.5), em(h0 + 26, -0.3)], 3.4, 5, [true, true]));
  }
  um('manga-do-punho', 'antebraco', 'usinado', cilindro([xo, 0, 0], 1, 25, punho.centro[1] - 10.5, punho.centro[1] + 6.5, 12, { chanfro: 2.2, lado: 1 }));
  um('aro-do-punho', 'antebraco', 'usinado', roda([xo, altoDoPunho + 0.5, 0], 1, 1, [[23.4, -2.5], [22.6, 2.5]], 9, { tampas: [true, true] }));

  maoEsquerda(a, um);
  return doisLados(esquerdo);
}
