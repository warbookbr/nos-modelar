/* realista-lisa-bracos.js — o ombro, o braço e o antebraço da carcaça lisa. O ombro é uma capa clara numa malha só: um disco grosso de beirada redonda sobre o motor de abrir, que se funde na manga
   do motor de girar, com uma tampa rente na frente e outra atrás. O braço desce da manga e abraça o motor do cotovelo por trás; o antebraço sai do anel escuro e afina até o punho, sem janela.
   Parafuso, cabo e conector ficam dentro. `bracosLisos(ficha, arranjo)` devolve peças `{ nome, osso, material, vertices, faces, normais }`, em mm no repouso, dos dois lados. */
import { solido } from './carcaca-solidos.js';
import { densas } from './realista-bracos-pele.js';
import { doisLados } from './realista-partes.js';
import { perfil } from './realista-pernas-loft.js';
import { naVolta } from './realista-pernas-pecas.js';
import { BORDA, LINHA, aro, chapa, circulo, concha, revolucao, tampa } from './realista-solidos.js';

/** As peças do ombro, do braço e do antebraço de placas que estas trocam; o punho e a mão continuam. */
export const SAEM_DOS_BRACOS = new Set(['flange-do-ombro', 'ponte-do-ombro', 'faces-do-ombro', 'portinhola-do-ombro', 'parafusos-da-portinhola', ...['atras', 'frente'].flatMap((l) => ['anel', 'coroa', 'gaxeta', 'miolo', 'trava'].map((n) => `${n}-da-tampa-${l}`)),
  'colar-do-braco', 'parafusos-do-colar', 'braco', 'gola-do-braco', 'rebaixo-do-braco', 'parafusos-do-rebaixo', 'cubo-do-cotovelo', 'parafusos-do-cubo', 'miolo-do-cotovelo', 'parafusos-do-miolo', 'cabo-do-cotovelo', 'conector-do-cubo', 'conector-do-braco', 'tomada-do-braco',
  'presilha-de-cima', 'presilha-de-baixo', 'face-do-cotovelo', 'aro-do-cotovelo', 'parafusos-do-motor', 'cubo-de-fora', 'parafusos-da-face', 'anel-do-antebraco', 'berco-do-cotovelo', 'parafusos-do-anel', 'antebraco', 'fundo-do-vao', 'conector-1', 'conector-2', 'capa-1', 'capa-2', 'cabo-1', 'cabo-2',
  'berco-dos-conectores', 'parafusos-do-vao', 'aro-do-punho']);

const RAD = Math.PI / 180, POR_RADIANO = 30;
const entre = (v, a, b) => Math.max(a, Math.min(b, v));
/* o ponto em que `dentro(t)` deixa de valer, entre `a`, onde vale, e `b` */
const divisa = (a, b, dentro) => { for (let i = 0; i < 30; i += 1) { const m = (a + b) / 2; if (dentro(m)) a = m; else b = m; } return a; };
/* `n` pontos ao longo de `ponto(t)`, de `a` a `b`, mais juntos onde a curva dobra, para o canto cair no mesmo lugar em todos os anéis */
function espalhados(ponto, a, b, n, fino = 120) {
  const P = Array.from({ length: fino + 1 }, (_, i) => ponto(a + ((b - a) * i) / fino)), s = [0];
  const lado = (i) => [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]], dobra = (i) => { if (i < 2) return 0; const [p, q] = [lado(i - 1), lado(i)]; return Math.abs(Math.atan2(p[0] * q[1] - p[1] * q[0], p[0] * q[0] + p[1] * q[1])); };
  for (let i = 1; i <= fino; i += 1) s.push(s[i - 1] + Math.hypot(...lado(i)) + POR_RADIANO * dobra(i));
  let k = 1;
  return Array.from({ length: n }, (_, j) => { const alvo = (s[fino] * j) / (n - 1); while (k < fino && s[k] < alvo) k += 1; const u = (alvo - s[k - 1]) / (s[k] - s[k - 1] || 1); return P[k - 1].map((v, e) => v + (P[k][e] - v) * u); });
}
const reta = (a, b, n) => Array.from({ length: n }, (_, i) => a.map((v, e) => v + ((b[e] - v) * i) / (n - 1)));
/* os anéis `{ h, pontos: [[x, z]] }` numa malha fechada, com cada ponta em leque a partir de `meio` `[x, z]` */
function empilhar(aneis, pe, alto, vinco = 40) {
  const n = aneis[0].pontos.length, V = aneis.flatMap(({ h, pontos }) => pontos.map(([x, z]) => [x, h, z])), F = [], u = (aneis.length - 1) * n;
  for (let k = 0; k + 1 < aneis.length; k += 1) for (let i = 0; i < n; i += 1) { const j = (i + 1) % n, p = k * n, q = p + n; F.push([p + i, p + j, q + j], [p + i, q + j, q + i]); }
  const a = V.push([pe[0], aneis[0].h, pe[1]]) - 1, b = V.push([alto[0], aneis.at(-1).h, alto[1]]) - 1;
  for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; F.push([a, j, i], [b, u + i, u + j]); }
  return solido(V, F, vinco);
}

