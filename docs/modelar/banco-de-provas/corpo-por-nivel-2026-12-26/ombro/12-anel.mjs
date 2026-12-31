/* 12-anel.mjs — a divisão do anel alto do ombro com o osso do ombro, só na frente ou também atrás, nos golpes a e b. Registro do ensaio de 2026-12-26: não roda daqui. */
import { clipes, comRegioes, sorteada, malha, noInstante, juntasDaMalha, E } from './lib.mjs';
import { toraxAoOmbro, frenteTras } from './anel.mjs';
const pior = (m, id, osso) => { const j = juntasDaMalha(m, E), c = clipes[id]; let min = 9; for (let t = 0; t <= c.duracao; t += 1 / 30) { const r = noInstante(m, c, t, j).juntas.find((x) => x.osso === osso); if (r) min = Math.min(min, r.volume); } return min.toFixed(3); };
const casos = [['vivo', comRegioes(0, {})], ['zumbi', comRegioes(0, {}, 'zumbi')], ['z.85', comRegioes(0, { ombro: 0.85 }, 'zumbi')], ['s7z', sorteada(7, 'zumbi')], ['s0z', sorteada(0, 'zumbi')], ['s11v', sorteada(11, 'vivo')], ['s17z', sorteada(17, 'zumbi')]];
const V = { 'so frente .55': frenteTras(0.55, 0), 'so frente .7': frenteTras(0.7, 0), 'so frente 1': frenteTras(1, 0), 'so frente 1.5': frenteTras(1.5, 0), 'f.7 t.1': frenteTras(0.7, 0.1), 'f1 t.2': frenteTras(1, 0.2) };
console.log('golpe-a braco.D / golpe-b braco.E  ', casos.map((c) => c[0]).join(' '));
for (const [n, p] of Object.entries(V)) console.log(n.padEnd(14), casos.map(([c, f]) => { const m = malha(f, p ? { pesos: p } : {}); return `${pior(m, 'golpe-a', 'braco.D')}/${pior(m, 'golpe-b', 'braco.E')}`; }).join('  '));
