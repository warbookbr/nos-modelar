/* realista-lisa-maos.js — a mão da carcaça lisa: a palma escura e inteira com arcos de pega em volta do polegar, o dorso claro numa malha só, com quatro nervuras que acabam nos nós, e os dedos
   afinados, de falange clara, junta escura e ponta escura cortada em viés. O polegar sai de uma base sanfonada. Os eixos, os comprimentos e a face da palma são os do arranjo, e o lado da palma
   de cada junta é cortado em esquadria, para dobrar 90 graus sem bater. `maosLisas(ficha, arranjo)` devolve peças `{ nome, osso, material, vertices, faces, normais }`, em mm no repouso. */
import { cruz, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { casca, secao, solido } from './carcaca-solidos.js';
import { doisLados, gola } from './realista-partes.js';
import { casco, circulo, concha, juntar, revolucao } from './realista-solidos.js';

/** Diz se a peça é da mão de placas ou da manga do punho, que esta região troca. */
export const saiDaMao = (q) => /^(mao|indicador-\d|medio-\d|anelar-\d|minimo-\d|polegar-\d)\.[ED]$/.test(q.osso) || /^manga-do-punho\.[ED]$/.test(q.nome);

/* a junta: o tambor da falange de cima gira entre as duas faces da de baixo, e nenhum corpo entra no círculo de raio `COMECO` */
const TAMBOR = 5.6, COMECO = 6;
const entre = (v, a, b) => Math.max(a, Math.min(b, v)), mistura = (a, b, t) => a + (b - a) * t;

/* o referencial de um dedo: `n` para o dorso, `d` ao longo, `w` o eixo da dobra */
function doDedo(raiz, direcao, palma = [-1, 0, 0]) {
  const d = unitario(direcao), w = unitario(cruz(d, palma)), n = cruz(d, w);
  return { n, d, w, em: (a, t, c) => [0, 1, 2].map((e) => raiz[e] + n[e] * a + d[e] * t + w[e] * c) };
}
const comeco = (a) => (a < 0 ? Math.max(COMECO, 1.2 - a) : COMECO);
/* do lado do dorso a falange de baixo avança em volta do tambor, e a fresta entre os dois não deixa ver através */
const acaba = (a) => (a > 0 ? Math.max(2.2, Math.sqrt(Math.max(0, 6.25 ** 2 - a * a))) : Math.max(6.25, 1.2 - a));
/* o corpo da falange entre `de(a)` e `ate(a)`, em anéis `[parte do caminho, escala]` */
function corpo(F, { ht, hb, hw }, de, ate, aneis, vinco = 50) {
  const n = 12, volta = secao(n, 2.4), V = aneis.flatMap(([t, k, desce = 0]) => volta.map(([x, y]) => { const a = x * (x > 0 ? ht : hb) * k; return F.em(a - desce, mistura(de(a), ate(a), t), y * hw * k); })), f = [], u = (aneis.length - 1) * n;
  for (let k = 0; k < u; k += n) for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; f.push([k + i, k + j, k + n + j], [k + i, k + n + j, k + n + i]); }
  /* as pontas são tampadas em tiras de um lado ao outro, e a curva em volta do tambor não é cortada por uma corda */
  for (const [b, vira] of [[0, true], [u, false]]) for (let i = 0; i < n / 2; i += 1) {
    const [p, q, r, s] = [i, i + 1, (n - i - 1) % n, (n - i) % n].map((v) => b + v);
    for (const t of [[p, q, r], [p, r, s]]) if (new Set(t).size === 3) f.push(vira ? [t[0], t[2], t[1]] : t);
  }
  return solido(V, f, vinco);
}
/* a face da junta em `c`: redonda no eixo e afinando para dentro do corpo, entre `w0` e `w1` */
function face(F, c, w0, w1) {
  const pontos = [[1, c - 10.5], ...Array.from({ length: 7 }, (_, i) => { const g = -0.5 + ((Math.PI + 1) * i) / 6; return [TAMBOR * Math.cos(g), c + TAMBOR * Math.sin(g)]; }), [-1, c - 10.5]];
  return casca([w0, w1].map((w) => pontos.map(([a, t]) => F.em(a, t, w))), 40);
}
const faces = (F, c, hw) => juntar([-1, 1].map((s) => face(F, c, s * 4.9, s * hw)));
const pinos = (F, c, hw, lados) => juntar(lados.map((s) => revolucao([[1.9, -0.6], [1.9, 0.35]], { centro: F.em(0, c, s * hw), eixo: vezes(F.w, s), n: 8 })));
/* os lados em que o pino se vê: entre um dedo e outro ele fica escondido */
const A_VISTA = { indicador: [-1], minimo: [1], polegar: [-1, 1] };
const tambor = (F) => revolucao([[TAMBOR, -4.6], [TAMBOR, 4.6]], { centro: F.em(0, 0, 0), eixo: F.w, n: 14 });

