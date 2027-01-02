/* realista-lisa-cabeca.js — a cabeça e a gola da carcaça lisa: um casco escuro só, largo em cima e que afina até o queixo, com o rosto vazado de lado a lado. Os sensores ficam numa faixa de
   vidro na testa, o contorno de luz segue a abertura inteira, e uma parede fina de cada lado desce da cúpula ao queixo. A cabeça se prende pelo queixo: um braço vai dele ao eixo de inclinar,
   entre as duas faces do pescoço. A gola sobe do decote ao pescoço numa curva só, alta atrás. Nenhum sensor fica em lugar de olho. Milímetro no repouso. */
import { casca, solido } from './carcaca-solidos.js';
import { loft, moldura } from './realista-tronco-casca.js';
import { uDeZ } from './realista-lisa-peito.js';
import { LADOS, aro, chapa, concha, juntar, placa, porAltura, retangulo, revolucao } from './realista-tronco-pecas.js';

/** O pescoço e a cabeça de placas saem inteiros; o que é do tronco, menos o colar, fica. */
export const saiDaCabeca = (q) => q.osso === 'cabeca' || q.osso === 'pescoco' || q.nome === 'colar-do-pescoco';
/** Quanto a gola passa acima do colar, atrás. */
export const GOLA_ATRAS = 17;

/* a seção pela frente e pelo fundo, em vez de centro e meio fundo */
const secao = (h, a, frente, atras, r) => ({ h, a, b: (frente - atras) / 2, c: (frente + atras) / 2, r: Math.min(r ?? 0.8 * a, a - 0.5, (frente - atras) / 2 - 0.5) });