export function bracosLisos(f, a) {
  const { p, folga: g, motores } = a, xo = p.ladoDoOmbro, Y = p.ombro, C = p.cotovelo, esquerdo = [];
  const inclinar = motores['ombro-inclinar.E'], abrir = motores['ombro-abrir.E'], giro = motores['braco.E'], cotovelo = motores['antebraco.E'], punho = motores['mao.E'];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });

  /* ---- do tronco ao ombro: o flange escuro, que entra entre as faces da capa; o colar claro em volta do motor é do tronco ---- */
  um('flange-do-ombro', 'ombro-inclinar', 'preto', chapa(circulo([Y, 0], 39.5, 24).map(([y, z]) => [y, entre(z, -31.2, 31.2)]), { eixo: 0, de: inclinar.centro[0] + inclinar.espessura / 2 + 0.5, ate: abrir.centro[0] - abrir.diametro / 2 + 0.4, borda: 2 }));

  /* ---- a capa do ombro ---- */
  const R = abrir.diametro / 2 + g + 8, meia = abrir.espessura / 2 + g + 9, pe = giro.centro[1] - giro.espessura / 2 + 3.5 - Y;
  um('capa-do-ombro', 'ombro-abrir', 'prata', capaDoOmbro({ x: xo, y: Y, R, meia, pe, vao: abrir.diametro / 2 + g, meioVao: abrir.espessura / 2 + g, dentro: -abrir.diametro / 2 - 0.4 }));
  for (const s of [-1, 1]) {
    const L = s < 0 ? 'atras' : 'frente', em = { centro: [xo, Y, s * (meia - 0.3)], eixo: [0, 0, s], n: 28 };
    um(`aro-da-tampa-do-ombro-${L}`, 'ombro-abrir', 'preto', aro({ ...em, raio: 25, dentro: 23.8, largura: 2, borda: 0.3 }));
    um(`tampa-do-ombro-${L}`, 'ombro-abrir', 'prata', tampa({ ...em, raio: 23.8, altura: 0.9, borda: 0.7, sulco: 0 }));
  }

  /* ---- o braço ---- */
  const topo = Y + pe - 5.5, vao = cotovelo.diametro / 2 + g + 0.5;
  /* a beirada do anel sobe em volta do motor de girar e fecha a fresta entre ele e o braço */
  const rg = giro.diametro / 2, sob = giro.centro[1] - giro.espessura / 2;
  um('anel-do-braco', 'braco', 'borracha', revolucao([[33, topo - 3], [rg + 1.6, topo - 1], [rg + 1.6, sob + 1.9], [rg + 0.7, sob + 1.9], [rg + 0.7, sob - 0.7]], { centro: [xo, 0, 0], eixo: [0, 1, 0], n: 30 }));
  um('braco', 'braco', 'prata', peleDoBraco({ x: xo, C, topo, vao: cotovelo.diametro / 2 - 0.4 }));
  /* por dentro, a tampa escura do motor do cotovelo */
  const dentro = cotovelo.centro[0] - cotovelo.espessura / 2;
  um('tampa-do-cotovelo', 'braco', 'borracha', revolucao([[33.6, -3], [33.6, 1.5], [32.4, 3.6], [30, 4.6], [24.2, 4.6], [23.6, 3.8], [22.4, 3.8], [21.8, 4.6]], { centro: [dentro, C, 0], eixo: [-1, 0, 0], n: 30 }));

  /* ---- o antebraço: a face de fora com a tampa rente, o berço sob o motor, o anel escuro de três gomos e a pele lisa ---- */
  const porFora = cotovelo.centro[0] + cotovelo.espessura / 2 + g;
  const capsula = [[-58, 4, 15], [-48, 6, 23], [-30, 7, 28.5], [-10, 7, 32], [6, 7, 33], [20, 7, 29], [29, 5.6, 21], [34, 3.4, 11]].map(([h, meio, largo]) => ({ h: C + h, a: meio, b: largo, r: meio * 0.9, ca: porFora + meio }));
  um('face-do-cotovelo', 'antebraco', 'prata', concha({ secoes: densas(capsula), borda: 2, lados: 22, passos: 1, vinco: 60 }));
  const daFace = { centro: [porFora + 13.8, C - 1, 0], eixo: [1, 0, 0], n: 28 };
  um('aro-da-tampa-do-cotovelo', 'antebraco', 'preto', aro({ ...daFace, raio: 19, dentro: 17.9, largura: 2, borda: 0.3 }));
  um('tampa-de-fora-do-cotovelo', 'antebraco', 'prata', tampa({ ...daFace, raio: 17.9, altura: 0.9, borda: 0.7, sulco: 0 }));
  const anel = C - cotovelo.diametro / 2 - g - 3;
  um('anel-do-antebraco', 'antebraco', 'preto', revolucao([[29.5, -28], [30.6, -27], [30.6, -19.6], [28.6, -18.8], [28.6, -17.8], [30.6, -17], [30.6, -10.4], [28.6, -9.6], [28.6, -8.6], [30.6, -7.8], [30.6, -1.2], [29.5, 0]], { centro: [xo, anel, 0], eixo: [0, 1, 0], n: 26 }));
  um('berco-do-cotovelo', 'antebraco', 'prata', berco({ ca: xo + 3, a: 24.5, b: 26, de: anel - 1.5, topo: (z) => C - Math.sqrt(vao ** 2 - z ** 2) }));
  const altoDoPunho = punho.centro[1] + punho.espessura / 2, cima = anel - 27;
  um('antebraco', 'antebraco', 'prata', concha({ borda: BORDA.casca, lados: 26, passos: 1, sulcos: [{ h: altoDoPunho + 18, ...LINHA }], secoes: densas([
    { h: altoDoPunho + 2, a: 22, b: 22, r: 21.5, ca: xo }, { h: altoDoPunho + 32, a: 22.9, b: 24.4, r: 22, ca: xo }, { h: cima - 58, a: 28.2, b: 31.5, r: 26, ca: xo + 1, cb: 0.8 }, { h: cima - 26, a: 32, b: 35, r: 30, ca: xo + 1, cb: 1 }, { h: cima, a: 31, b: 32, r: 30.5, ca: xo }]) }));
  um('aro-do-punho', 'antebraco', 'preto', aro({ centro: [xo, altoDoPunho + 0.5, 0], eixo: [0, 1, 0], raio: 23.4, dentro: 19, largura: 5, borda: 1.5, n: 28 }));
  return doisLados(esquerdo);
}

