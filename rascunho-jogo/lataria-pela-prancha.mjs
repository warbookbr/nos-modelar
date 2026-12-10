/* lataria-pela-prancha — gerador da lataria de um carro a partir das pranchas lateral, superior e frontal dele e de um orçamento de triângulos.
 * Devolve os passos da lataria inteira (chapa, vidros, arcos, rodas, para-choques, luzes e extras) e o que `conferir-lateral` lê.
 *
 * O que sai de cada prancha (milímetro, referencial do carro: y para cima, frente em +z, centro da pegada em x = 0 e z = 0):
 *   lateral  : os contornos `contorno: true` fecham a silhueta. Sem os arcos (cada `arco*` vira a corda entre as pontas) ela dá, em cada z, o piso B(z) e o topo T(z) da chapa;
 *              a camada `cintura` (se houver) dá a altura da linha de cintura; as camadas de classe `vidro` abrem os vãos laterais (vista x); as `arco*` recortam os arcos;
 *              as camadas de classe `roda` dão o diâmetro e a posição das rodas; `aroDianteiro` dá o raio do cubo.
 *   superior : a camada `silhueta` dá a meia largura W(z); as de classe `vidro` (paraBrisa, vidroTraseiro) viram placas coladas na pele, vistas de cima.
 *   frontal  : a camada `silhueta` dá a meia largura hf(y) por altura (o formato da seção); as de classe `roda` dão a bitola e a largura da roda; `parachoqueTopo` dá o topo do para-choque.
 * A meia largura de um nível da seção é min(W(z), hf(y)): a casca visual das três vistas.
 *
 * A chapa é UMA `subdivisao` de nível 1 de uma gaiola de `gaiolaPorEstacoes` (simetria x, 8 colunas: fundo, soleira, baixo, meio, vinco, cintura, quina, centro, de rascunho-jogo/carro-comum.mjs).
 * As estações em z saem de Ramer-Douglas-Peucker sobre T(z), B(z) e W(z) no miolo e de duas estações fixas em cada ponta; o `eps` do RDP é o que o orçamento ajusta.
 * Depois de uma execução de prova só da chapa, cada estação é empurrada pelo erro medido do topo, do piso e da largura, e a ponta pelo erro do comprimento, de modo que a casca
 * sai sobre a silhueta apesar do encolhimento da subdivisão; o topo medido da chapa também limita o contorno dos vidros laterais (o vão tem de caber na projeção da chapa).
 * Vidro lateral: `aberturaPorContorno` com `lente` (a chapa é um sólido, e o prisma atravessa a largura: a lente fica no vão e a parede, escura, mostra só a fresta de `recuoDaLente`).
 * Vidro visto de cima: placa por `conformarNaChapa` (a `aberturaPorContorno` recusa a vista y; ver o plano, seção Fora).
 * Arco: `rebaixoPorContorno` na vista x pelo contorno `arco*` fechado por baixo (a operação aceita a borda de baixo, que a `aberturaPorContorno` recusa), com o forro escuro
 * por dentro (as faces a menos do raio do arco em torno do eixo da roda) e nenhum anel por fora. */
import { m } from './carro-comum.mjs';
import { gaiolaPorEstacoes } from '../procedural/nucleo/gaiola-por-estacoes.js';
import { anelDaSilhueta, contornosDaPrancha, cortesDoAnel } from './contornos-da-prancha.mjs';
import { conformarNaChapa } from '../procedural/nucleo/conformar-na-chapa.js';
import { rebaixoPorContorno } from '../procedural/nucleo/rebaixo-por-contorno.js';
import { triangulosDaReceita } from '../tools/modelar/triangulos-da-receita.mjs';
import { extensoesPorFatia, recortarAoSlab } from '../tools/modelar/silhueta-da-superficie.mjs';

/* ---------- geometria 2D ---------- */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Ramer-Douglas-Peucker sobre uma função amostrada [[x, v]]: os índices que ficam. */
function rdp(amostras, eps) {
  const fica = new Set([0, amostras.length - 1]);
  const pilha = [[0, amostras.length - 1]];
  while (pilha.length) {
    const [i, j] = pilha.pop();
    let pior = -1, dm = 0;
    for (let k = i + 1; k < j; k += 1) {
      const t = (amostras[k][0] - amostras[i][0]) / (amostras[j][0] - amostras[i][0]);
      const d = Math.abs(amostras[k][1] - (amostras[i][1] + t * (amostras[j][1] - amostras[i][1])));
      if (d > dm) { dm = d; pior = k; }
    }
    if (dm > eps) { fica.add(pior); pilha.push([i, pior], [pior, j]); }
  }
  return fica;
}

