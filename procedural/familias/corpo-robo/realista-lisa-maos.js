/* realista-lisa-maos.js — a mão da carcaça lisa: a palma escura num corpo só, com arcos de pega em volta do polegar, e o dorso claro numa malha só, com quatro nervuras que acabam nos nós. Cada dedo são
   dois elos, como os da corrente: a falange clara, numa pele só que abraça as duas juntas em garfo, com um pino de cada lado, e a ponta numa curva só, escura por baixo e de lombo claro. Pelo lado
   da palma o dedo é todo escuro. A ponta ocupa o comprimento das duas últimas falanges do arranjo e gira na junta 2; a junta 3 desses quatro dedos continua no esqueleto, sem peça. O polegar nasce
   de uma sanfona larga e tem as três juntas. Os eixos e a face da palma são os do arranjo. `maosLisas(ficha, arranjo)` devolve peças `{ nome, osso, material, vertices, faces, normais }`, em mm. */
import { cruz, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { casca, secao, solido } from './carcaca-solidos.js';
import { doisLados } from './realista-partes.js';
import { casco, circulo, concha, juntar, revolucao } from './realista-solidos.js';

/** Diz se a peça é da mão de placas ou da manga do punho, que esta região troca. */
export const saiDaMao = (q) => /^(mao|indicador-\d|medio-\d|anelar-\d|minimo-\d|polegar-\d)\.[ED]$/.test(q.osso) || /^manga-do-punho\.[ED]$/.test(q.nome);

/* a junta, como a da corrente: a cabeça de raio `CABECA` gira entre duas placas de raio `PLACA`, presas pelo pino, e o que não gira com a placa fica fora de `LIVRE` */
const CABECA = 6.5, PLACA = 6.1, LIVRE = 6.5, MEIA_CABECA = 3.6, MEIA_PLACA = 3.95;
const entre = (v, a, b) => Math.max(a, Math.min(b, v)), mistura = (a, b, t) => a + (b - a) * t;

/* o referencial de um dedo: `n` para o dorso, `d` ao longo, `w` o eixo da dobra */
function doDedo(raiz, direcao, palma = [-1, 0, 0]) {
  const d = unitario(direcao), w = unitario(cruz(d, palma)), n = cruz(d, w);
  return { n, d, w, em: (a, t, c) => [0, 1, 2].map((e) => raiz[e] + n[e] * a + d[e] * t + w[e] * c) };
}
/* onde um corpo começa, contado do eixo da junta: em volta da cabeça (`raio`), com o lado da palma em esquadria, para dobrar 90 graus */
const emVolta = (raio) => (a) => (a > 0 ? Math.max(1.6, Math.sqrt(Math.max(0, raio ** 2 - a * a))) : Math.max(raio, 1.2 - a));
const daCabeca = emVolta(6.95), daPlaca = emVolta(LIVRE);
/* o corpo entre `de(a)` e `ate(a)`, em anéis `[parte do caminho, escala da altura, escala da largura]`; as pontas são tampadas em tiras, para a curva em volta da junta não ser cortada por uma corda */
function corpo(em, { ht, hb, hw, e = 2.6 }, de, ate, aneis, vinco = 50, n = 12) {
  const volta = secao(n, e), V = aneis.flatMap(([t, k, kw = k]) => volta.map(([x, y]) => { const a = x * (x > 0 ? ht : hb) * k; return em(a, mistura(de(a), ate(a), t), y * hw * kw); })), f = [], u = (aneis.length - 1) * n;
  for (let k = 0; k < u; k += n) for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; f.push([k + i, k + j, k + n + j], [k + i, k + n + j, k + n + i]); }
  for (const [b, vira] of [[0, true], [u, false]]) for (let i = 0; i < n / 2; i += 1) {
    const [p, q, r, s] = [i, i + 1, (n - i - 1) % n, (n - i) % n].map((v) => b + v);
    for (const t of [[p, q, r], [p, r, s]]) if (new Set(t).size === 3) f.push(vira ? [t[0], t[2], t[1]] : t);
  }
  return solido(V, f, vinco);
}
/* a altura da pele do dedo a `w` do meio, e onde a falange começa no dorso, numa linha reta de um lado ao outro do garfo */
const REDONDO = 2.3, naPele = (w, hw, h) => h * Math.max(0, 1 - (w / hw) ** REDONDO) ** (1 / REDONDO), divisaDoDorso = (hw, ht) => daCabeca(naPele(MEIA_PLACA, hw, ht));
/* a cabeça da junta em `c`, com o pescoço para o lado `s`: a metade do dorso, clara e rente à falange, e a da palma, escura */
function cabeca(F, c, s, { ht, hw }, nome, osso, um, material = 'prata') {
  const lado = naPele(MEIA_CABECA, hw, ht) - 0.15, ate = divisaDoDorso(hw, ht) - 0.95;
  const arco = (de, ate, n) => Array.from({ length: n + 1 }, (_, i) => { const g = ((de + ((ate - de) * i) / n) * Math.PI) / 180; return [CABECA * Math.sin(g), c - s * CABECA * Math.cos(g)]; });
  const cima = (a) => [[a - 3, c + s * 9], [a - 0.2, c + s * 2.6], [a, c - s * ate], ...arco(48, 0, 2), [0, c + s * 9]], baixo = [[0, c + s * 9], ...arco(0, -105, 5), [-4.6, c + s * 9]];
  um(nome, osso, material, casca([[-MEIA_CABECA, lado], [0, ht - 0.15], [MEIA_CABECA, lado]].map(([w, a]) => cima(a).map(([x, t]) => F.em(x, t, w))), 40));
  um(`${nome}-por-baixo`, osso, 'borracha', casca([-MEIA_CABECA, MEIA_CABECA].map((w) => baixo.map(([x, t]) => F.em(x, t, w))), 40));
}
const pinos = (F, ts) => juntar(ts.flatMap(([t, hw]) => [-1, 1].map((s) => revolucao([[1.75, -0.7], [1.6, 0.25]], { centro: F.em(0, t, s * hw), eixo: vezes(F.w, s), n: 8 }))));

