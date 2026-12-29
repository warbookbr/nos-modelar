#!/usr/bin/env node
/* base-2-musculos.mjs — `node tools/corpo/base-2-musculos.mjs [alto,medio] [--forma=<ensaio.json.gz>]`: refaz os ossos de músculo da base 2. Para cada pose-chave calcula a forma-alvo
 * (a pele de hoje, mais o volume que as juntas perdem na mistura linear e os relevos dos músculos) e ajusta, por mínimos quadrados, a translação de cada osso de músculo e os pesos
 * dos pontos das regiões. Nas poses de trabalho comum o alvo é a pele de hoje. Grava `base-2/dados/musculos-<versao>.json.br`. Os clipes não entram no ajuste.
 * Com `--forma`, o ajuste é feito sobre outra forma parada da mesma malha. A leve não tem: com 2 ossos por ponto o ajuste não melhorou as figuras. */
import { writeFileSync } from 'node:fs';
import { brotliCompressSync } from 'node:zlib';
import { deformar, prepararEsqueleto } from '../../procedural/familias/corpo/medidas.js';
import { POSES_DO_EXAME, posturaDaPose } from '../../procedural/familias/corpo/poses-do-exame.js';
import { moverMusculo } from '../../procedural/familias/corpo/musculos.js';
import { cinematicaDireta } from '../../modulos/movimento/src/cinematica.js';
import { compor, girar, inverso } from '../../modulos/movimento/src/vetor.js';
import { PASTA_DA_BASE_2, lerBase2 } from './base-2.mjs';
import { lerVersao } from './comparacao.mjs';

const mesmo = (a, b) => a.size === b.size && [...a].every(([n, x]) => b.get(n) === x);
const R = Math.SQRT1_2;
const passa = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const U = [R, -R, 0], V = [R, R, 0], Z = [0, 0, 1], EIXOS = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
/* região: centro em mm no repouso, raios e eixos; lado esquerdo */
const reg = (c, r, e = EIXOS) => ({ c, r, e });
const gauss = (p, { c, r, e }) => { let s = 0; for (let i = 0; i < 3; i += 1) { const d = (p[0] - c[0]) * e[i][0] + (p[1] - c[1]) * e[i][1] + (p[2] - c[2]) * e[i][2]; s += (d / r[i]) ** 2; } return Math.exp(-s); };
const MUSCULOS = {
  deltoide: { pai: 'ombro', de: 'braco', guia: ['braco'], tipo: 'direcao', dir: U, regiao: reg([225, 1450, 0], [62, 58, 80], [U, V, Z]) },
  peitoral: { pai: 'torax', de: 'torax', guia: ['ombro', 'braco'], tipo: 'direcao', dir: U, fracao: 0.5, regiao: reg([140, 1330, 65], [65, 70, 50]) },
  dorsal: { pai: 'torax', de: 'torax', guia: ['ombro', 'braco'], tipo: 'direcao', dir: U, regiao: reg([160, 1335, -65], [70, 85, 50]) },
  rotula: { pai: 'coxa', de: 'coxa', guia: ['canela'], tipo: 'dobra', regiao: reg([93, 505, 50], [45, 55, 35]) },
  olecrano: { pai: 'braco', de: 'braco', guia: ['antebraco'], tipo: 'dobra', regiao: reg([395, 1245, -35], [38, 38, 35]) },
  biceps: { pai: 'braco', de: 'braco', guia: ['antebraco'], tipo: 'dobra', regiao: reg([300, 1340, 35], [80, 40, 38], [U, V, Z]) },
  nadega: { pai: 'quadril', de: 'quadril', guia: ['coxa'], tipo: 'direcao', dir: [0, -1, 0], regiao: reg([80, 870, -80], [80, 90, 60]) },
};
const POR_VERSAO = {
  alto: ['deltoide', 'peitoral', 'dorsal', 'rotula', 'olecrano', 'biceps', 'nadega'],
  medio: ['deltoide', 'peitoral', 'dorsal', 'rotula', 'olecrano', 'nadega'],
};