/** Reduz uma polilinha a `eps` mm de erro (Ramer-Douglas-Peucker 2D), mantendo as pontas. */
export function reduzirPolilinha(pts, eps) {
  const fica = new Set([0, pts.length - 1]);
  const pilha = [[0, pts.length - 1]];
  while (pilha.length) {
    const [i, j] = pilha.pop();
    const a = pts[i], b = pts[j];
    const L = dist(a, b) || 1;
    let pior = -1, dm = 0;
    for (let k = i + 1; k < j; k += 1) {
      const d = Math.abs((b[0] - a[0]) * (a[1] - pts[k][1]) - (a[0] - pts[k][0]) * (b[1] - a[1])) / L;
      if (d > dm) { dm = d; pior = k; }
    }
    if (dm > eps) { fica.add(pior); pilha.push([i, pior], [pior, j]); }
  }
  return [...fica].sort((p, q) => p - q).map((i) => pts[i]);
}

/** Reduz um anel fechado a `eps` mm: parte o anel em dois no ponto mais longe do primeiro, reduz cada metade e tira os pontos colineares. */
export function reduzirAnel(ring, eps) {
  let j = 0, dm = 0;
  ring.forEach((p, i) => { const d = dist(p, ring[0]); if (d > dm) { dm = d; j = i; } });
  const A = reduzirPolilinha(ring.slice(0, j + 1), eps), B = reduzirPolilinha([...ring.slice(j), ring[0]], eps);
  let r = [...A, ...B.slice(1, -1)];
  for (let mudou = true; mudou;) {
    mudou = false;
    for (let i = 0; i < r.length && r.length > 3; i += 1) {
      const a = r[(i + r.length - 1) % r.length], b = r[i], c = r[(i + 1) % r.length];
      const cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      if (Math.abs(cr) / (dist(a, b) * dist(b, c) || 1) < 0.01) { r.splice(i, 1); mudou = true; break; }
    }
  }
  return r;
}

/** Um anel fechado reamostrado a no máximo `passo` mm entre pontos (os cantos ficam). */
function reamostrarAnel(pts, passo) {
  const out = [];
  for (let i = 0; i < pts.length; i += 1) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const n = Math.max(1, Math.ceil(dist(a, b) / passo));
    for (let k = 0; k < n; k += 1) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}

const interp = (tab, x) => {
  if (x <= tab[0][0]) return tab[0][1];
  for (let i = 0; i < tab.length - 1; i += 1) {
    if (x <= tab[i + 1][0]) return tab[i][1] + ((tab[i + 1][1] - tab[i][1]) * (x - tab[i][0])) / (tab[i + 1][0] - tab[i][0] || 1);
  }
  return tab.at(-1)[1];
};

/* ---------- leitura das pranchas ---------- */
export function lerPranchas({ lateral, superior, frontal, traseira }, opcoes = {}) {
  const L = contornosDaPrancha(lateral, opcoes);
  const S = contornosDaPrancha(superior, opcoes);
  const F = contornosDaPrancha(frontal, opcoes);
  const T = traseira ? contornosDaPrancha(traseira, opcoes) : new Map();
  const arcos = [...L.values()].filter((c) => /^arco/.test(c.nome));
  const anel = anelDaSilhueta(L);
  const anelSemArcos = anelDaSilhueta(L, { semArcos: true });
  const zs = anel.map((p) => p[0]);
  const silPlanta = S.get('silhueta')?.pts, silFrontal = F.get('silhueta')?.pts?.map(([x, y]) => [y, x]);
  if (!silPlanta || !silFrontal) throw new Error('as pranchas superior e frontal precisam da camada `silhueta`');
  const largura = (ring, c) => { const v = cortesDoAnel(ring, c); return v.length ? Math.max(...v.map(Math.abs)) : 0; };
  const cintura = L.get('cintura')?.pts;
  const zNaAltura = (lado, y) => { const v = cortesDoAnel(anel.map(([z, yy]) => [yy, z]), y); return v.length ? (lado > 0 ? Math.max(...v) : Math.min(...v)) : null; };
  const rodasL = [...L.values()].filter((c) => c.classe === 'roda');
  const rodasF = [...F.values()].filter((c) => c.classe === 'roda');
  const xsRoda = rodasF.flatMap((c) => c.pts.map((p) => Math.abs(p[0])));
  return {
    L, S, F, anel, anelSemArcos, arcos, zMin: Math.min(...zs), zMax: Math.max(...zs),
    faixa: (z) => { const v = cortesDoAnel(anelSemArcos, z); return v.length ? [Math.min(...v), Math.max(...v)] : null; },
    zNaAltura,
    W: (z) => largura(silPlanta, z),
    hf: (y) => largura(silFrontal, y),
    silPlanta,
    cintura: cintura ? (z) => interp([...cintura].sort((p, q) => p[0] - q[0]), z) : null,
    rodas: rodasL.map((c) => {
      const as = c.pts.map((p) => p[0]), bs = c.pts.map((p) => p[1]);
      return { nome: c.nome, z: (Math.min(...as) + Math.max(...as)) / 2, raio: (Math.max(...bs) - Math.min(...bs)) / 2, yc: (Math.max(...bs) + Math.min(...bs)) / 2 };
    }),
    pneuX: xsRoda.length ? { dentro: Math.min(...xsRoda), fora: Math.max(...xsRoda) } : { dentro: 580, fora: 785 },
    topoParachoque: F.get('parachoqueTopo')?.pts[0][1] ?? null,
    raioCubo: (() => { const a = L.get('aroDianteiro'); return a ? (Math.max(...a.pts.map((p) => p[1])) - Math.min(...a.pts.map((p) => p[1]))) / 2 : 105; })(),
    vidros: [...L.values(), ...S.values()].filter((c) => c.classe === 'vidro'),
    ...vidrosDaLataria(L, F, T, { zNaAltura, interp }),
    /* os vidros de frente e de trás, vistos ao longo de z: [x, y]; `sentido` é o lado de onde se olha */
    vidrosZ: [...[...F.values()].map((c) => ({ ...c, sentido: '+' })), ...[...T.values()].map((c) => ({ ...c, sentido: '-' }))].filter((c) => c.classe === 'vidro'),
  };
}

