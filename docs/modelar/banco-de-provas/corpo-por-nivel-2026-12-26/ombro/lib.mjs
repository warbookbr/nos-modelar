/* lib.mjs — o apoio dos ensaios do ombro: fichas sorteadas, malha com o perfil ou os pesos mexidos e as medidas num instante. Registro do ensaio de 2026-12-26: não roda daqui. */
import { ESQUELETO_DO_CORPO as E } from '../../procedural/familias/corpo/esqueleto.js';
import { comEstado, montar } from '../../procedural/familias/corpo/ficha.js';
import { corpoDoPerfil, TROCA } from './cnc.mjs';
import { juntasDaMalha, lerClipeDoCorpo, medirPostura, prepararEsqueleto } from '../../procedural/familias/corpo/medidas.js';
import { clipesDoZumbi } from '../../tools/corpo/biblioteca.mjs';
import { lerSalva } from '../../tools/corpo/fichas.mjs';
export const prep = prepararEsqueleto(E);
export const base = ['pessoa-1', 'pessoa-2'].map((n) => lerSalva(n));
const rnd = (i) => { let x = (i * 2654435761 + 12345) >>> 0; const r = () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; for (let k = 0; k < 5; k++) r(); return r; };
export function sorteada(i, estado) { const r = rnd(i); const f = structuredClone(base[i % 2]); delete f.malha; delete f.cores; delete f.imagem; for (const k of Object.keys(f.camadas.compleicao.regioes)) f.camadas.compleicao.regioes[k] = Math.round((0.85 + 0.35 * r()) * 100) / 100; return estado === 'vivo' ? f : comEstado(f, estado); }
export function comRegioes(i, regioes, estado = 'vivo') { const f = structuredClone(base[i]); delete f.malha; delete f.cores; delete f.imagem; Object.assign(f.camadas.compleicao.regioes, regioes); return estado === 'vivo' ? f : comEstado(f, estado); }
const TROCA0 = { ...TROCA };
export function malha(ficha, { perfil: mexer, pesos, troca, detalhe = 'perto' } = {}) {
  Object.assign(TROCA, TROCA0, troca);
  const m = montar(ficha); mexer?.(m.perfil);
  const r = corpoDoPerfil(m.perfil, m.esqueleto, { transicao: 1, ossosPorVertice: 2, detalhe });
  pesos?.(r); return r;
}
export const clipes = Object.fromEntries(clipesDoZumbi().map((r) => [r.clipe.id, r.clipe]));
export const cand = Object.fromEntries(clipesDoZumbi({ candidatos: true }).map((r) => [r.clipe.id, r.clipe]));
export function noInstante(m, clipe, t, juntas = juntasDaMalha(m, E)) {
  return medirPostura(m, prep, lerClipeDoCorpo(prep, clipe).postura(t), juntas, { cruzamento: false });
}
export const vol = (r, osso) => +r.juntas.find((j) => j.osso === osso).volume.toFixed(3);
export { E, juntasDaMalha };
