/* realista-nivel-principal-tronco-formas.js — as formas enxutas do tronco e da cabeça do nível principal. A normal de cada ponto vem da superfície que a peça copia (o loft, o perfil torneado ou a
   chapa), e não dos triângulos: a luz não muda com a divisão, não mancha, e cada ponto é um vértice só no arquivo. A beirada é um anel com a normal virada para fora, que lê como arredondada.
   Toda forma sai fechada e virada para fora. Milímetro. */
import { cruz, escalar, menos, soma, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { base, curva } from './realista-solidos.js';

export { juntar } from './realista-solidos.js';

const volume = (V, F) => F.reduce((s, [a, b, c]) => s + escalar(V[a], cruz(V[b], V[c])), 0);
/** Junta pontos, normais e faces de sentido coerente numa peça virada para fora. */
function peca(V, N, de, F) {
  const pontos = F.map((f) => f.map((c) => de[c])), vira = volume(V, pontos) < 0, ordem = (f) => (vira ? [f[0], f[2], f[1]] : f);
  return { vertices: V, faces: pontos.map(ordem), normais: F.map((f) => ordem(f).map((c) => N[c])) };
}
/* o canto é um ponto com a normal dele; a quina é outro canto no mesmo ponto, para a peça seguir fechada pelos índices */
function malha() {
  const V = [], N = [], de = [], F = [];
  const canto = (ponto, normal) => { de.push(ponto); N.push(normal); return de.length - 1; };
  const novo = (ponto, normal) => { V.push(ponto); return canto(V.length - 1, normal); };
  return {
    F, em: (c) => V[de[c]], quina: (c, normal) => canto(de[c], normal), p: novo,
    /* a diagonal é a mais curta, para o quadrilátero torcido não afundar */
    q: (a, b, c, d) => {
      const l = (i, j) => Math.hypot(...menos(V[de[i]], V[de[j]]));
      if (l(a, c) <= l(b, d) + 1e-9) F.push([a, b, c], [a, c, d]); else F.push([a, b, d], [b, c, d]);
    },
    t: (a, b, c) => F.push([a, b, c]),
    fim: () => peca(V, N, de, F),
  };
}
const media = (pontos) => [0, 1, 2].map((e) => pontos.reduce((s, p) => s + p[e] / pontos.length, 0));
/* a direção de `de` para `ate` no plano tangente de normal `n` */
const paraFora = (de, ate, n) => { const d = menos(ate, de); return unitario(menos(d, vezes(n, escalar(d, n)))); };

/**
 * A placa sobre o loft `L`: `onde(s, t)` dá `[u, h]`, e `S` e `T` são as paradas de 0 a 1. A face fica a `fora` mm (número ou função de `s, t`). Com `borda`, a face recua essa medida
 * e um anel desce ao contorno, a `queda` mm abaixo dela; com `parede`, desce mais um anel até essa fundura. As costas são um leque até um ponto de dentro do corpo, `fundo` mm abaixo do último anel.
 */
export function placaLoft(L, onde, S, T, { fora = 0, borda = 2.5, queda = borda, parede = 0, fundo = 1.5 } = {}) {
  const m = malha(), F = typeof fora === 'function' ? fora : () => fora;
  const em = (s, t, d) => { const [u, h] = onde(s, t); return L.afastado(u, h, d); };
  const nor = (s, t) => { const [u, h] = onde(s, t); return L.normal(u, h); };
  const medida = (f) => Array.from({ length: 9 }, (_, i) => f(i / 8)).reduce((n, p, i, l) => (i ? n + Math.hypot(...menos(p, l[i - 1])) : 0), 0);
  const recuo = (lista, largura) => { const b = Math.min(borda / Math.max(largura, 1e-6), 0.3); return lista.map((v, i) => (i === 0 ? b : i === lista.length - 1 ? 1 - b : v)); };
  const Si = borda ? recuo(S, medida((s) => em(s, 0.5, 0))) : S, Ti = borda ? recuo(T, medida((t) => em(0.5, t, 0))) : T;
  const I = S.length, J = T.length;
  const face = Si.map((s) => Ti.map((t) => m.p(em(s, t, F(s, t)), nor(s, t))));
  for (let i = 0; i + 1 < I; i += 1) for (let j = 0; j + 1 < J; j += 1) m.q(face[i][j], face[i + 1][j], face[i + 1][j + 1], face[i][j + 1]);
  const volta = [...S.map((_, i) => [i, 0]), ...T.slice(1, -1).map((_, j) => [I - 1, j + 1]), ...S.map((_, i) => [I - 1 - i, J - 1]), ...T.slice(1, -1).map((_, j) => [0, J - 2 - j])];
  let anel = volta.map(([i, j]) => face[i][j]);
  const descer = (fundura, peso) => {
    const novo = volta.map(([i, j], k) => {
      const s = S[i], t = T[j], n = nor(s, t), p = em(s, t, F(s, t) - fundura);
      const lado = borda ? paraFora(em(Si[i], Ti[j], 0), em(s, t, 0), n) : paraFora(em(0.5, 0.5, 0), em(s, t, 0), n);
      return m.p(p, unitario(soma(vezes(n, peso), lado)));
    });
    for (let k = 0; k < volta.length; k += 1) { const q = (k + 1) % volta.length; m.q(anel[k], novo[k], novo[q], anel[q]); }
    anel = novo;
  };
  if (borda) descer(queda, 0.45);
  if (parede) descer(parede, 0);
  const meio = media(anel.map((i) => m.em(i))), n = nor(0.5, 0.5);
  /* o leque das costas fica por baixo do ponto mais fundo da curva, escondido no corpo */
  const c = m.p(menos(meio, vezes(n, fundo)), vezes(n, -1));
  for (let k = 0; k < anel.length; k += 1) m.t(c, anel[(k + 1) % anel.length], anel[k]);
  return m.fim();
}

/** A calota: da beirada `h0(u)` ao alto do loft, nas voltas `us` e nas alturas `ts` (0 é a beirada). */
export function calotaLoft(L, { h0, us, ts, fora, grossura, borda }) {
  const m = malha(), n = us.length;
  const h = (u, t) => h0(u) + (L.h1 - h0(u)) * t;
  const aro = us.map((u) => { const b = h0(u), nn = L.normal(u, b); return m.p(L.afastado(u, b, fora - borda), unitario(soma(vezes(nn, 0.45), [0, -1, 0]))); });
  const linhas = [aro, ...ts.map((t, k) => us.map((u) => {
    const alto = k === 0 ? h0(u) + borda : h(u, t);
    return m.p(L.afastado(u, alto, fora), L.normal(u, alto));
  }))];
  for (let k = 0; k + 1 < linhas.length; k += 1) for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; m.q(linhas[k][i], linhas[k][j], linhas[k + 1][j], linhas[k + 1][i]); }
  const z = (L.ponto(0, L.h1)[2] + L.ponto(0.5, L.h1)[2]) / 2, topo = m.p([0, L.h1 + fora, z], [0, 1, 0]), ultima = linhas.at(-1);
  for (let i = 0; i < n; i += 1) m.t(ultima[i], ultima[(i + 1) % n], topo);
  /* o forro é um leque só, dentro da cabeça */
  const dentro = us.map((u) => m.p(L.afastado(u, h0(u) + 1, fora - grossura), [0, -1, 0]));
  for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; m.q(aro[j], aro[i], dentro[i], dentro[j]); }
  const c = m.p(media(dentro.map((i) => m.em(i))), [0, -1, 0]);
  for (let i = 0; i < n; i += 1) m.t(dentro[i], c, dentro[(i + 1) % n]);
  return m.fim();
}