const braco = (dir, biceps, elevacao, avanco = 0) => ({ ombro: { elevacao, avanco }, para: dir, biceps, cotovelo: 8 });
const rad = (g) => (g * Math.PI) / 180;
const aoLado = (g) => ({ bracos: braco([Math.sin(rad(g)), -Math.cos(rad(g)), 0.1], [-0.2, 0.2, 1], g >= 150 ? 30 : g >= 90 ? 14 : 4) });
const aFrente = (g) => ({ bracos: braco([0.1, -Math.cos(rad(g)), Math.sin(rad(g))], [-0.3, Math.sin(rad(g)), Math.cos(rad(g))], g >= 150 ? 26 : g >= 90 ? 8 : 3, g >= 90 ? 12 : 6) });

/* poses de trabalho comum, em que o alvo é a pele de hoje: seguram a função fora das poses-chave, sem usar os clipes */
const solto = (dir, biceps, cotovelo, elevacao = 3, avanco = 0) => ({ bracos: { ombro: { elevacao, avanco }, para: dir, biceps, cotovelo } });
const PRESAS = [
  solto([0.3, -1, 0.02], [0.15, 0, 1], 15), solto([0.15, -0.7, 0.7], [-0.3, 0.7, 0.6], 40, 3, 8), solto([0.2, -0.75, -0.6], [0.1, -0.5, 0.9], 30, 3, -8),
  solto([0.7, -0.7, 0.1], [-0.2, 0.2, 1], 30, 8), solto([-0.15, -0.55, 0.85], [-0.6, 0.6, 0.3], 80, 4, 12), solto([0.1, -0.2, 1], [-0.9, 0.3, 0], 90, 6, 10),
  solto([0.6, -0.5, -0.4], [0.2, 0.3, 1], 100, 8, -6), solto([0.25, -1, 0], [0.6, 0, 0.8], 100), solto([0.3, -1, 0], [-0.6, 0, 0.8], 70),
  { pernas: { E: { coxa: 30, canela: 15, pe: -15 }, D: { coxa: -20, canela: 40, pe: 20 } }, bracos: { ombro: {}, para: [0.2, -1, 0.05], biceps: [0.15, 0, 1], cotovelo: 20 } },
  { pernas: { E: { coxa: 45, canela: 50 }, D: { coxa: 0, canela: 70, pe: 40 } }, bracos: { ombro: {}, para: [0.2, -1, 0.05], biceps: [0.15, 0, 1], cotovelo: 45 } },
];

const op = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const soma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], ponto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const t = Math.hypot(...a) || 1; return a.map((x) => x / t); }, cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const doOutro = (n) => n.replace(/\.([ED])$/, (_, l) => (l === 'E' ? '.D' : '.E'));
const POSES = [aoLado(90), aoLado(150), aoLado(180), aFrente(90), aFrente(150), aFrente(180), ...['cotovelo-90', 'cotovelo-130', 'joelho-90', 'joelho-130', 'agachado', 'sentado'].map((n) => POSES_DO_EXAME[n])];

function solve(A, b) { const n = b.length, M = A.map((l, i) => [...l, b[i]]); for (let i = 0; i < n; i += 1) { let p = i; for (let k = i + 1; k < n; k += 1) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; const d = M[i][i] || 1e-12; for (let k = i + 1; k < n; k += 1) { const f = M[k][i] / d; if (f) for (let j = i; j <= n; j += 1) M[k][j] -= f * M[i][j]; } } const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i -= 1) { let s = M[i][n]; for (let j = i + 1; j < n; j += 1) s -= M[i][j] * x[j]; x[i] = s / (M[i][i] || 1e-12); } return x; }

/* a mistura de quatérnios duais dos mesmos pesos: segura o raio onde a mistura linear afina */
function duais(V, W, prep, postura) {
  const { posicoes, orientacoes } = cinematicaDireta(prep, postura);
  const T = prep.esqueleto.ossos.map((o, i) => { const q = orientacoes[i], t = menos(posicoes[i].map((x) => x * 1000), girar(q, o.pivo.map((x) => x * 1000))); const d = [0.5 * (t[0] * q[3] + t[1] * q[2] - t[2] * q[1]), 0.5 * (-t[0] * q[2] + t[1] * q[3] + t[2] * q[0]), 0.5 * (t[0] * q[1] - t[1] * q[0] + t[2] * q[3]), -0.5 * (t[0] * q[0] + t[1] * q[1] + t[2] * q[2])]; return [q, d]; });
  return V.map((p, v) => {
    const r = [0, 0, 0, 0], d = [0, 0, 0, 0]; let base = null;
    for (const [n, w] of W[v]) { const [q, e] = T[prep.indice.get(n)]; base ??= q; const s = q.reduce((a, x, k) => a + x * base[k], 0) < 0 ? -w : w; for (let k = 0; k < 4; k += 1) { r[k] += s * q[k]; d[k] += s * e[k]; } }
    const m = Math.hypot(...r); for (let k = 0; k < 4; k += 1) { r[k] /= m; d[k] /= m; }
    const [x, y, z, w] = r, [dx, dy, dz, dw] = d;
    const t = [2 * (-dw * x + dx * w - dy * z + dz * y), 2 * (-dw * y + dx * z + dy * w - dz * x), 2 * (-dw * z - dx * y + dy * x + dz * w)];
    return soma(girar(r, p), t);
  });
}
function normais(V, faces) { const N = V.map(() => [0, 0, 0]); for (const f of faces) { const n = cruz(menos(V[f[1]], V[f[0]]), menos(V[f[2]], V[f[0]])); for (const v of f) N[v] = soma(N[v], n); } return N.map(unit); }