/** Os vidros como faces da lataria: os `z` das colunas dos vidros (estações exatas), o limite de cima do vidro lateral em cada `z` e a meia-largura dos vidros de topo por altura. */
function vidrosDaLataria(L, F, T, { zNaAltura, interp }) {
  const lat = [...L.values()].filter((c) => c.classe === 'vidro').map((c) => ({ nome: c.nome, anel: reduzirAnel(c.pts, 12), zMin: Math.min(...c.pts.map((p) => p[0])), zMax: Math.max(...c.pts.map((p) => p[0])) }));
  const zs = [];
  const poe = (z) => { if (z !== null && z !== undefined && zs.every((q) => Math.abs(q - z) > 12)) zs.push(z); };
  for (const g of lat) for (const [z] of g.anel) poe(z);
  /* a aresta inclinada do vidro (coluna A, ponta de trás) ganha estações no meio: em cada uma o nível yE cai na reta da prancha */
  for (const g of lat) {
    for (let i = 0; i < g.anel.length; i += 1) {
      const a = g.anel[i], b = g.anel[(i + 1) % g.anel.length];
      if (Math.abs(b[0] - a[0]) < 120 || Math.abs(b[1] - a[1]) < 120) continue;
      const n = Math.floor(Math.abs(b[0] - a[0]) / 100);
      for (let k = 1; k < n; k += 1) poe(a[0] + ((b[0] - a[0]) * k) / n);
    }
  }
  const topo = [];
  for (const [lado, nome, F_] of [[1, 'paraBrisa', F], [-1, 'vidroTraseiro', T]]) {
    const c = F_.get(nome);
    if (!c) continue;
    const ys = c.pts.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    poe(zNaAltura(lado, y0)); poe(zNaAltura(lado, y1));
    const meia = [...new Map(c.pts.map(([x, y]) => [Math.round(y), Math.abs(x)])).entries()].map(([y, x]) => [y, x]).sort((a, b) => a[0] - b[0]);
    topo.push({ nome, lado, zA: zNaAltura(lado, y0), zB: zNaAltura(lado, y1), y0, y1, meia: (y) => interp(meia, y) });
  }
  const cima = (z) => {
    for (const g of lat) {
      if (z < g.zMin - 1 || z > g.zMax + 1) continue;
      const c = cortesDoAnel(g.anel, Math.min(g.zMax - 1.5, Math.max(g.zMin + 1.5, z)));
      if (c.length) return Math.max(...c);
    }
    return null;
  };
  return { vidrosLat: lat, zsVidro: zs, cimaDoVidro: cima, vidrosTopo: topo };
}

/* ---------- estações ---------- */
/** As estações em z: duas em cada ponta (a `pontas` mm do extremo) e as do RDP no miolo. */
export function estacoesDaPrancha(P, { eps, pontas = [8, 70], ajuste = [], vaoMax = Infinity, extras = [] }) {
  const zA = P.zMin + pontas[1], zB = P.zMax - pontas[1];
  const N = Math.round((zB - zA) / 8);
  const am = { T: [], B: [], W: [] };
  for (let i = 0; i <= N; i += 1) {
    const z = zA + ((zB - zA) * i) / N;
    const f = P.faixa(z);
    if (!f) continue;
    am.T.push([z, f[1]]); am.B.push([z, f[0]]); am.W.push([z, P.W(z)]);
  }
  const fica = new Set([0, am.T.length - 1]);
  for (const [k, e] of [['T', eps], ['B', eps], ['W', eps * 0.7]]) for (const i of rdp(am[k], e)) fica.add(i);
  const miolo = [...fica].sort((a, b) => a - b).map((i) => am.T[i][0]);
  const todos = [P.zMin + pontas[0], P.zMin + pontas[1], ...miolo, ...extras, ...(P.zsVidro ?? []), P.zMax - pontas[1], P.zMax - pontas[0]];
  let unicos = [...new Set(todos.map((z) => Math.round(z * 10) / 10))].sort((a, b) => a - b);
  /* um vão longo entre estações estufa na subdivisão: parte-se ao meio até caber em `vaoMax` */
  for (let i = unicos.length - 2; i >= 0; i -= 1) {
    const n = Math.ceil((unicos[i + 1] - unicos[i]) / vaoMax);
    for (let k = n - 1; k >= 1; k -= 1) unicos.splice(i + 1, 0, Math.round((unicos[i] + ((unicos[i + 1] - unicos[i]) * k) / n) * 10) / 10);
  }
  return unicos.map((z, i) => {
    const [B, T] = P.faixa(z);
    const a = ajuste[i] ?? { T: 0, B: 0, kx: 1, z: 0 };
    return { z: z + a.z, B: B + a.B, T: T + a.T, kx: a.kx ?? 1, alvo: { z, B, T, W: P.W(z) } };
  });
}

