/* realista-solidos.js — a caixa de ferramentas de superfície do nível realista: concha lofteada com cantos e bordas arredondados, contorno livre, garfo, tampa, aro, linha rebaixada,
   rebaixo, parafuso, cabo e grade. Tudo devolve `{ vertices, faces, normais }` em milímetro, fechado e virado para fora, com a normal lisa até o `vinco` pedido.
   O perfil varrido e a subdivisão do núcleo trabalham sobre a gaiola e a receita dele; aqui a peça é uma malha direta, e o que se reaproveita é a normal por vinco de `carcaca-solidos.js`. */
import { cruz, escalar, menos, soma, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { contorno as casco, solido } from './carcaca-solidos.js';
import { detalhe, grade as gradeDeAneis, lados as ladosDe, manter, vincoDe } from './realista-detalhe.js';

export { casco };
const VINCO = 40;
/* a mesma linha de painel e o mesmo raio de borda nas três partes, em mm */
export const LINHA = Object.freeze({ largura: 3, fundo: 1.8 });
export const BORDA = Object.freeze({ casca: 5, placa: 3.5 });

/** As linhas `[h, ...valores]` em ordem de `h` viram uma função de `h` suave. */
export function perfil(linhas) {
  const denso = curva(linhas, 8);
  return (h) => {
    let i = 1; while (i < denso.length - 1 && denso[i][0] < h) i += 1;
    const [a, b] = [denso[i - 1], denso[i]], t = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0] || 1)));
    return a.slice(1).map((v, e) => v + (b[e + 1] - v) * t);
  };
}

/** Várias cascas numa peça só; cada uma já vem virada para fora. */
export function juntar(...partes) {
  const vertices = [], faces = [], normais = [];
  for (const q of partes.flat()) {
    const base = vertices.length;
    vertices.push(...q.vertices); faces.push(...q.faces.map((f) => f.map((i) => i + base))); normais.push(...q.normais);
  }
  return { vertices, faces, normais };
}
export const mover = (q, d) => ({ ...q, vertices: q.vertices.map((v) => soma(v, d)) });

/* a base de um eixo qualquer: `w` é o eixo, `u` e `v` completam a mão direita */
export function base(eixo, cima = null) {
  const w = unitario(eixo), ref = cima ?? (Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1]);
  const u = unitario(cruz(ref, w)), v = cruz(w, u);
  return { u, v, w };
}
const em = (c, { u, v, w }, a, b, h) => [0, 1, 2].map((e) => c[e] + u[e] * a + v[e] * b + w[e] * h);

/* ---------------- contornos no plano ---------------- */

/** O ponto e a normal para fora do retângulo de cantos redondos (meias medidas `a` e `b`, raio `r`), na fração `u` da volta, a partir de (a, 0), no sentido anti-horário. */
export function noRetangulo(a, b, r, u) {
  const rr = Math.min(Math.max(r, 0.01), a, b), x = a - rr, y = b - rr, q = (Math.PI / 2) * rr;
  /* os trechos: meio lado direito, canto, topo, canto, lado esquerdo, canto, baixo, canto, meio lado direito */
  const trechos = [[y, (t) => [[a, t], [1, 0]]], [q, 0, x, y], [2 * x, (t) => [[x - t, b], [0, 1]]], [q, 1, -x, y], [2 * y, (t) => [[-a, y - t], [-1, 0]]], [q, 2, -x, -y], [2 * x, (t) => [[-x + t, -b], [0, -1]]], [q, 3, x, -y], [y, (t) => [[a, -y + t], [1, 0]]]];
  let s = (((u % 1) + 1) % 1) * trechos.reduce((n, [c]) => n + c, 0);
  for (const [c, f, cx, cy] of trechos) {
    if (s <= c + 1e-9) {
      if (typeof f === 'function') return f(s);
      const g = (Math.PI / 2) * (f + s / c), n = [Math.cos(g), Math.sin(g)];
      return [[cx + rr * n[0], cy + rr * n[1]], n];
    }
    s -= c;
  }
  return [[a, 0], [1, 0]];
}