export function cabecaLisa(f, a) {
  const { cabeca: y0, pescoco } = a, H = f.altura, meio = [];
  const um = (nome, osso, material, q) => meio.push({ nome, osso, material, ...q });
  const e = (v) => y0 + v;
  /* embaixo, o rosto, que avança numa curva só do queixo à testa; atrás dele, a barriga do casco sobe na diagonal até a ponta da aba; em cima, a cúpula, um quarto de elipse até o alto */
  const aba = e(97), frente = (v) => 75.5 - 19 * ((92 - v) / 91) ** 2, lado = porAltura([[3, 20], [7, 26], [16, 34], [30, 43], [48, 51], [64, 57], [80, 63.5], [90, 68.5], [97, 71]]), fundo = porAltura([[3, 37], [7, 33], [16, 24], [30, 9], [48, -13], [64, -35], [80, -58], [90, -71], [97, -78]]);
  const canto = (v) => 0.84 + 0.16 * Math.max(0, Math.min(1, (v - 70) / 27)) ** 2;
  const cupula = [0.24, 0.46, 0.65, 0.8, 0.905, 0.97, 0.995].map((t) => { const q = Math.sqrt(1 - t * t); return secao(aba + (H - 1.5 - aba) * t, 71 * q, -4 + 79 * q, -4 - 74 * q, 71 * q); });
  const L = loft([...[3, 7, 16, 30, 48, 64, 80, 90, 97].map((v) => secao(e(v), lado(v), frente(v), fundo(v), canto(v) * lado(v))), ...cupula]);
  /* o casco é a cúpula, do teto da abertura para cima */
  um('casco', 'cabeca', 'preto', corpo(L, [...[TETO, 78, 85, 91].map(e), aba, ...[0.13, 0.26, 0.39, 0.52, 0.64, 0.75, 0.84, 0.91, 0.96, 0.99].map((t) => aba + (H - 1.5 - aba) * t)], 44, 5));

  /* o contorno do rosto em (x, altura), com x medido sobre a curva do casco: alto e largo na testa, estreito no queixo */
  const pele = naCurva(L), hc = e(56), larga = porAltura([[e(4), 19], [e(20), 31], [e(44), 43], [e(68), 52], [e(90), 58], [e(106), 58]]);
  const potencia = (v, q) => Math.sign(v) * Math.abs(v) ** q;
  const noContorno = (k) => { const t = 2 * Math.PI * k, h = hc + potencia(Math.sin(t), 0.86) * (Math.sin(t) > 0 ? 45 : 46.2); return [larga(h) * potencia(Math.cos(t), 0.78), h]; };
  const borda = (mais) => (k) => {
    const [x, h] = noContorno(k), [ax, ah] = noContorno(k - 0.004), [bx, bh] = noContorno(k + 0.004), d = Math.hypot(bx - ax, bh - ah);
    return [x + (mais * (bh - ah)) / d, h - (mais * (bx - ax)) / d];
  };
  const volta = (mais) => { const c = borda(mais); return (k) => pele(...c(k)); };
  um('moldura-do-rosto', 'cabeca', 'preto', moldura(L, { de: volta(8), ate: volta(-1), n: 60, corte: [[0, -1], [0.3, 2.2], [0.55, 3.8], [0.85, 3.8], [1, 3], [1, -1]] }));
  um('luz-do-rosto', 'cabeca', 'luz', moldura(L, { de: volta(3.8), ate: volta(1), n: 60, corte: [[0, 2.8], [0.2, 4.6], [0.8, 4.6], [1, 2.8]] }));
  /* os sensores: um módulo deitado no meio da testa, com a câmera no meio e, dos lados, dois menores e diferentes entre si */
  const hs = e(84), no = (x, h, fora) => { const [u] = pele(x, h); return { centro: L.afastado(u, h, fora), eixo: L.normal(u, h) }; };
  const capsula = (mx, mh) => { const q = retangulo(0, hs, mx, mh, mh - 0.01, 4, 3); return (k) => q[Math.round(k * q.length) % q.length]; };
  const n = retangulo(0, 0, 9, 5, 4, 4, 3).length;
  um('modulo-dos-sensores', 'cabeca', 'borracha', disco(L, pele, capsula(33, 8), hs, { fora: 3, grossura: 4, n, m: 1 }));
  um('camera', 'cabeca', 'usinado', aro({ ...no(0, hs, 3), raio: 6.4, dentro: 4.6, largura: 2.6, borda: 0.8, n: 22 }));
  um('lente-da-camera', 'cabeca', 'vidro', revolucao([[4.9, -1], [4.2, 0.6], [2.8, 1.3], [1.2, 1.7]], { ...no(0, hs, 3), n: 18 }));
  um('sensor-auxiliar', 'cabeca', 'vidro', revolucao([[3.4, -1], [3.4, 0.6], [2.4, 1.1]], { ...no(-20, hs, 3), n: 14 }));
  um('emissor', 'cabeca', 'vidro', placa(L, { onde: (s, t) => { const h = hs - 1.7 + 3.4 * t; return pele(14 + 12 * s, h); }, fora: 3.8, grossura: 2, borda: 0.8, n: 2, m: 1, degraus: 2 }));

  /* a abertura: a testa de vidro em cima, o queixo maciço embaixo e uma parede fina de cada lado, da moldura até a barriga do casco */
  const meia = (h) => { let lo = -0.25, hi = 0.25; for (let i = 0; i < 24; i += 1) { const m = (lo + hi) / 2; if (noContorno(m)[1] < h) lo = m; else hi = m; } return noContorno((lo + hi) / 2)[0]; };
  um('testa', 'cabeca', 'vidro', placa(L, { onde: (s, t) => { const h = e(TETO + 1) + (hc + 44.6 - e(TETO + 1)) * t; return pele((2 * s - 1) * (meia(h) - 0.6), h); }, fora: 1.6, grossura: 5, borda: 1.2, n: 18, m: 6 }));
  um('queixo', 'cabeca', 'preto', corpo(L, [3, 3.8, 5.5, 9, 12, QUEIXO].map(e), 44));
  /* cada altura é um corte fechado da parede: a face de fora, a beirada redonda atrás, a de dentro e a volta sob a moldura. Atrás ela abre em arco até as duas se encontrarem no teto, e nas pontas
     mergulha no queixo e na cúpula, para as duas superfícies não ficarem uma sobre a outra */
  const tras = porAltura([[e(QUEIXO), 30], [e(30), 19], [e(46), 7], [e(56), -4], [e(62), -16], [e(66), -27], [e(TETO), -39]]), N = 12;
  const alturas = [[QUEIXO - 4, 1.5], [QUEIXO, 0], [24, 0], [34, 0], [43, 0], [51, 0], [57, 0], [62, 0], [65.5, 0], [68, 0], [TETO, 0.2], [TETO + 4, 2.4]];
  for (const s of LADOS) um(`lado-do-rosto.${s > 0 ? 'E' : 'D'}`, 'cabeca', 'preto', casca(alturas.map(([v, entra]) => {
    const h = e(v), de = pele(Math.max(3, meia(Math.max(h, hc - 45)) - 2), h)[0], ate = uDeZ(L, tras(Math.max(e(QUEIXO), Math.min(e(TETO), h))), h), em = (k, d) => L.afastado(s * (de + (ate - de) * k), h, d - entra);
    return [em(1, -5.2), ...Array.from({ length: N }, (_, i) => em(0.97 * (1 - i / (N - 1)), -7)), ...Array.from({ length: N }, (_, i) => em((i / (N - 1)) * 0.97, 0)), em(1, -1.8)];
  }), 46));

  /* a língua gira entre as duas faces do pescoço, e na frente delas o braço engrossa até entrar no queixo */
  const z0 = -6, arco = (r, de, ate, n) => Array.from({ length: n + 1 }, (_, i) => { const t = de + ((ate - de) * i) / n; return [y0 + r * Math.sin(t), z0 + r * Math.cos(t)]; });
  um('lingua-da-cabeca', 'cabeca', 'preto', chapa([...arco(10.4, -Math.PI, 0, 10), [e(3), 34], [e(QUEIXO), 34], [e(13.5), 12], [y0 + 10.4, z0]], { eixo: 0, de: -14.6, ate: 14.6, borda: 1.2 }));
  um('braco-do-queixo', 'cabeca', 'preto', casca([[12, 13, 3, 12], [20, 14, 4, 16], [25, 17.5, 5, 18], [30, 22.5, 6, 18.5], [35, 26, 6, 17], [41, 27, 6, 14]].map(([z, a, h0, h1]) => retangulo(0, e((h0 + h1) / 2), a, (h1 - h0) / 2, 3.2, 3).map(([x, y]) => [x, y, z])), 40));

  /* o pescoço: do giro sobe um bloco largo, que termina redondo em volta do eixo, com o fundo e as paredes da frente e de trás fechando a fresta sob a língua */
  um('giro-do-pescoco', 'pescoco', 'borracha', revolucao([[46, pescoco], [47.6, pescoco + 1.4], [47.6, pescoco + 3], [44, pescoco + 6]], { n: 36 }));
  um('saia-do-pescoco', 'pescoco', 'preto', revolucao([[43, pescoco + 0.2], [47, pescoco + 0.2], [47, pescoco - 3], [49.6, pescoco - 1.5], [49.6, pescoco + 1], [43, pescoco + 1]], { n: 24, anel: true }));
  um('coluna-do-pescoco', 'pescoco', 'borracha', concha({ secoes: [{ h: pescoco + 4, a: 43, b: 37, r: 34, cb: -3 }, { h: pescoco + 8, a: 37.5, b: 31, r: 24, cb: -4 }, { h: pescoco + 16, a: 34.6, b: 26, r: 12, cb: -5 }], borda: 2, lados: 28, passos: 2 }));
  /* a face avança na frente até perto do queixo, e o encosto no eixo tapa a fresta de cada lado da língua */
  um('faces-do-pescoco', 'pescoco', 'borracha', juntar(LADOS.map((s) => [
    chapa([[y0 + 2, 15.5], [y0 + 7, 13], ...arco(12, 0.95, Math.PI - 0.5, 8), [y0 + 2, -26.5], [pescoco + 10, -30], [pescoco + 10, 20]], { eixo: 0, de: Math.min(s * 17.3, s * 34), ate: Math.max(s * 17.3, s * 34), borda: 3 }),
    revolucao([[9, 15.3], [9, 19]], { centro: [0, y0, z0], eixo: [s, 0, 0], n: 16 })])));
  um('fundo-do-pescoco', 'pescoco', 'preto', juntar(
    chapa([[pescoco + 10, -26], [pescoco + 10, 17], [y0 - 12.4, 16], [y0 - 12.4, -26]], { eixo: 0, de: -18, ate: 18, borda: 1 }),
    chapa([[pescoco + 10, 13], [pescoco + 10, 20.5], [y0 - 13, 20.5], [y0 - 13, 16.5]], { eixo: 0, de: -18.2, ate: 18.2, borda: 1.5 }),
    chapa([[pescoco + 10, -30], [pescoco + 10, -26], [y0 - 1, -26.5], [y0 - 1, -30]], { eixo: 0, de: -18.2, ate: 18.2, borda: 1.5 })));
  um('tampas-do-eixo', 'pescoco', 'preto', juntar(LADOS.map((s) => revolucao([[7.4, -1], [7.4, 0.8], [6.2, 1.6]], { centro: [s * 34, y0, z0], eixo: [s, 0, 0], n: 28 }))));
  return meio;
}