/* Os níveis de cada seção, do fundo ao eixo: soleira, `FRACOES` entre a soleira e a cintura, a cintura, `CABINE` entre a cintura e a quina, e a quina.
   Mais níveis na cabine e na quina seguram o contorno do teto e das colunas com menos estações. */
const FRACOES = [0.25, 0.55, 0.83];
const CABINE = [0.5];
const niveisDe = (cfg) => ({ baixo: cfg.fracoes ?? FRACOES });

/** A seção de uma estação: [soleira, ...abaixo da cintura, cintura, yE, yTop, quina, ws] como [x, y], e o y do eixo.
 *  Os níveis yE e yTop são os do vidro: yE é o limite de cima do vidro lateral nesse `z` (a aresta da malha segue a inclinação da prancha de estação a estação) e yTop fica logo acima.
 *  A coluna `ws` é a borda do para-brisa ou do vidro traseiro na pele do teto, na meia-largura do vidro naquela altura. */
function secaoDaEstacao(P, { z, B, T, kx = 1, alvo }, niv = niveisDe({})) {
  const zr = alvo?.z ?? z;
  const cinY = P.cintura ? P.cintura(zr) : B + 0.85 * (T - B);
  const cin = Math.min(cinY, B + 0.96 * (T - B));
  const quina = T - Math.min(17, 0.5 * (T - cin));
  const cima = P.cimaDoVidro?.(zr);
  const yE = Math.min(quina - 8, Math.max(cin + 8, cima ?? cin + 0.55 * (quina - cin)));
  const yTop = Math.min(quina - 4, yE + 10);
  const ys = [B, ...niv.baixo.map((f) => B + f * (cin - B)), cin, yE, yTop, quina];
  const W = P.W(zr);
  const s = ys.map((y) => [Math.max(30, Math.min(W, P.hf(y))) * kx, y]);
  const xq = s[s.length - 1][0];
  const topo = P.vidrosTopo?.find((v) => zr <= Math.max(v.zA, v.zB) + 1 && zr >= Math.min(v.zA, v.zB) - 1);
  const xws = topo ? Math.min(0.97 * xq, topo.meia(Math.min(topo.y1, Math.max(topo.y0, T))) * kx) : 0.5 * xq;
  s.push([xws, T - (T - quina) * (xws / xq)]);
  return { s, eixo: T, iCintura: 1 + niv.baixo.length, iVinco: niv.baixo.length, iQuina: ys.length - 1, iYE: 2 + niv.baixo.length, yE, cin };
}

/* ---------- passos ---------- */
const CONTORNO_RETO = (pts) => ({ inicio: [m(pts[0][0]), m(pts[0][1])], trechos: [...pts.slice(1), pts[0]].map(([a, b]) => ({ reto: [m(a), m(b)] })) });

/** A gaiola por estações com os níveis de `niveisDe`: o `gaiola` do carro-comum fixa 6 níveis e serve ao n2 e ao n3. */
function gaiolaDas(P, cfg, estacoes) {
  const niv = niveisDe(cfg);
  const vincos = cfg.vincos ?? { lateral: 1, cintura: 0.28, quina: 0.14 };
  let info;
  const ests = estacoes.map((e, i) => {
    const { s, eixo, ...r } = secaoDaEstacao(P, e, niv);
    info = r;
    const pts = [[0, s[0][1]], ...s, [0, eixo]];
    return { nome: `e${i}`, em: m(e.z), colunas: pts.map((q, j) => ({ nome: `c${j}`, em: [m(q[0]), m(q[1]), 0] })) };
  });
  const g = gaiolaPorEstacoes({
    eixo: 'z', simetria: 'x', estacoes: ests,
    vincos: [
      { nome: 'vincoLateral', coluna: `c${info.iVinco + 1}`, nitidez: vincos.lateral },
      { nome: 'cintura', coluna: `c${info.iCintura + 1}`, nitidez: vincos.cintura },
      { nome: 'quina', coluna: `c${info.iQuina + 1}`, nitidez: vincos.quina },
    ],
    niveis: 1,
  });
  const tampa = (e) => ests[0].colunas.map((c, j) => `${e}_c${j}`);
  const faces = [...g.passo.faces, tampa(ests[0].nome).slice().reverse(), tampa(ests.at(-1).nome)];
  return { pontos: g.pontos, passo: { ...g.passo, faces } };
}