/** Catmull-Rom pelos pontos (de 2 ou 3 números), com `n` passos por trecho. */
export function curva(pontos, n = 6, fechada = false) {
  const N = pontos.length, p = (i) => (fechada ? pontos[((i % N) + N) % N] : pontos[Math.max(0, Math.min(N - 1, i))]), saida = [];
  for (let i = 0; i < (fechada ? N : N - 1); i += 1) for (let k = 0; k < n; k += 1) {
    const t = k / n, [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    saida.push(b.map((_, e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3)));
  }
  if (!fechada) saida.push(pontos[N - 1]);
  return saida;
}
export const circulo = ([a, b], r, n = 24) => Array.from({ length: n }, (_, i) => { const t = (2 * Math.PI * i) / n; return [a + r * Math.cos(t), b + r * Math.sin(t)]; });

const area = (p) => p.reduce((s, [x, y], i) => { const [x1, y1] = p[(i + 1) % p.length]; return s + x * y1 - x1 * y; }, 0) / 2;
/* triângulos de um polígono simples anti-horário, pelas orelhas */
function orelhas(p) {
  const ids = p.map((_, i) => i), tri = [];
  const c = (a, b, d) => (p[b][0] - p[a][0]) * (p[d][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[d][0] - p[a][0]);
  while (ids.length > 3) {
    let achou = false;
    for (let i = 0; i < ids.length && !achou; i += 1) {
      const a = ids[(i + ids.length - 1) % ids.length], b = ids[i], d = ids[(i + 1) % ids.length];
      if (c(a, b, d) <= 1e-9) continue;
      if (ids.some((q) => q !== a && q !== b && q !== d && c(a, b, q) >= 0 && c(b, d, q) >= 0 && c(d, a, q) >= 0)) continue;
      tri.push([a, b, d]); ids.splice(i, 1); achou = true;
    }
    if (!achou) { tri.push([ids[0], ids[1], ids[2]]); ids.splice(1, 1); }
  }
  tri.push([ids[0], ids[1], ids[2]]);
  return tri;
}

/* anéis de mesmo número de pontos, ligados e tampados; `plano` é o contorno das tampas no plano, na ordem dos anéis */
function fechar(lista, contornoPlano, vinco) {
  let aneis = lista, plano = contornoPlano;
  if (detalhe()) { const g = gradeDeAneis(aneis, { minimo: 3 }); aneis = g.aneis; plano = g.colunas.map((j) => plano[j]); }
  const n = aneis[0].length, V = aneis.flat(), F = [], ante = area(plano) > 0;
  for (let a = 0; a + 1 < aneis.length; a += 1) for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n, p = a * n, q = p + n;
    F.push([p + i, p + j, q + j], [p + i, q + j, q + i]);
  }
  const u = (aneis.length - 1) * n;
  /* um contorno convexo se tampa em leque a partir do meio, sem triângulo de área zero nos lados retos */
  const convexo = plano.every((p, i) => { const q = plano[(i + 1) % n], r = plano[(i + 2) % n], c = (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]); return ante ? c > -1e-6 : c < 1e-6; });
  if (convexo) {
    for (const [de, ao] of [[0, false], [u, true]]) {
      const meio = [0, 1, 2].map((e) => V.slice(de, de + n).reduce((t, p) => t + p[e] / n, 0)), c = V.push(meio) - 1;
      /* a de baixo vai contra o sentido do lado, a de cima a favor */
      for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; F.push(ao ? [c, de + i, de + j] : [c, de + j, de + i]); }
    }
  } else {
    const tri = orelhas(ante ? plano : [...plano].reverse()).map((t) => (ante ? t : t.map((i) => n - 1 - i)));
    for (const [a, b, c] of tri) { F.push(ante ? [a, c, b] : [a, b, c]); F.push(ante ? [u + a, u + b, u + c] : [u + a, u + c, u + b]); }
  }
  return solido(V, F, vinco);
}

/* os passos de uma borda redonda: quanto entra e quanto anda no eixo, da face para o lado */
const quarto = (r, n) => Array.from({ length: n + 1 }, (_, i) => { const t = (Math.PI / 2) * (i / n); return { entra: r * (1 - Math.sin(t)), anda: r * (1 - Math.cos(t)) }; });

/* ---------------- concha ---------------- */