/* a abertura vai do alto do queixo ao teto, em mm acima do eixo de inclinar */
const QUEIXO = 15, TETO = 70;

/** O corpo inteiro do loft, com um anel de `n` pontos em cada altura da lista, fechado nas duas pontas. Com `cava`, o fundo entra `cava` mm atrás de uma beirada, como numa casca. */
function corpo(L, alturas, n, cava = 0) {
  const V = alturas.flatMap((h) => Array.from({ length: n }, (_, i) => L.ponto(i / n, h))), F = [], K = alturas.length;
  for (let k = 0; k + 1 < K; k += 1) for (let i = 0; i < n; i += 1) { const j = (i + 1) % n, p = k * n, q = p + n; F.push([p + i, p + j, q + j], [p + i, q + j, q + i]); }
  for (const [k, sobe] of [[0, -0.3], [K - 1, 1]]) {
    const anel = V.slice(k * n, (k + 1) * n), c = V.push([0, alturas[k] + sobe, anel.reduce((t, p) => t + p[2] / n, 0)]) - 1;
    if (k || !cava) { for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; F.push([c, k * n + (k ? i : j), k * n + (k ? j : i)]); } continue; }
    /* a beirada de 7 mm e, dela para dentro, o teto fundo */
    V[c][1] += cava;
    const i0 = V.length, m = V[c][2]; for (const y of [0, cava]) for (const [x, , z] of anel) { const q = 1 - (7 + y / 2) / Math.hypot(x, z - m); V.push([x * q, alturas[0] + y, m + (z - m) * q]); }
    for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; F.push([j, i, i0 + i], [j, i0 + i, i0 + j], [i0 + j, i0 + i, i0 + n + i], [i0 + j, i0 + n + i, i0 + n + j], [c, i0 + n + j, i0 + n + i]); }
  }
  return solido(V, F, 50);
}