const receitaDe = (PASSOS, TOPO, cfg) => ({ PASSOS, PARAMS: {}, TOPO, MATERIAIS: { ...(cfg.materiais ?? {}) }, meta: { nome: 'lataria-pela-prancha' } });

/** Só a chapa, para medir. */
export function medirChapa(P, cfg, estacoes) {
  const g = gaiolaDas(P, cfg, estacoes);
  const PASSOS = [['subdivisao', { origemId: 1, ...g.passo, niveis: 1, liso: cfg.liso ?? 50 }], ['parte', { nome: 'carroceria', sel: { origem: { op: 'subdivisao', id: 1 } }, material: cfg.cores.corpo }]];
  const { tris } = triangulosDaReceita(receitaDe(PASSOS, g.pontos, cfg));
  return tris.map((t) => t.p);
}

/** Uma rodada de correção: o erro medido do topo, do piso e da largura em cada estação e do comprimento nas pontas. */
function corrigir(P, cfg, estacoes) {
  const tris = medirChapa(P, cfg, estacoes);
  const n = estacoes.length;
  /* três amostras por estação: nela e a 40% do vão para cada lado; o erro do topo e do piso é a média ponderada, para o vão inteiro cair perto */
  const zEm = (i, f) => (i + f < 0 || i + f >= n ? estacoes[i].z : estacoes[i].z + (estacoes[i + f].z - estacoes[i].z) * 0.4);
  const fatias = [];
  estacoes.forEach((e, i) => { for (const z of [e.z, zEm(i, -1), zEm(i, 1)]) fatias.push({ de: z - 3, ate: z + 3 }); });
  const extTodos = extensoesPorFatia(tris, 2, fatias);
  const ext = estacoes.map((e, i) => extTodos[i * 3]);
  const todos = tris.flat();
  const zMax = Math.max(...todos.map((p) => p[2])), zMin = Math.min(...todos.map((p) => p[2]));
  const ajuste = estacoes.map((e, i) => {
    const x = ext[i];
    const a = e.ajuste ?? { T: 0, B: 0, kx: 1, z: 0 };
    if (!x || i === 0 || i === n - 1) return { ...a };
    const larguraAlvo = Math.max(...secaoDaEstacao(P, { ...e, kx: 1 }).s.map((p) => p[0]));
    const k = (a.kx ?? 1) * (larguraAlvo / (x.max[0] || 1)) ** 0.8;
    const eT = (x.max[1] - e.alvo.T), eB = (x.min[1] - e.alvo.B);
    const vz = (idx, k) => { const m = extTodos[i * 3 + 1 + k]; if (!m) return null; const zq = zEm(i, k === 0 ? -1 : 1); const f = P.faixa(zq); return f ? m[idx === 'T' ? 'max' : 'min'][1] - f[idx === 'T' ? 1 : 0] : null; };
    const media = (idx, e0) => { const v = [vz(idx, 0), vz(idx, 1)].filter((q) => q !== null); return v.length ? (2 * e0 + v.reduce((q, r) => q + r, 0)) / (2 + v.length) : e0; };
    return { T: a.T - 0.9 * media('T', eT), B: a.B - 0.9 * media('B', eB), kx: Math.min(1.1, Math.max(0.92, k)), z: a.z };
  });
  ajuste[0].z += (P.zMin - zMin) * 0.8;
  ajuste[n - 1].z += (P.zMax - zMax) * 0.8;
  return { ajuste, erroZ: [P.zMin - zMin, P.zMax - zMax] };
}

/** As estações de um `eps`, depois de `voltas` rodadas de correção pelo que a chapa mede. */
export function estacoesAjustadas(P, cfg, eps, voltas = 2) {
  const extras = [];
  let ajuste = [];
  let est;
  const refazer = () => {
    ajuste = [];
    est = estacoesDaPrancha(P, { eps, pontas: cfg.pontas, ajuste, vaoMax: cfg.vaoMax, extras });
    for (let v = 0; v < voltas; v += 1) {
      est = est.map((e, i) => ({ ...e, ajuste: ajuste[i] }));
      ajuste = corrigir(P, cfg, est).ajuste;
      est = estacoesDaPrancha(P, { eps, pontas: cfg.pontas, ajuste, vaoMax: cfg.vaoMax, extras });
    }
  };
  refazer();
  /* refino: onde o topo medido entre estações se afasta do da prancha mais que `refino` mm, entra uma estação */
  for (let r = 0; r < (cfg.refinos ?? 0); r += 1) {
    const tris = medirChapa(P, cfg, est.map((e, i) => ({ ...e, ajuste: ajuste[i] })));
    const fatias = [];
    for (let z = P.zMin + 100; z < P.zMax - 100; z += 20) fatias.push({ de: z - 4, ate: z + 4 });
    const ext = extensoesPorFatia(tris, 2, fatias);
    let pior = null;
    fatias.forEach((f, i) => {
      const z = (f.de + f.ate) / 2;
      const fx = P.faixa(z);
      if (!fx || !ext[i]) return;
      const d = Math.abs(ext[i].max[1] - fx[1]);
      if (d > (cfg.refino ?? 20) && (!pior || d > pior.d) && est.every((e) => Math.abs(e.z - z) > (cfg.refinoDist ?? 90))) pior = { z, d };
    });
    if (!pior) break;
    extras.push(pior.z);
    refazer();
  }
  return est.map((e, i) => ({ ...e, ajuste: ajuste[i] }));
}

