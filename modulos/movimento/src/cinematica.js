/* cinematica.js — onde cada osso está (cinemática direta) e que giros levam a ponta ao alvo (cinemática inversa).
 *
 * Tudo aqui usa o esqueleto preparado por `prepararEsqueleto`, em que cada osso é um índice e o pai vem antes do filho. Uma postura é
 * `{ giros, translacoes }`, um vetor por osso: o giro relativo ao pai e o que se soma ao repouso. */
import {
  GRAU, IDENTIDADE, compor, cruz, escalar, girar, giroEntreReferenciais, giroNoEixo, interpolarGiro, inverso, limitar, menos, mistura,
  perpendicular, soma, tamanho, unitario,
} from './vetor.js';

export function prepararEsqueleto(e) {
  const indice = new Map(e.ossos.map((o, i) => [o.nome, i]));
  const pai = e.ossos.map((o) => (o.pai === null ? -1 : indice.get(o.pai)));
  const braco = e.ossos.map((o, i) => (pai[i] < 0 ? [...o.pivo] : menos(o.pivo, e.ossos[pai[i]].pivo)));
  const cadeias = Object.fromEntries(Object.entries(e.cadeias ?? {}).map(([n, c]) => [n, prepararCadeia(e, indice, n, c)]));
  const apoios = Object.fromEntries(Object.entries(e.apoios ?? {}).map(([n, a]) => {
    const osso = cadeias[a.cadeia].indices.at(-1);
    return [n, { nome: n, cadeia: a.cadeia, osso, repouso: a.pontos, pontos: Object.fromEntries(Object.entries(a.pontos).map(([p, v]) => [p, menos(v, e.ossos[osso].pivo)])) }];
  }));
  return { id: e.id, esqueleto: e, nomes: e.ossos.map((o) => o.nome), indice, pai, braco, cadeias, apoios, raiz: pai.indexOf(-1) };
}

function prepararCadeia(e, indice, nome, c) {
  const indices = c.ossos.map((o) => indice.get(o));
  if (indices.length === 1) return { nome, indices };
  const p = indices.map((i) => e.ossos[i].pivo);
  const trechos = p.slice(1).map((x, i) => menos(x, p[i]));
  const reta = unitario(menos(p.at(-1), p[0]));
  const dobra = perpendicular(c.dobra, reta);
  return { nome, indices, trechos, dobra, eixo: unitario(cruz(dobra, reta)) };
}

export const posturaDeRepouso = (prep) => ({ giros: prep.nomes.map(() => IDENTIDADE), translacoes: prep.nomes.map(() => [0, 0, 0]) });

/* `{ posicoes, orientacoes }` no espaço do modelo, um por osso. */
export function cinematicaDireta(prep, { giros, translacoes }) {
  const posicoes = [], orientacoes = [];
  for (let i = 0; i < prep.nomes.length; i++) {
    const p = prep.pai[i], local = soma(prep.braco[i], translacoes[i]);
    posicoes.push(p < 0 ? local : soma(posicoes[p], girar(orientacoes[p], local)));
    orientacoes.push(p < 0 ? giros[i] : compor(orientacoes[p], giros[i]));
  }
  return { posicoes, orientacoes };
}

export function pontoDoApoio(prep, corpo, apoio, ponto) {
  const a = prep.apoios[apoio];
  return soma(corpo.posicoes[a.osso], girar(corpo.orientacoes[a.osso], a.pontos[ponto]));
}

/* Os volumes de cada osso (`{ osso: [{ de, ate, raio }] }`, no espaço do modelo em repouso; sem `de`, do pivô) levados ao corpo. */
export function volumesNoCorpo(prep, volumes, corpo) {
  return prep.nomes.flatMap((nome, i) => (volumes[nome] ?? []).map((v) => {
    const pivo = prep.esqueleto.ossos[i].pivo, no = (p) => soma(corpo.posicoes[i], girar(corpo.orientacoes[i], menos(p, pivo)));
    return { nome, a: no(v.de ?? pivo), b: no(v.ate), raio: v.raio };
  }));
}

/* O comprimento da cadeia toda esticada. */
export const alcanceDe = ({ trechos: [a, b, c] }) => tamanho(c ? soma(a, c) : a) + tamanho(b);

/* Os giros da cadeia que levam o pivô da ponta a `alvo`, com a dobra para o lado `polo` (os dois relativos ao pivô do primeiro osso, no
 * espaço do modelo). Devolve a orientação do primeiro osso no modelo, os giros relativos dos ossos do meio e quanto faltou de alcance.
 *
 * Com três trechos sobra uma liberdade. Ela se fecha pela regra do pantógrafo: a segunda junta dobra o mesmo que a primeira, para o
 * outro lado, e o terceiro trecho fica paralelo ao primeiro como no repouso. Assim os dois casos têm a mesma conta exata. */
export function resolverCadeia(cadeia, alvo, polo) {
  const [a, b, c] = cadeia.trechos, h = cadeia.eixo;
  const fixo = c ? soma(a, c) : a;
  const d = tamanho(alvo);
  // |fixo + R(h, t)·b| = d, isto é, A·cos t + B·sen t = C
  const ao = escalar(fixo, h) * escalar(b, h);
  const A = escalar(fixo, b) - ao, B = escalar(fixo, cruz(h, b));
  const C = (d * d - escalar(fixo, fixo) - escalar(b, b)) / 2 - ao;
  const k = Math.hypot(A, B), razao = limitar(C / k, -1, 1);
  const t = Math.atan2(B, A) + Math.acos(razao);
  const giro = giroNoEixo(h, t), v = soma(fixo, girar(giro, b));
  const falta = Math.abs(d - tamanho(v));
  const primeiro = giroEntreReferenciais(v, cadeia.dobra, d > 1e-9 ? alvo : v, polo);
  return { primeiro, meio: c ? [giro, giroNoEixo(h, -t)] : [giro], falta, extensao: d / alcanceDe(cadeia) };
}

