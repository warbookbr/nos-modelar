/* realista-nivel-perto-tronco.js — a cintura, o tronco, o pescoço e a cabeça do nível de computador, sobre as mesmas superfícies do realista: peito em V com a linha de painel, costas com a calha, caixa lombar, cabo, capacete, visor com moldura e luz e as cápsulas. Tudo num osso só, o tronco. Milímetro. */
import { aneis, cilindro, forma, juntar, prisma, remendo, tubo, volta, voltaRedonda } from './realista-nivel-perto-formas.js';
import { corpoDoTronco } from './realista-tronco-peito.js';
import { loft, porAltura } from './realista-tronco-pecas.js';
import { base } from './realista-solidos.js';

const LADOS = [1, -1];
const achatar = (q, fz, c) => forma(q.vertices.map(([x, y, z]) => [x, y, c + z * fz]), q.faces, 40);
const giro = (perfilDe, n) => perfilDe.map(([r, h]) => Array.from({ length: n }, (_, i) => [r * Math.cos((2 * Math.PI * i) / n), h, r * Math.sin((2 * Math.PI * i) / n)]));

export function tronco(f, a) {
  const { p, folga: g, motores } = a, meio = [];
  const um = (nome, material, q) => meio.push({ nome, osso: 'tronco', material, ...q });
  const L = corpoDoTronco(p);
  cintura(um, p, g, motores.tronco);
  peito(um, p, L);
  ombros(um, p, motores['ombro-inclinar.E']);
  pescoco(um, a);
  cabeca(um, f.altura, a.cabeca + 12);
  return meio;
}

function cintura(um, p, g, motor) {
  const de = motor.centro[1] + motor.espessura / 2 + g, c = p.cintura;
  /* o disco com a saia que desce por fora do motor, sem encostar */
  um('disco-da-cintura', 'preto', aneis(giro([[63.5, de + 0.2], [64, de - 7], [66.5, c + 44.5], [63, c + 48]], 8)));
  um('nucleo-da-cintura', 'preto', cilindro([0, c + 66, 0], 1, 26, c + 50, c + 92, 6));
  um('flange-da-cintura', 'prata', cilindro([0, c + 49, 0], 1, 68.5, c + 46, c + 52, 10, { fase: 0 }));
  const corte = [[c + 49, -26], [c + 49, 43], [c + 56, 43], [c + 80, 35], [c + 80, -26]];
  um('garfo-da-cintura', 'preto', juntar(LADOS.map((s) => prisma(0, corte, Math.min(s * 28, s * 50), Math.max(s * 28, s * 50)))));
  const C = loft([{ h: c + 36, a: 75, b: 72, r: 72 }, { h: c + 62, a: 77, b: 74, r: 74 }, { h: c + 92, a: 70, b: 68, r: 68 }]);
  const ponta = (s) => Math.max(0, Math.abs(2 * s - 1) - 0.62) / 0.38;
  um('carenagem-da-cintura', 'prata', remendo(C, (s, t) => { const u = 0.22 + 0.56 * s, b = c + 47 + 18 * ponta(s) ** 2; return [u, b + (c + 82 - 3 * ponta(s) ** 2 - b) * t]; }, { n: 4, m: 2, fora: 0, grossura: 8 }));
}