/* a pele da falange, numa malha só: em volta do dedo entre as juntas e, nas duas pontas, um garfo de faces redondas que abraça a cabeça. Meia largura `h0` na base e `h1` na frente */
function pele(F, c, { ht, hb, h0, h1 }) {
  const alto = naPele, V = [], f = [], ponto = (a, t, w) => V.push(F.em(a, t, w)) - 1, quad = (p, q, u, v) => { for (const t of [[p, q, u], [p, u, v]]) if (new Set(t).size === 3) f.push(t); };
  /* a volta, do meio do dorso para +w, pela palma e de volta; `S` marca as quatro emendas com a face de dentro do garfo */
  const meia = (hw, t) => { const m = MEIA_PLACA, l = [[alto(m * 0.55, hw, ht), m * 0.55], [alto(m, hw, ht), m], ...[0.82, 0.96].map((k) => [alto(k * hw, hw, ht), k * hw]), [0, hw], ...[0.96, 0.82].map((k) => [-alto(k * hw, hw, hb), k * hw]), [-alto(m, hw, hb), m], [-alto(m * 0.55, hw, hb), m * 0.55]]; return [[ht, 0], ...l, [-hb, 0], ...l.slice().reverse().map(([a, w]) => [a, -w])].map(([a, w]) => [a, w, t]); };
  const N = 20, EMENDAS = [2, 8, 12, 18], dentro = (i) => i <= 2 || i >= 18 || (i >= 8 && i <= 12);
  const miolo = [[7.8, 0.3], [c - 7.8, 0.7]].map(([t, k]) => meia(mistura(h0, h1, k) * 0.985, t).map(([a, w]) => ponto(a, t, w)));
  const pontas = [[0, 1, h0], [c, -1, h1]].map(([j, s, hw]) => {
    const volta = meia(hw, 0), redondo = (a, raio) => j - s * Math.sqrt(Math.max(0.2, raio * raio - a * a));
    const fora = volta.map(([a, w], i) => (dentro(i) && !EMENDAS.includes(i) ? null : ponto(a, redondo(a, EMENDAS.includes(i) ? PLACA : PLACA - 0.5), w)));
    const corte = volta.map(([a, w], i) => (dentro(i) ? ponto(a, j + s * (i <= 2 || i >= 18 ? divisaDoDorso(hw, ht) : daCabeca(a)), w) : null));
    /* a face de dentro de cada lado do garfo e o fundo, em volta da cabeça, nas mesmas alturas dos dois lados */
    const lado = (de, sinal) => [0, 1, 2, 3, 4, 5, 6].map((k) => { const i = sinal > 0 ? 2 + k : 18 - k, a = volta[i][0]; return k === 0 || k === 6 ? [fora[i], corte[i]] : [ponto(a, redondo(a, PLACA), de), ponto(a, j + s * daCabeca(a), de)]; });
    return { s, fora, corte, L: lado(MEIA_PLACA, 1), R: lado(-MEIA_PLACA, -1) };
  });
  for (let i = 0; i < N; i += 1) quad(miolo[0][i], miolo[0][(i + 1) % N], miolo[1][(i + 1) % N], miolo[1][i]);
  for (const [q, { s, fora, corte, L, R }] of pontas.entries()) {
    const M = miolo[q], F0 = f.length;
    for (let i = 0; i < N; i += 1) {
      const j = (i + 1) % N;
      if (dentro(i) && dentro(j)) quad(corte[i], corte[j], M[j], M[i]);
      else { quad(fora[i], fora[j], M[j], M[i]); if (EMENDAS.includes(i)) f.push([fora[i], M[i], corte[i]]); if (EMENDAS.includes(j)) f.push([fora[j], corte[j], M[j]]); }
    }
    for (let k = 0; k < 6; k += 1) {
      quad(L[k][1], L[k + 1][1], L[k + 1][0], L[k][0]); quad(R[k + 1][1], R[k][1], R[k][0], R[k + 1][0]);
      quad(L[k][0], L[k + 1][0], fora[3 + k], fora[2 + k]); quad(R[k + 1][0], R[k][0], fora[18 - k], fora[17 - k]);
      quad(R[k][1], R[k + 1][1], L[k + 1][1], L[k][1]);
    }
    /* a meia-lua do dorso e a da palma, acima e abaixo das emendas */
    for (const l of [[18, 19, 0, 1, 2], [8, 9, 10, 11, 12]]) for (let k = 1; k + 1 < l.length; k += 1) f.push([corte[l[0]], corte[l[k + 1]], corte[l[k]]]);
    if (s < 0) for (let k = F0; k < f.length; k += 1) f[k] = [f[k][0], f[k][2], f[k][1]];
  }
  return solido(V, f, 42);
}
/* o elo de fora: a falange clara, com um pino de cada lado em cada junta e a almofada escura no lado da palma */
function falange(F, c, nome, um, m) {
  um(nome, nome, 'prata', pele(F, c, m));
  um(`${nome}-pinos`, nome, 'preto', pinos(F, [[0, m.h0], [c, m.h1]]));
  const meio = c / 2, oval = secao(8, 7, 0.5), anel = (a, dt, w) => oval.map(([x, y]) => F.em(a, meio + x * dt, y * w)), largo = MEIA_PLACA + 0.9;
  um(`${nome}-almofada`, nome, 'borracha', casca([anel(-m.hb + 1.6, meio - 6.95, largo), anel(-m.hb - 0.1, meio - 7.2, largo), anel(-m.hb - 0.7, meio - 8.1, largo - 1)], 50));
}
/* o elo de dentro: a ponta do dedo, numa curva só para o lado da palma, escura por baixo e dos lados, com o lombo claro */
function ponta(F, L, nome, um, { h1: hw, ht }, curva) {
  const N = 40, P = [[0, 0, 0]];
  for (let i = 1; i <= N; i += 1) { const u = i / N, g = curva * entre((u - 0.12) / 0.7, 0, 1) * (Math.PI / 180), [a, t] = P[i - 1]; P.push([a - Math.sin(g) * (L / N), t + Math.cos(g) * (L / N), g]); }
  const em = (a, t, w) => { const q = entre((t / L) * N, 0, N), i = Math.min(N - 1, Math.floor(q)), [a0, t0, g] = P[i].map((v, e) => mistura(v, P[i + 1][e], q - i)); return F.em(a0 + a * Math.cos(g), t0 + a * Math.sin(g), w); };
  const fim = () => L, m = { ht: ht - 0.5, hb: ht - 1.1, hw: hw - 0.3, e: 2.3 };
  cabeca(F, 0, 1, { ht, hw }, `${nome}-cabeca`, nome, um);
  um(`${nome}-ponta`, nome, 'borracha', corpo(em, m, daPlaca, fim, [[0, 0.9, 0.93], [0.07, 0.97, 1], [0.35, 0.94, 0.95], [0.6, 0.83, 0.86], [0.78, 0.71, 0.74], [0.9, 0.53, 0.56], [0.97, 0.31, 0.34], [1, 0.1, 0.12]], 70));
  /* o lombo: a pele de cima da mesma forma, 0,5 mm para fora, que se fecha em curva antes da ponta */
  const escala = (f) => perfil(f, [[0, 0.97], [0.1, 0.99], [0.35, 0.95], [0.6, 0.84], [0.78, 0.72], [0.9, 0.56]]), tiras = [[0, 0.9], [0.04, 1], [0.3, 0.98], [0.52, 0.94], [0.68, 0.84], [0.78, 0.62], [0.83, 0.3]];
  um(nome, nome, 'prata', casca(tiras.map(([f, abre]) => {
    const k = escala(f), arco = [-64, -48, -25, 0, 25, 48, 64].map((g) => { const r = (g * abre * Math.PI) / 180; return [(m.ht + (f === 0 ? 0 : 0.5)) * k * Math.cos(r) ** 0.87, (m.hw + 0.25) * k * Math.sign(r) * Math.abs(Math.sin(r)) ** 0.87]; });
    const baixo = [arco[6], arco[0]].map(([a, w]) => [a - 1.6, w * 0.8]);
    return [...arco, ...baixo].map(([a, w]) => em(a, mistura(daPlaca(a) + 0.2, L, f), w));
  }), 50));
}