const suave = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/**
 * A casca lofteada ao longo de um eixo. `secoes` são `[{ h, a, b, r, ca, cb }]` em ordem crescente de `h`: altura no eixo, meias medidas, raio do canto e centro no plano.
 * Com o eixo Y, `a` é a meia largura em x e `b` o meio fundo em z. `borda` arredonda as duas pontas. `lados` pontos por volta, `passos` anéis por trecho.
 * `sulcos`: linhas de painel transversais `{ h, largura, fundo }`. `rebaixos`: `{ u, du, h0, h1, fundo, rampa }`, região em fração da volta e em altura que entra `fundo` mm
 * (com `du` pequeno é a linha longitudinal). Com o eixo Y, `u` = 0 é o lado +z (frente), 0,25 é +x, 0,5 atrás e 0,75 é -x.
 */
export function concha({ secoes, eixo = 1, origem = [0, 0, 0], borda = 4, lados = 32, passos = 4, sulcos = [], rebaixos = [], vinco = VINCO }) {
  const chaves = ['h', 'a', 'b', 'r', 'ca', 'cb'];
  const lidas = secoes.map((s) => chaves.map((k) => s[k] ?? 0)), denso = curva(lidas, passos);
  const emH = (h) => {
    let i = 1; while (i < denso.length - 1 && denso[i][0] < h) i += 1;
    const [a, b] = [denso[i - 1], denso[i]], t = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0] || 1)));
    return Object.fromEntries(chaves.map((k, e) => [k, a[e] + (b[e] - a[e]) * t]));
  };
  const h0 = secoes[0].h, h1 = secoes.at(-1).h, q = quarto(borda, 3);
  /* as alturas dos anéis e quanto cada um entra */
  const alturas = new Map();
  const por = (h, entra = 0) => alturas.set(Math.round(h * 100) / 100, Math.max(entra, alturas.get(Math.round(h * 100) / 100) ?? 0));
  for (const p of denso) if (p[0] > h0 + borda + 0.5 && p[0] < h1 - borda - 0.5) por(p[0]);
  for (const p of q) { por(h0 + p.anda, p.entra); por(h1 - p.anda, p.entra); }
  for (const s of sulcos) for (const [d, e] of [[-0.5, 0], [-0.3, 1], [0.3, 1], [0.5, 0]]) por(s.h + d * s.largura, e * s.fundo);
  for (const r of rebaixos) for (const h of [r.h0, r.h0 + (r.rampa ?? 1.5), r.h1 - (r.rampa ?? 1.5), r.h1]) if (h > h0 + borda && h < h1 - borda) por(h);
  /* os pontos da volta: os regulares e as beiradas dos rebaixos */
  const us = new Set(Array.from({ length: lados }, (_, i) => i / lados));
  for (const r of rebaixos) { const m = r.du * 0.25; for (const u of [r.u - r.du / 2, r.u - r.du / 2 + m, r.u, r.u + r.du / 2 - m, r.u + r.du / 2]) us.add(Math.round((((u % 1) + 1) % 1) * 1e5) / 1e5); }
  const voltas = [...us].sort((a, b) => a - b).filter((u, i, l) => !i || u - l[i - 1] > 2e-3);

  /* no eixo y, o plano é (z, x): com u = 0 na frente; nos outros, (e+1, e+2) */
  const [ea, eb] = eixo === 1 ? [2, 0] : [(eixo + 1) % 3, (eixo + 2) % 3];
  const ponto = (h, va, vb) => { const p = [...origem]; p[eixo] += h; p[ea] += va; p[eb] += vb; return p; };
  let plano = null;
  const aneis = [...alturas].sort((a, b) => a[0] - b[0]).map(([h, entra]) => {
    const s = emH(h), [A, B, cA, cB] = eixo === 1 ? [s.b, s.a, s.cb, s.ca] : [s.a, s.b, s.ca, s.cb];
    const anel = voltas.map((u) => {
      const [p, n] = noRetangulo(Math.max(0.5, A), Math.max(0.5, B), s.r, u);
      let d = entra;
      for (const r of rebaixos) {
        const rampa = r.rampa ?? 1.5, du = Math.abs(((((u - r.u) % 1) + 1.5) % 1) - 0.5);
        d += r.fundo * suave((h - r.h0) / rampa) * suave((r.h1 - h) / rampa) * suave((r.du / 2 - du) / (r.du * 0.25));
      }
      return [cA + p[0] - n[0] * d, cB + p[1] - n[1] * d];
    });
    plano ??= anel;
    return anel.map(([a, b]) => ponto(h, a, b));
  });
  return fechar(aneis, plano, vinco);
}

/* ---------------- chapa de contorno livre ---------------- */

