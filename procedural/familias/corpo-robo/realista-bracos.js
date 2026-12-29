/* realista-bracos.js — a parte dos braços do nível realista: o ombro em garfo sobre o flange, o braço com janela e cabo no cotovelo, o antebraço cônico com o anel preto e a mão de
   palma de borracha, dorso prateado e dedos em forquilha (duas faces no osso de cima, uma lingueta no de baixo).
   Contrato: `bracos(ficha, arranjo)` devolve `{ nome, osso, material, vertices, faces, normais }` dos ossos de `arranjo.volumes.bracos`, dos dois lados. A palma se chama `mao.E` e
   `mao.D` e tem a face de dentro plana em `arranjo.mao.face`, que é o que as medidas do pegar leem. */
import { cruz, soma, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { casca, faixa, secao } from './carcaca-solidos.js';
import { doisLados } from './realista-partes.js';
import { BORDA, LINHA, aro, cabo, casco, chapa, cilindro, circulo, concha, curva, juntar, noRetangulo, parafuso as cabeca, rente, revolucao } from './realista-solidos.js';

const parafuso = (centro, eixo, raio = 2.6) => cabeca({ centro, eixo, raio });
const fita = (centro, eixo, raio, dentro, meia) => aro({ centro, eixo, raio, dentro, largura: 2 * meia, borda: meia * 0.6 });
const disco = (centro, eixo, raio) => rente({ centro, eixo, raio });

/* ---------------- placa que acompanha uma concha de eixo y ---------------- */

/* o ponto da concha na fração `u` da volta e na altura `h`, afastado `d` para fora */
function pele(secoes) {
  const chaves = ['h', 'a', 'b', 'r', 'ca', 'cb'], denso = curva(secoes.map((s) => chaves.map((k) => s[k] ?? 0)), 3);
  return (u, h, d) => {
    let i = 1; while (i < denso.length - 1 && denso[i][0] < h) i += 1;
    const [p, q] = [denso[i - 1], denso[i]], t = Math.max(0, Math.min(1, (h - p[0]) / (q[0] - p[0] || 1)));
    const [, a, b, r, ca, cb] = p.map((v, e) => v + (q[e] - v) * t), [pt, n] = noRetangulo(b, a, r, u);
    return { p: [ca + pt[1] + n[1] * d, h, cb + pt[0] + n[0] * d], n: [n[1], 0, n[0]] };
  };
}
/* um anel a mais no meio de cada trecho, pela mesma curva: a concha sai lisa com poucos anéis */
const densas = (secoes) => curva(secoes.map((s) => ['h', 'a', 'b', 'r', 'ca', 'cb'].map((k) => s[k] ?? 0)), 2).map(([h, a, b, r, ca, cb]) => ({ h, a, b, r, ca, cb }));
/* a placa de pontas redondas: `u` e `du` em fração da volta, de `h0` a `h1`, saindo `alto` da pele */
function placa(sup, { u, du, h0, h1, alto = 1.2, redondo = 0.45, n = 4, k = 5 }) {
  const frente = [], tras = [];
  for (let i = 0; i <= k; i += 1) {
    /* mais anéis perto das pontas */
    const c = -Math.cos((Math.PI * i) / k), h = (h0 + h1) / 2 + (c * (h1 - h0)) / 2, largo = du * (1 - redondo + redondo * Math.sqrt(Math.max(0, 1 - c ** 4)));
    const us = Array.from({ length: n + 1 }, (_, j) => u - largo / 2 + (largo * j) / n), ponta = i === 0 || i === k;
    frente.push(us.map((v, j) => sup(v, h, ponta || j === 0 || j === n ? alto * 0.25 : alto).p));
    tras.push(us.map((v) => sup(v, h, -2.2).p));
  }
  return faixa(frente, tras, 45);
}
const naPele = (sup, u, h, alto, raio) => { const { p, n } = sup(u, h, alto); return parafuso(p, n, raio); };

/* ---------------- dedos ---------------- */

/* o referencial de um dedo: `n` para o dorso, `d` ao longo, `w` o eixo da dobra */
function doDedo(raiz, direcao) {
  const d = unitario(direcao), w = unitario(cruz(d, [-1, 0, 0])), n = cruz(d, w);
  return { n, d, w, em: (a, t, c) => [0, 1, 2].map((e) => raiz[e] + n[e] * a + d[e] * t + w[e] * c) };
}
const OITO = secao(8, 3), SEIS = secao(6, 3);
/* a casca ao longo do dedo: estações `[t, meia altura, meia largura, desvio para o dorso]` */
const gomo = (F, estacoes, lados = OITO) => casca(estacoes.map(([t, hn, hw, a = 0]) => lados.map(([x, z]) => F.em(a + x * hn, t, z * hw))), 50);
/* a lingueta ou a face da forquilha: redonda no eixo (t = `no`), indo até `ate`, entre `w0` e `w1` */
function orelha(F, no, ate, raio, w0, w1) {
  const s = Math.sign(ate - no), pontos = [[raio, ate], ...Array.from({ length: 4 }, (_, i) => { const g = (Math.PI * i) / 3; return [raio * Math.cos(g), no - s * raio * Math.sin(g)]; }), [-raio, ate]];
  return casca([w0, w1].map((c) => pontos.map(([a, t]) => F.em(a, t, c))), 35);
}
/* as duas faces da forquilha no eixo em `no`, vindas de `ate`, e os pinos delas */
const forquilha = (F, no, ate) => ({
  faces: juntar([-1, 1].map((s) => orelha(F, no, ate, 4.5, s * 5, s * 6.5))),
  pinos: juntar([-1, 1].map((s) => cabeca({ centro: F.em(0, no, s * 6.5), eixo: vezes(F.w, s), raio: 2.6, n: 5 }))),
});

function dedo(d, um) {
  let anda = 0;
  d.falanges.forEach((c, i) => {
    const nome = `${d.nome}-${i + 1}`, ultima = i === d.falanges.length - 1, hn = d.secao[0] / 2 - i * 0.3, hw = d.secao[1] / 2 + 0.2 - i * 0.3;
    const F = doDedo(d.raiz.map((v, e) => v + d.direcao[e] * anda), d.direcao), fim = ultima ? c - 0.5 : c - 5.3;
    const estacoes = ultima
      ? [[5.8, hn * 0.74, hw * 0.62], [7.4, hn * 0.96, hw * 0.96], [fim - 6, hn * 0.86, hw * 0.88], [fim - 0.6, hn * 0.36, hw * 0.4, -0.7]]
      : [[5.8, hn * 0.74, hw * 0.62], [7.2, hn, hw], [fim - 1.8, hn * 0.94, hw * 0.96], [fim, hn * 0.66, hw * 0.7]];
    um(nome, nome, 'preto', gomo(F, estacoes));
    /* a lingueta preta que entra na forquilha: o vão da junta lê como junta, e não como furo */
    um(`${nome}-lingueta`, nome, 'preto', orelha(F, 0, 6.6, 3.6, -3.4, 3.4));
    /* a almofada do lado da palma; na última falange, ela cobre a ponta */
    if (ultima || (!i && d.nome !== 'polegar')) um(`${nome}-almofada`, nome, 'borracha', ultima
      ? gomo(F, [[8.5, 1.4, hw * 0.7, -hn * 0.72], [fim - 7, 2.6, hw * 0.92, -hn * 0.55], [fim - 2, hn * 0.7, hw * 0.84, -0.9], [fim + 0.4, hn * 0.36, hw * 0.46, -0.8]])
      : gomo(F, [[9, 0.8, hw * 0.6, -hn + 0.2], [10.5, 1.5, hw * 0.8, -hn + 0.4], [fim - 1.2, 0.9, hw * 0.65, -hn + 0.6]], SEIS));
    const meia = d.nome === 'polegar' ? 5 : 6.4;
    if (!i) um(`${nome}-eixo`, nome, 'preto', revolucao([[4.4, -meia], [4.4, meia]], { centro: F.em(0, 0, 0), eixo: F.w, n: 8 }));
    if (!ultima) {
      const q = forquilha(F, c, c - 9.5);
      um(`${nome}-forquilha`, nome, 'preto', q.faces);
      if (!i) um(`${nome}-pinos`, nome, 'prata', q.pinos);
    }
    anda += c;
  });
}

export function bracos(f, a) {
  const { p, folga: g, motores, mao } = a, xo = p.ladoDoOmbro;
  const abrir = motores['ombro-abrir.E'], giro = motores['braco.E'], cotovelo = motores['antebraco.E'], punho = motores['mao.E'];
  const esquerdo = [];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });

  /* ---- ombro: o flange que liga os dois motores e o garfo que abraça o de abrir ---- */
  const face = abrir.centro[0] - abrir.diametro / 2;
  um('flange-do-ombro', 'ombro-inclinar', 'preto', cilindro({ centro: [0, p.ombro, 0], eixo: [1, 0, 0], raio: 27, de: face, ate: face + 8, borda: 1.5, n: 10 }));

  /* a casca em C: cobre o motor por baixo e por fora, sempre ao mesmo raio do eixo */
  const R = abrir.diametro / 2 + g, meiaZ = abrir.espessura / 2 + g;
  const arco = (raio, z) => Array.from({ length: 8 }, (_, i) => { const t = (-100 + (145 * i) / 7) * (Math.PI / 180); return [xo + raio * Math.cos(t), p.ombro + raio * Math.sin(t), z]; });
  const zs = [-meiaZ - 5, -meiaZ + 1, -12, 12, meiaZ - 1, meiaZ + 5];
  const fora = [R + 2.4, R + 6, R + 6, R + 6, R + 6, R + 2.4];
  um('casca-do-ombro', 'ombro-abrir', 'prata', faixa(zs.map((z, i) => arco(fora[i], z)), zs.map((z) => arco(R, z)), 50));

  const perfilDaFace = casco([...circulo([xo, p.ombro], R + 3, 24).map(([x, y]) => [Math.max(xo - 34, x), y]), [xo - 27, giro.centro[1] + 3], [xo + 30, giro.centro[1] + 3]]);
  um('faces-do-ombro', 'ombro-abrir', 'prata', juntar([-1, 1].map((s) => chapa(perfilDaFace, { eixo: 2, de: Math.min(s * meiaZ, s * (meiaZ + 8)), ate: Math.max(s * meiaZ, s * (meiaZ + 8)), borda: 4.5 }))));
  for (const [nome, s] of [['frente', 1], ['atras', -1]]) {
    const z = s * (meiaZ + 8);
    um(`aro-do-ombro-${nome}`, 'ombro-abrir', 'preto', fita([xo, p.ombro, z], [0, 0, 1], 27, 23.5, 0.7));
    um(`tampa-do-ombro-${nome}`, 'ombro-abrir', 'prata', disco([xo, p.ombro, z + s * 0.4], [0, 0, s], 22));
    um(`parafusos-do-ombro-${nome}`, 'ombro-abrir', 'preto', juntar([[-16, -34], [17, -34]].map(([x, y]) => parafuso([xo + x, p.ombro + y, z], [0, 0, s]))));
  }

  /* o colar sobre o motor de girar, que deixa uma faixa preta à vista embaixo */
  const baseDoGiro = giro.centro[1] - giro.espessura / 2;
  um('colar-do-braco', 'ombro-abrir', 'prata', concha({ secoes: [
    { h: baseDoGiro + 4.5, a: 34, b: 35.5, r: 33, ca: xo }, { h: giro.centro[1] + 14, a: 34, b: 39, r: 32, ca: xo }], borda: 3, lados: 16, passos: 1 }));

  /* ---- braço: cheio em cima e fino antes do cotovelo, para o antebraço dobrar ---- */
  const topo = baseDoGiro - g;
  const doBraco = [
    { h: p.cotovelo + 8, a: 20, b: 21, r: 19, ca: xo, cb: -3 }, { h: p.cotovelo + 38, a: 21.5, b: 23, r: 20, ca: xo, cb: -4 }, { h: p.cotovelo + 72, a: 26, b: 27, r: 21, ca: xo + 1, cb: -3 },
    { h: topo - 48, a: 31.5, b: 33, r: 25, ca: xo + 1 }, { h: topo - 20, a: 32.5, b: 34.5, r: 28, ca: xo }, { h: topo, a: 31, b: 33, r: 29, ca: xo }];
  um('braco', 'braco', 'prata', concha({ secoes: densas(doBraco), borda: BORDA.casca, lados: 16, passos: 1, sulcos: [{ h: topo - 17, ...LINHA }] }));
  const sb = pele(doBraco);
  um('janela-do-braco', 'braco', 'preto', placa(sb, { u: 0.25, du: 0.1, h0: p.cotovelo + 52, h1: p.cotovelo + 104, alto: 0.7 }));
  um('tampa-do-braco', 'braco', 'prata', placa(sb, { u: 0.02, du: 0.24, h0: p.cotovelo + 66, h1: topo - 24, alto: 1.3 }));
  um('parafusos-do-braco', 'braco', 'preto', juntar(naPele(sb, 0.02, p.cotovelo + 74, 1.3), naPele(sb, 0.02, topo - 32, 1.3), naPele(sb, 0.25, p.cotovelo + 116, 0, 2.4), naPele(sb, 0.62, topo - 8, 0, 2.4), naPele(sb, 0.38, topo - 8, 0, 2.4)));

  /* cotovelo: de um lado a face preta do motor, com o miolo e o cabo; do outro, a face prateada do antebraço */
  const dentro = cotovelo.centro[0] - cotovelo.espessura / 2;
  um('miolo-do-cotovelo', 'braco', 'prata', revolucao([[11, -1], [11, 1.6], [9.5, 2.6], [5, 2.6], [4, 1], [3, 3.4]], { centro: [dentro, p.cotovelo, 0], eixo: [-1, 0, 0], n: 10 }));
  um('parafusos-do-cotovelo', 'braco', 'prata', juntar(Array.from({ length: 5 }, (_, i) => {
    const t = (2 * Math.PI * i) / 5 + 0.3;
    return parafuso([dentro + 0.2, p.cotovelo + 17 * Math.cos(t), 17 * Math.sin(t)], [-1, 0, 0], 2.4);
  })));
  um('cabo-do-cotovelo', 'braco', 'borracha', juntar(
    cabo([[xo - 14, p.cotovelo + 74, -22], [xo - 24, p.cotovelo + 55, -32], [xo - 26, p.cotovelo + 28, -32], [dentro - 3.5, p.cotovelo + 8, -20], [dentro - 2, p.cotovelo + 2, -7]], 3.2, { lados: 6, passos: 2 }),
    cilindro({ centro: [dentro, p.cotovelo, -6], eixo: [-1, 0, 0], raio: 5.5, de: -1, ate: 5, borda: 1.2, n: 8 }),
  ));

  const porFora = cotovelo.centro[0] + cotovelo.espessura / 2 + g;
  um('face-do-cotovelo', 'antebraco', 'prata', chapa(casco([...circulo([p.cotovelo, 0], 30, 24), [p.cotovelo - 54, -23], [p.cotovelo - 54, 23]]), { eixo: 0, de: porFora, ate: porFora + 9, borda: 4.5 }));
  um('aro-do-cotovelo', 'antebraco', 'preto', fita([porFora + 9, p.cotovelo, 0], [1, 0, 0], 24, 20.5, 0.7));
  um('tampa-do-cotovelo', 'antebraco', 'prata', disco([porFora + 9.4, p.cotovelo, 0], [1, 0, 0], 19));
  um('parafusos-da-face', 'antebraco', 'preto', juntar([[-32, -14], [-32, 14]].map(([y, z]) => parafuso([porFora + 9, p.cotovelo + y, z], [1, 0, 0]))));

  /* ---- antebraço: o anel preto de dois gomos, o cone e o punho ---- */
  const anel = p.cotovelo - cotovelo.diametro / 2 - g - 3;
  um('anel-do-antebraco', 'antebraco', 'preto', revolucao([[29.5, -25], [31, -23], [31, -14], [27.5, -12.3], [31, -10.6], [31, -2], [29.5, 0]], { centro: [xo, anel, 0], eixo: [0, 1, 0], n: 18 }));
  const altoDoPunho = punho.centro[1] + punho.espessura / 2, cima = anel - 27;
  const doAntebraco = [
    { h: altoDoPunho + 2, a: 22.5, b: 22.5, r: 22, ca: xo }, { h: altoDoPunho + 34, a: 23.5, b: 25, r: 22, ca: xo }, { h: cima - 40, a: 29, b: 31, r: 23, ca: xo + 1, cb: 1 }, { h: cima, a: 28.5, b: 29.5, r: 27, ca: xo }];
  um('antebraco', 'antebraco', 'prata', concha({ secoes: densas(doAntebraco), borda: BORDA.casca, lados: 16, passos: 1, sulcos: [{ h: altoDoPunho + 22, ...LINHA }] }));
  const sa = pele(doAntebraco);
  um('tampa-do-antebraco', 'antebraco', 'prata', placa(sa, { u: 0.22, du: 0.22, h0: altoDoPunho + 36, h1: cima - 14, alto: 1.5 }));
  um('grade-do-antebraco', 'antebraco', 'preto', juntar([0, 1].map((i) => placa(sa, { u: 0.5, du: 0.11, h0: altoDoPunho + 60 + i * 20, h1: altoDoPunho + 70 + i * 20, alto: 0.6, redondo: 0.25, n: 3, k: 3 }))));
  um('parafusos-do-antebraco', 'antebraco', 'preto', juntar(naPele(sa, 0.22, altoDoPunho + 45, 1.5), naPele(sa, 0.22, cima - 23, 1.5), naPele(sa, 0.97, altoDoPunho + 11, 0, 2.2), naPele(sa, 0.53, altoDoPunho + 11, 0, 2.2)));
  um('manga-do-punho', 'antebraco', 'prata', revolucao([[23.5, -9.5], [25.2, -9.5], [26.2, 0], [25.2, 9.5], [23.5, 9.5]], { centro: [xo, punho.centro[1] - 2, 0], eixo: [0, 1, 0], n: 18, anel: true }));
  um('aro-do-punho', 'antebraco', 'preto', fita([xo, altoDoPunho + 0.5, 0], [0, 1, 0], 24.8, 20, 2.5));

  /* ---- a mão: o punho, a palma de borracha com a face plana, o dorso de metal e as forquilhas das juntas ---- */
  const base = punho.centro[1] - punho.espessura / 2 - g, raiz = mao.dedos[0].raiz[1], pe = raiz + 6.5;
  um('pescoco-da-mao', 'mao', 'preto', revolucao([[18, -12], [20.5, -10], [20.5, -7], [17.5, -5.8], [20.5, -4.5], [19, 0]], { centro: [xo, base, 0], eixo: [0, 1, 0], n: 14 }));
  const contorno = casco([[base - 7, -17, 6], [base - 7, 19, 6], [base - 27, -26, 6], [base - 27, 29, 6], [pe + 5, -26, 5], [pe + 5, 27, 5]].flatMap(([y, z, r]) => circulo([y, z], r, 12)));
  um('mao', 'mao', 'borracha', chapa(contorno, { eixo: 0, de: mao.face, ate: mao.face + 14, borda: 4.5 }));
  const doDorso = [
    { h: pe + 0.5, a: 7, b: 29, r: 6, ca: mao.face + 15.5, cb: 0.5 }, { h: pe + 16, a: 10, b: 31.5, r: 9, ca: mao.face + 15, cb: 1 }, { h: base - 18, a: 10.5, b: 27, r: 10, ca: mao.face + 15, cb: 1 }, { h: base - 5, a: 9, b: 21, r: 9, ca: mao.face + 16, cb: 1 }];
  um('dorso-da-mao', 'mao', 'prata', concha({ secoes: densas(doDorso), borda: BORDA.casca, lados: 18, passos: 1 }));
  const sd = pele(doDorso);
  um('tampa-do-dorso', 'mao', 'prata', placa(sd, { u: 0.25, du: 0.24, h0: pe + 12, h1: base - 10, alto: 1.1 }));

  /* o polegar nasce de um cepo redondo na beirada */
  const polegar = doDedo(mao.dedos.at(-1).raiz, mao.dedos.at(-1).direcao), roda = secao(10, 2);
  um('cepo-do-polegar', 'mao', 'preto', gomo(polegar, [[-24, 5, 6, 2], [-21, 8, 8.5, 1], [-11, 7.6, 8.2], [-6.4, 4.6, 5.6]], roda));
  um('gola-do-polegar', 'mao', 'prata', gomo(polegar, [[-18.5, 8.2, 8.7, 1], [-17.5, 9.2, 9.7, 1], [-14.5, 9.1, 9.6, 0.7], [-13.5, 8, 8.6, 0.6]], roda));

  for (const d of mao.dedos) dedo(d, um);
  return doisLados(esquerdo);
}
