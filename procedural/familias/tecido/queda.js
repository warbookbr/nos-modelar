/* queda.js — o pano que cai sobre um apoio, em milímetro: a grade alinhada às quinas do apoio, a queda por restrições de posição e a
   malha fechada com espessura.

   O apoio é um sólido extrudado na largura (x): `perfil` é a linha de cima dele, em pontos [z, y] do lado de trás para o da frente, e
   `grosso` é quanto ele desce dela. `parede` e `fundo` são os limites de fora (a grade da cama, a placa do pé) que o pano não passa, e
   `chao` é a altura abaixo da qual ele não desce.

   O pano nasce estendido sobre a linha de cima, de `inicio` a `fim` medidos ao longo dela, e pende `queda` de cada lado. As linhas da
   grade passam pelas quinas do apoio, para o pano dobrar na aresta e não no meio de uma face. `sobra` é quanto a barra é mais comprida
   que a linha presa: é ela que vira dobra, e `dobras` diz quantas.

   O método é o das restrições de posição com subpassos (XPBD): passos em número fixo, sem relógio nem sorteio, e só com soma, produto,
   divisão e raiz, que dão os mesmos bits em qualquer máquina. A colisão vale no vértice, na aresta e no meio da face, porque a quina
   do apoio fura a face sem tocar vértice. */

const SUBPASSOS = 12;
const QUADROS = 240;
const GRAVIDADE = 9810;
const AMORTECIMENTO = 3;
const ATRITO = 0.7;
const MACIEZ_DO_APERTO = 4e-5;
const MACIEZ_DO_VIES = 4e-5;
const MACIEZ_DA_DOBRA = 2e-4;

export class ErroDaQueda extends Error {
  constructor(mensagem) { super(`tecido: ${mensagem}`); this.name = 'ErroDaQueda'; }
}

const LONGE = Object.freeze({ d: Infinity, g: null });
const raiz = Math.sqrt;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norma = (a) => raiz(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);

/* onda lisa de período 1 e altura 1, feita de duas parábolas */
function onda(t) { const u = t - Math.floor(t); return u < 0.5 ? 16 * u * (0.5 - u) : -16 * (u - 0.5) * (1 - u); }