/** O ponto `[u, h]` do loft que fica a `x` mm da linha do meio, medidos sobre a curva da seção, e não em linha reta. */
function naCurva(L) {
  const N = 120, alcance = 0.36, secoes = new Map();
  const trechos = (h) => {
    const chave = h.toFixed(3);
    if (!secoes.has(chave)) { const soma = [0]; let p = L.ponto(0, h); for (let i = 1; i <= N; i += 1) { const q = L.ponto((alcance * i) / N, h); soma.push(soma[i - 1] + Math.hypot(q[0] - p[0], q[2] - p[2])); p = q; } secoes.set(chave, soma); }
    return secoes.get(chave);
  };
  return (x, h) => {
    const soma = trechos(h), d = Math.abs(x); let i = 1; while (i < N && soma[i] < d) i += 1;
    return [Math.sign(x) * (alcance / N) * (i - 1 + (d - soma[i - 1]) / (soma[i] - soma[i - 1])), h];
  };
}

/** Uma tampa sobre o loft dentro de `contorno(k)` `[x, h]`, em anéis que encolhem até o meio, na altura `hc`. `pele` leva `[x, h]` ao loft. */
function disco(L, pele, contorno, hc, { fora, grossura, n, m }) {
  const V = [], F = [], borda = Array.from({ length: n }, (_, i) => contorno(i / n));
  const em = (x, h, d) => V.push(L.afastado(...pele(x, h), d)) - 1;
  const aneis = [borda.map(([x, h]) => em(x, h, fora - grossura)), ...Array.from({ length: m }, (_, j) => { const q = 1 - j / (m + 0.4); return borda.map(([x, h]) => em(x * q, hc + (h - hc) * q, fora)); })];
  for (let j = 0; j + 1 < aneis.length; j += 1) for (let i = 0; i < n; i += 1) {
    const k = (i + 1) % n, [p, q] = [aneis[j], aneis[j + 1]];
    F.push([p[i], p[k], q[k]], [p[i], q[k], q[i]]);
  }
  const alto = em(0, hc, fora), fundo = em(0, hc, fora - grossura);
  for (let i = 0; i < n; i += 1) { const k = (i + 1) % n; F.push([aneis.at(-1)[i], aneis.at(-1)[k], alto], [aneis[0][k], aneis[0][i], fundo]); }
  return solido(V, F, 40);
}

