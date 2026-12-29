/* proporcao.js — a proporção do corpo parado contra a anatomia: alturas, larguras, profundidades, voltas, o perfil de lado e as cabeças de altura, medidos nos vértices
 * e comparados com a tabela de `alvos-de-proporcao.json`, por compleição. As contas são as do estudo do alvo do humano
 * (`docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/alvo-do-humano/`).
 *
 * Só recusa o limite que a tabela marca como lido no original; alvo e faixa só avisam. Nada aqui diz que a forma está boa.
 *
 * A malha é `{ vertices, faces, pesos, aneis }` em milímetro. O braço, a perna, a mão, o pé e a cabeça são o osso e tudo o que pende dele no esqueleto, de modo que
 * osso novo (um dedo) entra sem lista. Os níveis da tabela são de um corpo com o quadril na altura de `referencia.quadril` e acompanham o esqueleto do corpo medido. */
import TABELA from './alvos-de-proporcao.json' with { type: 'json' };
import { deformar, donosDosPontos, fechoConvexo, posturaDosGiros, prepararEsqueleto } from './medidas.js';

export { TABELA };
export const COMPLEICOES_COM_ALVO = Object.freeze(Object.keys(TABELA.compleicoes));
const r0 = Math.round, r2 = (x) => Math.round(x * 100) / 100, r3 = (x) => Math.round(x * 1000) / 1000;
const sub = (a, b) => a.map((x, i) => x - b[i]), unit = (a) => { const t = Math.hypot(...a); return a.map((x) => x / t); };
const ext = (pts, e) => pts.reduce(([a, b], p) => [Math.min(a, p[e]), Math.max(b, p[e])], [Infinity, -Infinity]);
const largo = (pts, e) => (pts.length ? ext(pts, e)[1] - ext(pts, e)[0] : null);
const volta = (pts) => { const h = fechoConvexo(pts); return h.reduce((s, p, i) => s + Math.hypot(p[0] - h[(i + 1) % h.length][0], p[1] - h[(i + 1) % h.length][1]), 0); };
/* os pontos em que o plano n.p = d corta as faces */
function corte(V, faces, n, d) {
  const out = [], f = (p) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] - d;
  for (const t of faces) for (let k = 0; k < 3; k += 1) { const p = V[t[k]], q = V[t[(k + 1) % 3]], a = f(p), b = f(q); if ((a < 0) !== (b < 0)) { const u = a / (a - b); out.push([0, 1, 2].map((e) => p[e] + (q[e] - p[e]) * u)); } }
  return out;
}
/* o osso de maior peso de cada ponto (o auxiliar conta como o osso de que é parte) e se ele é `raiz` ou pende dela */
function partesDe(malha, esqueleto) {
  const ossos = new Map(esqueleto.ossos.map((o) => [o.nome, o]));
  const dono = donosDosPontos(malha, esqueleto);
  const pende = (nome, raiz) => { for (let o = ossos.get(nome); o; o = ossos.get(o.pai)) if (o.nome === raiz) return true; return false; };
  const memo = new Map();
  return (raiz) => { if (!memo.has(raiz)) memo.set(raiz, dono.map((n) => pende(n, raiz))); return memo.get(raiz); };
}

/* o queixo: subindo pelo meio do rosto a partir do pescoço, o primeiro degrau em que a pele avança 12 mm ou mais em 4 mm; a altura é a do meio do maior degrau ali */
function acharQueixo(V, faces, de, ate) {
  const frente = (y) => { const c = corte(V, faces, [0, 1, 0], y).filter((p) => Math.abs(p[0]) < 4); return c.length ? ext(c, 2)[1] : null; };
  const z = []; for (let y = de; y <= ate; y += 1) z.push([y, frente(y)]);
  const sobe = (i) => (z[i]?.[1] === null || z[i + 4]?.[1] === null || !z[i + 4] ? -Infinity : z[i + 4][1] - z[i][1]);
  const primeiro = z.findIndex((_, i) => sobe(i) >= 12); if (primeiro < 0) return null;
  let i = primeiro; for (let j = primeiro + 1; j <= primeiro + 4; j += 1) if (sobe(j) > sobe(i)) i = j;
  const meio = (z[i][1] + z[i + 4][1]) / 2; for (let y = z[i][0]; y <= z[i][0] + 4; y += 0.1) if (frente(y) > meio) return y;
  return z[i][0] + 4;
}