function dedo(d, um) {
  const polegar = d.nome === 'polegar', largo = polegar ? 7.4 : d.nome === 'minimo' ? 6.3 : 6.7;
  let anda = 0;
  d.falanges.forEach((c, i) => {
    const nome = `${d.nome}-${i + 1}`, ultima = i === d.falanges.length - 1, m = { ht: (polegar ? 7.6 : 7.3) - i * 0.35, hb: (polegar ? 7 : 6.6) - i * 0.35, hw: largo - i * 0.25 };
    const F = doDedo(d.raiz.map((v, e) => v + d.direcao[e] * anda), d.direcao, d.normal);
    /* a primeira junta do polegar é uma esfera, porque roda de viés */
    if (polegar && !i) um(`${nome}-esfera`, nome, 'preto', revolucao([[3.4, -5], [5.2, -2.8], [5.2, 2.8], [4.2, 5], [3.8, 8.2]], { centro: F.em(0, 0, 0), eixo: F.d, n: 10, vinco: 60 }));
    else um(`${nome}-tambor`, nome, 'prata', tambor(F));
    if (ultima) {
      const meio = c * 0.55, corte = (a) => meio + 0.42 * a, fim = () => c + 2.5;
      um(nome, nome, 'prata', corpo(F, m, comeco, corte, [[0, 0.84], [0.2, 0.98], [1, 0.95]]));
      um(`${nome}-ponta`, nome, 'borracha', corpo(F, m, (a) => corte(a) - 0.8, fim, [[0, 0.9], [0.1, 0.98], [0.42, 0.92, 0.1], [0.72, 0.74, 0.5], [0.91, 0.47, 1.1], [1, 0.18, 1.5]], 75));
    } else {
      um(nome, nome, polegar && !i ? 'borracha' : 'prata', juntar(corpo(F, m, comeco, (a) => c - acaba(a), [[0, 0.86], [0.1, 0.98], [0.88, 0.98], [1, 0.88]]), faces(F, c, m.hw - 0.1)));
      if (A_VISTA[d.nome]) um(`${nome}-pinos`, nome, 'preto', pinos(F, c, m.hw - 0.1, A_VISTA[d.nome]));
    }
    anda += c;
  });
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
  const base = punho.centro[1] - punho.espessura / 2 - g, raizes = mao.dedos[0].raiz[1], no = raizes + 6.25, polegar = mao.dedos.at(-1), quatro = mao.dedos.slice(0, 4);

  /* ---- o punho: a manga clara e a gola escura que tapa a fresta do giro ---- */
  um('manga-do-punho', 'antebraco', 'prata', revolucao([[22.5, -8.5], [25, -6.8], [25, 6.8], [22.5, 8.5]], { centro: [xo, punho.centro[1] - 2, 0], eixo: [0, 1, 0], n: 28, anel: true }));
  um('pescoco-da-mao', 'mao', 'borracha', gola(xo, base, punho.diametro / 2, { sobe: 5, n: 20 }));

  /* ---- a palma: o corpo escuro, que aparece na beirada e entre os nós, e a almofada com os arcos de pega ---- */
  /* a meia largura e o meio da mão em cada altura; o corpo escuro fica por dentro da beirada do dorso, para a divisa dos dois sair limpa */
  const TOPO = base - 1, largo = (h) => perfil(h, [[no, 33.2], [no + 15, 33.6], [no + 32, 30.5], [base - 12, 25.8], [TOPO, 23.4]]), centroZ = (h) => perfil(h, [[no, -2.5], [no + 24, -1.5], [TOPO, 0]]);
  um('corpo-da-palma', 'mao', 'borracha', concha({ secoes: [[no + 0.8, 4.6, 4.5, 8.6], [no + 15, 6.2, 6, 9], [no + 32, 7, 6.5, 10], [base - 12, 9, 8.5, 13], [TOPO, 13, 12.5, 20]].map(([h, x, r, ca]) => ({ h, a: x, b: largo(h) - 1.5, r, ca: X + ca, cb: centroZ(h) })), borda: 3, lados: 20, passos: 1 }));
  const PALMA = X + 1, contorno = casco([[base - 16, -15, 12], [base - 15, 7, 13], [base - 25, 19, 13], [polegar.raiz[1] - 1, 21, 9], [raizes + 20, 19, 8], [raizes + 20, -23, 8], [raizes + 37, -23, 10]].flatMap(([y, z, r]) => circulo([y, z], r, 10)));
  const meio = [0, 1].map((e) => contorno.reduce((s, q) => s + q[e] / contorno.length, 0));
  const menor = (entra) => contorno.map((q) => { const l = Math.hypot(q[0] - meio[0], q[1] - meio[1]); return q.map((v, e) => v - ((v - meio[e]) / l) * entra); });
  const anel = (x, entra) => menor(entra).map(([y, z]) => [x, y, z]);
  um('mao', 'mao', 'borracha', juntar(casca([anel(PALMA + 1.1, 2.6), anel(PALMA + 1.9, 0.6), anel(X + 7.5, 0)], 60), arcos(menor(4.5), [polegar.raiz[0], polegar.raiz[1] + 14, polegar.raiz[2] - 6], PALMA)));

  /* ---- o dorso ---- */
  const CHEIO = no + 24, FR = [-1, -0.9, -0.62, 0, 0.62, 0.9, 1], ordem = [...quatro].sort((q, r) => q.raiz[2] - r.raiz[2]), K = ordem.length * FR.length;
  const altura = (h) => perfil(h, [[no, 17.1], [no + 5, 18.6], [no + 14, 22.5], [no + 26, 27], [base - 20, 33], [base - 9, 41.5], [TOPO, 53.5]]);
  const linha = (h) => {
    /* perto do punho a beirada sobe, para o dorso acabar dentro da gola */
    const baixo = perfil(h, [[no, 8], [base - 18, 9], [TOPO, 24]]);
    const nervura = entre((h - no) / (TOPO - 8 - no), 0, 1), cheio = entre((h - no) / (CHEIO - no), 0, 1), solta = entre((h - no) / 11, 0, 1), W = largo(h), cz = centroZ(h), A = altura(h) - baixo;
    const meiaLargura = mistura(6.6, 8.5, entre((h - no) / 12, 0, 1)), centro = (q) => mistura(q.raiz[2], cz + (q.raiz[2] + 2.5) * 0.62, nervura);
    /* o corpo por baixo das nervuras: nos nós ele some, e sobe até a altura cheia */
    const doCorpo = (z) => { const u = Math.min(1, Math.abs(z - cz) / W); return (A - mistura(3.4, 0, nervura)) * mistura(0, 1, solta) * (1 - u ** 2.6) ** (1 / 2.3); };
    const daNervura = (z) => Math.max(...ordem.map((q) => { const u = Math.abs(z - centro(q)) / meiaLargura, lado = Math.min(1, Math.abs(z - cz) / W); return u < 1 ? (A + 0.6 * (1 - nervura)) * (1 - u ** 2.4) ** (1 / 2.4) * mistura(1, (1 - lado ** 2.6) ** (1 / 2.3), solta) : 0; }));
    return Array.from({ length: K }, (_, i) => {
      const q = ordem[Math.floor(i / FR.length)], solto = centro(q) + FR[i % FR.length] * meiaLargura, corrido = cz - W * Math.cos((Math.PI * i) / (K - 1)), z = mistura(solto, corrido, cheio);
      const b = doCorpo(z), r = daNervura(z), k = 1.2, m = Math.max(k - Math.abs(b - r), 0) / k, ponta = i === 0 || i === K - 1;
      return [X + baixo + (ponta ? 0 : Math.max(0.05, Math.max(b, r) + (m * m * k) / 4)), z];
    });
  };
  /* a beirada de cada nervura acompanha a inclinação do dedo e avança um pouco sobre o tambor */
  const desvio = (h, i, x, z) => {
    const q = ordem[Math.floor(i / FR.length)], peso = 1 - entre((h - no) / 10, 0, 1), sobre = entre((x - X - 10) / 7, 0, 1) ** 2;
    return peso * (-(z - q.raiz[2]) * (q.direcao[2] / q.direcao[1]) - 1.6 * sobre);
  };
  um('dorso-da-mao', 'mao', 'prata', dorso([no, no + 1, no + 5, no + 10, no + 16, no + 24, no + 34, base - 16, base - 8, TOPO], linha, desvio));
  /* o botão escuro perto do punho, na inclinação do dorso */
  const hb = base - 24, doBotao = { centro: [X + altura(hb) + 0.1, hb, 0.5], eixo: unitario([1, -(altura(hb + 3) - altura(hb - 3)) / 6, 0]), n: 16 };
  um('botao-do-dorso', 'mao', 'preto', revolucao([[5.2, -3], [5.2, 0.6], [4.6, 1.1]], doBotao));

  /* ---- os nós: as duas faces de cada dedo, na linha das nervuras ---- */
  for (const d of quatro) {
    const D = doDedo(d.raiz, d.direcao, d.normal), hw = (d.nome === 'minimo' ? 6.3 : 6.7) - 0.1;
    um(`${d.nome}-no`, 'mao', 'prata', faces(D, 0, hw));
    if (A_VISTA[d.nome]) um(`${d.nome}-no-pinos`, 'mao', 'preto', pinos(D, 0, hw, A_VISTA[d.nome]));
  }

  /* ---- a base do polegar, em gomos que crescem até a palma ---- */
  const T = doDedo(polegar.raiz, polegar.direcao), roda = secao(14, 2.2), estacoes = [];
  const largura = (t) => perfil(-t, [[6, 7], [12, 10], [20, 12.6], [28, 13.4]]), grossura = (t) => perfil(-t, [[6, 6.6], [12, 8.6], [20, 10], [28, 10.4]]);
  for (let k = 0; k < 4; k += 1) for (const [dt, entra] of [[0, 1.5], [0.9, 0.1], [3.6, 0]]) estacoes.push([-7 - 4.8 * k - dt, entra]);
  um('base-do-polegar', 'mao', 'borracha', casca(estacoes.map(([t, entra]) => roda.map(([x, z]) => T.em(Math.max(0, grossura(t) - 9) + x * (grossura(t) - entra), t, z * (largura(t) - entra)))), 40));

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
  for (let r = 17; r < 90; r += 6.2) {
    let melhor = [0, -1], de = null;
    for (let k = 0; k <= 180; k += 1) { const ok = dentro(no(r, k * PASSO)); if (ok && de === null) de = k; if ((!ok || k === 180) && de !== null) { if (k - 1 - de > melhor[1] - melhor[0]) melhor = [de, k - 1]; de = null; } }
    const [i, j] = melhor.map((k) => k * PASSO), arco = (j - i) * r;
    if (arco < 9) continue;
    const n = Math.max(2, Math.min(9, Math.round(arco / 8)));
    lista.push(casca(Array.from({ length: n + 1 }, (_, k) => { const t = mistura(i, j, k / n); return [[1.6, -2.4], [0, -1.7], [0, 1.7], [1.6, 2.4]].map(([dx, dr]) => [x + dx, ...no(r + dr, t)]); }), 40));
  }
  return lista;
}
