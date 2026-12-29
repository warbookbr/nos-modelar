/* 10-ombro.mjs — varre a altura dos anéis do ombro, o giro do osso auxiliar e a divisão com o tórax, medindo o golpe-a. Registro do ensaio de 2026-12-26: não roda daqui. */
import { clipes, comRegioes, juntasDaMalha, malha, sorteada, vol, E } from './lib.mjs';
import { medirPostura, lerClipeDoCorpo, prepararEsqueleto, deformar } from '../../procedural/familias/corpo/medidas.js';
const G = clipes['golpe-a'];
const braco = (p) => p.tubos.find((t) => t.id === 'braco'), tronco = (p) => p.tubos.find((t) => t.id === 'tronco');
const s = (t, n) => t.secoes.find((x) => x.ponto === n);
const em = (a, d) => (p) => { s(braco(p), 'ombro').em = a; if (d) s(braco(p), 'deltoide').em = d; };
const V = {
  'ombro em .06': { perfil: em(0.06) }, 'ombro em .08': { perfil: em(0.08) }, 'ombro em .11': { perfil: em(0.11) }, 'ombro .08 delt .22': { perfil: em(0.08, 0.22) },
  'aux giro .4': { aux: [0.4, 0.5] }, 'aux giro .6': { aux: [0.6, 0.5] }, 'aux torcao .65': { aux: [0.5, 0.65] }, 'aux torcao .35': { aux: [0.5, 0.35] },
  'transicao alto-do-ombro ombro .3': { perfil: (p) => { const q = s(tronco(p), 'alto-do-ombro'); q.pesos = { torax: 0.7, 'ombro.E': 0.3 }; } },
};
const casos = [['vivo', comRegioes(0, {})], ['zumbi', comRegioes(0, {}, 'zumbi')], ['z ombro.85', comRegioes(0, { ombro: 0.85 }, 'zumbi')]];
for (const [n, v] of Object.entries(V)) console.log(n.padEnd(34), casos.map(([c, f]) => { try {
  const m = malha(f, v); const e2 = v.aux ? { ...E, ossos: E.ossos.map((o) => (o.auxiliar ? { ...o, auxiliar: { ...o.auxiliar, giro: v.aux[0], torcao: v.aux[1] } } : o)) } : E; const prep = prepararEsqueleto(e2);
  return `${c} ${vol(medirPostura(m, prep, lerClipeDoCorpo(prep, G).postura(0.4), juntasDaMalha(m, e2), { cruzamento: false }), 'braco.D')}`; } catch (x) { return `${c} ${x.message.slice(0, 40)}`; } }).join(' | '));
/* quanto a forma de repouso do Zumbi B muda, em mm */
const { lerSalva } = await import('../../tools/corpo/fichas.mjs'); const zb = lerSalva('zumbi-b'); const a = malha(zb);
for (const [n, p] of [['ombro em .08', em(0.08)], ['ombro em .06', em(0.06)]]) { const b = malha(zb, { perfil: p }); let max = 0, q = 0; a.vertices.forEach((v, i) => { const d = Math.hypot(...v.map((x, k) => x - b.vertices[i][k])); if (d > 0.01) q++; max = Math.max(max, d); }); console.log('Zumbi B', n, 'vertices mudados', q, 'de', a.vertices.length, 'maximo', max.toFixed(1), 'mm'); }