/** As medidas brutas do corpo parado, em mm do chão (os braços abaixados e abertos são a mesma malha girada no ombro). O que não dá para medir sai `null`. */
export function lerCorpoParado(malha, esqueleto) {
  const { vertices: V, faces } = malha, prep = prepararEsqueleto(esqueleto), parte = partesDe(malha, esqueleto);
  const osso = (n) => { const o = esqueleto.ossos.find((x) => x.nome === n); if (!o) throw new Error(`proporção: o esqueleto não tem o osso '${n}'`); return o.pivo.map((x) => x * 1000); };
  const k = osso('coxa.E')[1] / TABELA.referencia.quadril, alt = (y) => y * k;
  const braco = { E: parte('braco.E'), D: parte('braco.D') }, pernas = [parte('coxa.E'), parte('coxa.D')], mao = { E: parte('mao.E'), D: parte('mao.D') }, pe = parte('pe.E'), cabeca = parte('cabeca');
  const tipo = faces.map((f) => (f.filter((i) => braco.E[i] || braco.D[i]).length >= 2 ? 'braco' : f.filter((i) => pernas.some((p) => p[i])).length >= 2 ? 'perna' : 'tronco'));
  const fs = (...t) => faces.filter((_, i) => t.includes(tipo[i]));
  const tronco = fs('tronco'), semBraco = fs('tronco', 'perna'), bracoE = fs('braco').filter((t) => braco.E[t[0]] || braco.E[t[1]]), perna = fs('perna').filter((t) => V[t[0]][0] > 0);
  const nivel = (l, y, soE = false) => {
    let c = corte(V, l, [0, 1, 0], y); if (soE) c = c.filter((p) => p[0] > 1); if (!c.length) return null; const [z0, z1] = ext(c, 2);
    return { y: r0(y / k), largura: r0(largo(c, 0)), frente: r0(z1), tras: r0(z0), prof: r0(z1 - z0), volta: r0(volta(c.map((p) => [p[0], p[2]]))) };
  };
  const R = { escala: k, altura: ext(V, 1)[1] };
  R.tronco = []; for (let y = 880; y <= 1580; y += 20) R.tronco.push(nivel(y < 1000 ? semBraco : tronco, alt(y)));
  R.perna = []; for (let y = 20; y <= 900; y += 20) R.perna.push(nivel(perna, alt(y), true));
  /* a cabeça: tudo em fração dela, do queixo ao topo, para a cabeça maior ou menor ser medida no mesmo lugar */
  const queixo = acharQueixo(V, faces, osso('pescoco')[1], R.altura - 0.4 * (R.altura - osso('pescoco')[1]));
  R.queixo = queixo === null ? null : r0(queixo);
  /* a cabeça do ANSUR é medida com o cabelo apertado: o crânio sem as zonas de cabelo serve ao máximo, para o penteado não contar como osso */
  const deCabelo = (z) => z === 'cabelo' || z === 'mecha', pele = new Set(faces.filter((_, i) => !deCabelo(malha.zonas?.[i])).flat());
  if (R.queixo !== null) {
    const H = R.altura - R.queixo, abaixo = (f) => R.altura - f * H, dela = V.filter((_, i) => cabeca[i]);
    const cranio = (l) => {
      const meio = l.filter((p) => p[1] > abaixo(79 / 225) && p[1] < abaixo(39 / 225)), frente = l.filter((p) => p[1] > abaixo(119 / 225)), tudo = l.filter((p) => p[1] > abaixo(199 / 225));
      return { largura: meio.length ? r0(largo(meio, 0)) : null, comprimento: frente.length && tudo.length ? r0(ext(frente, 2)[1] - ext(tudo, 2)[0]) : null };
    };
    const inteiro = cranio(dela), nu = cranio(V.filter((_, i) => cabeca[i] && pele.has(i)));
    R.cranioLargura = inteiro.largura; R.cranioComprimento = inteiro.comprimento; R.semCabelo = { 'cabeça, largura do crânio acima da orelha': nu.largura, 'cabeça, comprimento da testa à nuca': nu.comprimento };
    const daCabeca = faces.filter((t) => t.every((i) => V[i][1] > R.queixo - 90 * k)); let maior = null;
    for (let f = 109 / 225; f > 0; f -= 10 / 225) { const n = nivel(daCabeca, abaixo(f)); if (n && (maior === null || n.volta > maior)) maior = n.volta; }
    R.cabecaVolta = maior;
  }
  R.virilha = r0(ext(corte(V, semBraco, [1, 0, 0], 0.01), 1)[0]);
  const cruza = (y, z) => faces.reduce((n, t) => {
    const [a, b, c] = t.map((i) => V[i]); const s = (p, q, r) => (p[1] - r[1]) * (q[2] - r[2]) - (q[1] - r[1]) * (p[2] - r[2]); const P = [0, y, z]; const d = [s(P, a, b), s(P, b, c), s(P, c, a)];
    if (d.some((x) => x < 0) && d.some((x) => x > 0)) return n;
    const u = sub(b, a), v = sub(c, a), nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    return Math.abs(nn[0]) > 1e-9 && a[0] - (nn[1] * (y - a[1]) + nn[2] * (z - a[2])) / nn[0] > 0 ? n + 1 : n;
  }, 0);
  R.axila = null; for (let y = 1450; y >= 1200; y -= 2) if (cruza(alt(y), 3.3) >= 3) { R.axila = r0(alt(y)); break; }
  const trecho = (de, ate) => {
    const A = osso(de), B = osso(ate), d = unit(sub(B, A)), len = Math.hypot(...sub(B, A)), lat = unit([d[1], -d[0], 0]), o = {};
    for (const u of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]) {
      const P = A.map((x, i) => x + d[i] * len * u), c = corte(V, bracoE, d, d[0] * P[0] + d[1] * P[1] + d[2] * P[2]).filter((p) => Math.hypot(...sub(p, P)) < 120 * k);
      if (c.length) o[u] = r0(volta(c.map((p) => { const w = sub(p, P); return [w[0] * lat[0] + w[1] * lat[1], w[2]]; })));
    }
    return o;
  };
  R.braco = trecho('braco.E', 'antebraco.E'); R.antebraco = trecho('antebraco.E', 'mao.E');
  const punho = osso('mao.E'), eixo = unit(sub(punho, osso('antebraco.E'))), daMao = V.filter((_, i) => mao.E[i]);
  R.maoComprimento = daMao.length ? r0(Math.max(...daMao.map((p) => eixo[0] * (p[0] - punho[0]) + eixo[1] * (p[1] - punho[1])))) : null;
  /* a largura da mão é a do anel da base dos dedos do gerador; corpo sem ele não a tem medida */
  const anel = malha.aneis?.find((a) => a.tubo === 'braco' && r0(a.s) === 748); R.maoLargura = anel ? r0(largo(anel.vs.map((i) => V[i]).map((p) => p.map(r0)), 2)) : null;
  const doPe = V.filter((_, i) => pe[i]); R.peComprimento = doPe.length ? r0(largo(doPe, 2)) : null; R.peLargura = doPe.length ? r0(largo(doPe, 0)) : null;
  /* os braços girados no ombro: abaixados para os deltoides e a ponta dos dedos, na horizontal para a envergadura */
  for (const graus of [45, -45]) {
    const W = deformar(malha, prep, posturaDosGiros(prep, { 'braco.E': { abertura: graus }, 'braco.D': { abertura: graus } })), maos = W.filter((_, i) => mao.E[i]);
    if (!maos.length) continue;
    if (ext(maos, 1)[0] < 800 * k) {
      const alto = W.filter((p) => p[1] > 1250 * k && p[1] < 1480 * k); R.bideltoide = r0(largo(alto, 0)); R.pontaDosDedos = r0(ext(maos, 1)[0]);
      const a = osso('braco.E'), v = sub(punho, a), c = Math.cos(Math.PI / 4); R.punhoAltura = r0(a[1] + Math.min(c * v[1] - c * v[0], c * v[1] + c * v[0]));
    } else R.envergadura = r0(largo(W.filter((_, i) => mao.E[i] || mao.D[i]), 0));
  }
  const alto = (x) => {
    let y = null; for (const f of faces) for (let i = 0; i < 3; i += 1) { const a = V[f[i]], b = V[f[(i + 1) % 3]]; if ((a[0] - x) * (b[0] - x) < 0) { const yy = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); if ((y === null || yy > y) && yy < alt(1575)) y = yy; } }
    return y === null ? null : r0(y);
  };
  R.ombroEm80 = alto(80); R.ombroEm200 = alto(200);
  const semBracos = faces.filter((f) => !f.some((i) => Math.abs(V[i][0]) > 400 * k) && f.filter((i) => braco.E[i] || braco.D[i]).length < 2);
  R.perfil = {}; for (let y = 860; y <= 1560; y += 20) { const c = corte(V, semBracos, [0, 1, 0], alt(y)); R.perfil[y] = c.length ? { tras: r0(ext(c, 2)[0]), frente: r0(ext(c, 2)[1]) } : null; }
  const costas = Object.entries(R.perfil).filter(([y, p]) => p && y >= 1200 && y <= 1450).map(([, p]) => p.tras); R.apice = costas.length ? Math.min(...costas) : null;
  const gola = (malha.aneis ?? []).filter((a) => a.tubo === 'tronco').map((a) => a.vs.map((i) => V[i])).find((P) => { const y = P.reduce((s, p) => s + p[1], 0) / P.length; return y > alt(1505) && y < alt(1535); });
  R.furcula = gola ? r0(gola.reduce((a, p) => (p[2] > a[2] ? p : a))[1]) : null; R.c7 = gola ? r0(gola.reduce((a, p) => (p[2] < a[2] ? p : a))[1]) : null;
  let seis = 0; for (const [a, b, c] of faces.map((f) => f.map((i) => V[i]))) seis += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  R.litros = Math.abs(seis) / 6e6;
  R.pivos = { ombro: r0(osso('braco.E')[1]), quadril: r0(osso('coxa.E')[1]), joelho: r0(osso('canela.E')[1]), tornozelo: r0(osso('pe.E')[1]) };
  return R;
}