/* o tronco é uma casca só: os anéis seguem as linhas do peito, e o degrau do peitoral e o das clavículas são anéis que mudam de afastamento; atrás, o meio entra e vira a calha */
function peito(um, p, L) {
  const c = p.cintura, o = p.ombro;
  /* a metade da frente em fração da volta, com o meio de trás afundado */
  const us = [0, 0.07, 0.17, 0.28, 0.43, 0.48, 0.52, 0.57, 0.72, 0.83, 0.93];
  const frente = (u) => { const d = Math.min(u, 1 - u); return d <= 0.19 ? d / 0.19 : 1; };
  const eFrente = (u) => Math.min(u, 1 - u) < 0.2;
  /* a fração k (de -1 a 1) do peito para cada u da frente */
  const k = (u) => frente(u);
  const baixoA = (u) => (eFrente(u) ? c + 183 + 34 * k(u) ** 1.25 + 6 * k(u) ** 6 : c + 186);
  const baixoC = (u) => (eFrente(u) ? o + 6 + 20 * k(u) ** 1.4 + 5 * k(u) ** 6 : o + 14);
  const costas = (u) => (Math.abs(u - 0.5) < 0.03 ? -2 : Math.abs(u - 0.5) < 0.2 ? 5 : 3);
  const peitoral = (u) => (eFrente(u) ? 3 + 8 * Math.min(1, (0.2 - Math.min(u, 1 - u)) / 0.05) : costas(u));
  const linhas = [
    [() => c + 141, () => 0.5], [(u) => baixoA(u) - 2.5, (u) => Math.min(3, costas(u))], [baixoA, peitoral],
    [(u) => baixoC(u) - 4, (u) => peitoral(u)], [baixoC, (u) => peitoral(u) + 3.5], [() => o + 38, (u) => (eFrente(u) ? peitoral(u) - 1 : costas(u))], [() => o + 53, (u) => Math.min(3, costas(u))],
  ];
  um('casca-do-tronco', 'prata', aneis(linhas.map(([h, fora]) => us.map((u) => L.afastado(u, h(u), fora(u)))), { vinco: 50 }));
  /* a linha de painel do peito: uma tira no degrau de cima do peitoral, nas mesmas colunas da casca, que sai à frente dele o bastante para se ver */
  um('linha-do-peito', 'preto', aneis([0.83, 0.93, 0, 0.07, 0.17].map((u) => {
    const de = L.afastado(u, baixoC(u) - 4, peitoral(u)), ate = L.afastado(u, baixoC(u), peitoral(u) + 3.5), n = L.normal(u, baixoC(u) - 2);
    const no = (k, fora) => de.map((x, e) => x + (ate[e] - x) * k + n[e] * fora);
    return [no(-0.25, -2), no(0.25, 3.2), no(0.9, 1.2)];
  })));
  um('ventre', 'prata', aneis([[c + 80, 1], [c + 144, 2]].map(([h, fora]) => Array.from({ length: 8 }, (_, i) => L.afastado((i + 0.5) / 8, h, fora)))));

  /* as costas: a calha escura no vão entre as omoplatas */
  const tira = (x0, x1, h0, h1, q) => remendo(L, (s, t) => { const h = h0 + (h1 - h0) * t, x = x0 + (x1 - x0) * s; return [L.uDeX(x, h, true), h]; }, q);
  um('calha-das-costas', 'preto', tira(-6, 6, c + 150, o + 42, { n: 2, m: 4, fora: 1.6, grossura: 5 }));

  /* a caixa lombar e o cabo que sai dela para a cintura */
  const y0 = c + 92, y1 = c + 143, m = (y0 + y1) / 2;
  um('caixa-lombar', 'prata', prisma(1, [[-40, -62], [-86, -68], [-100, -40], [-100, 40], [-86, 68], [-40, 62]], y0, y1, { chanfro: 5 }));
  um('puxador-da-caixa', 'preto', prisma(2, [[-22, m - 6], [22, m - 6], [22, m + 8], [-22, m + 8]], -102, -97));
  um('cabo-da-bateria', 'preto', tubo([[62, m - 6, -68], [76, m - 10, -62], [75, c + 80, -48], [52, c + 73, -24]], 4.3, 4, [true, true]));
}

/* o colar e o aro em que o motor de ombro sai do tronco */
function ombros(um, p, flange) {
  const [x, y, z] = flange.centro, r = flange.diametro / 2, borda = x + flange.espessura / 2;
  for (const s of LADOS) {
    const lado = s > 0 ? 'E' : 'D';
    um(`colar-do-ombro.${lado}`, 'prata', cilindro([s * (borda - 12), y, z], 0, r + 3, s * (borda - 12) - (s > 0 ? 13 : 13.4), s * (borda - 12) + (s > 0 ? 13.4 : 13), 8));
  }
}