/**
 * A moldura em volta: em cada parada `k`, o ponto de fora `de(k)` e o de dentro `ate(k)` em `[u, h]`. A seção tem quatro cantos, com a face a `alto` mm e o pé a `pe` mm, e os dois cantos
 * de cima recuados `chanfro` (fração da largura).
 */
export function molduraLoft(L, ks, de, ate, { alto = 5, pe = -1, chanfro = 0.15, altoDentro = alto, semPe = false } = {}) {
  const m = malha();
  const secoes = ks.map((k) => {
    const a = de(k), b = ate(k), w = (x, d) => { const u = a[0] + (b[0] - a[0]) * x, h = a[1] + (b[1] - a[1]) * x; return { p: L.afastado(u, h, d), n: L.normal(u, h) }; };
    const [o, i] = [w(0, pe), w(1, pe)], [co, ci] = [w(chanfro, alto), w(1 - chanfro, altoDentro)], lado = paraFora(i.p, o.p, o.n);
    const cantos = [m.p(o.p, lado), m.p(co.p, unitario(soma(co.n, vezes(lado, 0.6)))), m.p(ci.p, unitario(soma(ci.n, vezes(lado, -0.6))))];
    return semPe ? cantos : [...cantos, m.p(i.p, vezes(lado, -1))];
  });
  for (let k = 0; k < ks.length; k += 1) for (let j = 0; j < secoes[0].length; j += 1) { const a = secoes[k], b = secoes[(k + 1) % ks.length], p = (j + 1) % a.length; m.q(a[j], a[p], b[p], b[j]); }
  return m.fim();
}