/* ---- cada número da tabela, a partir das medidas brutas ---- */
const em = (R, parte, y) => R[parte].find((t) => t && t.y === y);
const faixaDe = (R, parte, de, ate) => R[parte].filter((t) => t && t.y >= de && t.y <= ate);
const maior = (l, c) => (l.length ? Math.max(...l.map((t) => t[c])) : null), menor = (l, c) => (l.length ? Math.min(...l.map((t) => t[c])) : null);
const razao = (a, b, f = r2) => (a === null || a === undefined || b === null || b === undefined || !b ? null : f(a / b));
const dif = (a, b) => (a === null || a === undefined || b === null || b === undefined ? null : a - b);
const quadril = (R) => maior(faixaDe(R, 'tronco', 0, 1000), 'largura');
const panturrilha = (R) => maior(faixaDe(R, 'perna', 260, 440), 'volta');
const cabecaAlta = (R) => (R.queixo === null ? null : r0(R.altura - R.queixo));
/** A conta de cada medida da tabela, pelo nome com que ela está lá. */
export const CONTAS = Object.freeze({
  'cabeça, do queixo ao topo': cabecaAlta,
  'estatura em cabeças': (R) => razao(R.altura, R.queixo === null ? null : R.altura - R.queixo),
  'cabeça, largura do crânio acima da orelha': (R) => R.cranioLargura,
  'cabeça, comprimento da testa à nuca': (R) => R.cranioComprimento,
  'cabeça, circunferência': (R) => R.cabecaVolta,
  'pescoço, circunferência (1540 mm)': (R) => em(R, 'tronco', 1540)?.volta,
  'largura nos deltoides, braço abaixado': (R) => R.bideltoide,
  'envergadura, braços na horizontal': (R) => R.envergadura,
  'tórax, largura no mamilo (1320 mm)': (R) => em(R, 'tronco', 1320)?.largura,
  'tórax, profundidade no mamilo (1320 mm)': (R) => em(R, 'tronco', 1320)?.prof,
  'tórax, circunferência (1320 mm)': (R) => em(R, 'tronco', 1320)?.volta,
  'cintura no umbigo, largura (1080 mm)': (R) => em(R, 'tronco', 1080)?.largura,
  'cintura no umbigo, profundidade (1080 mm)': (R) => em(R, 'tronco', 1080)?.prof,
  'cintura no umbigo, circunferência (1080 mm)': (R) => em(R, 'tronco', 1080)?.volta,
  'quadril, largura máxima (880 a 1000 mm)': quadril,
  'nádega, profundidade (920 mm)': (R) => em(R, 'tronco', 920)?.prof,
  'quadril, circunferência (920 mm)': (R) => em(R, 'tronco', 920)?.volta,
  'coxa alta, circunferência (820 mm)': (R) => em(R, 'perna', 820)?.volta,
  'coxa baixa, circunferência (560 mm)': (R) => em(R, 'perna', 560)?.volta,
  'joelho, circunferência mínima (460 a 520 mm)': (R) => menor(faixaDe(R, 'perna', 460, 520), 'volta'),
  'panturrilha, circunferência máxima': panturrilha,
  'tornozelo, circunferência mínima': (R) => menor(faixaDe(R, 'perna', 100, 200), 'volta'),
  'braço no meio, circunferência (50% do osso)': (R) => R.braco[0.5],
  'cotovelo, circunferência (100% do osso)': (R) => R.braco[1],
  'antebraço, circunferência máxima': (R) => (Object.keys(R.antebraco).length ? Math.max(...Object.values(R.antebraco)) : null),
  'punho, circunferência (90% do antebraço)': (R) => R.antebraco[0.9],
  'mão, comprimento do punho à ponta': (R) => R.maoComprimento,
  'mão, largura na base dos dedos': (R) => R.maoLargura,
  'pé, comprimento': (R) => R.peComprimento,
  'pé, largura': (R) => R.peLargura,
  'ponta dos dedos ao chão, braço abaixado': (R) => R.pontaDosDedos,
  'queda do alto do ombro, de x = 80 a x = 200, em graus': (R) => (R.ombroEm80 === null || R.ombroEm200 === null ? null : r0(Math.atan2(R.ombroEm80 - R.ombroEm200, 120) * 180 / Math.PI)),
  'flecha da lombar: costas em 1140 mm à frente do ápice do tórax': (R) => dif(R.perfil[1140]?.tras, R.apice),
  'nádega atrás do ápice do tórax (negativo: à frente)': (R) => dif(R.apice, R.perfil[900]?.tras),
  'razão largura nos deltoides / largura do quadril': (R) => razao(R.bideltoide, quadril(R)),
  'razão coxa alta / panturrilha': (R) => razao(em(R, 'perna', 820)?.volta, panturrilha(R)),
  'razão antebraço máximo / punho': (R) => (R.antebraco[0.9] ? razao(Math.max(...Object.values(R.antebraco)), R.antebraco[0.9]) : null),
  'profundidade do tórax no mamilo / estatura': (R) => razao(em(R, 'tronco', 1320)?.prof, R.altura, r3),
  'IMC pelo volume a 1,05 kg por litro': (R) => r2(R.litros * 1.05 / (R.altura / 1000) ** 2),
});
export const MARCOS = Object.freeze({
  'topo da cabeça': (R) => r0(R.altura),
  queixo: (R) => R.queixo,
  'base do pescoço atrás (C7)': (R) => R.c7,
  'fúrcula do esterno': (R) => R.furcula,
  'alto do ombro no acrômio (x = 200)': (R) => R.ombroEm200,
  'junta do ombro (osso)': (R) => R.pivos.ombro,
  axila: (R) => R.axila,
  'cintura mais fina': (R) => { const l = faixaDe(R, 'tronco', 1000, 1300); return l.length ? r0(l.reduce((a, t) => (t.largura < a.largura ? t : a)).y * R.escala) : null; },
  'trocânter': (R) => R.pivos.quadril,
  'nádega mais saliente': (R) => { const l = Object.entries(R.perfil).filter(([y, p]) => p && y <= 1000); if (!l.length) return null; const m = Math.min(...l.map(([, p]) => p.tras)); return r0(Math.max(...l.filter(([, p]) => p.tras === m).map(([y]) => +y)) * R.escala); },
  virilha: (R) => R.virilha,
  'punho, braço abaixado': (R) => R.punhoAltura,
  joelho: (R) => R.pivos.joelho,
  tornozelo: (R) => R.pivos.tornozelo,
});