/* o contorno anti-horário recuado de `d` para dentro, pela bissetriz de cada canto */
function recuar(p, d) {
  return p.map((q, i) => {
    const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length];
    const n = (x, y) => { const l = Math.hypot(y[0] - x[0], y[1] - x[1]) || 1; return [-(y[1] - x[1]) / l, (y[0] - x[0]) / l]; };
    const n0 = n(a, q), n1 = n(q, b), m = [n0[0] + n1[0], n0[1] + n1[1]], l = Math.max(0.5, 1 + n0[0] * n1[0] + n0[1] * n1[1]);
    return [q[0] + (m[0] * d) / l, q[1] + (m[1] * d) / l];
  });
}

/** Um contorno no plano (e+1, e+2) do eixo `e`, extrudado de `de` a `ate`, com as duas bordas arredondadas de raio `borda`. */
export function chapa(contorno, { eixo = 0, de, ate, borda = 2, vinco = VINCO }) {
  const c = area(contorno) > 0 ? contorno : [...contorno].reverse(), r = Math.min(borda, (ate - de) / 2 - 0.1), q = quarto(r, 3);
  const niveis = [...q.map((p) => [de + p.anda, p.entra]), ...q.slice().reverse().map((p) => [ate - p.anda, p.entra])];
  const ponto = (h, [a, b]) => { const p = [0, 0, 0]; p[eixo] = h; p[(eixo + 1) % 3] = a; p[(eixo + 2) % 3] = b; return p; };
  let plano = null;
  const aneis = niveis.map(([h, entra]) => { const anel = recuar(c, entra); plano ??= anel; return anel.map((q2) => ponto(h, q2)); });
  return fechar(aneis, plano, vinco);
}

/**
 * O garfo que abraça um motor de eixo `eixo`, centrado em `centro`: uma chapa de cada lado (`lados` -1 e 1), com a orelha redonda de raio `raio` no eixo e descendo até os pontos
 * `pe` do plano (e+1, e+2), relativos ao centro. Fica `folga` para fora das faces do motor de `espessura`.
 */
export function garfo({ centro, eixo = 0, raio, espessura, folga = 2.5, chapa: grossura = 7, pe, lados = [-1, 1], borda = 2.5 }) {
  const a = centro[(eixo + 1) % 3], b = centro[(eixo + 2) % 3], c = casco([...circulo([a, b], raio, 24), ...pe.map(([x, y]) => [a + x, b + y])]);
  return juntar(lados.map((s) => {
    const d = centro[eixo] + s * (espessura / 2 + folga), e = d + s * grossura;
    return chapa(c, { eixo, de: Math.min(d, e), ate: Math.max(d, e), borda });
  }));
}

/* ---------------- revolução ---------------- */

/** O perfil `[[raio, altura]]` girado em torno de `eixo` por `centro`. Aberto, as pontas vão ao eixo; `anel` fecha o perfil sobre si (um aro). */
export function revolucao(perfil, { centro = [0, 0, 0], eixo = [0, 1, 0], n = 0, anel = false, vinco = 35 } = {}) {
  const R = Math.max(...perfil.map(([r]) => r)), N = ladosDe(R, n || Math.max(12, Math.min(40, Math.round(R * 0.8)))), B = base(eixo);
  const todos = anel ? perfil : [[0, perfil[0][1]], ...perfil, [0, perfil.at(-1)[1]]].filter((p, i, l) => !i || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > 1e-6);
  const pts = detalhe() ? manter([todos], { fechada: anel, minimo: 3 }).map((i) => todos[i]) : todos;
  const V = [], aneis = pts.map(([r, h]) => {
    if (r < 1e-6) { V.push(em(centro, B, 0, 0, h)); return V.length - 1; }
    return Array.from({ length: N }, (_, i) => { const t = (2 * Math.PI * i) / N; V.push(em(centro, B, r * Math.cos(t), r * Math.sin(t), h)); return V.length - 1; });
  });
  const F = [];
  for (let k = 0; k + (anel ? 0 : 1) < aneis.length; k += 1) {
    const a = aneis[k], b = aneis[(k + 1) % aneis.length];
    for (let i = 0; i < N; i += 1) {
      const j = (i + 1) % N, va = (x) => (typeof a === 'number' ? a : a[x]), vb = (x) => (typeof b === 'number' ? b : b[x]);
      if (typeof a !== 'number') F.push([va(i), va(j), vb(j)]);
      if (typeof b !== 'number') F.push([va(i), vb(j), vb(i)]);
    }
  }
  return solido(V, F, vincoDe(N, vinco));
}