/**
 * O perfil `[[raio, altura, quina]]` girado no `eixo` por `centro`, no sentido em que o lado de fora sobe. A normal é a do perfil; o ponto com `quina` repete o vértice.
 * `anel` fecha o perfil sobre si; aberto, cada ponta é tampada por um leque, com quina própria quando `tampas` diz que a tampa aparece.
 */
export function torno(perfil, { centro = [0, 0, 0], eixo = [0, 1, 0], n = 16, anel = false, tampas = [true, true], fase = 0, achatar = null } = {}) {
  const m = malha(), B = base(eixo);
  const em = (a, b, c) => { const p = [0, 1, 2].map((e) => centro[e] + B.u[e] * a + B.v[e] * b + B.w[e] * c); return achatar ? [p[0], p[1], achatar.z + (p[2] - achatar.z) * achatar.f] : p; };
  const dir = (a, b, c) => { const d = [0, 1, 2].map((e) => B.u[e] * a + B.v[e] * b + B.w[e] * c); return unitario(achatar ? [d[0], d[1], d[2] / achatar.f] : d); };
  const K = perfil.length, segmentos = anel ? K : K - 1;
  const nseg = (i) => { const [r0, h0] = perfil[i], [r1, h1] = perfil[(i + 1) % K], l = Math.hypot(r1 - r0, h1 - h0) || 1; return [(h1 - h0) / l, -(r1 - r0) / l]; };
  const giro = (i) => (2 * Math.PI * (i + fase)) / n;
  const linha = (p, nn, sobre = null) => Array.from({ length: n }, (_, i) => { const c = Math.cos(giro(i)), s = Math.sin(giro(i)), d = dir(nn[0] * c, nn[0] * s, nn[1]); return sobre ? m.quina(sobre[i], d) : m.p(em(p[0] * c, p[0] * s, p[1]), d); });
  const somaN = (a, b) => { const l = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1; return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; };
  const antes = [], depois = [];
  perfil.forEach((p, k) => {
    const a = anel || k > 0 ? nseg((k + K - 1) % K) : null, b = anel || k < K - 1 ? nseg(k) : null;
    if (a && b && p[2]) { antes[k] = linha(p, a); depois[k] = linha(p, b, antes[k]); } else antes[k] = depois[k] = linha(p, a && b ? somaN(a, b) : a ?? b);
  });
  for (let k = 0; k < segmentos; k += 1) {
    const a = depois[k], b = antes[(k + 1) % K];
    for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; m.q(a[i], a[j], b[j], b[i]); }
  }
  if (!anel) for (const [k, s] of [[0, -1], [K - 1, 1]]) {
    const borda = k === 0 ? antes[0] : depois[K - 1];
    const anelDaTampa = tampas[s < 0 ? 0 : 1] ? linha(perfil[k], [0, s], borda) : borda;
    for (let i = 1; i + 1 < n; i += 1) if (s < 0) m.t(anelDaTampa[0], anelDaTampa[i + 1], anelDaTampa[i]); else m.t(anelDaTampa[0], anelDaTampa[i], anelDaTampa[i + 1]);
  }
  return m.fim();
}

/**
 * O contorno convexo `[[a, b]]` do plano (e+1, e+2) extrudado de `de` a `ate`. A ponta de `ate` (e a de `de`, com `dois`) recua `borda` e desce ao contorno; a outra é a face escondida.
 */