/* a forma-alvo de uma pose: a pele de hoje, mais o volume que as juntas perdem, os relevos dos músculos, a correção alisada pela malha */
function alvoDe({ V, faces, W, prep, pose, viz }) {
  const postura = posturaDaPose(prep, pose), x0 = deformar({ vertices: V, pesos: W }, prep, postura), xd = duais(V, W, prep, postura), N = normais(x0, faces);
  const giro = (n) => postura.giros[prep.indice.get(n)], angulo = (q) => (2 * Math.acos(Math.min(1, Math.abs(q[3]))) * 180) / Math.PI;
  const lado = (l) => {
    const s = l === 'E' ? 1 : -1, braco = girar(compor(giro(`ombro.${l}`), giro(`braco.${l}`)), [s * R, -R, 0]), sobe = (Math.acos(Math.max(-1, Math.min(1, -braco[1]))) * 180) / Math.PI;
    const coxa = girar(giro(`coxa.${l}`), [0, -1, 0]), quadril = (Math.acos(Math.max(-1, Math.min(1, -coxa[1]))) * 180) / Math.PI;
    return { sobe, cotovelo: angulo(giro(`antebraco.${l}`)), joelho: angulo(giro(`canela.${l}`)), quadril };
  };
  const A = { E: lado('E'), D: lado('D') };
  const D = V.map((p, v) => {
    const a = A[p[0] < 0 ? 'D' : 'E'], q = [Math.abs(p[0]), p[1], p[2]];
    const g = (c, r, e) => gauss(q, { c, r: Array.isArray(r) ? r : [r, r, r], e: e ?? [[1, 0, 0], [0, 1, 0], [0, 0, 1]] });
    let d = [0, 0, 0];
    /* volume: cotovelo e joelho só por fora, ombro e quadril */
    const porFora = (o, dentro) => passa(18, -8, ponto(menos(q, o), dentro));
    const kc = passa(30, 100, a.cotovelo) * g([395, 1245, 0], 90) * porFora([395, 1245, 0], [0, 0, 1]);
    const kj = passa(30, 100, a.joelho) * g([93, 505, 5], 110) * porFora([93, 505, 6], [0, 0, -1]);
    const ko = passa(55, 110, a.sobe) * g([215, 1445, 0], 110) * 0.8 * (1 - g([175, 1355, 0], [55, 70, 90]));
    const kq = passa(30, 90, a.quadril) * g([95, 890, -50], 130) * passa(20, -30, q[2]) * 0.8;
    const k = Math.min(1, kc + kj + ko + kq); if (k > 1e-3) d = menos(xd[v], x0[v]).map((x) => x * k);
    let n = 0;
    n += 14 * g([245, 1435, 0], [65, 45, 75], [[R, -R, 0], [R, R, 0], [0, 0, 1]]) * passa(55, 100, a.sobe) - 5 * g([330, 1350, 0], [45, 50, 60], [[R, -R, 0], [R, R, 0], [0, 0, 1]]) * passa(100, 150, a.sobe);
    n += 13 * g([100, 1500, -30], [55, 40, 55]) * passa(80, 150, a.sobe);
    n += (12 * g([175, 1365, 62], [24, 65, 24]) + 11 * g([172, 1340, -62], [26, 75, 26]) - 14 * g([168, 1362, 4], [26, 48, 30])) * passa(85, 145, a.sobe);
    n += 14 * g([93, 512, 55], [24, 30, 30]) * passa(20, 90, a.joelho) - 5 * g([93, 560, 50], [40, 22, 35]) * passa(40, 100, a.joelho);
    n += 10 * g([397, 1243, -38], [18, 18, 25]) * passa(20, 90, a.cotovelo);
    n += 17 * g([306, 1334, 38], [45, 30, 35], [[R, -R, 0], [R, R, 0], [0, 0, 1]]) * passa(30, 115, a.cotovelo);
    n += 5 * g([95, 390, -48], [45, 60, 35]) * passa(75, 130, a.joelho);
    n += (9 * g([8, 865, -75], [22, 50, 45]) - 6 * g([80, 845, -105], [50, 50, 40])) * passa(35, 95, a.quadril);
    return soma(d, N[v].map((x) => x * n));
  });
  let S = D; for (let it = 0; it < 2; it += 1) S = S.map((d, v) => { const m = [0, 0, 0]; for (const u of viz[v]) for (let e = 0; e < 3; e += 1) m[e] += S[u][e]; return d.map((x, e) => 0.5 * x + (0.5 * m[e]) / viz[v].length); });
  return { postura, alvo: x0.map((x, v) => soma(x, S[v])) };
}