/**
 * A capa do ombro: um disco de eixo z, de raio `R` e meia largura `meia`, fundido na manga de eixo y que desce até `pe` (relativo a `y`). Por dentro, o vão do motor de abrir, de raio `vao` e meia
 * largura `meioVao`, aberto para o lado do tronco até `dentro`, porque o flange passa entre as faces quando o braço abre.
 */
function capaDoOmbro({ x, y, R, meia, pe, vao, meioVao, dentro }) {
  const B = 14, K = 36, DEGRAU = -42.5, manga = (h) => 36.6 + 0.055 * (h - pe);
  const sdf = (u, h, w) => {
    const q0 = Math.hypot(u, h) - (R - B), q1 = Math.abs(w) - (meia - B), disco = Math.min(Math.max(q0, q1), 0) + Math.hypot(Math.max(q0, 0), Math.max(q1, 0)) - B;
    const tubo = Math.max(Math.hypot(u, w) - manga(h), h + 36), k = 18, m = Math.max(k - Math.abs(disco - tubo), 0) / k;
    return Math.min(disco, tubo) - (m * m * k) / 5;
  };
  /* o ponto da superfície na altura `h`, no ângulo `t` a partir da frente, para o lado de fora */
  const em = (h, t, entra) => { const [s, c] = [Math.sin(t * RAD), Math.cos(t * RAD)], r = divisa(0, 70, (v) => sdf(v * s, h, v * c) < 0) - entra; return [r * s, r * c]; };
  const anel = (h, entra = 0) => {
    /* até onde o vão entra: o cilindro do motor e, acima dele, a abertura por onde o flange passa; abaixo dele a manga dá a volta inteira até `DEGRAU`, e dali ao vão o lado de dentro recua, para o flange passar */
    const aberto = h > -vao, corte = h < vao ? Math.sqrt(Math.max(0, vao ** 2 - h ** 2)) : -0.325 * h;
    const zMax = em(h, 0, entra)[1], zb = Math.min(meioVao, zMax - 1.5), limite = h < DEGRAU ? -37.6 : Math.max(dentro, -27 - 0.8 * (h > -vao ? h + vao : 0)), daFace = h < DEGRAU ? -37.6 : Math.max(dentro, limite - 3);
    const ta = -divisa(0, 90, (t) => { const [u, w] = em(h, -t, entra); return u > daFace && w > zb + 0.8; });
    const fora = espalhados((t) => em(h, t, entra), ta, 180 - ta, K), [xe] = fora[0], xc = Math.max(corte, xe + 0.3);
    const porDentro = aberto ? [[xe, -zb], ...reta([xc, -zb], [xc, zb], 6), [xe, zb]] : [-1, -0.85, -0.55, -0.18, 0.18, 0.55, 0.85, 1].map((k) => { const w = k * zb; return [Math.max(Math.abs(k) === 1 ? daFace : limite, entra - divisa(0, 70, (v) => sdf(-v, h, w) < 0)), w]; });
    return { h: y + (h === DEGRAU ? h + 0.15 : h), pontos: [...fora, ...porDentro].map(([u, w]) => [x + u, w]) };
  };
  const niveis = [[pe, 1.5], [pe + 0.45, 0.45], [pe + 1.5, 0], ...[pe + 14, -46, DEGRAU - 0.01, DEGRAU, -vao - 0.02, -vao + 0.05].map((h) => [h, 0])];
  for (let t = -75; t <= 60; t += 15) niveis.push([vao * Math.sin(t * RAD), 0]);
  for (const h of [vao * 0.95, vao + 0.05, 41, 43.4, 45, 45.8]) niveis.push([h, 0]);
  return empilhar(niveis.map(([h, entra]) => anel(h, entra)), [x, 0], [x + 1, 0], 55);
}

