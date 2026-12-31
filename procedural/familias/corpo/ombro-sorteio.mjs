/* ombro-sorteio.mjs — as fichas sorteadas e os cantos do ombro, e a conta que diz se uma ficha é recusada, dos dois testes do sorteio. */
import { clipesDoZumbi } from '../../../tools/corpo/biblioteca.mjs';
import { lerSalva } from '../../../tools/corpo/fichas.mjs';
import { medirNoClipe } from './conferencia.js';
import { corpoDeBase } from './corpo-de-base.js';
import { ESQUELETO_DO_CORPO as E } from './esqueleto.js';
import { VERSOES, comEstado, malhaDaFicha } from './ficha.js';
import { abaixoDoPiso, acimaDoEsticao } from './limites.js';
import { juntasDaMalha, medirPostura, posturaDosGiros, prepararEsqueleto } from './medidas.js';
import { POSES_EXTREMAS } from './poses-extremas.js';

const prep = prepararEsqueleto(E); const CLIPES = clipesDoZumbi().map((r) => r.clipe);
export const semABoca = () => { const b = corpoDeBase(); delete b.tubos.find((t) => t.id === 'braco').inicio.janela.boca; return b; };
function limpa(nome, regioes = {}) {
  const f = lerSalva(nome); for (const k of ['malha', 'cores', 'imagem', 'repouso', 'aceites', 'aprovacao']) delete f[k]; f.forma = 'sem-aprovacao';
  Object.assign(f.camadas.compleicao.regioes, regioes); return f;
}
/* mulberry32 com a semente da ficha: as 18 regiões entre 0,85 e 1,20. As sementes 5000 em diante não entraram em busca nem em ajuste da boca */
function sorteada(semente) {
  let s = semente >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const f = limpa(['pessoa-1', 'pessoa-2'][semente % 2]); const R = f.camadas.compleicao.regioes; for (const k of Object.keys(R)) R[k] = Math.round((0.85 + 0.35 * rnd()) * 100) / 100;
  return (semente >> 1) % 2 ? comEstado(f, 'zumbi') : f;
}
export const CANTOS = [
  ['ombro e peito largos', limpa('pessoa-1', { ombro: 1.1, peito: 1.18 })],
  ['ombro muito largo', limpa('pessoa-2', { ombro: 1.2, peito: 1.14 })],
  ['peito largo com o braço passado da vertical', limpa('zumbi-b', { ombro: 1.05, peito: 1.12 })],
  ['ombro e braço finos', limpa('zumbi-b', { ombro: 0.75, braco: 0.75 })],
];
export const SORTEIO = [...[5000, 5001, 5002, 5003, 5004, 5005, 5006, 5007].map((n) => [`semente ${n}`, sorteada(n)]), ...CANTOS];
/** A ficha é recusada, de perto ou de longe, na construção, numa pose ou num dos 13 movimentos? */
export function recusada(f, base) {
  return ['perto', 'longe'].some((v) => {
    let m; try { m = malhaDaFicha(f, { ...VERSOES[v], explica: false, ...(base ? { base } : {}) }); } catch { return true; }
    const juntas = juntasDaMalha(m, E);
    return POSES_EXTREMAS.some((p) => { const r = medirPostura(m, prep, posturaDosGiros(prep, p.giros), juntas, { cruzamento: false }); return abaixoDoPiso(p.id, r.juntas).length + acimaDoEsticao(p.id, r.esticao).length > 0; })
      || CLIPES.some((c) => medirNoClipe(m, prep, c, juntas).recusas.length > 0);
  });
}