/* Os ângulos, em graus, de um giro nos eixos nomeados do osso, na ordem declarada; `fora` é o giro que os eixos não explicam. */
export function angulosDoOsso(osso, q) {
  const eixos = Object.entries(osso.eixos ?? {});
  if (!eixos.length) return { angulos: {}, fora: (2 * Math.atan2(Math.hypot(q[0], q[1], q[2]), Math.abs(q[3]))) / GRAU };
  const volta = (x) => (x > 180 ? x - 360 : x < -180 ? x + 360 : x);
  if (eixos.length === 1) {
    const [n, e] = eixos[0];
    const ang = volta((2 * Math.atan2(escalar(q, e), q[3])) / GRAU);
    const resto = compor(q, inverso(giroNoEixo(e, ang * GRAU)));
    return { angulos: { [n]: ang }, fora: (2 * Math.atan2(Math.hypot(resto[0], resto[1], resto[2]), Math.abs(resto[3]))) / GRAU };
  }
  // q = R(e1, a)·R(e2, b)·R(e3, c), com e2 perpendicular a e1 e a e3 (a validação garante)
  const e1 = eixos[0][1], e2 = eixos[1][1], n = cruz(e1, e2);
  const e3 = eixos[2]?.[1] ?? n;
  const lambda = Math.atan2(escalar(e3, cruz(e2, e1)), escalar(e3, e1));
  // e3 = R(e2, lambda)·e1, logo q·R(e2, lambda) = R(e1, a)·R(e2, b + lambda)·R(e1, c)
  const m = compor(q, giroNoEixo(e2, lambda)), x = girar(m, e1);
  const cosB = limitar(escalar(x, e1), -1, 1), meio = Math.acos(cosB);
  const candidatos = [];
  for (const sinal of [1, -1]) {
    const B = sinal * meio;
    // x = cosB·e1 + senB·R(e1, a)·(e2 × e1), e e2 × e1 = -n
    const s = Math.sign(Math.sin(B));
    const a = Math.abs(Math.sin(B)) < 1e-9 ? 0 : Math.atan2(s * escalar(x, e2), -s * escalar(x, n));
    const resto = compor(inverso(compor(giroNoEixo(e1, a), giroNoEixo(e2, B))), m);
    const c = 2 * Math.atan2(escalar(resto, e1), resto[3]);
    const val = [a / GRAU, volta(((B - lambda) / GRAU)), volta(c / GRAU)].map(volta);
    const refeito = compor(compor(giroNoEixo(e1, val[0] * GRAU), giroNoEixo(e2, val[1] * GRAU)), giroNoEixo(e3, val[2] * GRAU));
    const erro = compor(inverso(refeito), q);
    candidatos.push({ val, erro: Math.hypot(erro[0], erro[1], erro[2]), total: Math.abs(val[0]) + Math.abs(val[1]) + Math.abs(val[2]) });
  }
  const bons = candidatos.filter((c) => c.erro < 1e-5);
  const { val } = (bons.length ? bons : candidatos).sort((p, r) => p.total - r.total)[0];
  const angulos = Object.fromEntries(eixos.map(([nome], i) => [nome, val[i]]));
  return { angulos, fora: eixos.length === 2 ? Math.abs(val[2]) : 0 };
}

export function giroDosEixos(osso, graus) {
  let q = IDENTIDADE;
  for (const [n, e] of Object.entries(osso.eixos ?? {})) if (graus?.[n]) q = compor(q, giroNoEixo(e, graus[n] * GRAU));
  return q;
}

/* O leitor do clipe: `postura(t)` interpola como o glTF manda. No clipe que repete o tempo dá a volta; no outro, para nas pontas. */
export function lerClipe(prep, clipe) {
  const canais = clipe.canais.map((c) => ({ ...c, i: prep.indice.get(c.osso) }));
  const noCiclo = (t) => {
    if (!clipe.repete) return limitar(t, 0, clipe.duracao);
    if (t >= 0 && t <= clipe.duracao) return t;
    return t - Math.floor(t / clipe.duracao) * clipe.duracao;
  };
  function postura(tempo) {
    const t = noCiclo(tempo), p = posturaDeRepouso(prep);
    for (const c of canais) {
      const { tempos, valores } = c;
      let v;
      if (t <= tempos[0]) v = valores[0];
      else if (t >= tempos.at(-1)) v = valores.at(-1);
      else {
        let a = 0, b = tempos.length - 1;
        while (b - a > 1) { const m = (a + b) >> 1; if (tempos[m] <= t) a = m; else b = m; }
        const u = c.interpolacao === 'degrau' ? 0 : (t - tempos[a]) / (tempos[b] - tempos[a]);
        v = u === 0 ? valores[a] : c.caminho === 'rotacao' ? interpolarGiro(valores[a], valores[b], u) : mistura(valores[a], valores[b], u);
      }
      if (c.caminho === 'rotacao') p.giros[c.i] = v; else p.translacoes[c.i] = v;
    }
    return p;
  }
  return { postura, corpo: (t) => cinematicaDireta(prep, postura(t)) };
}

/* A mistura que o jogo faz entre dois clipes: por osso, giro pelo caminho curto e translação linear. */
export const misturarPosturas = (a, b, u) => ({
  giros: a.giros.map((q, i) => interpolarGiro(q, b.giros[i], u)),
  translacoes: a.translacoes.map((v, i) => mistura(v, b.translacoes[i], u)),
});