/**
 * A gola: da beirada no peito, que `borda(u, mm)` dá em pontos e segue por 9 mm a superfície dele, até a boca do giro, de raio `raio` na altura `topo`, em curva côncava, com `atras` mm a mais de altura na metade de trás.
 */
export function gola({ borda, raio, topo, atras, espessura = 4, n = 44, m = 8 }) {
  const V = [], F = [], anel = [];
  for (let i = 0; i < n; i += 1) {
    const P = borda(i / n, 0), A = borda(i / n, 9), t0 = Math.atan2(A[0], A[2] + 2), B = [raio * Math.sin(t0), topo, raio * Math.cos(t0)];
    const costas = Math.max(0, -Math.cos(t0)) ** 1.5, fora = [P];
    for (let j = 0; j <= m; j += 1) {
      const t = j / m, sobe = t ** 1.9;
      fora.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * sobe + atras * costas * Math.sin(Math.PI * Math.min(1, t / 0.86) ** 1.1) ** 1.2, A[2] + (B[2] - A[2]) * t]);
    }
    /* o avesso fica escondido no corpo: bastam as pontas e dois pontos no meio */
    const avesso = fora.filter((_, j) => [0, 1, Math.round(1 + m / 3), Math.round(1 + (2 * m) / 3), m + 1].includes(j));
    anel.push([...fora, ...avesso.reverse().map(([x, y, z]) => [x * 0.985, y - espessura, z * 0.985])].map((p) => V.push(p) - 1));
  }
  const J = anel[0].length;
  for (let i = 0; i < n; i += 1) for (let j = 0; j < J; j += 1) {
    const [p, q] = [anel[i], anel[(i + 1) % n]], k = (j + 1) % J;
    F.push([p[j], q[j], q[k]], [p[j], q[k], p[k]]);
  }
  return solido(V, F, 50);
}