export function bloco(contorno, { eixo = 2, de, ate, borda = 2, dois = false }) {
  const m = malha(), c = media(contorno.map(([a, b]) => [a, b, 0]));
  const p = (h, a, b) => { const q = [0, 0, 0]; q[eixo] = h; q[(eixo + 1) % 3] = a; q[(eixo + 2) % 3] = b; return q; };
  const sinal = Math.sign(ate - de), eixoN = p(sinal, 0, 0);
  /* a normal de cada canto no plano: a média das normais dos dois lados */
  const n = contorno.length;
  const lados = contorno.map(([a, b], i) => { const [a1, b1] = contorno[(i + 1) % n], l = Math.hypot(a1 - a, b1 - b) || 1, s = [(b1 - b) / l, -(a1 - a) / l]; return (a - c[0]) * s[0] + (b - c[1]) * s[1] < 0 ? [-s[0], -s[1]] : s; });
  const fora = contorno.map((_, i) => unitario(p(0, lados[i][0] + lados[(i + n - 1) % n][0], lados[i][1] + lados[(i + n - 1) % n][1])));
  const recuado = contorno.map(([a, b], i) => {
    const [x, y] = [lados[(i + n - 1) % n], lados[i]], k = borda / Math.max(0.5, 1 + x[0] * y[0] + x[1] * y[1]);
    return [a - (x[0] + y[0]) * k, b - (x[1] + y[1]) * k];
  });
  const anel = (h, pontos, normal) => pontos.map(([a, b], i) => m.p(p(h, a, b), normal(i)));
  const listas = [];
  if (dois) listas.push(anel(de, recuado, () => vezes(eixoN, -1)), anel(de + sinal * borda, contorno, (i) => unitario(soma(fora[i], vezes(eixoN, -0.35)))));
  else listas.push(anel(de, contorno, (i) => fora[i]));
  listas.push(anel(ate - sinal * borda, contorno, (i) => unitario(soma(fora[i], vezes(eixoN, 0.35)))), anel(ate, recuado, () => eixoN));
  for (let k = 0; k + 1 < listas.length; k += 1) for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; m.q(listas[k][i], listas[k][j], listas[k + 1][j], listas[k + 1][i]); }
  const [primeiro, ultimo] = [listas[0], listas.at(-1)];
  for (let i = 1; i + 1 < n; i += 1) { m.t(primeiro[0], primeiro[i + 1], primeiro[i]); m.t(ultimo[0], ultimo[i], ultimo[i + 1]); }
  return m.fim();
}

/** Anéis de mesmo número de pontos, cada um com o centro dele: a normal sai do anel, inclinada pela mudança de largura entre os anéis vizinhos. */
export function casco(aneis) {
  const m = malha(), n = aneis[0].length, centros = aneis.map(media);
  const linhas = aneis.map((a, k) => a.map((p, i) => {
    const ka = Math.max(0, k - 1), kb = Math.min(aneis.length - 1, k + 1);
    const volta = menos(a[(i + 1) % n], a[(i + n - 1) % n]), sobe = menos(aneis[kb][i], aneis[ka][i]);
    let nn = unitario(cruz(volta, sobe));
    if (escalar(nn, menos(p, centros[k])) < 0) nn = vezes(nn, -1);
    return m.p(p, nn);
  }));
  for (let k = 0; k + 1 < aneis.length; k += 1) for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; m.q(linhas[k][i], linhas[k][j], linhas[k + 1][j], linhas[k + 1][i]); }
  for (let i = 1; i + 1 < n; i += 1) { m.t(linhas[0][0], linhas[0][i + 1], linhas[0][i]); const u = linhas.at(-1); m.t(u[0], u[i], u[i + 1]); }
  return m.fim();
}

/** O tubo de `lados` faces pela curva dos `pontos`, com `passos` trechos entre dois deles. */
export function tubo(pontos, raio, { lados = 5, passos = 2 } = {}) {
  const linha = curva(pontos, passos), t = linha.map((_, i) => unitario(menos(linha[Math.min(linha.length - 1, i + 1)], linha[Math.max(0, i - 1)])));
  let { u } = base(t[0]);
  return casco(linha.map((p, i) => {
    u = unitario(menos(u, vezes(t[i], escalar(u, t[i])))); const v = cruz(t[i], u);
    return Array.from({ length: lados }, (_, k) => { const g = (2 * Math.PI * k) / lados; return soma(p, soma(vezes(u, raio * Math.cos(g)), vezes(v, raio * Math.sin(g)))); });
  }));
}