function ajustar(versao, { forma, voltas = 8, liso = 40, preso = 20, protege = [15, 50, 120, 160] } = {}) {
  const base = lerBase2(`base2-${versao}`, forma ? { posicoes: Object.values(lerVersao(forma).malhas)[0].vertices } : undefined);
  const { malha } = base, V = malha.vertices, K = Math.max(...malha.pesos.map((w) => w.size));
  const viz0 = V.map(() => new Set()); for (const f of malha.faces) f.forEach((a, i) => { viz0[a].add(f[(i + 1) % 3]); viz0[f[(i + 1) % 3]].add(a); }); const viz = viz0.map((s) => [...s].sort((a, b) => a - b));
  /* o pivô do músculo é o centro da região na malha: acompanha outra forma parada */
  const nomes = POR_VERSAO[versao], ossos = [...base.esqueleto.ossos];
  for (const nome of nomes) {
    const d = MUSCULOS[nome], c = [0, 0, 0]; let t = 0;
    V.forEach((p) => { if (p[0] < 0) return; const g = gauss(p, d.regiao); if (g < 0.08) return; t += g; for (let e = 0; e < 3; e += 1) c[e] += g * p[e]; });
    const pivo = c.map((x) => Math.round(x / t) / 1000), nf = d.tipo === 'dobra' ? 2 : 9;
    for (const l of ['E', 'D']) {
      const n = (b) => (['torax', 'quadril'].includes(b) ? b : `${b}.${l}`), s = l === 'E' ? 1 : -1;
      ossos.push({ nome: `${nome}.${l}`, pai: n(d.pai), pivo: [s * pivo[0], pivo[1], pivo[2]], par: `${nome}.${l === 'E' ? 'D' : 'E'}`, musculo: { de: n(d.de), guia: d.guia.map((b) => `${b}.E`).map((b) => (l === 'E' ? b : doOutro(b))), tipo: d.tipo, ...(d.dir ? { dir: d.dir } : {}), fracao: d.fracao ?? 0.5, t: [0, 1, 2].map(() => new Array(nf).fill(0)), ...(l === 'D' ? { espelho: true } : {}) } });
    }
  }
  const esqueleto = { ...base.esqueleto, ossos }, prep = prepararEsqueleto(esqueleto), idx = prep.indice;
  const chave = (p) => p.map((x) => Math.round(x / 4)).join(), caixa = new Map(); V.forEach((p, v) => { const k = chave(p); if (!caixa.has(k)) caixa.set(k, []); caixa.get(k).push(v); });
  const par = V.map(([x, y, z]) => { let m = -1, dist = 5; for (let a = -1; a <= 1; a += 1) for (let b = -1; b <= 1; b += 1) for (let c = -1; c <= 1; c += 1) for (const j of caixa.get([Math.round(-x / 4) + a, Math.round(y / 4) + b, Math.round(z / 4) + c].join()) ?? []) { const q = Math.hypot(V[j][0] + x, V[j][1] - y, V[j][2] - z); if (q < dist) { dist = q; m = j; } } return m; });
  const poses = POSES.map((pose) => alvoDe({ V, faces: malha.faces, W: malha.pesos, prep, pose, viz }));
  for (const pose of PRESAS) { const postura = posturaDaPose(prep, pose); poses.push({ postura, alvo: deformar({ vertices: V, pesos: malha.pesos }, prep, postura), peso: 0.7 }); }
  for (const P of poses) { P.peso ??= 1; P.corpo = cinematicaDireta(prep, P.postura); P.lugar = P.corpo.posicoes.map((p) => p.map((x) => x * 1000)); }

  const regiao = V.map((p, v) => (p[0] < -1e-3 ? [] : nomes.filter((n) => !(MUSCULOS[n].de === 'braco' && malha.pesos[v].has('pescoco'))).map((n) => [n, gauss([Math.abs(p[0]), p[1], p[2]], MUSCULOS[n].regiao)]).filter(([, g]) => g > 0.08).sort((a, b) => b[1] - a[1]).slice(0, 2)));
  /* o ponto preso ao pescoço fica como está: o peso de braço nele é acusado como peso solto */
  const pontos = V.map((_, v) => v).filter((v) => regiao[v].length && !malha.pesos[v].has('pescoco'));
  const longe = V.map((_, v) => (malha.pesos[v].has('pescoco') ? 0 : 6));
  for (let it = 0; it < 6; it += 1) for (let v = 0; v < V.length; v += 1) for (const u of viz[v]) if (longe[u] + 1 < longe[v]) longe[v] = longe[u] + 1;
  const W = malha.pesos.map((w) => new Map(w));
  /* começa com um pouco do músculo, para a translação ter o que mover */
  for (const v of pontos) { const w = W[v], extra = regiao[v].map(([n, g]) => [`${n}.E`, 0.5 * g]), t = Math.min(0.7, extra.reduce((s, [, x]) => s + x, 0)), k = t / extra.reduce((s, [, x]) => s + x, 0); for (const [b, x] of w) w.set(b, x * (1 - t)); for (const [b, x] of extra) w.set(b, (w.get(b) ?? 0) + x * k); }

  const osso = (n) => ossos[idx.get(n)];
  const onde = (P, n, v) => {
    const i = idx.get(n), o = osso(n), p = V[v], piv = o.pivo.map((x) => x * 1000);
    if (!o.musculo) return soma(P.lugar[i], girar(P.corpo.orientacoes[i], menos(p, piv)));
    const r = P.movido.get(n), j = idx.get(o.pai), oriP = P.corpo.orientacoes[j], lugar = soma(P.lugar[j], girar(oriP, soma(menos(piv, osso(o.pai).pivo.map((x) => x * 1000)), r.t.map((x) => x * 1000))));
    return soma(lugar, girar(compor(oriP, r.q), menos(p, piv)));
  };
  const mover = (nome) => { for (const l of ['E', 'D']) { const o = osso(`${nome}.${l}`); for (const P of poses) { P.movido ??= new Map(); P.movido.set(o.nome, moverMusculo(o.musculo, o.musculo.guia.map((g) => P.postura.giros[idx.get(g)]))); } } };
  nomes.forEach(mover);
  const posicao = (P, v, w = W[v]) => { const s = [0, 0, 0]; for (const [n, x] of w) { const p = onde(P, n, v); s[0] += p[0] * x; s[1] += p[1] * x; s[2] += p[2] * x; } return s; };
  const erro = () => Math.sqrt(poses.reduce((s, P) => s + pontos.reduce((t, v) => t + Math.hypot(...menos(posicao(P, v), P.alvo[v])) ** 2, 0), 0) / (poses.length * pontos.length));

  /* translação: por músculo, um sistema pequeno no referencial do pai */
  const translacao = (nome, fracao) => {
    const o = osso(`${nome}.E`), m = o.musculo; m.fracao = fracao; osso(`${nome}.D`).musculo.fracao = fracao; m.t = m.t.map((l) => l.map(() => 0)); mover(nome);
    const nf = m.t[0].length, A = Array.from({ length: nf }, () => new Array(nf).fill(0)), B = [0, 1, 2].map(() => new Array(nf).fill(0)), dele = pontos.filter((v) => W[v].has(o.nome));
    for (const P of poses) {
      /* as parcelas saem com um coeficiente unitário por vez */
      const giros = m.guia.map((g) => P.postura.giros[idx.get(g)]), phi = Array.from({ length: nf }, (_, i) => moverMusculo({ ...m, t: [m.t[0].map((_, j) => (j === i ? 1 : 0)), m.t[1], m.t[2]] }, giros).t[0]);
      const inv = inverso(P.corpo.orientacoes[idx.get(o.pai)]); let ww = 0; const e = [0, 0, 0];
      for (const v of dele) { const x = W[v].get(o.nome), r = girar(inv, menos(P.alvo[v], posicao(P, v))); ww += P.peso * x * x; for (let k = 0; k < 3; k += 1) e[k] += P.peso * x * r[k]; }
      for (let i = 0; i < nf; i += 1) { for (let j = 0; j < nf; j += 1) A[i][j] += ww * phi[i] * phi[j]; for (let k = 0; k < 3; k += 1) B[k][i] += (phi[i] * e[k]) / 1000; }
    }
    const traco = A.reduce((s, l, i) => s + l[i], 0) / nf || 1; for (let i = 0; i < nf; i += 1) A[i][i] += 0.06 * traco + 1e-6;
    m.t = B.map((b) => solve(A, b).map((x) => Math.round(x * 1e6) / 1e6)); osso(`${nome}.D`).musculo.t = m.t; mover(nome);
  };
  const erroDe = (nome) => { const dele = pontos.filter((v) => W[v].has(`${nome}.E`)); return poses.reduce((s, P) => s + dele.reduce((t, v) => t + Math.hypot(...menos(posicao(P, v), P.alvo[v])) ** 2, 0), 0); };

  const escolher = (H, linear, n) => {
    let melhor = null, menor = Infinity; const lista = [...Array(n).keys()];
    const sub = (de, escolha) => {
      if (escolha.length) {
        const k = escolha.length, A = Array.from({ length: k + 1 }, (_, i) => Array.from({ length: k + 1 }, (_, j) => (i < k && j < k ? 2 * H[escolha[i]][escolha[j]] : i === k && j === k ? 0 : 1))), b = [...escolha.map((i) => 2 * linear[i]), 1], x = solve(A, b).slice(0, k);
        if (x.every((w) => w >= -1e-9)) { let c = 0; for (let i = 0; i < k; i += 1) { c -= 2 * linear[escolha[i]] * x[i]; for (let j = 0; j < k; j += 1) c += x[i] * H[escolha[i]][escolha[j]] * x[j]; } if (c < menor - 1e-9) { menor = c; melhor = escolha.map((i, j) => [i, Math.max(0, x[j])]); } }
      }
      if (escolha.length < K) for (let i = de; i < n; i += 1) sub(i + 1, [...escolha, lista[i]]);
    };
    sub(0, []); return melhor;
  };
  const W0 = malha.pesos;
  const pesos = () => {
    for (const v of pontos) {
      const perto = new Set([v, ...viz[v], ...viz[v].flatMap((u) => viz[u])]), deles = new Map(); for (const u of perto) for (const [b, x] of W0[u]) deles.set(b, (deles.get(b) ?? 0) + x / perto.size + (u === v ? 1 : 0));
      const cand = [...new Set([...[...deles].concat(W0[v].has('torax') ? [] : regiao[v].some(([n]) => n === 'peitoral' || n === 'dorsal') ? [['torax', 0]] : []).filter(([b]) => W0[v].has(b) || b === 'torax').sort((a, b) => b[1] - a[1]).map(([n]) => n), ...regiao[v].map(([n]) => `${n}.E`)])].slice(0, 7), n = cand.length;
      const H = Array.from({ length: n }, () => new Array(n).fill(0)), lin = new Array(n).fill(0);
      for (const P of poses) { const d = cand.map((b) => menos(onde(P, b, v), P.alvo[v])); for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) H[i][j] += (P.peso * ponto(d[i], d[j])) / poses.length; }
      /* preso ao peso de partida e à média dos vizinhos */
      const media = new Map(); for (const u of viz[v]) for (const [b, x] of W[u]) media.set(b, (media.get(b) ?? 0) + x / viz[v].length);
      cand.forEach((b, i) => { const eh = Boolean(osso(b).musculo), a0 = eh ? 0 : W0[v].get(b) ?? 0, am = media.get(b) ?? 0, p = eh ? preso * 0.1 : preso; H[i][i] += p + liso; lin[i] += p * a0 + liso * am; });
      const r = escolher(H, lin, n); if (!r) continue;
      W[v] = new Map(r.filter(([, x]) => x > 1e-3).map(([i, x]) => [cand[i], x]));
    }
  };
  const antes = Math.sqrt(poses.reduce((s, P) => s + pontos.reduce((t, v) => t + Math.hypot(...menos(posicao(P, v, W0[v]), P.alvo[v])) ** 2, 0), 0) / (poses.length * pontos.length));
  for (let it = 0; it < voltas; it += 1) {
    for (const nome of nomes) {
      if (it === 1 && MUSCULOS[nome].fracao === undefined) { let melhor = 0.5, menor = Infinity; for (const f of [0, 0.25, 0.5, 0.75, 1]) { translacao(nome, f); const e = erroDe(nome); if (e < menor) { menor = e; melhor = f; } } translacao(nome, melhor); } else translacao(nome, osso(`${nome}.E`).musculo.fracao);
    }
    pesos();
  }
  const borda = new Set(pontos);
  for (let it = 0; it < 1; it += 1) { const N = pontos.map((v) => { const m = new Map([...W[v]].map(([b, x]) => [b, 0.6 * x])); for (const u of viz[v]) for (const [b, x] of W[u]) if (W0[v].has(b) || b === 'torax' || osso(b).musculo) m.set(b, (m.get(b) ?? 0) + (0.4 * x) / viz[v].length); const s = [...m.values()].reduce((a, b) => a + b, 0); for (const [b, x] of m) m.set(b, x / s); return m; }); pontos.forEach((v, i) => { if (borda.has(v)) W[v] = N[i]; }); }
  /* quatro casas, soma 1, e o lado direito é o espelho */
  const arrumar = (w) => { const l = [...w].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, K), s = l.reduce((t, [, x]) => t + x, 0), q = l.map(([n, x]) => [n, Math.round((x / s) * 1e4) / 1e4]).filter(([, x]) => x > 0); q[0][1] = Math.round((q[0][1] + 1 - q.reduce((t, [, x]) => t + x, 0)) * 1e4) / 1e4; return new Map(q); };
  const mexido = new Set(pontos), final = W.map((wv, v) => {
    let w = wv;
    if (!mexido.has(v)) return W0[v];
    if (longe[v] < 6) { const k = longe[v] / 6, m = new Map([...w].map(([b, q]) => [b, k * q])); for (const [b, q] of W0[v]) m.set(b, (m.get(b) ?? 0) + (1 - k) * q); w = m; }
    const [x, y, z] = V[v], s = R * (Math.abs(x) - 190 - y + 1450), fora = Math.hypot(R * (Math.abs(x) - 190 + y - 1450), z), k = passa(protege[0], protege[1], s) * passa(protege[3], protege[2], s) * passa(110, 75, fora) * passa(150, 200, Math.abs(x));
    if (k < 1e-3) return arrumar(w);
    const m = new Map([...w].map(([b, q]) => [b, (1 - k) * q])); for (const [b, q] of W0[v]) m.set(b, (m.get(b) ?? 0) + k * q); return arrumar(m);
  });
  const zona = V.map((p, v) => p[0] < -1e-3 && par[v] >= 0 && mexido.has(par[v]));
  const saida = final.map((w, v) => (zona[v] ? new Map([...final[par[v]]].map(([n, x]) => [doOutro(n), x])) : w));
  const usado = nomes.map((n) => `${n} f=${osso(`${n}.E`).musculo.fracao} t<=${Math.round(1000 * Math.max(...osso(`${n}.E`).musculo.t.flat().map(Math.abs)))} pontos=${saida.filter((w) => w.has(`${n}.E`)).length}`);
  console.log(`${versao}: ${pontos.length} pontos, erro rms ${antes.toFixed(2)} -> ${erro().toFixed(2)} mm; ${ossos.length} ossos\n  ${usado.join('\n  ')}`);
  return { ossos: ossos.slice(base.esqueleto.ossos.length), pesos: saida.flatMap((w, v) => (mesmo(w, malha.pesos[v]) ? [] : [[v, [...w]]])) };
}


const versoes = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : ['alto', 'medio'];
for (const versao of versoes) {
  const bytes = brotliCompressSync(Buffer.from(JSON.stringify(ajustar(versao, { forma: op('forma') }))));
  writeFileSync(new URL(`musculos-${versao}.json.br`, PASTA_DA_BASE_2), bytes); console.log(`${versao}: ${bytes.length} bytes`);
}
