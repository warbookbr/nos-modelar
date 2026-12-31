/* realista-bracos-ombro.js — o ombro do nível realista: a carcaça em garfo sobre o motor de abrir, com as duas faces, a ponte por fora e por cima, a tampa parafusada com o eixo à vista na
   frente e atrás, a portinhola e o colar sobre o motor de girar. O flange que vem do tronco é desenhado em `realista-bracos.js`. Milímetro, lado esquerdo. */
import { casca, faixa, prisma } from './carcaca-solidos.js';
import { naPele, parafuso, pele } from './realista-bracos-pele.js';
import { casco, circulo, concha, juntar, revolucao } from './realista-solidos.js';

const rad = (g) => (g * Math.PI) / 180;

export function ombro(a, um) {
  const { p, folga: g, motores } = a, xo = p.ladoDoOmbro;
  const abrir = motores['ombro-abrir.E'], giro = motores['braco.E'], face = abrir.centro[0] - abrir.diametro / 2;

  /* o garfo: as duas faces sobre o motor de abrir e a ponte por fora e por cima, com o mesmo raio de borda, num volume contínuo */
  const R = abrir.diametro / 2 + g, meiaZ = abrir.espessura / 2 + g, fora = R + 8, B = 12, meia = meiaZ + 9;
  const arco = (raio, z) => Array.from({ length: 13 }, (_, i) => { const t = rad(-78 + (186 * i) / 12); return [xo + raio * Math.cos(t), p.ombro + raio * Math.sin(t), z]; });
  const borda = [0, 1, 2, 3].map((i) => { const t = rad(30 * i); return { z: meia - B * (1 - Math.sin(t)), r: fora - B * (1 - Math.cos(t)) }; });
  const secoes = [...borda.slice().reverse().map((q) => ({ z: -q.z, r: q.r })), ...borda];
  um('ponte-do-ombro', 'ombro-abrir', 'prata', faixa(secoes.map((q) => arco(q.r - 0.15, q.z)), secoes.map((q) => arco(R, q.z)), 50));
  const dentro = face - 0.4, baixo = giro.centro[1] + 3;
  const contorno = casco([...circulo([xo, p.ombro], fora, 28).map(([x, y]) => [Math.max(dentro, x), y]), [xo - 31, baixo + 9], [xo - 18, baixo - 3], [xo + 19, baixo - 3], [xo + 33, baixo + 9]]);
  um('faces-do-ombro', 'ombro-abrir', 'prata', juntar([-1, 1].map((s) => casca([[meiaZ, 0], [meia - 7, 0.6], [meia - 2.6, 3.6], [meia, 8.5]].map(([z, entra]) => contorno.map(([x, y]) => { const dx = x - xo, dy = y - p.ombro, l = Math.hypot(dx, dy); return [x < dentro + 1e-6 ? x : x - (dx / l) * entra, y - (dy / l) * entra, s * z]; })), 50))));
  const naPonte = (t, z, d) => [xo + (fora + d) * Math.cos(rad(t)), p.ombro + (fora + d) * Math.sin(rad(t)), z];
  const porta = (d) => [-19, -16, 16, 19].map((z) => [-24, -12, 0, 12, 24].map((t) => naPonte(t, z, Math.abs(z) > 17 ? d - 0.8 : d)));
  um('portinhola-do-ombro', 'ombro-abrir', 'prata', faixa(porta(1.2), porta(-1.5), 50));
  um('parafusos-da-portinhola', 'ombro-abrir', 'preto', juntar([-18, 18].flatMap((t) => [-12, 12].map((z) => parafuso(naPonte(t, z, 1.2), [Math.cos(rad(t)), Math.sin(rad(t)), 0], 1.9)))));

  /* a tampa: o flange com a coroa de parafusos, a gaxeta e a tampa do motor de doze lados com a trava atravessada */
  for (const s of [-1, 1]) {
    const L = s < 0 ? 'atras' : 'frente', em = (h) => [xo, p.ombro, s * (meia + h)];
    um(`anel-da-tampa-${L}`, 'ombro-abrir', 'usinado', revolucao([[32, -3], [32, 0.8], [30.4, 2.4]], { centro: em(0), eixo: [0, 0, s], n: 28 }));
    um(`coroa-da-tampa-${L}`, 'ombro-abrir', 'preto', juntar(Array.from({ length: 6 }, (_, i) => {
      const t = (2 * Math.PI * i) / 6 + Math.PI / 6;
      return parafuso([xo + 26.5 * Math.cos(t), p.ombro + 26.5 * Math.sin(t), s * (meia + 2.4)], [0, 0, s], 2.6);
    })));
    um(`gaxeta-da-tampa-${L}`, 'ombro-abrir', 'borracha', revolucao([[21.5, 0], [21.5, 2.5], [20.8, 3]], { centro: em(0), eixo: [0, 0, s], n: 22 }));
    um(`miolo-da-tampa-${L}`, 'ombro-abrir', 'usinado', revolucao([[19, 0], [19, 3.6], [16.5, 5.2], [9, 5.2], [8, 3.8]], { centro: em(0), eixo: [0, 0, s], n: 12, vinco: 25 }));
    um(`trava-da-tampa-${L}`, 'ombro-abrir', 'preto', prisma(2, casco([...circulo([xo - 8, p.ombro - 8], 2.4, 6), ...circulo([xo + 8, p.ombro + 8], 2.4, 6)]), s * (meia + 2), s * (meia + 4.8)));
  }

  /* o colar sobre o motor de girar, que deixa uma faixa preta à vista embaixo */
  const base = giro.centro[1] - giro.espessura / 2;
  const colar = [{ h: base + 3.5, a: 34, b: 34.5, r: 34, ca: xo }, { h: giro.centro[1], a: 37, b: 38, r: 37, ca: xo }, { h: giro.centro[1] + 13.6, a: 36, b: 38, r: 36, ca: xo }];
  um('colar-do-braco', 'ombro-abrir', 'prata', concha({ secoes: colar, borda: 3, lados: 20, passos: 1 }));
  const sc = pele(colar);
  um('parafusos-do-colar', 'ombro-abrir', 'preto', juntar([0, 0.17, 0.33, 0.5, 0.67, 0.83].map((u) => naPele(sc, u, base + 10, 0.1, 2))));
}