/* as meias medidas de cada dedo: a altura do dorso e a da palma, e a largura na base e na frente da falange */
const MEDIDA = { indicador: { ht: 7.1, hb: 5.8, h0: 6.9, h1: 6.4 }, medio: { ht: 7.2, hb: 5.9, h0: 7.1, h1: 6.6 }, anelar: { ht: 7, hb: 5.8, h0: 6.8, h1: 6.3 }, minimo: { ht: 6.6, hb: 5.5, h0: 6.2, h1: 5.7 }, polegar: { ht: 7.5, hb: 6.2, h0: 7.6, h1: 7.1 } };
/* a base do polegar: o raio da parte redonda, dentro da sanfona */
const BOLA = 8.2;

function dedo(d, um) {
  const F = (anda) => doDedo(d.raiz.map((v, e) => v + d.direcao[e] * anda), d.direcao, d.normal), [c1, c2, c3] = d.falanges, m = MEDIDA[d.nome];
  if (d.nome !== 'polegar') {
    /* dois trechos: a falange e a ponta, que leva junto o comprimento da última junta */
    falange(F(0), c1, `${d.nome}-1`, um, m);
    return ponta(F(c1), c2 + c3 + 2, `${d.nome}-2`, um, m, 24);
  }
  /* o polegar: a base escura, redonda por dentro da sanfona, e depois os mesmos dois elos */
  const B = F(0), bola = [1, 2, 3, 4, 5].map((i) => { const g = (Math.PI * i) / 10; return [BOLA * Math.sin(g), -BOLA * Math.cos(g)]; });
  um('polegar-1', 'polegar-1', 'borracha', juntar(revolucao([...bola, [BOLA, 2]], { centro: d.raiz, eixo: B.d, n: 14, vinco: 50 }), corpo(B.em, { ht: 7.7, hb: 8.2, hw: 8.3, e: 2.2 }, () => 0, (a) => c1 - daPlaca(a), [[0, 0.96], [0.25, 0.98], [0.85, 0.9], [1, 0.8]])));
  cabeca(B, c1, -1, { ht: m.ht, hw: m.h0 }, 'polegar-1-cabeca', 'polegar-1', um, 'preto');
  falange(F(c1), c2, 'polegar-2', um, m);
  return ponta(F(c1 + c2), c3 + 2.5, 'polegar-3', um, m, 14);
}

