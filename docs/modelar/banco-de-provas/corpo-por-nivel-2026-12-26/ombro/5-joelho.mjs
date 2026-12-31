/* 5-joelho.mjs — varre a posição dos anéis e a transição de peso do joelho, nas poses de joelho. Registro do ensaio de 2026-12-26: não roda daqui. */
import { base, clipes, comRegioes, juntasDaMalha, malha, noInstante, sorteada, vol, E } from './lib.mjs';
import { juntaFixa, volumeFixo } from './janela.mjs';
import { posturaDosGiros, medirPostura } from '../../procedural/familias/corpo/medidas.js';
import { POSES_EXTREMAS } from '../../procedural/familias/corpo/poses-extremas.js';
import { prep } from './lib.mjs';
const perna = (p) => p.tubos.find((t) => t.id === 'perna'); const sec = (p, n) => perna(p).secoes.find((s) => s.ponto === n);
export const VAR = {
  hoje: {},
  t045: { perfil: (p) => { perna(p).transicoes = { 'canela.E': 0.45 }; } },
  t09: { perfil: (p) => { perna(p).transicoes = { 'canela.E': 0.9 }; } },
  afasta: { perfil: (p) => { sec(p, 'joelho-alto').em = 0.93; sec(p, 'joelho-baixo').em = 0.07; } },
  junta: { perfil: (p) => { sec(p, 'joelho-alto').em = 0.965; sec(p, 'joelho-baixo').em = 0.035; } },
};
const poses = POSES_EXTREMAS.filter((p) => p.id.startsWith('joelho'));
function medir(f, v, detalhe, ref) {
  const m = malha(f, { ...VAR[v], detalhe }), j = juntasDaMalha(m, E), um = juntaFixa(ref, 'canela.E');
  let own = 9, fix = 9;
  for (const c of ['perseguir-a', 'perseguir-b', 'perseguir-c']) for (let t = 0; t < clipes[c].duracao; t += 1 / 30) { const r = noInstante(m, clipes[c], t, j).juntas.find((x) => x.osso === 'canela.E'); if (!r || r.graus < 80) continue; own = Math.min(own, r.volume); fix = Math.min(fix, volumeFixo(m, um, clipes[c], t)); }
  for (const p of poses) { const r = medirPostura(m, prep, posturaDosGiros(prep, p.giros), j, { cruzamento: false }).juntas.find((x) => x.osso === 'canela.E'); own = Math.min(own, r.volume); }
  return `${own.toFixed(3)}/${fix.toFixed(3)}`;
}
if (process.argv[1].endsWith('5-joelho.mjs')) for (const detalhe of ['perto', 'longe']) for (const [nome, f, k, e] of [['base vivo', comRegioes(0, {}), 0, 'vivo'], ['sort 3', sorteada(3, 'vivo'), 1, 'vivo'], ['sort 10 z', sorteada(10, 'zumbi'), 0, 'zumbi'], ['sort 7 z', sorteada(7, 'zumbi'), 1, 'zumbi']]) {
  const ref = malha(comRegioes(k, {}, e), { detalhe });
  console.log(detalhe, nome.padEnd(10), Object.keys(VAR).map((v) => { try { return `${v} ${medir(f, v, detalhe, ref)}`; } catch (x) { return `${v} ${x.message.slice(0, 40)}`; } }).join(' | '));
}