/* o braço: da manga ao cotovelo numa volta só; em volta do motor sobra a parede de trás, e a frente fecha em curva sobre ele, para o antebraço dobrar */
function peleDoBraco({ x, C, topo, vao }) {
  const linhas = perfil([
    /* altura, dentro, fora, trás, frente, canto */
    [C - 20, 24.6, 23.6, 40.5, 20, 5], [C, 24.8, 23.8, 42.5, 20, 5], [C + 24, 24.8, 23.8, 42, 21, 4.4], [C + 48, 25.4, 24.8, 38.5, 26.5, 3.2], [C + 78, 28.5, 29.4, 35.4, 34, 2.3], [C + 112, 33, 35, 36, 38.6, 2.1], [topo - 24, 35.4, 36.6, 36.6, 38.6, 2], [topo, 36.2, 36.2, 36.2, 36.4, 2]]);
  const K = 26, M = 7, base = C - 19, curva = C + 54;
  const anel = (h, entra) => {
    const [um, ua, vm, va, e] = linhas(h), v = { u: 0, v: 0, um: um - entra, ua: ua - entra, vm: vm - entra, va: va - entra, e }, em = (t) => naVolta(v, t), d = h - C;
    const cortado = h < curva, teto = 0.88 * v.va;
    const ate = !cortado ? teto : d >= vao ? teto * Math.sin(Math.min(1, (d - vao) / (curva - C - vao)) * 90 * RAD) : -Math.sqrt(Math.max(0, vao ** 2 - d ** 2)) - entra * 0.5;
    const tr = divisa(-90, 90, (t) => em(t)[1] < ate), tl = -180 - divisa(-90, 90, (t) => em(180 - t)[1] < ate);
    const tras = espalhados(em, tr, tl, K), frente = cortado ? reta(tras.at(-1), tras[0], M + 2) : espalhados(em, tl + 360, tr, M + 2);
    return { h, pontos: [...tras, ...frente.slice(1, -1)].map(([u, w]) => [x + u, w]) };
  };
  const niveis = [[base, 2], [base + 0.6, 0.6], [base + 2, 0]];
  for (let t = -18; t <= 82; t += 20) niveis.push([C + vao * Math.sin(t * RAD), 0]);
  for (const d of [vao + 0.05, vao + 2, vao + 6, vao + 12, vao + 17]) niveis.push([C + d, 0]);
  niveis.push([curva + 0.1, 0]);
  for (let i = 1; i <= 6; i += 1) niveis.push([curva + ((topo - 2 - curva) * i) / 6, 0]);
  niveis.push([topo - 0.6, 0.6], [topo, 2]);
  return empilhar(niveis.map(([h, entra]) => anel(h, entra)), [x, -vao - 2], [x, 0], 60);
}

