/* 8-troca.mjs — varre a troca de peso do pescoço nas poses de cabeça, medindo o esticão da pele. Registro do ensaio de 2026-12-26: não roda daqui. */
import { readFileSync } from 'node:fs';
import { clipes, comRegioes, juntasDaMalha, malha, prep, E } from './lib.mjs';
import { posturaDosGiros, medirPostura, lerClipeDoCorpo } from '../../procedural/familias/corpo/medidas.js';
import { POSES_EXTREMAS } from '../../procedural/familias/corpo/poses-extremas.js';
const piores = POSES_EXTREMAS.filter((p) => p.id.startsWith('cabeca'));
function pior(f, o, detalhe) { const m = malha(f, { ...o, detalhe }), j = juntasDaMalha(m, E); let e = 1; for (const p of piores) e = Math.max(e, medirPostura(m, prep, posturaDosGiros(prep, p.giros), j, { cruzamento: false }).esticao); for (const c of ['perseguir-b', 'golpe-c', 'trote-b']) { const l = lerClipeDoCorpo(prep, clipes[c]); for (let t = 0; t < clipes[c].duracao; t += 1 / 30) e = Math.max(e, medirPostura(m, prep, l.postura(t), j, { cruzamento: false }).esticao); } return e.toFixed(2); }
const casos = [['p1', comRegioes(0, {})], ['p2', comRegioes(1, {})], ['p2 pesc 1.2', comRegioes(1, { pescoco: 1.2 })], ['p2 pesc 1.2 z', comRegioes(1, { pescoco: 1.2 }, 'zumbi')]];
const V = { meia35: { meia: 35 }, meia42: { meia: 42 }, cm20: { centro: -20 }, cm20m60: { centro: -20, meia: 60 }, cm30m60: { centro: -30, meia: 60 }, f30: { frente: 30 }, f40: { frente: 40 }, cm20f30: { centro: -20, frente: 30 } };
console.log('hoje    ', casos.map(([c, f]) => `${c} ${pior(f, {}, 'perto')}`).join(' | '));
for (const [n, p] of Object.entries(V)) console.log(n.padEnd(8), casos.map(([c, f]) => { try { return `${c} ${pior(f, { troca: p }, 'perto')}`; } catch (x) { return `${c} ${x.message.slice(0, 30)}`; } }).join(' | '));