const fora = (v, [a, b]) => v < a || v > b;
/** A proporção de um corpo parado contra a tabela da compleição: `{ compleicao, medidas, marcos, perfil, avisos, recusas, semMedida }`. Só `recusas` reprova. */
export function medirProporcao(malha, esqueleto, { compleicao = 'medio', tabela = TABELA } = {}) {
  const alvos = tabela.compleicoes[compleicao]; if (!alvos) throw new Error(`proporção: não há alvo para a compleição '${compleicao}'; há ${Object.keys(tabela.compleicoes).join(', ')}`);
  const R = lerCorpoParado(malha, esqueleto), avisos = [], recusas = [], semMedida = [];
  const linha = (nome, conta, a) => {
    if (!conta) throw new Error(`proporção: a tabela tem '${nome}', que não tem conta`);
    const v = conta(R) ?? null, x = { nome, valor: v, alvo: a.alvo, faixa: a.faixa, fonte: a.fonte, lido: a.lido };
    if (v === null) semMedida.push(nome); else if (fora(v, a.faixa)) avisos.push(`${nome}: ${v}, fora de ${a.faixa.join(' a ')} (alvo ${a.alvo}; ${a.lido})`);
    return x;
  };
  const medidas = Object.entries(alvos.medidas).map(([n, a]) => linha(n, CONTAS[n], a));
  const marcos = Object.entries(alvos.marcos).map(([n, a]) => linha(n, MARCOS[n], a));
  const perfil = Object.entries(alvos.perfil).flatMap(([y, a]) => ['tras', 'frente'].map((l) => linha(`perfil de lado em ${y} mm, ${l === 'tras' ? 'atrás' : 'na frente'}`, (r) => r.perfil[y]?.[l], a[l])));
  for (const [nome, l] of Object.entries(tabela.limites)) {
    /* o limite que não foi lido no original só avisa */
    const v = CONTAS[nome](R) ?? null; if (v === null) continue;
    const pele = R.semCabelo && nome in R.semCabelo ? R.semCabelo[nome] : v;
    const abaixo = l.minimo !== undefined && v < l.minimo, acima = l.maximo !== undefined && pele !== null && pele > l.maximo;
    if (abaixo || acima) (l.lido === 'original' ? recusas : avisos).push(`${nome}: ${abaixo ? v : pele}, ${abaixo ? `abaixo de ${l.minimo}` : `acima de ${l.maximo}`} (${l.fonte})`);
  }
  return { compleicao, medidas, marcos, perfil, avisos, recusas, semMedida: [...new Set(semMedida)] };
}