/* o dorso: em cada altura, a linha de cima de ponta a ponta (`[x, z]`), fechada por baixo numa reta entre as duas pontas; a ponta dos nós é tampada em tiras, porque os vales entre as nervuras não deixam um leque */
function dorso(alturas, linha, desvio) {
  const V = [], F = [], L = alturas.map((h) => linha(h)), n = L[0].length, u = (L.length - 1) * n;
  for (const [k, h] of alturas.entries()) V.push(...L[k].map(([x, z], i) => [x, h + desvio(h, i, x, z), z]));
  for (let k = 0; k + 1 < L.length; k += 1) for (let i = 0; i + 1 < n; i += 1) { const p = k * n + i, q = p + n; F.push([p, p + 1, q + 1], [p, q + 1, q]); }
  /* a linha de baixo da ponta dos nós, com um ponto sob cada um de cima */
  const pe = [0, ...Array.from({ length: n - 2 }, (_, i) => V.push([L[0][0][0], alturas[0] + desvio(alturas[0], i + 1, 0, L[0][i + 1][1]), L[0][i + 1][1]]) - 1), n - 1];
  for (let i = 0; i + 1 < n; i += 1) { if (i) F.push([i, pe[i], i + 1]); if (i + 2 < n) F.push([i + 1, pe[i], pe[i + 1]]); F.push([n, pe[i + 1], pe[i]]); }
  F.push([n, 2 * n - 1, n - 1]);
  for (let k = 1; k + 1 < L.length; k += 1) { const p = k * n, q = p + n; F.push([p, q, q + n - 1], [p, q + n - 1, p + n - 1]); }
  for (let i = 1; i + 1 < n; i += 1) F.push([u, u + i, u + i + 1]);
  return solido(V, F, 80);
}