/** O topo da chapa vista de lado, em z (a projeção que o vão precisa caber), medido na chapa sem cortes. */
function topoDaChapa(P, cfg, estacoes) {
  const tris = medirChapa(P, cfg, estacoes);
  const passo = 12;
  const fatias = [];
  for (let z = P.zMin; z < P.zMax; z += passo) fatias.push({ de: z, ate: z + passo });
  const ext = extensoesPorFatia(tris, 2, fatias);
  const tab = fatias.map((f, i) => [(f.de + f.ate) / 2, ext[i] ? ext[i].max[1] : -Infinity]).filter((p) => p[1] > -Infinity);
  /* o topo na ombreira: o prisma do vão atravessa a largura, e onde o teto é mais baixo do que no eixo a lente apareceria por cima. Mede-se só onde |x| >= 85% da largura da cabine (a do quadro frontal à altura do teto). */
  const tabO = [];
  for (const f of fatias) {
    const zc = (f.de + f.ate) / 2, lim = 0.85 * Math.min(P.W(zc), P.hf(interp(tab, zc) - 40));
    let top = -Infinity;
    for (const t of tris) {
      if (Math.max(t[0][2], t[1][2], t[2][2]) < f.de || Math.min(t[0][2], t[1][2], t[2][2]) > f.ate) continue;
      for (const q of recortarAoSlab(t, 2, f.de, f.ate)) if (Math.abs(q[0]) >= lim && q[1] > top) top = q[1];
    }
    if (top > -Infinity) tabO.push([zc, top]);
  }
  const topo = (z) => interp(tab, z);
  topo.ombreira = (z) => (tabO.length ? interp(tabO, z) : topo(z));
  return topo;
}

const zNaPonta = (P, lado) => (lado > 0 ? P.zMax : P.zMin);