/* o perfil de um disco de raio `r` entre `h0` e `h1` com as bordas redondas */
function perfilDoDisco(r, h0, h1, borda) {
  const b = Math.min(borda, r * 0.6, (h1 - h0) / 2 - 0.05);
  return [...quarto(b, 3).map((p) => [r - p.entra, h0 + p.anda]), ...quarto(b, 3).reverse().map((p) => [r - p.entra, h1 - p.anda])];
}
export const cilindro = ({ centro, eixo, raio, de, ate, borda = 2, n, vinco }) => revolucao(perfilDoDisco(raio, de, ate, borda), { centro, eixo, n, vinco });

/** A tampa redonda rente: face em `centro`, saindo `altura` para o lado de `eixo`, com a borda redonda e, com `sulco`, o rego circular perto do aro. */
export function tampa({ centro, eixo, raio, altura = 3, fundura = 6, borda = 2, sulco = 1.2, n }) {
  const b = Math.min(borda, altura), perfil = [[raio - 0.5, -fundura], [raio, -fundura + 0.5], ...quarto(b, 3).reverse().map((p) => [raio - p.entra, altura - p.anda])];
  if (sulco) perfil.push([raio - b - 1.2, altura], [raio - b - 1.8, altura - sulco], [raio - b - 3, altura - sulco], [raio - b - 3.6, altura]);
  return revolucao(perfil, { centro, eixo, n });
}

/** O aro fino: raio de fora, raio de dentro e largura ao longo do eixo, centrado em `centro`, com a beirada de fora chanfrada em `borda`. */
export function aro({ centro, eixo, raio, dentro, largura, borda = 1, n = 24 }) {
  const w = largura / 2, b = Math.min(borda, w * 0.6, (raio - dentro) * 0.6);
  return revolucao([[dentro, -w], [raio, -w + b], [raio, w - b], [dentro, w]], { centro, eixo, n, anel: true });
}

/** O disco rente de uma tampa pequena: a face em `centro`, saindo `altura` para o lado de `eixo`, com a beirada chanfrada. */
export const rente = ({ centro, eixo, raio, altura = 1.7, n = 24 }) => revolucao([[raio, -3], [raio, altura - 1], [raio - 1.3, altura]], { centro, eixo, n });

/** A cabeça de parafuso embutida, um tronco de cone baixo; `centro` é a face onde ela se assenta. */
export function parafuso({ centro, eixo, raio = 2.8, saliencia = 0.7, n = 6 }) {
  return revolucao([[raio, -1.2], [raio * 0.65, saliencia]], { centro, eixo, n });
}

/** O cabo de raio `raio` que passa pelos `pontos`, com as pontas tampadas. */
export function cabo(pontos, raio, { lados = 8, passos = 6 } = {}) {
  const linha = curva(pontos, passos), t = linha.map((_, i) => unitario(menos(linha[Math.min(linha.length - 1, i + 1)], linha[Math.max(0, i - 1)])));
  let { u } = base(t[0]);
  const n = ladosDe(raio, lados, 4);
  const aneis = linha.map((p, i) => {
    /* o referencial anda com a linha sem torcer */
    u = unitario(menos(u, vezes(t[i], escalar(u, t[i])))); const v = cruz(t[i], u);
    return Array.from({ length: n }, (_, k) => { const g = (2 * Math.PI * k) / n; return soma(p, soma(vezes(u, raio * Math.cos(g)), vezes(v, raio * Math.sin(g)))); });
  });
  return fechar(aneis, circulo([0, 0], raio, n), vincoDe(n, 50));
}

/** A grade: `barras` hastes redondas paralelas a `cima`, numa largura, com a face para `eixo`. */
export function grade({ centro, eixo, cima = [0, 1, 0], largura, altura, barras = 8, raio = 1.4 }) {
  const B = base(eixo, cima), passo = largura / barras;
  return juntar(Array.from({ length: barras }, (_, i) => {
    const x = -largura / 2 + passo * (i + 0.5);
    return cabo([em(centro, B, x, -altura / 2, 0), em(centro, B, x, altura / 2, 0)], raio, { lados: 6, passos: 1 });
  }));
}