export function maosLisas(f, a) {
  const { p, folga: g, motores, mao } = a, xo = p.ladoDoOmbro, punho = motores['mao.E'], X = mao.face, esquerdo = [];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });
  const base = punho.centro[1] - punho.espessura / 2 - g, raizes = mao.dedos[0].raiz[1], no = raizes + LIVRE + 0.6, polegar = mao.dedos.at(-1), quatro = mao.dedos.slice(0, 4);

  /* ---- o punho: a manga clara e o anel estreito da mão, que tapa a fresta do giro ---- */
  um('manga-do-punho', 'antebraco', 'prata', revolucao([[22.5, -8.5], [25, -6.8], [25, 6.8], [22.5, 8.5]], { centro: [xo, punho.centro[1] - 2, 0], eixo: [0, 1, 0], n: 28, anel: true }));
  const RP = punho.diametro / 2 + 1.5, noPunho = base - 0.5;
  um('pescoco-da-mao', 'mao', 'prata', revolucao([[RP - 3, -4], [RP, -2.6], [RP, 3.9], [RP - 0.8, 4.6], [RP - 0.8, 1]], { centro: [xo, base, 0], eixo: [0, 1, 0], n: 22 }));
  um('pinos-do-punho', 'mao', 'preto', juntar([-50, 0, 50].map((g) => { const u = [Math.cos((g * Math.PI) / 180), 0, Math.sin((g * Math.PI) / 180)]; return revolucao([[1.6, -1], [1.5, 0.25]], { centro: [xo + u[0] * RP, noPunho, u[2] * RP], eixo: u, n: 8 }); })));

  /* a meia largura e o meio do dorso: do lado do polegar a beirada recua dos nós para o punho e dá lugar à sanfona */
  const lados = (h) => { const a = perfil(h, [[raizes, 30.7], [raizes + 20, 29.6], [raizes + 40, 24.5], [base - 12, 21.8], [base - 1, 23.6]]), b = perfil(h, [[raizes, -35.7], [raizes + 22, -35.4], [raizes + 40, -32], [base - 12, -26], [base - 1, -23.9]]); return [(a - b) / 2, (a + b) / 2]; };
  /* ---- a palma: um corpo escuro só, de cantos redondos, com arcos de pega em volta do polegar; a face dos arcos é o plano em que a caixa encosta ---- */
  const TOPO = base - 1, PALMA = X + 1;
  const daPalma = [[no + 0.8, 4.8, 3.2], [no + 7, 6, 1.9], [no + 34, 7.6, 1.9], [base - 12, 10, 4.2], [TOPO, 13, 7]];
  const borda = casco([[no + 11, -25, 5], [no + 11, 18, 5], [no + 26, 20, 5], [no + 44, 4, 6], [no + 44, -16, 8]].flatMap(([y, z, r]) => circulo([y, z], r, 12)));
  um('mao', 'mao', 'borracha', juntar(concha({ secoes: daPalma.map(([h, x, frente]) => ({ h, a: x, b: lados(h)[0] - 1.5, r: x * 0.92, ca: X + frente + x, cb: lados(h)[1] })), borda: 3, lados: 20, passos: 1 }), arcos(borda, [X, polegar.raiz[1] + 18, polegar.raiz[2] - 4], PALMA)));

  /* ---- o dorso ---- */
  const FR = [-1, -0.9, -0.62, 0, 0.62, 0.9, 1], ordem = [...quatro].sort((q, r) => q.raiz[2] - r.raiz[2]), K = ordem.length * FR.length;
  const altura = (h) => perfil(h, [[no, 17.1], [no + 5, 18.6], [no + 14, 22.5], [no + 26, 27], [base - 20, 33], [base - 9, 43], [TOPO, 55.6]]);
  const linha = (h) => {
    /* perto do punho a beirada sobe, para o dorso acabar dentro da gola */
    const baixo = perfil(h, [[no, 8], [base - 18, 9], [TOPO, 24]]);
    const nervura = entre((h - no) / (TOPO - 8 - no), 0, 1), solta = entre((h - no) / 16, 0, 1), [W, cz] = lados(h), A = altura(h) - baixo;
    /* cada nervura vai do meio de um vale ao do outro, e as de fora, até a beirada; as colunas da malha andam com elas, para o vale não cruzar a malha e amassar a pele */
    const C = ordem.map((q) => mistura(q.raiz[2], cz + ((q.raiz[2] + 2.5) / 33.2) * W * 0.8, nervura)), abre = entre((h - no) / 12, 0, 1);
    const meia = (i, s) => { const v = C[i + s]; return v === undefined ? mistura(6.6, W - s * (C[i] - cz), entre((h - no) / 20, 0, 1)) : mistura(6.6, 0.485 * Math.abs(v - C[i]), abre); };
    /* o corpo por baixo das nervuras: nos nós ele some, e sobe até a altura cheia */
    const doCorpo = (z) => { const u = Math.min(1, Math.abs(z - cz) / W); return (A - mistura(3.4, 0, nervura)) * mistura(0, 1, solta) * (1 - u ** 2.6) ** (1 / 2.3); };
    const daNervura = (z, i, s) => { const u = Math.min(1, Math.abs(z - C[i]) / meia(i, s)), lado = Math.min(1, Math.abs(z - cz) / W); return (A + 0.6 * (1 - nervura)) * (1 - u ** 2.4) ** (1 / 2.4) * mistura(1, (1 - lado ** 2.6) ** (1 / 2.3), entre((h - no) / 26, 0, 1)); };
    return Array.from({ length: K }, (_, n) => {
      const i = Math.floor(n / FR.length), fr = FR[n % FR.length], s = fr < 0 ? -1 : 1, z = C[i] + fr * meia(i, s);
      const b = doCorpo(z), r = daNervura(z, i, s), k = 1.2, m = Math.max(k - Math.abs(b - r), 0) / k, ponta = n === 0 || n === K - 1;
      return [X + baixo + (ponta ? 0 : Math.max(0.05, Math.max(b, r) + (m * m * k) / 4)), z];
    });
  };
  /* a beirada de cada nervura acompanha a inclinação do dedo e avança um pouco sobre o tambor */
  const desvio = (h, i, x, z) => {
    const q = ordem[Math.floor(i / FR.length)], peso = 1 - entre((h - no) / 10, 0, 1), sobre = entre((x - X - 10) / 7, 0, 1) ** 2;
    return peso * (-(z - q.raiz[2]) * (q.direcao[2] / q.direcao[1]) - 2 * sobre);
  };
  um('dorso-da-mao', 'mao', 'prata', dorso([no, no + 4, no + 9, no + 15, no + 23, no + 33, base - 17, base - 8, TOPO], linha, desvio));
  /* o botão escuro perto do punho, na inclinação do dorso */
  const hb = base - 24, doBotao = { centro: [X + altura(hb) + 0.1, hb, 0.5], eixo: unitario([1, -(altura(hb + 3) - altura(hb - 3)) / 6, 0]), n: 12 };
  um('botao-do-dorso', 'mao', 'preto', revolucao([[5.2, -3], [5.2, 0.6], [4.6, 1.1]], doBotao));

  /* ---- os nós: a cabeça de cada dedo, que sai da nervura ---- */
  for (const d of quatro) cabeca(doDedo(d.raiz, d.direcao, d.normal), 0, -1, { ht: MEDIDA[d.nome].ht, hw: MEDIDA[d.nome].h0 }, `${d.nome}-no`, 'mao', um);

  /* ---- a base do polegar: a sanfona que nasce larga dentro da palma e afina em curva até a junta ---- */
  const T = doDedo(polegar.raiz, polegar.direcao), P2 = T.em(0, -BOLA - 0.25, 0).slice(1), P1 = T.em(0, -21, 0).slice(1), P0 = [polegar.raiz[1] + 21, polegar.raiz[2] - 30], GOMOS = 5, aneis = [];
  for (let k = 0; k < GOMOS; k += 1) for (const q of [0, 0.3, 0.72]) aneis.push([(k + q) / GOMOS, q ? 0 : 1.5]);
  aneis.push([1, 0.8]);
  um('base-do-polegar', 'mao', 'borracha', casca(aneis.map(([u, entra]) => {
    const c = [0, 1].map((e) => (1 - u) ** 2 * P0[e] + 2 * u * (1 - u) * P1[e] + u * u * P2[e]), t = [0, 1].map((e) => 2 * (1 - u) * (P1[e] - P0[e]) + 2 * u * (P2[e] - P1[e])), l = Math.hypot(...t);
    const larga = perfil(u, [[0, 17], [0.35, 16], [0.7, 12.4], [1, 9.3]]) - entra, grossa = perfil(u, [[0, 11.4], [0.35, 11.3], [0.7, 10.2], [1, 9]]) - entra, cx = X + mistura(13.2, 11, u);
    return secao(14, 2.2).map(([x, w]) => [cx + x * grossa, c[0] - (t[1] / l) * w * larga, c[1] + (t[0] / l) * w * larga]);
  }), 50));

  for (const q of mao.dedos) dedo(q, um);
  return doisLados(esquerdo);
}

