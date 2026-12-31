/* a medida de cada junta nas posturas piores dela, e o defeito plantado: os pontos perto do pivo com o peso meio a meio entre a junta e o osso de cima */
import * as Me from './base/procedural/familias/corpo/medidas.js';
import { ESQUELETO_DO_CORPO as E } from './base/procedural/familias/corpo/esqueleto.js';
import { cinematicaDireta } from './base/modulos/movimento/src/index.js';
import { prep, preparar, canto, posturas, JUNTAS } from './mj.mjs';
export const POSTURAS = { ombro: [['braco-190', 0], ['queda-a', 1.641], ['golpe-b', 0.4]], cotovelo: [['cotovelo-130', 0], ['golpe-c', 0.4]], punho: [['punho-dobrado', 0]], quadril: [['perseguir-b', 0.121], ['perseguir-b', 0.424]], joelho: [['joelho-90', 0], ['joelho-130', 0], ['perseguir-b', 0.061]], tornozelo: [['pe-esticado', 0], ['queda-c', 0.867]], pescoco: [['golpe-a', 0.4], ['queda-a', 1.641]], cintura: [['perseguir-b', 0.121], ['perseguir-b', 0.424]] };
const P = posturas(30);
const acha = (id, t) => P.filter((p) => p.id === id).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0];
export function mede(m, junta) {
  const out = { volume: 9, secao: 9, largura: 9, canto: 0 };
  for (const J of preparar(m).filter((J) => J.nome === junta)) for (const [id, t] of POSTURAS[junta]) {
    const q = acha(id, t).q; const r = Me.medirPostura(m, prep, q, [J.j], { cruzamento: false }).juntas[0]; if (!r) continue;
    out.volume = Math.min(out.volume, r.volume); if (r.secao !== null) out.secao = Math.min(out.secao, r.secao); if (r.cintura !== null) out.largura = Math.min(out.largura, r.cintura);
    if (J.fora_.length) out.canto = Math.max(out.canto, canto(Me.deformar(m, prep, q), J.fora_));
  }
  /* a junta que nao se mediu (nenhum ponto pesa mais no osso dela) reprova, em vez de passar com o valor de partida */
  if (out.volume === 9) out.volume = 0;
  return out;
}
/* o plantado de cintura e pescoco: perto do pivo os pontos se alternam entre os dois ossos, porque a dobra deles e pequena */
export function planta(m, junta) {
  const osso = JUNTAS[junta]; const de = (n) => n === osso || n.startsWith(osso + '.'); const J = Me.juntasDaMalha(m, E).filter((j) => de(j.osso)); const serra = junta === 'cintura' || junta === 'pescoco';
  const pesos = m.pesos.map((w, v) => { const j = J.find((j) => Math.hypot(...[0, 1, 2].map((e) => m.vertices[v][e] - j.pivo[e])) < j.raio * 1.5); if (!j) return w;
    const o = E.ossos.find((o) => o.nome === j.osso); const filho = junta === 'cintura' ? 'torax' : 'cabeca'; return new Map(serra ? [[v % 2 ? filho : o.pai, 1]] : [[j.osso, 0.5], [o.pai, 0.5]]); });
  return { ...m, pesos };
}
/* a frente do joelho: a menor distancia da linha da frente (de anel em anel) ao eixo da dobra, em fracao da que ha no repouso. Perto de zero, a frente sumiu e a coxa acaba num corte reto.
   Os pontos vao para o referencial da coxa, em que o eixo da dobra e o x que passa pelo pivo */
const daCoxa = ([x, y, z, w], [a, b, c]) => { const t = [2 * (-y * c + z * b), 2 * (-z * a + x * c), 2 * (-x * b + y * a)]; return [b + w * t[1] - z * t[0] + x * t[2], c + w * t[2] - x * t[1] + y * t[0]]; };
export function frente(m, q) {
  const { posicoes, orientacoes } = cinematicaDireta(prep, q); const out = [];
  for (const J of preparar(m).filter((J) => J.nome === 'joelho')) {
    const lado = J.osso.slice(-2), D = Me.deformar(m, prep, q), pv = posicoes[prep.indice.get(J.osso)].map((x) => x * 1000), o = orientacoes[prep.indice.get('coxa' + lado)];
    const aneis = m.aneis.filter((a) => a.tubo === (lado === '.D' ? 'perna*' : 'perna') && a.vs.length === 12 && Math.abs(a.vs.reduce((s, v) => s + m.vertices[v][1], 0) / 12 - J.j.pivo[1]) < 90);
    const linha = aneis.map((a) => a.vs.reduce((x, v) => (m.vertices[v][2] > m.vertices[x][2] ? v : x)));
    const menor = (P) => Math.min(...P.slice(1).map((b, i) => { const a = P[i], d = [b[0] - a[0], b[1] - a[1]], u = Math.max(0, Math.min(1, -(a[0] * d[0] + a[1] * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1))); return Math.hypot(a[0] + u * d[0], a[1] + u * d[1]); }));
    out.push(menor(linha.map((v) => daCoxa(o, D[v].map((x, e) => x - pv[e])))) / menor(linha.map((v) => [m.vertices[v][1] - J.j.pivo[1], m.vertices[v][2] - J.j.pivo[2]])));
  }
  return Math.min(...out);
}
export const frentePior = (m) => Math.min(...POSTURAS.joelho.map(([id, t]) => frente(m, acha(id, t).q)));
/* o defeito do joelho antigo: a frente dos aneis novos toda no osso do proprio lado */
export const frenteRigida = (m) => ({ ...m, pesos: m.pesos.map((w) => { const c = [...w].filter(([n]) => /^(coxa|canela)\./.test(n)); return c.length === 2 ? new Map([[c.sort((a, b) => b[1] - a[1])[0][0], 1]]) : w; }) });