function pescoco(um, { pescoco: py, cabeca: cy, topoDoTronco: topo, folga: g }) {
  um('colar-do-pescoco', 'preto', achatar(aneis(giro([[60, topo - 8], [52, topo + 10], [44, py - g]], 8)), 0.78, -5));
  um('giro-do-pescoco', 'prata', cilindro([0, py + 2, 0], 1, 49.4, py - g - 0.4, py + 5, 8, { fase: 0 }));
  um('coluna-do-pescoco', 'preto', aneis([[py + 4, 42, 36, 30, 0, -4], [py + 14, 28, 24, 21, 0, 0], [py + 37, 22, 16, 6, 0, 0]].map(voltaRedonda(6))));
  um('tambor-da-cabeca', 'preto', cilindro([0, cy, -6], 0, 12.4, -44, 44, 5));
  um('faces-do-cranio', 'preto', juntar(LADOS.map((s) => prisma(0, [[cy - 13, -6], [cy - 9, -15], [cy + 22, -26], [cy + 22, 14], [cy - 9, 3]], Math.min(s * 32, s * 43), Math.max(s * 32, s * 43)))));
  um('cabo-do-pescoco', 'preto', tubo([[17, py + 5, -34], [21, py + 17, -31], [20, cy - 3, -19]], 3.4, 3, [true, true]));
}

const VOLTA = 430;

function cabeca(um, H, piso) {
  const alto = H - 5 - piso, em = (t) => piso + alto * t;
  const L = loft([
    { h: em(0), a: 40, b: 44, r: 18, c: 4 }, { h: em(0.1), a: 52, b: 58, r: 24, c: 5 }, { h: em(0.28), a: 61, b: 68, r: 30, c: 3 }, { h: em(0.48), a: 65, b: 72, r: 40, c: 0 },
    { h: em(0.66), a: 63, b: 71, r: 46, c: -3 }, { h: em(0.82), a: 55, b: 62, r: 46, c: -5 }, { h: em(0.93), a: 40, b: 46, r: 36, c: -6 }, { h: em(0.98), a: 24, b: 28, r: 23, c: -6 }, { h: em(1), a: 11, b: 13, r: 11, c: -6 }]);
  const anel = (h, fora) => Array.from({ length: 8 }, (_, i) => L.afastado(i / 8, h, fora));
  um('miolo-da-cabeca', 'preto', aneis([em(0), em(0.35), em(0.85)].map((h) => anel(h, -0.5))));
  const beira = porAltura([[0, em(0.715)], [0.1, em(0.71)], [0.165, em(0.66)], [0.215, em(0.57)], [0.3, em(0.55)], [0.4, em(0.4)], [0.5, em(0.37)]]);
  const borda = (u) => beira(Math.min(u, 1 - u));
  um('calota', 'prata', calota(L, borda, 14));

  const W = porAltura([[em(0.07), 40], [em(0.14), 53], [em(0.28), 67], [em(0.52), 76], [em(0.6), 74], [em(0.66), 62]]);
  um('placa-do-rosto', 'preto', remendo(L, (s, t) => { const h = em(0.07) + (em(0.66) - em(0.07)) * t; return [((2 * s - 1) * W(h)) / VOLTA, h]; }, { n: 7, m: 4, fora: 3, grossura: 6 }));
  const contornoDoRosto = [[46, 0.075], [76, 0.45], [64, 0.655], [26, 0.668], [-26, 0.668], [-64, 0.655], [-76, 0.45], [-46, 0.075], [0, 0.058]];
  const no = (k, mais, d) => {
    const [X, T] = contornoDoRosto[k], dx = X, dy = (T - 0.365) * alto, m = Math.hypot(dx, dy);
    return L.afastado((X + (mais * dx) / m) / VOLTA, em(T) + (mais * dy) / m, d);
  };
  um('moldura-do-rosto', 'prata', volta(contornoDoRosto.length, (k) => [no(k, 6.5, -0.5), no(k, 2.5, 6), no(k, -2.5, 2)], 40));
  um('luz-da-testa', 'luz', remendo(L, (s, t) => { const q = 2 * s - 1; return [(q * 46) / VOLTA, em(0.594 + 0.036 * t) - 3.5 * q * q]; }, { n: 5, m: 2, fora: 5.6, grossura: 3 }));
  /* o bloco da câmera, em pé e fora do meio */
  const col = -21, quadro = [[0, -25], [11, -15], [11, 15], [0, 25], [-11, 15], [-11, -15]];
  const q = (k, m, d) => L.afastado((col + quadro[k][0] * m) / VOLTA, em(0.36) + quadro[k][1] * m, d);
  um('moldura-dos-sensores', 'prata', volta(quadro.length, (k) => [q(k, 1.08, 2.5), q(k, 0.95, 4.6), q(k, 0.82, 2.5)]));

  for (const s of LADOS) {
    const lado = s > 0 ? 'E' : 'D', u = (s * 108) / VOLTA, c = L.afastado(u, em(0.36), 0), B = base(L.normal(u, em(0.36)), [0, 1, 0]);
    const roda = (r, d, n) => Array.from({ length: n }, (_, k) => [0, 1, 2].map((e) => c[e] + (B.u[e] * Math.cos((2 * Math.PI * k) / n) + B.v[e] * Math.sin((2 * Math.PI * k) / n)) * r + B.w[e] * d));
    um(`capsula.${lado}`, 'prata', aneis([roda(27, -5, 10), roda(25, 8.5, 10)]));
    um(`miolo-da-capsula.${lado}`, 'preto', aneis([roda(20, 7, 8), roda(17, 11, 8)]));
    um(`queixo.${lado}`, 'prata', remendo(L, (a_, t) => [s * (0.19 + 0.17 * a_), em(0.06 + 0.04 * a_) + (em(0.2) - em(0.06 + 0.04 * a_)) * t], { n: 2, m: 2, fora: 5, grossura: 6 }));
  }
  um('nuca', 'prata', remendo(L, (s, t) => { const u = 0.39 + 0.22 * s, a_ = em(0.09), b = borda(u) - 4; return [u, a_ + (b - a_) * t]; }, { n: 3, m: 3, fora: 4.4, grossura: 6 }));
  const olho = L.afastado(-21 / VOLTA, em(0.43), 3), B_ = base(L.normal(-21 / VOLTA, em(0.43)));
  const rodaDaLente = (r, d) => Array.from({ length: 6 }, (_, k) => [0, 1, 2].map((e) => olho[e] + (B_.u[e] * Math.cos((Math.PI * k) / 3) + B_.v[e] * Math.sin((Math.PI * k) / 3)) * r + B_.w[e] * d));
  um('lente-da-camera', 'prata', aneis([rodaDaLente(5.5, -1), rodaDaLente(4, 2.2)]));
  um('filete-de-tras', 'luz', remendo(L, (a_, t) => [0.5 + 0.07 * (2 * a_ - 1), em(0.56) - 4 + 11 * t], { n: 4, m: 2, fora: 10.6, grossura: 4 }));
}

