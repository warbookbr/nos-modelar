/* realista-bracos-ombro.js — o ombro do nível realista: a calota de revolução em volta do eixo do motor de abrir, oca, que desce afinando até o colar do motor de girar, com a coroa usinada
   só na face da frente. A faixa em arco cobre a borda do motor e deixa o lado de dentro aberto para o flange do tronco; as duas bochechas fecham as faces dele. Milímetro, lado esquerdo. */
import { faixa, solido } from './carcaca-solidos.js';
import { naPele, parafuso, pele } from './realista-bracos-pele.js';
import { concha, juntar, revolucao } from './realista-solidos.js';

const rad = (g) => (g * Math.PI) / 180;
/* o perfil de fora da calota, `[raio, z]`, do meio da faixa até a beira da bochecha, e o da face de fora de cada bochecha: a da frente tem o canal da coroa, a de trás é cúpula lisa */
const LOMBO = [[48, 0], [47.2, 12], [45, 24], [43, 30], [40.6, 34.2]];
const BEIRA = [[40.6, 34.2], [38.8, 37.8], [36, 40.8], [32, 43]];
const FRENTE = [...BEIRA, [28.6, 44.2], [27.2, 44.2], [27, 41.6], [16.4, 41.6], [16.2, 44.8], [9, 46.2], [0.01, 46.6]];
const ATRAS = [...BEIRA, [26, 44.6], [17, 46.2], [9, 46.9], [0.01, 47.2]];
const DENTRO = 38.6, FUNDO = 33.6;

export function ombro(a, um) {
  const { p, folga: g, motores } = a, xo = p.ladoDoOmbro, y0 = p.ombro;
  const abrir = motores['ombro-abrir.E'], giro = motores['braco.E'], face = abrir.centro[0] - abrir.diametro / 2;
  /* o recorte do lado de dentro: curvo, para abraçar o flange que vem do tronco */
  const corte = (dy) => face - 0.3 + 0.0034 * dy * dy;

  /* a faixa: arco em volta do eixo de abrir, do pé (no colar) até passar do topo */
  const zs = [-34.2, -30, -20, 0, 20, 30, 34.2], n = 14;
  const raio = (z) => { const az = Math.abs(z); let i = 1; while (i < LOMBO.length - 1 && LOMBO[i][1] < az) i += 1; const [r0, z0] = LOMBO[i - 1], [r1, z1] = LOMBO[i]; return r0 + ((r1 - r0) * (az - z0)) / (z1 - z0); };
  const arco = (z, r) => Array.from({ length: n + 1 }, (_, i) => {
    const t = rad(-84 + (194 * i) / n), ponta = i === 0 || i === n ? Math.min(2.4, (r - DENTRO) * 0.4) : 0;
    return [xo + (r - ponta) * Math.cos(t), y0 + (r - ponta) * Math.sin(t), z];
  });
  um('calota-do-ombro', 'ombro-abrir', 'prata', faixa(zs.map((z) => arco(z, raio(z))), zs.map((z) => arco(z, DENTRO)), 50));

  /* as bochechas: o perfil girado em volta do eixo, com o que passa do recorte encostado nele */
  const bochecha = (perfil, s) => {
    const q = revolucao([[0.01, FUNDO], [DENTRO, FUNDO], ...perfil], { centro: [xo, y0, 0], eixo: [0, 0, s], n: 22, vinco: 50 });
    /* do lado de dentro, embaixo, a beira desce em bico até o colar, e não sobra canto por onde se veja através */
    const desce = ([x, y, z]) => {
      const dx = x - xo, dy = y - y0, l = Math.hypot(dx, dy), t = Math.max(0, Math.min(1, (l - 28) / 12));
      const f = dx < 0 && dy < 0 ? 1 + 0.18 * t * Math.sin(2 * Math.atan2(dy, dx)) : 1;
      return [Math.max(xo + dx * f, corte(dy * f)), y0 + dy * f, z];
    };
    return solido(q.vertices.map(desce), q.faces, 50);
  };
  um('bochecha-da-frente', 'ombro-abrir', 'prata', bochecha(FRENTE, 1));
  um('bochecha-de-tras', 'ombro-abrir', 'prata', bochecha(ATRAS, -1));
  um('coroa-do-ombro', 'ombro-abrir', 'usinado', revolucao([[17.2, -2.6], [26.2, -2.6], [26.2, 1.2], [25, 2.2], [18.4, 2.2], [17.2, 1.2]], { centro: [xo, y0, 43.6], eixo: [0, 0, 1], n: 24, anel: true }));
  um('parafusos-da-coroa', 'ombro-abrir', 'preto', juntar(Array.from({ length: 6 }, (_, i) => {
    const t = (2 * Math.PI * i) / 6 + Math.PI / 6;
    return parafuso([xo + 21.7 * Math.cos(t), y0 + 21.7 * Math.sin(t), 45.6], [0, 0, 1], 2.3);
  })));

  /* o colar sobre o motor de girar, que sobe até entrar na calota e deixa uma faixa preta à vista embaixo */
  const base = giro.centro[1] - giro.espessura / 2;
  const colar = [
    { h: base + 3.5, a: 33.8, b: 34.6, r: 34, ca: xo }, { h: base + 14, a: 36, b: 37.8, r: 34, ca: xo + 0.5 }, { h: giro.centro[1] + 4, a: 37.2, b: 39.8, r: 32, ca: xo + 1 },
    { h: y0 - 42.5, a: 36.5, b: 40, r: 30, ca: xo + 1.5 }, { h: y0 - 38.6, a: 31, b: 39, r: 24, ca: xo + 2 }];
  um('colar-do-braco', 'ombro-abrir', 'prata', concha({ secoes: colar, borda: 2.4, lados: 22, passos: 2 }));
  const sc = pele(colar);
  um('parafusos-do-colar', 'ombro-abrir', 'preto', juntar([0.05, 0.45, 0.55].map((u) => naPele(sc, u, base + 8, 0.1, 1.9))));
}