/* o berço: a seção oval que sobe do anel até a sela, no raio do motor do cotovelo; o topo acompanha `topo(z)` */
function berco({ ca, a, b, de, topo, n = 24 }) {
  const volta = Array.from({ length: n }, (_, i) => { const t = (2 * Math.PI * i) / n, c = Math.cos(t), s = Math.sin(t); return [ca + a * Math.sign(s) * Math.abs(s) ** 0.75, b * Math.sign(c) * Math.abs(c) ** 0.75]; });
  const em = (k, entra, h) => volta.map(([x, z]) => [ca + (x - ca) * k, h(z * k) - entra, z * k]);
  const aneis = [em(0.93, 0, () => de), em(1, 0, () => de + 2.5), em(1, 2.5, topo), em(0.93, 0, topo), em(0.66, 0, topo), em(0.33, 0, topo)];
  const V = aneis.flat(), F = [];
  for (let k = 0; k + 1 < aneis.length; k += 1) for (let i = 0; i < n; i += 1) { const j = (i + 1) % n, p = k * n, q = p + n; F.push([p + i, p + j, q + j], [p + i, q + j, q + i]); }
  const chao = V.push([ca, de, 0]) - 1, sela = V.push([ca, topo(0), 0]) - 1, u = (aneis.length - 1) * n;
  for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; F.push([chao, j, i], [sela, u + i, u + j]); }
  return solido(V, F, 45);
}