/** O ponto [z, y] a `s` milímetros do começo da linha de cima; fora dela, a linha segue descendo pela ponta. */
function naLinha(perfil, s, descida) {
  let resto = s;
  const cai = raiz(1 - descida * descida);
  if (s < 0) return [perfil[0][0] + s * descida, perfil[0][1] + s * cai];
  for (let i = 0; i + 1 < perfil.length; i += 1) {
    const [a, b] = [perfil[i], perfil[i + 1]]; const l = raiz((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
    if (resto <= l) return [a[0] + (b[0] - a[0]) * resto / l, a[1] + (b[1] - a[1]) * resto / l];
    resto -= l;
  }
  const f = perfil[perfil.length - 1];
  return [f[0] + resto * descida, f[1] - resto * cai];
}

export function comprimentoDaLinha(perfil) {
  let s = 0; for (let i = 0; i + 1 < perfil.length; i += 1) s += raiz((perfil[i + 1][0] - perfil[i][0]) ** 2 + (perfil[i + 1][1] - perfil[i][1]) ** 2);
  return s;
}

/* as linhas da grade entre `cortes`, cada vão repartido em partes de no máximo `passo` */
function linhas(cortes, passo) {
  const saida = [cortes[0]];
  for (let i = 0; i + 1 < cortes.length; i += 1) { const vao = cortes[i + 1] - cortes[i]; const n = Math.max(1, Math.ceil(vao / passo - 1e-9)); for (let k = 1; k <= n; k += 1) saida.push(k === n ? cortes[i + 1] : cortes[i] + vao * k / n); }
  return saida;
}

/** A distância com sinal ao apoio (negativa dentro) e a direção para fora. */
export function distanciaAoApoio(apoio, [x, y, z]) {
  const P = apoio.contorno; let d2 = Infinity; let gz = 0; let gy = 0; let dentro = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i, i += 1) {
    const [az, ay] = P[j]; const [bz, by] = P[i]; const ez = bz - az; const ey = by - ay;
    const t = Math.max(0, Math.min(1, ((z - az) * ez + (y - ay) * ey) / (ez * ez + ey * ey)));
    const dz = z - az - ez * t; const dy = y - ay - ey * t; const d = dz * dz + dy * dy;
    if (d < d2) { d2 = d; gz = dz; gy = dy; if (d < 1e-12) { gz = -ey; gy = ez; } }
    if ((ay > y) !== (by > y) && z < az + ez * (y - ay) / ey) dentro = !dentro;
  }
  let dp = raiz(d2); const n = raiz(gz * gz + gy * gy) || 1; gz /= n; gy /= n;
  if (dentro) { dp = -dp; gz = -gz; gy = -gy; }
  const lado = x < 0 ? -1 : 1; const dx = Math.abs(x) - apoio.meiaLargura;
  if (dp > 0 && dx > 0) { const d = raiz(dp * dp + dx * dx); return { d, g: [lado * dx / d, gy * dp / d, gz * dp / d] }; }
  return dp > dx ? { d: dp, g: [0, gy, gz] } : { d: dx, g: [lado, 0, 0] };
}

export function prepararApoio({ perfil, grosso, meiaLargura, parede = null, fundo = null, chao = null }) {
  if (!(perfil?.length >= 2)) throw new ErroDaQueda('o apoio precisa de ao menos dois pontos [z, y] na linha de cima');
  for (let i = 0; i + 1 < perfil.length; i += 1) if (!(perfil[i + 1][0] > perfil[i][0])) throw new ErroDaQueda(`o ponto ${i + 1} do perfil do apoio (z = ${perfil[i + 1][0]}) não fica à frente do anterior (z = ${perfil[i][0]})`);
  return { perfil, meiaLargura, parede, fundo, chao, contorno: [...perfil, ...[...perfil].reverse().map(([z, y]) => [z, y - grosso])] };
}

/* a contagem de triângulos da malha fechada: a face de fora, a de dentro sem as colunas do miolo e a volta */
const contar = (nx, nz, nd) => 2 * nx * nz + 2 * nd * nz + 4 * nz + 2 * (nx + nd);

/** A grade: as posições de repouso `s` (ao longo) e `u` (através), dentro do teto de triângulos. */
function grade({ apoio, inteiro, inicio, fim, queda, dobras, teto, faixas: nQueda }) {
  const w = apoio.meiaLargura; const S = [inicio]; let ac = 0;
  for (let i = 0; i < apoio.perfil.length; i += 1) {
    if (i) ac += raiz((apoio.perfil[i][0] - apoio.perfil[i - 1][0]) ** 2 + (apoio.perfil[i][1] - apoio.perfil[i - 1][1]) ** 2);
    if (ac > inicio + 1 && ac < fim - 1) S.push(ac);
  }
  S.push(fim);
  const quinas = S.slice(1, -1); let melhor = null;
  for (let partes = 1; partes <= 60; partes += 1) {
    const s = linhas(S, (fim - inicio) / partes); const nTopo = Math.max(2, 2 * Math.round(w * partes / (fim - inicio) / 1.6));
    const u = []; for (let k = 0; k < nQueda; k += 1) u.push(-w - queda + queda * k / nQueda);
    for (let k = 0; k <= nTopo; k += 1) u.push(-w + 2 * w * k / nTopo);
    for (let k = 1; k <= nQueda; k += 1) u.push(w + queda * k / nQueda);
    const t = contar(u.length - 1, s.length - 1, inteiro ? u.length - 1 : 2 * nQueda + 1);
    if (t > teto) break;
    melhor = { s, u, nQueda, triangulos: t, quinas };
  }
  const minimo = Math.max(4, 3 * dobras);
  if (!melhor || melhor.s.length - 1 < minimo) throw Object.assign(new ErroDaQueda(`o teto de ${teto} triângulos dá ${melhor ? melhor.s.length - 1 : 0} faixas ao longo do pano, e ${dobras} dobras pedem ${minimo}; aumente o teto ou peça menos dobras`), { limite: 'teto', dobrasQueCabem: Math.floor((melhor ? melhor.s.length - 1 : 0) / 3) });
  return melhor;
}

const colunasDeDentro = (K, nQueda, inteiro) => Array.from({ length: K }, (_, i) => i).filter((i) => inteiro || i <= nQueda || i >= K - 1 - nQueda);

/* o quadrilátero em dois triângulos, pela diagonal mais curta */
function repartir(P, [a, b, c, d]) {
  return norma(sub(P(a), P(c))) <= norma(sub(P(b), P(d))) ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
}

/* o acerto final: cada face da malha, repartida em pontos, sai do apoio até a folga. A quina que ficou entre as amostras da queda sai aqui. */
function assentar(p, { linhas: L, colunas: K, nQueda, inteiro }, apoio, folga, fios) {
  const P = (k) => [p[k * 3], p[k * 3 + 1], p[k * 3 + 2]]; const D = colunasDeDentro(K, nQueda, inteiro); const n = 8;
  for (let volta = 0; volta < 120; volta += 1) {
    /* o fio que o empurrão esticou volta ao tamanho antes do próximo; nas últimas voltas só o apoio manda */
    if (volta && volta < 110) for (let vez = 0; vez < 6; vez += 1) for (const [a, b, l] of fios) {
      const v = sub(P(a), P(b)); const m = norma(v); if (m <= l * 1.01) continue;
      const g = (m - l * 1.01) / m / 2; for (let e = 0; e < 3; e += 1) { p[a * 3 + e] -= g * v[e]; p[b * 3 + e] += g * v[e]; }
    }
    let tocou = false;
    for (let j = 0; j + 1 < L; j += 1) for (const cols of inteiro ? [D] : [Array.from({ length: K }, (_, i) => i), D]) for (let r = 0; r + 1 < cols.length; r += 1) {
      const [a, b] = [cols[r], cols[r + 1]];
      for (const T of repartir(P, [j * K + a, (j + 1) * K + a, (j + 1) * K + b, j * K + b])) for (let x = 0; x <= n; x += 1) for (let y = 0; x + y <= n; y += 1) {
        const w = [1 - (x + y) / n, x / n, y / n]; const c = [0, 1, 2].map((e) => w[0] * p[T[0] * 3 + e] + w[1] * p[T[1] * 3 + e] + w[2] * p[T[2] * 3 + e]);
        const { d, g } = distanciaAoApoio(apoio, c); if (d >= folga * 0.5) continue;
        tocou = true; const soma = w[0] * w[0] + w[1] * w[1] + w[2] * w[2];
        T.forEach((k, i) => { for (let e = 0; e < 3; e += 1) p[k * 3 + e] += g[e] * (folga - d) * w[i] / soma; });
      }
    }
    if (!tocou) return;
  }
}

/** Solta o pano e devolve a superfície de dentro (a que encosta no apoio), com as medidas. */
export function soltar({ apoio: bruto, inicio = 0, fim, queda, sobra = 0.06, dobras = 3, espessura = 8, folga = 1, teto = 600, faixas = 2 }) {
  const apoio = prepararApoio(bruto); const w = apoio.meiaLargura;
  if (!(fim > inicio)) throw new ErroDaQueda(`o fim do pano (${fim} mm) não passa do início (${inicio} mm)`);
  const vao = apoio.parede === null ? Infinity : apoio.parede - w;
  if (vao < espessura + folga) throw new ErroDaQueda(`entre o apoio e a parede há ${vao} mm, e o pano com a folga pede ${espessura + folga} mm`);
  const total = comprimentoDaLinha(apoio.perfil); const vale = apoio.perfil.some((b, i, P) => i > 0 && i + 1 < P.length && (P[i + 1][1] - b[1]) * (b[0] - P[i - 1][0]) > (b[1] - P[i - 1][1]) * (P[i + 1][0] - b[0]) + 1e-6);
  const inteiro = inicio < 0 || fim > total || vale; // a face de dentro leva todas as colunas onde a de fora pode descer até ela
  const G = grade({ apoio, inteiro, inicio, fim, queda, dobras, teto, faixas }); const { s: S, u: U } = G; const NU = U.length; const N = S.length * NU;
  const id = (j, i) => j * NU + i;
  const abre = Math.min(0.4, (vao - espessura) / Math.max(queda, 1) * 0.5);
  const p = new Float64Array(N * 3); const v = new Float64Array(N * 3); const q = new Float64Array(N * 3);
  S.forEach((s, j) => U.forEach((u, i) => {
    const pende = Math.max(0, Math.abs(u) - w); const lado = u < 0 ? -1 : 1; const [z, y] = naLinha(apoio.perfil, s, 0.3); const k = id(j, i) * 3;
    const t = (s - inicio) / (fim - inicio); const o = onda(dobras * t + (lado < 0 ? 0.31 : 0) + 0.06 * onda(1.7 * t + 0.2));
    p[k] = lado * (Math.min(Math.abs(u), w) + pende * abre * (1 + 0.9 * o)); p[k + 1] = y + folga - pende * raiz(1 - abre * abre); p[k + 2] = z;
  }));
  /* as restrições: fio (rígido), viés e dobra (macios); a barra é mais comprida que a linha presa, na proporção da `sobra` */
  const C = []; const pende = (i) => (queda > 0 ? Math.max(0, Math.abs(U[i]) - w) / queda : 0);
  const fora = (j) => Math.max(0, -S[j], S[j] - total) / Math.max(1, -inicio, fim - total);
  const longo = (j, k, i) => (S[k] - S[j]) * (1 + sobra * pende(i)); const largo = (j, i, k) => (U[k] - U[i]) * (1 + sobra * fora(j));
  for (let j = 0; j < S.length; j += 1) for (let i = 0; i < NU; i += 1) {
    if (j + 1 < S.length) C.push([id(j, i), id(j + 1, i), longo(j, j + 1, i), 0]);
    if (i + 1 < NU) C.push([id(j, i), id(j, i + 1), largo(j, i, i + 1), 0]);
    if (j + 1 < S.length && i + 1 < NU) {
      const a = (longo(j, j + 1, i) + longo(j, j + 1, i + 1)) / 2; const b = (largo(j, i, i + 1) + largo(j + 1, i, i + 1)) / 2; const d = raiz(a * a + b * b);
      C.push([id(j, i), id(j + 1, i + 1), d, MACIEZ_DO_VIES], [id(j, i + 1), id(j + 1, i), d, MACIEZ_DO_VIES]);
    }
    if (j + 2 < S.length && !G.quinas.includes(S[j + 1])) C.push([id(j, i), id(j + 2, i), S[j + 2] - S[j], MACIEZ_DA_DOBRA]);
    if (i + 2 < NU && Math.abs(U[i + 1]) !== w) C.push([id(j, i), id(j, i + 2), U[i + 2] - U[i], MACIEZ_DA_DOBRA]);
  }
  /* a dobra é medida sem a sobra: com ela, a barra empurraria as pontas para cima em vez de franzir */
  /* as amostras da colisão: vértice, três pontos por aresta e o meio da face */
  const A = []; for (let k = 0; k < N; k += 1) A.push([[k], [1]]);
  for (const [a, b, , m] of C) if (m !== MACIEZ_DA_DOBRA) for (const t of m ? [0.5] : [0.25, 0.5, 0.75]) A.push([[a, b], [1 - t, t]]);
  const h = 1 / 60 / SUBPASSOS; let antes = null;
  const externo = espessura; const limite = apoio.parede === null ? Infinity : apoio.parede - externo; const fundo = apoio.fundo === null ? Infinity : apoio.fundo - externo;
  const chao = apoio.chao === null ? -Infinity : apoio.chao;
  /* longe da caixa do apoio a distância não precisa ser calculada */
  const [z0, z1, y0, y1] = [[0, Math.min], [0, Math.max], [1, Math.min], [1, Math.max]].map(([e, f]) => f(...apoio.contorno.map((q) => q[e])));
  const longe = ([x, y, z]) => Math.abs(x) > w + folga || z < z0 - folga || z > z1 + folga || y < y0 - folga || y > y1 + folga;
  for (let passo = 0; passo < QUADROS * SUBPASSOS; passo += 1) {
    if (passo === (QUADROS - 30) * SUBPASSOS) antes = p.slice();
    /* o ar freia mais na segunda metade, para o pano assentar */
    const perda = 1 - AMORTECIMENTO * (passo * 2 < QUADROS * SUBPASSOS ? 1 : 5) * h;
    for (let k = 0; k < N * 3; k += 1) { if (k % 3 === 1) v[k] -= GRAVIDADE * h; v[k] *= perda; q[k] = p[k]; p[k] += v[k] * h; }
    for (const [a, b, l, m] of C) {
      const i = a * 3; const j = b * 3; const x = p[i] - p[j]; const y = p[i + 1] - p[j + 1]; const z = p[i + 2] - p[j + 2]; const d = raiz(x * x + y * y + z * z);
      if (d < 1e-9) continue;
      /* o fio não estica, mas encolhe com pouca força: é o que deixa a sobra virar dobra em vez de levantar a ponta */
      const g = -(d - l) / (2 + (m === 0 && d < l ? MACIEZ_DO_APERTO : m) / (h * h)) / d;
      p[i] += g * x; p[i + 1] += g * y; p[i + 2] += g * z; p[j] -= g * x; p[j + 1] -= g * y; p[j + 2] -= g * z;
    }
    for (const [ks, ps] of A) {
      const c = [0, 0, 0]; let soma = 0; ks.forEach((k, r) => { for (let e = 0; e < 3; e += 1) c[e] += ps[r] * p[k * 3 + e]; soma += ps[r] * ps[r]; });
      const mover = (e, d) => ks.forEach((k, r) => { p[k * 3 + e] += d * ps[r] / soma; });
      const { d, g } = longe(c) ? LONGE : distanciaAoApoio(apoio, c);
      if (d < folga) {
        for (let e = 0; e < 3; e += 1) mover(e, g[e] * (folga - d));
        /* o atrito: quase todo o escorregão do ponto neste passo volta */
        if (ks.length === 1) { const k = ks[0] * 3; const m = [0, 1, 2].map((e) => p[k + e] - q[k + e]); const s = m[0] * g[0] + m[1] * g[1] + m[2] * g[2]; for (let e = 0; e < 3; e += 1) p[k + e] -= ATRITO * (m[e] - s * g[e]); }
      }
      if (Math.abs(c[0]) > limite) mover(0, (c[0] < 0 ? -limite : limite) - c[0]);
      if (c[2] > fundo) mover(2, fundo - c[2]);
      if (c[1] < chao) mover(1, chao - c[1]);
    }
    for (let k = 0; k < N * 3; k += 1) v[k] = (p[k] - q[k]) / h;
  }
  let andou = 0; for (let k = 0; k < N; k += 1) andou = Math.max(andou, 2 * norma([0, 1, 2].map((e) => p[k * 3 + e] - antes[k * 3 + e])));
  assentar(p, { linhas: S.length, colunas: NU, nQueda: G.nQueda, inteiro }, apoio, folga, C.filter(([, , , m]) => m === 0));
  let esticaMax = 0; for (const [a, b, l, m] of C) if (m === 0) esticaMax = Math.max(esticaMax, norma([0, 1, 2].map((e) => p[a * 3 + e] - p[b * 3 + e])) / l - 1);
  const pontos = Array.from({ length: N }, (_, k) => [p[k * 3], p[k * 3 + 1], p[k * 3 + 2]]);
  return { pontos, linhas: S.length, colunas: NU, nQueda: G.nQueda, inteiro, medidas: { triangulos: G.triangulos, esticamento: esticaMax, repousoMmPorS: andou } };
}

/** A malha fechada (`espessura` é uma só ou uma por ponto): a superfície de dentro que a queda deu e a de fora, a uma espessura dela; por dentro, o miolo que encosta no apoio vai numa faixa só, menos no pano que passa da ponta do apoio ou que cobre um vale. */
export function malhaFechada({ pontos, linhas: L, colunas: K, nQueda, inteiro }, espessura) {
  const id = (j, i) => j * K + i; const nx = new Array(pontos.length).fill(0).map(() => [0, 0, 0]);
  for (let j = 0; j + 1 < L; j += 1) for (let i = 0; i + 1 < K; i += 1) {
    const q = [id(j, i), id(j + 1, i), id(j + 1, i + 1), id(j, i + 1)]; const n = cruz(sub(pontos[q[2]], pontos[q[0]]), sub(pontos[q[3]], pontos[q[1]])); const m = norma(n) || 1;
    for (const k of q) for (let e = 0; e < 3; e += 1) nx[k][e] += n[e] / m;
  }
  const fora = pontos.map((p, k) => { const m = norma(nx[k]) || 1; return p.map((c, e) => c + nx[k][e] / m * (Array.isArray(espessura) ? espessura[k] : espessura)); });
  const dentro = colunasDeDentro(K, nQueda, inteiro);
  const vertices = [...fora]; const mapa = new Map(); const F = [];
  for (let j = 0; j < L; j += 1) for (const i of dentro) { mapa.set(id(j, i), vertices.length); vertices.push(pontos[id(j, i)]); }
  const quad = (...q) => F.push(...repartir((k) => vertices[k], q));
  for (let j = 0; j + 1 < L; j += 1) {
    for (let i = 0; i + 1 < K; i += 1) quad(id(j, i), id(j + 1, i), id(j + 1, i + 1), id(j, i + 1));
    for (let r = 0; r + 1 < dentro.length; r += 1) { const [a, b] = [dentro[r], dentro[r + 1]]; quad(mapa.get(id(j, b)), mapa.get(id(j + 1, b)), mapa.get(id(j + 1, a)), mapa.get(id(j, a))); }
    quad(id(j, 0), mapa.get(id(j, 0)), mapa.get(id(j + 1, 0)), id(j + 1, 0));
    quad(id(j + 1, K - 1), mapa.get(id(j + 1, K - 1)), mapa.get(id(j, K - 1)), id(j, K - 1));
  }
  /* as duas pontas: a volta de fora tem todas as colunas, a de dentro só as que ficaram */
  for (const [j, vira] of [[0, false], [L - 1, true]]) for (let r = 0; r + 1 < dentro.length; r += 1) {
    const [a, b] = [dentro[r], dentro[r + 1]]; const T = [[mapa.get(id(j, a)), id(j, a), mapa.get(id(j, b))]];
    for (let i = a; i < b; i += 1) T.push([mapa.get(id(j, b)), id(j, i), id(j, i + 1)]);
    for (const t of T) F.push(vira ? [t[0], t[2], t[1]] : t);
  }
  return { vertices, faces: F };
}

/** Os pares de faces da malha que se atravessam: uma aresta de uma passa pelo miolo da outra, sem vértice em comum. */
export function facesQueSeAtravessam({ vertices: V, faces: F }) {
  const caixa = F.map((f) => [0, 1, 2].map((e) => [Math.min(...f.map((k) => V[k][e])), Math.max(...f.map((k) => V[k][e]))])); const pares = [];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const fura = (f, t) => [[0, 1], [1, 2], [2, 0]].some(([i, j]) => {
    const [o, d] = [V[f[i]], sub(V[f[j]], V[f[i]])]; const [a, b, c] = t.map((k) => V[k]); const [e1, e2] = [sub(b, a), sub(c, a)];
    const h = cruz(d, e2); const det = dot(e1, h); if (Math.abs(det) < 1e-9) return false;
    const s = sub(o, a); const u = dot(s, h) / det; const q = cruz(s, e1); const v = dot(d, q) / det; const r = dot(e2, q) / det; const m = 1e-4;
    return u > m && v > m && u + v < 1 - m && r > m && r < 1 - m;
  });
  for (let i = 0; i < F.length; i += 1) for (let j = i + 1; j < F.length; j += 1) {
    if (F[i].some((k) => F[j].includes(k)) || caixa[i].some(([a, b], e) => a > caixa[j][e][1] || b < caixa[j][e][0])) continue;
    if (fura(F[i], F[j]) || fura(F[j], F[i])) pares.push([i, j]);
  }
  return pares;
}

/** A malha fechada em que o pano afina só onde a dobra é apertada demais para a espessura, até as faces deixarem de se atravessar. */
export function malhaSemCruzar(solto, espessura) {
  const E = new Array(solto.pontos.length).fill(espessura); let malha = malhaFechada(solto, E); let pares = facesQueSeAtravessam(malha);
  for (let volta = 0; pares.length && volta < 5; volta += 1) {
    const finos = new Set(pares.flat().flatMap((f) => malha.faces[f]).filter((k) => k < E.length)); if (!finos.size) break;
    for (const k of finos) E[k] = Math.max(espessura / 8, E[k] / 2);
    malha = malhaFechada(solto, E); pares = facesQueSeAtravessam(malha);
  }
  return { ...malha, afinados: E.filter((e) => e < espessura).length, atravessadas: pares.length };
}

export const LIMITES = Object.freeze({ esticamento: 0.05, repousoMmPorS: 10, dentroMm: 1 });

/** O pano que cai, pronto: a malha fechada em milímetro e as medidas, ou a recusa que diz qual limite passou. */
export function panoQueCai(pedido) {
  const { espessura = 8 } = pedido; const solto = soltar({ ...pedido, espessura }); const { vertices, faces, afinados, atravessadas } = malhaSemCruzar(solto, espessura); const apoio = prepararApoio(pedido.apoio);
  let dentroMm = 0; const n = 8;
  for (const f of faces) for (let x = 0; x <= n; x += 1) for (let y = 0; x + y <= n; y += 1) dentroMm = Math.max(dentroMm, -distanciaAoApoio(apoio, [0, 1, 2].map((e) => vertices[f[0]][e] * (1 - (x + y) / n) + vertices[f[1]][e] * x / n + vertices[f[2]][e] * y / n)).d);
  const m = { ...solto.medidas, triangulos: faces.length, dentroMm, afinados, atravessadas };
  const recusa = (limite, texto) => { const e = new ErroDaQueda(texto); e.limite = limite; e.medidas = m; throw e; };
  if (m.esticamento > LIMITES.esticamento) recusa('esticamento', `o pano esticou ${(100 * m.esticamento).toFixed(1)}% e o limite é ${100 * LIMITES.esticamento}%; dê mais queda ou mais sobra`);
  if (m.repousoMmPorS > LIMITES.repousoMmPorS) recusa('repouso', `o pano ainda anda a ${m.repousoMmPorS.toFixed(1)} mm/s no fim da queda e o limite é ${LIMITES.repousoMmPorS} mm/s; prenda mais pano no apoio ou diminua a ponta solta`);
  if (m.dentroMm > LIMITES.dentroMm) recusa('dentro', `o pano entra ${m.dentroMm.toFixed(1)} mm no apoio e o limite é ${LIMITES.dentroMm} mm; aumente o teto de triângulos ou a folga`);
  if (m.atravessadas) recusa('atravessadas', `${m.atravessadas} par(es) de faces do pano se atravessam; diminua a sobra ou o número de dobras`);
  return { vertices, faces, medidas: m };
}