function calota(L, borda, n) {
  const niveis = [0, 0.4, 0.75], V = [], F = [], ocultas = new Set();
  for (const t of niveis) for (let i = 0; i < n; i += 1) { const u = i / n, b = borda(u); V.push(L.afastado(u, b + (L.h1 - b) * t ** 0.85, 5.5)); }
  const J = niveis.length, id = (j, i) => j * n + (i % n);
  for (let j = 0; j + 1 < J; j += 1) for (let i = 0; i < n; i += 1) F.push(...(i < n / 2 ? [[id(j, i), id(j, i + 1), id(j + 1, i + 1)], [id(j, i), id(j + 1, i + 1), id(j + 1, i)]] : [[id(j, i), id(j, i + 1), id(j + 1, i)], [id(j, i + 1), id(j + 1, i + 1), id(j + 1, i)]]));
  const a = L.ponto(0, L.h1), b = L.ponto(0.5, L.h1), topo = V.push([0, L.h1 + 5.5, (a[2] + b[2]) / 2]) - 1;
  for (let i = 0; i < n; i += 1) F.push([id(J - 1, i), id(J - 1, i + 1), topo]);
  const dentro = Array.from({ length: n }, (_, i) => V.push(L.afastado(i / n, borda(i / n), -1.5)) - 1);
  for (let i = 0; i < n; i += 1) F.push([id(0, i + 1), id(0, i), dentro[i]], [id(0, i + 1), dentro[i], dentro[(i + 1) % n]]);
  const c = V.push([0, L.h1 - 30, (a[2] + b[2]) / 2]) - 1;
  for (let i = 0; i < n; i += 1) { ocultas.add(F.length); F.push([dentro[(i + 1) % n], dentro[i], c]); }
  return forma(V, F, 80, ocultas);
}