/* o valor em `h` da linha quebrada `[[h, v]]`, suave nos pontos */
function perfil(h, pontos) {
  const k = entre(pontos.findIndex(([q]) => q >= h), 1, pontos.length - 1), i = pontos.findIndex(([q]) => q >= h) < 0 ? pontos.length - 1 : k, [h0, v0] = pontos[i - 1], [h1, v1] = pontos[i];
  const inc = (j) => { const [p, q] = [pontos[Math.max(0, j - 1)], pontos[Math.min(pontos.length - 1, j + 1)]]; return (q[1] - p[1]) / (q[0] - p[0]); };
  const L = h1 - h0, t = entre((h - h0) / L, 0, 1);
  return v0 * (1 + 2 * t) * (1 - t) ** 2 + inc(i - 1) * L * t * (1 - t) ** 2 + v1 * t * t * (3 - 2 * t) + inc(i) * L * t * t * (t - 1);
}

/* os arcos de pega em volta de `c`, dentro do contorno convexo `borda` `[[y, z]]`, com a face em `x` */
function arcos(borda, c, x) {
  const dentro = ([y, z]) => { let s = 0; for (let i = 0; i < borda.length; i += 1) { const [p, q] = [borda[i], borda[(i + 1) % borda.length]], k = (q[0] - p[0]) * (z - p[1]) - (q[1] - p[1]) * (y - p[0]); if (Math.abs(k) < 1e-9) continue; if (s && Math.sign(k) !== s) return false; s = Math.sign(k); } return true; };
  const no = (r, t) => [c[1] + r * Math.cos(t), c[2] + r * Math.sin(t)], lista = [], PASSO = Math.PI / 90;
  for (let r = 20; r < 90; r += 5.4) {
    let melhor = [0, -1], de = null;
    for (let k = 0; k <= 180; k += 1) { const ok = dentro(no(r, k * PASSO)); if (ok && de === null) de = k; if ((!ok || k === 180) && de !== null) { if (k - 1 - de > melhor[1] - melhor[0]) melhor = [de, k - 1]; de = null; } }
    const [i, j] = melhor.map((k) => k * PASSO), arco = (j - i) * r;
    if (arco < 9) continue;
    const n = Math.max(2, Math.min(5, Math.round(arco / 11)));
    lista.push(casca(Array.from({ length: n + 1 }, (_, k) => { const t = mistura(i, j, k / n); return [[1.5, -1.9], [0, -1.1], [0, 1.1], [1.5, 1.9]].map(([dx, dr]) => [x + dx, ...no(r + dr, t)]); }), 40));
  }
  return lista;
}