/** Os passos de tudo, dado o conjunto de estações. `cfg` traz cores, vidros e extras. */
export function montar(P, cfg, estacoes) {
  const g = gaiolaDas(P, cfg, estacoes);
  const PASSOS = [];
  let id = 1;
  const proximo = () => id++;
  const casca = proximo();
  PASSOS.push(['subdivisao', { origemId: casca, ...g.passo, niveis: 1, liso: cfg.liso ?? 50 }]);
  let corpo = { origem: { op: 'subdivisao', id: casca } };
  const forro = cfg.cores.forro ?? 'carvao';

  /* arcos: um prisma na vista x pelo contorno `arco*` fechado por baixo, de cada lado, subtraído da chapa de uma vez; o fundo do arco é o plano da face de dentro do pneu
     menos uma folga. (O `rebaixoPorContorno` também recorta o arco, mas o fundo dele copia a pele e custa 250 triângulos por arco; este custa um décimo.) */
  const pneu = P.pneuX;
  const arcosIds = [];
  const yBase = Math.min(...estacoes.map((e) => e.B)) - 80;
  const prismas = [];
  for (const arco of cfg.sem?.includes('arcos') ? [] : P.arcos) {
    const zc = arco.pts.reduce((s, p) => s + p[0], 0) / arco.pts.length;
    const roda = P.rodas.find((r) => Math.abs(r.z - zc) < 120) ?? null;
    const red = reduzirPolilinha(arco.pts, cfg.arcoErro ?? 3);
    const poli = [...red, [red.at(-1)[0], yBase], [red[0][0], yBase]];
    const xIn = pneu.dentro - (cfg.folgaDoArco ?? 15), L = 600;
    for (const sx of [1, -1]) {
      const i = proximo();
      PASSOS.push(['extrusao', { origemId: i, perfil: poli.map(([z, y]) => [m(-y), m(z)]), altura: m(L), eixo: 'x', em: [m(sx > 0 ? xIn : -xIn - L), 0, 0] }]);
      prismas.push({ origem: { op: 'extrusao', id: i } });
      arcosIds.push({ nome: arco.nome, sx, roda });
    }
  }
  if (prismas.length) {
    const idS = proximo();
    PASSOS.push(['subtrair', { origemId: idS, solidos: [corpo, ...prismas] }]);
    corpo = { origem: { op: 'subtrair', id: idS } };
  }

  const partes = ['carroceria'];
  const parte = (nome, sel, material, angulo = 55) => { PASSOS.push(['parte', { nome, sel, material }], ['liso', { angulo, sel }]); if (!partes.includes(nome)) partes.push(nome); };
  PASSOS.push(['parte', { nome: 'carroceria', sel: corpo, material: cfg.cores.corpo }], ['liso', { angulo: 50, sel: corpo }]);
  for (const a of arcosIds.filter((x) => x.roda)) {
    PASSOS.push(['material', { sel: { origem: corpo.origem, onde: { radial: { eixo: 'x', por: [0, m(a.roda.yc), m(a.roda.z)], max: m(a.roda.raio + 62) } } }, usa: forro }]);
  }
  /* vidros: faces da própria lataria, pintadas por região, entre as estações e os níveis dos vidros. Cada faixa entre duas estações vizinhas é uma caixa; a borda do vidro é a aresta da malha. */
  const niv = niveisDe(cfg);
  const secoes = estacoes.map((e) => ({ z: e.z, ...secaoDaEstacao(P, e, niv) }));
  const nomesVidro = [];
  const pintaVidro = (nome, min, max) => { const sel = { regiao: { min: min.map(m), max: max.map(m) } }; PASSOS.push(['parte', { nome, sel, material: cfg.cores.vidro, substituir: true }], ['liso', { angulo: 60, sel }]); if (!partes.includes(nome)) partes.push(nome); if (!nomesVidro.includes(nome)) nomesVidro.push(nome); };
  const fo = cfg.folgaDaCaixa ?? 6;
  /* a subdivisão arrasta os vértices para fora do quadrilátero da gaiola: a caixa de cada faixa passa dos dois lados da estação por uma fração do vão vizinho */
  const fz = cfg.fracaoDaCaixa ?? 0.3;
  const zLado = (i, lado) => { const j = i + lado; const v = secoes[j]; return v ? Math.min(60, fz * Math.abs(v.z - secoes[i].z)) + fo : fo; };
  for (const g of P.vidrosLat ?? []) {
    for (let i = 0; i + 1 < secoes.length; i += 1) {
      const a = secoes[i], b = secoes[i + 1];
      if (a.z < g.zMin - fo || b.z > g.zMax + fo) continue;
      const ymin = Math.min(a.s[a.iCintura][1], b.s[b.iCintura][1]) - fo, ymax = Math.max(a.yE, b.yE) + (cfg.folgaDoTopoDoVidro ?? 5);
      for (const [x0, x1] of [[300, 1200], [-1200, -300]]) pintaVidro(g.nome, [x0, ymin, a.z - zLado(i, -1)], [x1, ymax, b.z + zLado(i + 1, 1)]);
    }
  }
  for (const v of P.vidrosTopo ?? []) {
    const zLo = Math.min(v.zA, v.zB), zHi = Math.max(v.zA, v.zB);
    for (let i = 0; i + 1 < secoes.length; i += 1) {
      const a = secoes[i], b = secoes[i + 1];
      if (a.z < zLo - fo || b.z > zHi + fo) continue;
      const xm = Math.max(a.s.at(-1)[0], b.s.at(-1)[0]) + fo / 2;
      pintaVidro(v.nome, [-xm, 0, a.z - zLado(i, -1)], [xm, 4000, b.z + zLado(i + 1, 1)]);
    }
  }
  /* pinturas por região (o para-lama de outra cor do n1): faces da chapa por caixa e normal */
  for (const p of cfg.pinturas ?? []) {
    /* os campos do seletor se unem: a caixa vai sozinha (as faces inteiras dentro dela), sem `origem` nem `onde`, que juntariam a chapa toda */
    const sel = { regiao: { min: p.min.map(m), max: p.max.map(m) } };
    PASSOS.push(['material', { sel, usa: p.cor }]);
  }

  /* rodas, no diâmetro e na posição da prancha */
  const hw = (pneu.fora - pneu.dentro) / 2, xc = (pneu.fora + pneu.dentro) / 2;
  const ch = cfg.rodaChanfro ?? 0, lados = cfg.rodaLados ?? 14;
  const revolucao = (nome, perfil, ladosR, centro, material, extra = {}) => {
    const i = proximo();
    const sel = { origem: { op: 'lathe', id: i } };
    PASSOS.push(['lathe', { origemId: i, perfil: perfil.map(([r, y]) => [m(r), m(y)]), lados: ladosR, segmentosArco: 1, ...extra }]);
    PASSOS.push(['rotaciona', { eixo: 'z', graus: 90, pivo: [0, 0, 0], sel }]);
    PASSOS.push(['transladar', { d: centro.map(m), sel }]);
    parte(nome, sel, material);
  };
  for (const sx of [-1, 1]) {
    for (const r of P.rodas) {
      const R = r.raio;
      const perfil = ch > 0 ? [[0, -hw], [R - ch, -hw], [R, -hw + ch], [R, hw - ch], [R - ch, hw], [0, hw]] : [[0, -hw], [R, -hw], [R, hw], [0, hw]];
      revolucao('pneu', perfil, lados, [sx * xc, r.yc, r.z], cfg.cores.pneu);
      revolucao('cubo', sx > 0 ? [[P.raioCubo, 0], [0, 0]] : [[0, 0], [P.raioCubo, 0]], cfg.cuboLados ?? 8, [sx * (pneu.fora + 2), r.yc, r.z], cfg.cores.cubo, { superficie: true });
    }
  }

  /* para-choques: faixa fina rente à lataria em volta de cada ponta, do topo declarado (`parachoqueTopo`) para baixo */
  for (const [lado, nomeP, pc] of [[1, 'paraChoqueDianteiro', cfg.paraChoques?.dianteiro], [-1, 'paraChoqueTraseiro', cfg.paraChoques?.traseiro]]) {
    if (!pc) continue;
    const yTopo = pc.topo ?? P.topoParachoque ?? 515;
    const alt = pc.altura ?? 90, esp = pc.espessura ?? 16, embute = pc.embute ?? 3;
    const yb = yTopo - alt, yc = yTopo - alt / 2;
    const zFim = P.zNaAltura(lado, yc) ?? zNaPonta(P, lado);
    const metade = P.silPlanta.filter(([z, x]) => x >= 0 && (lado > 0 ? z >= zFim - (pc.alcance ?? 420) : z <= zFim + (pc.alcance ?? 420)));
    metade.sort((a, b) => (lado > 0 ? a[0] - b[0] : b[0] - a[0]));
    const meia = reduzirPolilinha(metade.map(([z, x]) => [z + (zFim - zNaPonta(P, lado)) - lado * embute, Math.min(x, P.hf(yc)) - embute]), 3);
    const caminho = [...meia.map(([z, x]) => [x, yb, z]), ...meia.slice(0, -1).reverse().map(([z, x]) => [-x, yb, z])];
    const i = proximo();
    PASSOS.push(['friso', { origemId: i, linha: { nome: `${nomeP}-${i}`, pontos: caminho.map((p) => p.map(m)) }, normal: [0, 1, 0], perfil: { retangulo: { largura: m(esp), profundidade: m(alt), centro: [0, m(alt / 2)] } }, segmentosArco: 1 }]);
    const sel = { origem: { op: 'friso', id: i } };
    if (pc.giro) PASSOS.push(['rotaciona', { eixo: 'z', graus: pc.giro, pivo: [0, m(yc), 0], sel }]);
    parte(nomeP, sel, cfg.cores.paraChoque ?? cfg.cores.pneu, 60);
  }

  /* luzes: placas nas faces de frente e de trás, a z lido da silhueta lateral na altura delas */
  for (const l of cfg.luzes ?? []) {
    const lado = l.lado === 'tras' ? -1 : 1;
    const z0 = P.zNaAltura(lado, l.y) ?? zNaPonta(P, lado);
    const zc = z0 - lado * (l.prof / 2 - (l.sobra ?? 4));
    const i = proximo();
    PASSOS.push(['cubo', { origemId: i, larg: m(l.larg), alt: m(l.alt), prof: m(l.prof), em: [m(l.x), m(l.y), m(zc)] }]);
    parte(l.nome, { origem: { op: 'cubo', id: i } }, l.cor, 60);
  }

  /* rack de teto: dois trilhos longitudinais e travessas de tubo redondo, apoiados no teto plano */
  if (cfg.rack) {
    const r = cfg.rack;
    const tubo = (nomeP, pontos) => {
      const i = proximo();
      PASSOS.push(['friso', { origemId: i, linha: { nome: `${nomeP}-${i}`, pontos: pontos.map((p) => p.map(m)) }, normal: [0, 1, 0], perfil: { circulo: { raio: m(r.raio) } }, segmentosArco: 1 }]);
      parte(nomeP, { origem: { op: 'friso', id: i } }, r.cor, 60);
    };
    for (const sx of [-1, 1]) tubo('trilho', [[sx * r.x, r.y, r.z0], [sx * r.x, r.y, r.z1]]);
    for (const z of r.travessas) tubo('travessa', [[-r.x - 30, r.y + r.raio, z], [r.x + 30, r.y + r.raio, z]]);
  }
  return { PASSOS, TOPO: g.pontos, partes, vidros: nomesVidro, arcos: P.arcos.map((a) => a.nome) };
}

/** O orçamento: do `eps` mais fino para o mais grosso, a primeira lataria que cabe em `orcamento.triangulos`. */
export function gerarLataria(pranchas, cfg) {
  const P = lerPranchas(pranchas, cfg.prancha);
  const limite = cfg.orcamento?.triangulos ?? Infinity;
  const tentativas = [];
  for (const eps of cfg.eps ?? [10, 14, 20, 28, 40, 55, 75, 100]) {
    const est = estacoesAjustadas(P, cfg, eps, cfg.voltas ?? 2);
    const r = montar(P, cfg, est);
    const { tris } = triangulosDaReceita(receitaDe(r.PASSOS, r.TOPO, cfg));
    tentativas.push({ eps, estacoes: est.length, triangulos: tris.length });
    if (tris.length <= limite) return { ...r, P, estacoes: est, eps, triangulos: tris.length, tentativas, conferencia: { lataria: r.partes.filter((p) => p === 'carroceria' || r.vidros.includes(p)), vidros: r.vidros, arcos: r.arcos } };
  }
  throw new Error(`nenhuma lataria coube em ${limite} triângulos: ${JSON.stringify(tentativas)}`);
}
