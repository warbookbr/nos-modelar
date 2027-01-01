/* realista-lisa-maos.js — a mão da carcaça lisa: a palma escura num corpo só, com arcos de pega em volta do polegar, e o dorso claro numa malha só, com quatro nervuras que acabam nos nós. Cada dedo são
   dois elos, como os da corrente: a falange clara, com uma placa de cada lado presa por um pino em cada ponta, e a ponta numa curva só, escura por baixo e de lombo claro. A ponta ocupa o
   comprimento das duas últimas falanges do arranjo e gira na junta 2; a junta 3 desses quatro dedos continua no esqueleto, sem peça. O polegar nasce de uma sanfona larga e tem as três juntas.
   Os eixos e a face da palma são os do arranjo. `maosLisas(ficha, arranjo)` devolve peças `{ nome, osso, material, vertices, faces, normais }`, em mm no repouso. */
import { cruz, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { casca, secao, solido } from './carcaca-solidos.js';
import { doisLados, gola } from './realista-partes.js';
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
/* a cabeça da junta em `c`, com o pescoço para o lado `s` */
function cabeca(F, c, s) {
  const arco = Array.from({ length: 9 }, (_, i) => { const g = ((-110 + 27.5 * i) * Math.PI) / 180; return [CABECA * Math.sin(g), c - s * CABECA * Math.cos(g)]; }), pontos = [...arco, [5.4, c + s * 9], [-4.6, c + s * 9]];
  return casca([-MEIA_CABECA, MEIA_CABECA].map((w) => pontos.map(([a, t]) => F.em(a, t, w))), 40);
}
/* a placa de fora, de uma junta à outra, com a beirada chanfrada */
function placa(F, c, s, hw) {
  const meia = (m, lado) => Array.from({ length: 7 }, (_, i) => { const g = (Math.PI * i) / 6; return [PLACA * Math.cos(g), m + lado * PLACA * Math.sin(g)]; });
  const volta = [...meia(c, 1), ...meia(0, -1).reverse()], encolhe = (d) => volta.map(([a, t]) => { const m = entre(t, 0, c), r = Math.hypot(a, t - m), k = (r - d) / r; return [a * k, m + (t - m) * k]; });
  return casca([[MEIA_PLACA, 0], [hw - 0.8, 0], [hw, 0.9]].map(([w, d]) => encolhe(d).map(([a, t]) => F.em(a, t, s * w))), 32);
}
const pinos = (F, ts, hw) => juntar(ts.flatMap((t) => [-1, 1].map((s) => revolucao([[1.75, -0.5], [1.6, 0.3]], { centro: F.em(0, t, s * hw), eixo: vezes(F.w, s), n: 8 }))));

/* o elo de fora: a falange clara que abraça a cabeça de trás e a da frente */
function falange(F, c, nome, um, hw) {
  um(nome, nome, 'prata', juntar(corpo(F.em, { ht: 7.4, hb: 5.7, hw: hw - 0.15, e: 3 }, daCabeca, (a) => c - daCabeca(a), [[0, 0.9, 0.97], [0.12, 1], [0.88, 0.99], [1, 0.89, 0.96]]), ...[-1, 1].map((s) => placa(F, c, s, hw))));
  um(`${nome}-pinos`, nome, 'preto', pinos(F, [0, c], hw));
}
/* o elo de dentro: a ponta do dedo, numa curva só para o lado da palma, escura por baixo e dos lados, com o lombo claro */
function ponta(F, L, nome, um, hw, curva) {
  const N = 40, P = [[0, 0, 0]];
  for (let i = 1; i <= N; i += 1) { const u = i / N, g = curva * entre((u - 0.12) / 0.7, 0, 1) * (Math.PI / 180), [a, t] = P[i - 1]; P.push([a - Math.sin(g) * (L / N), t + Math.cos(g) * (L / N), g]); }
  const em = (a, t, w) => { const q = entre((t / L) * N, 0, N), i = Math.min(N - 1, Math.floor(q)), [a0, t0, g] = P[i].map((v, e) => mistura(v, P[i + 1][e], q - i)); return F.em(a0 + a * Math.cos(g), t0 + a * Math.sin(g), w); };
  const fim = () => L, m = { ht: 6.7, hb: 6.1, hw: hw - 0.35, e: 2.3 };
  um(`${nome}-cabeca`, nome, 'prata', cabeca(F, 0, 1));
  um(`${nome}-ponta`, nome, 'borracha', corpo(em, m, daPlaca, fim, [[0, 0.9, 0.93], [0.07, 0.97, 1], [0.35, 0.97, 0.98], [0.6, 0.88, 0.92], [0.78, 0.76, 0.81], [0.9, 0.57, 0.62], [0.97, 0.33, 0.37], [1, 0.1, 0.12]], 70));
  /* o lombo: a pele de cima da mesma forma, 0,5 mm para fora, que se fecha em curva antes da ponta */
  const escala = (f) => perfil(f, [[0, 0.95], [0.1, 0.99], [0.35, 0.98], [0.6, 0.89], [0.78, 0.77], [0.9, 0.6]]), tiras = [[0, 0.9], [0.04, 1], [0.3, 0.98], [0.52, 0.94], [0.68, 0.84], [0.78, 0.62], [0.83, 0.3]];
  um(nome, nome, 'prata', casca(tiras.map(([f, abre]) => {
    const k = escala(f), arco = [-64, -48, -25, 0, 25, 48, 64].map((g) => { const r = (g * abre * Math.PI) / 180; return [(m.ht + (f === 0 ? 0 : 0.5)) * k * Math.cos(r) ** 0.87, (m.hw + 0.25) * k * Math.sign(r) * Math.abs(Math.sin(r)) ** 0.87]; });
    const baixo = [arco[6], arco[0]].map(([a, w]) => [a - 1.6, w * 0.8]);
    return [...arco, ...baixo].map(([a, w]) => em(a, mistura(daPlaca(a) + 0.2, L, f), w));
  }), 50));
}

function dedo(d, um) {
  const F = (anda) => doDedo(d.raiz.map((v, e) => v + d.direcao[e] * anda), d.direcao, d.normal), [c1, c2, c3] = d.falanges, hw = { minimo: 6.5, polegar: 7.2 }[d.nome] ?? 6.9;
  if (d.nome !== 'polegar') {
    /* dois trechos, como na referência: a falange e a ponta, que leva junto o comprimento da última junta */
    falange(F(0), c1, `${d.nome}-1`, um, hw);
    return ponta(F(c1), c2 + c3 + 2, `${d.nome}-2`, um, hw, 24);
  }
  /* o polegar: a base escura, redonda por dentro da sanfona, e depois os mesmos dois elos */
  const B = F(0), bola = Array.from({ length: 6 }, (_, i) => { const g = (Math.PI * i) / 10; return [7.1 * Math.sin(g), -7.1 * Math.cos(g)]; }).slice(1);
  um('polegar-1', 'polegar-1', 'borracha', juntar(revolucao([...bola, [7.1, 3]], { centro: d.raiz, eixo: B.d, n: 14, vinco: 50 }), corpo(B.em, { ht: 7.5, hb: 7.1, hw: 7.3, e: 2.2 }, () => 0, (a) => c1 - daPlaca(a), [[0, 0.96], [0.2, 1], [0.9, 1], [1, 0.9]])));
  um('polegar-1-cabeca', 'polegar-1', 'preto', cabeca(B, c1, -1));
  falange(F(c1), c2, 'polegar-2', um, hw);
  return ponta(F(c1 + c2), c3 + 2.5, 'polegar-3', um, hw, 14);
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
  return solido(V, F, 65);
}

export function maosLisas(f, a) {
  const { p, folga: g, motores, mao } = a, xo = p.ladoDoOmbro, punho = motores['mao.E'], X = mao.face, esquerdo = [];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });
  const base = punho.centro[1] - punho.espessura / 2 - g, raizes = mao.dedos[0].raiz[1], no = raizes + LIVRE + 0.6, polegar = mao.dedos.at(-1), quatro = mao.dedos.slice(0, 4);

  /* ---- o punho: a manga clara e a gola escura que tapa a fresta do giro ---- */
  um('manga-do-punho', 'antebraco', 'prata', revolucao([[22.5, -8.5], [25, -6.8], [25, 6.8], [22.5, 8.5]], { centro: [xo, punho.centro[1] - 2, 0], eixo: [0, 1, 0], n: 28, anel: true }));
  um('pescoco-da-mao', 'mao', 'borracha', gola(xo, base, punho.diametro / 2, { sobe: 5, n: 18 }));

  /* a meia largura e o meio do dorso: do lado do polegar a beirada recua dos nós para o punho e dá lugar à sanfona */
  const lados = (h) => { const a = perfil(h, [[raizes, 30.7], [raizes + 20, 29.6], [raizes + 40, 24.5], [base - 12, 21.5], [base - 1, 22.5]]), b = perfil(h, [[raizes, -35.7], [raizes + 22, -35.4], [raizes + 40, -32], [base - 12, -26], [base - 1, -23.4]]); return [(a - b) / 2, (a + b) / 2]; };
  /* ---- a palma: um corpo escuro só, de cantos redondos, com arcos de pega em volta do polegar; a face dos arcos é o plano em que a caixa encosta ---- */
  const TOPO = base - 1, PALMA = X + 1;
  const daPalma = [[no + 0.8, 4.8, 3.2], [no + 7, 6, 1.9], [no + 34, 7.6, 1.9], [base - 12, 10, 4.2], [TOPO, 13, 7]];
  const borda = casco([[no + 11, -25, 5], [no + 11, 18, 5], [no + 26, 20, 5], [no + 44, 4, 6], [no + 44, -16, 8]].flatMap(([y, z, r]) => circulo([y, z], r, 12)));
  um('mao', 'mao', 'borracha', juntar(concha({ secoes: daPalma.map(([h, x, frente]) => ({ h, a: x, b: lados(h)[0] - 1.5, r: x * 0.92, ca: X + frente + x, cb: lados(h)[1] })), borda: 3, lados: 20, passos: 1 }), arcos(borda, [X, polegar.raiz[1] + 18, polegar.raiz[2] - 4], PALMA)));

  /* ---- o dorso ---- */
  const CHEIO = no + 24, FR = [-1, -0.9, -0.62, 0, 0.62, 0.9, 1], ordem = [...quatro].sort((q, r) => q.raiz[2] - r.raiz[2]), K = ordem.length * FR.length;
  const altura = (h) => perfil(h, [[no, 17.1], [no + 5, 18.6], [no + 14, 22.5], [no + 26, 27], [base - 20, 33], [base - 9, 41.5], [TOPO, 53.5]]);
  const linha = (h) => {
    /* perto do punho a beirada sobe, para o dorso acabar dentro da gola */
    const baixo = perfil(h, [[no, 8], [base - 18, 9], [TOPO, 24]]);
    const nervura = entre((h - no) / (TOPO - 8 - no), 0, 1), cheio = entre((h - no) / (CHEIO - no), 0, 1), solta = entre((h - no) / 11, 0, 1), [W, cz] = lados(h), A = altura(h) - baixo;
    const meiaLargura = mistura(6.6, 8.5, entre((h - no) / 12, 0, 1)), centro = (q) => mistura(q.raiz[2], cz + ((q.raiz[2] + 2.5) / 33.2) * W * 0.8, nervura);
    /* o corpo por baixo das nervuras: nos nós ele some, e sobe até a altura cheia */
    const doCorpo = (z) => { const u = Math.min(1, Math.abs(z - cz) / W); return (A - mistura(3.4, 0, nervura)) * mistura(0, 1, solta) * (1 - u ** 2.6) ** (1 / 2.3); };
    const junto = entre((h - no) / 26, 0, 1), daNervura = (z) => Math.max(...ordem.map((q) => { const u = Math.abs(z - centro(q)) / meiaLargura, lado = Math.min(1, Math.abs(z - cz) / W); return u < 1 ? (A + 0.6 * (1 - nervura)) * (1 - u ** 2.4) ** (1 / 2.4) * mistura(1, (1 - lado ** 2.6) ** (1 / 2.3), junto) : 0; }));
    return Array.from({ length: K }, (_, i) => {
      const q = ordem[Math.floor(i / FR.length)], solto = centro(q) + FR[i % FR.length] * meiaLargura, corrido = cz - W * Math.cos((Math.PI * i) / (K - 1)), z = mistura(solto, corrido, cheio);
      const b = doCorpo(z), r = daNervura(z), k = 1.2, m = Math.max(k - Math.abs(b - r), 0) / k, ponta = i === 0 || i === K - 1;
      return [X + baixo + (ponta ? 0 : Math.max(0.05, Math.max(b, r) + (m * m * k) / 4)), z];
    });
  };
  /* a beirada de cada nervura acompanha a inclinação do dedo e avança um pouco sobre o tambor */
  const desvio = (h, i, x, z) => {
    const q = ordem[Math.floor(i / FR.length)], peso = 1 - entre((h - no) / 10, 0, 1), sobre = entre((x - X - 10) / 7, 0, 1) ** 2;
    return peso * (-(z - q.raiz[2]) * (q.direcao[2] / q.direcao[1]) - 2 * sobre);
  };
  um('dorso-da-mao', 'mao', 'prata', dorso([no, no + 4, no + 10, no + 16, no + 24, no + 34, base - 16, base - 8, TOPO], linha, desvio));
  /* o botão escuro perto do punho, na inclinação do dorso */
  const hb = base - 24, doBotao = { centro: [X + altura(hb) + 0.1, hb, 0.5], eixo: unitario([1, -(altura(hb + 3) - altura(hb - 3)) / 6, 0]), n: 12 };
  um('botao-do-dorso', 'mao', 'preto', revolucao([[5.2, -3], [5.2, 0.6], [4.6, 1.1]], doBotao));

  /* ---- os nós: a cabeça de cada dedo, que sai da nervura ---- */
  for (const d of quatro) um(`${d.nome}-no`, 'mao', 'prata', cabeca(doDedo(d.raiz, d.direcao, d.normal), 0, -1));

  /* ---- a base do polegar: a sanfona que nasce larga dentro da palma e afina em curva até a junta ---- */
  const T = doDedo(polegar.raiz, polegar.direcao), P2 = T.em(0, -7.3, 0).slice(1), P1 = T.em(0, -21, 0).slice(1), P0 = [polegar.raiz[1] + 21, polegar.raiz[2] - 30], GOMOS = 5, aneis = [];
  for (let k = 0; k < GOMOS; k += 1) for (const q of [0, 0.3, 0.72]) aneis.push([(k + q) / GOMOS, q ? 0 : 1.5]);
  aneis.push([1, 0.8]);
  um('base-do-polegar', 'mao', 'borracha', casca(aneis.map(([u, entra]) => {
    const c = [0, 1].map((e) => (1 - u) ** 2 * P0[e] + 2 * u * (1 - u) * P1[e] + u * u * P2[e]), t = [0, 1].map((e) => 2 * (1 - u) * (P1[e] - P0[e]) + 2 * u * (P2[e] - P1[e])), l = Math.hypot(...t);
    const larga = perfil(u, [[0, 17], [0.35, 15.5], [0.7, 11.2], [1, 8.2]]) - entra, grossa = perfil(u, [[0, 11.4], [0.35, 11.2], [0.7, 9.8], [1, 8]]) - entra, cx = X + mistura(13.2, 11, u);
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
  for (let r = 20; r < 90; r += 5) {
    let melhor = [0, -1], de = null;
    for (let k = 0; k <= 180; k += 1) { const ok = dentro(no(r, k * PASSO)); if (ok && de === null) de = k; if ((!ok || k === 180) && de !== null) { if (k - 1 - de > melhor[1] - melhor[0]) melhor = [de, k - 1]; de = null; } }
    const [i, j] = melhor.map((k) => k * PASSO), arco = (j - i) * r;
    if (arco < 9) continue;
    const n = Math.max(2, Math.min(7, Math.round(arco / 9)));
    lista.push(casca(Array.from({ length: n + 1 }, (_, k) => { const t = mistura(i, j, k / n); return [[1.5, -1.9], [0, -1.1], [0, 1.1], [1.5, 1.9]].map(([dx, dr]) => [x + dx, ...no(r + dr, t)]); }), 40));
  }
  return lista;
}
