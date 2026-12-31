/* A mão de dedos nas larguras que ninguém desenhou: a grade de mão e polegar, que variam separados, e um sorteio fixo de fichas, contra a mesma ficha com a mão fechada.
 *
 * ---
 * defeito: a mão de dedos recusa uma ficha que com a mão fechada gerava, como a de polegar largo na mão viva, em que a raiz dele atravessava a palma
 * escopo: [procedural/familias/corpo/]
 * camada: lento
 * teto: 120
 * origem: a revisão da mão de dedos achou a Pessoa 1 recusada com o polegar a 1,2 e a mão a 1, 2026-12-27
 * prova: procedural/familias/corpo/mao-sorteio.test.mjs, caso "acusa a raiz do polegar sem o limite dela"
 * --- */
import { describe, expect, it } from 'vitest';
import { clipesDoZumbi } from '../../../tools/corpo/biblioteca.mjs';
import { lerSalva } from '../../../tools/corpo/fichas.mjs';
import { medirNoClipe } from './conferencia.js';
import { MAOS } from './corpo-de-base.js';
import { ESQUELETO_DO_CORPO as E } from './esqueleto.js';
import { comEstado, malhaDaFicha, maoDoEstado, resolver } from './ficha.js';
import { abaixoDoPiso, acimaDoEsticao } from './limites.js';
import { recusasDaMao } from './medidas-da-mao.js';
import { juntasDaMalha, medirPostura, posturaDosGiros, prepararEsqueleto } from './medidas.js';
import { POSES_EXTREMAS } from './poses-extremas.js';

const prep = prepararEsqueleto(E); const CLIPES = clipesDoZumbi().map((r) => r.clipe);
const duas = (x) => Math.round(x * 100) / 100;
function limpa(nome, regioes = {}) {
  const f = lerSalva(nome); for (const k of ['malha', 'cores', 'imagem', 'repouso', 'aceites', 'aprovacao']) delete f[k]; f.forma = 'sem-aprovacao';
  Object.assign(f.camadas.compleicao.regioes, regioes); return f;
}
/* mulberry32 com a semente da ficha: as 18 regiões entre 0,85 e 1,20, e o polegar, que é o que se procura, até 1,30. As sementes 40000 em diante não entraram em busca nem em ajuste da mão */
function sorteada(semente) {
  let s = semente >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const f = limpa(['pessoa-1', 'pessoa-2'][semente % 2]); const R = f.camadas.compleicao.regioes; for (const k of Object.keys(R)) R[k] = duas(0.85 + 0.35 * rnd());
  R.polegar = duas(Math.min(1.3, R.mao + 0.35, 0.85 + 0.45 * rnd())); return (semente >> 1) % 2 ? comEstado(f, 'zumbi') : f;
}
/* a ficha com a raiz engrossada do que o limite tira dela: é a mão sem o limite */
function semLimite(f) {
  const r = structuredClone(resolver(f)), { estado, compleicao } = r.camadas; const kp = compleicao.regioes.polegar * (estado.vezes.regioes.polegar ?? 1);
  estado.mao = structuredClone(maoDoEstado(estado)); estado.mao.polegar.raiz = estado.mao.polegar.raiz.map((x) => x * Math.max(1, kp / 1.12)); return r;
}
/** O que recusa a ficha de perto: a construção, as medidas da mão, as poses e, com `clipes`, os 13 movimentos. Sem `dedos`, a mão é a fechada. */
function recusas(f, { dedos = true, clipes = false } = {}) {
  let m; try { m = malhaDaFicha(f, { explica: false, dedos }); } catch (e) { return [e.message]; }
  const juntas = juntasDaMalha(m, E);
  return [...(dedos ? recusasDaMao(m, { perto: true }) : []), ...POSES_EXTREMAS.flatMap((p) => { const r = medirPostura(m, prep, posturaDosGiros(prep, p.giros), juntas, { cruzamento: false }); return [...abaixoDoPiso(p.id, r.juntas), ...acimaDoEsticao(p.id, r.esticao)]; }),
    ...(clipes ? CLIPES.flatMap((c) => medirNoClipe(m, prep, c, juntas).recusas) : [])];
}
const GRADE = [0.85, 1, 1.15, 1.3].flatMap((mao) => [0.85, 1, 1.12, 1.2, 1.3].filter((polegar) => Math.abs(mao - polegar) <= 0.35).map((polegar) => ({ mao, polegar, antebraco: Math.min(1.1, mao) })));
const comMao = (qual, regioes) => { const f = limpa('pessoa-1', regioes); f.camadas = resolver(f).camadas; f.camadas.estado.mao = structuredClone(MAOS[qual]); return f; };
const SEMENTES = [40000, 40001, 40002, 40003, 40004, 40005, 40006, 40007];

describe('a mão de dedos nas larguras que ninguém desenhou', () => {
  it('na grade de mão e polegar, a viva e a garra não recusam nada que a mão fechada aceite', { timeout: 120000 }, () => {
    for (const regioes of GRADE) {
      expect(recusas(comMao('viva', regioes), { dedos: false }), JSON.stringify(regioes)).toEqual([]);
      for (const qual of ['viva', 'garra']) expect(recusas(comMao(qual, regioes)), `${qual} ${JSON.stringify(regioes)}`).toEqual([]);
    }
  });
  it('num sorteio que a busca não viu, nas poses e nos movimentos, também não', { timeout: 120000 }, () => {
    for (const n of SEMENTES) { const agora = recusas(sorteada(n), { clipes: true }); if (agora.length) expect(recusas(sorteada(n), { dedos: false, clipes: true }), `semente ${n}: ${agora[0]}`).not.toEqual([]); }
  });
  it('acusa a raiz do polegar sem o limite dela', { timeout: 120000 }, () => {
    for (const polegar of [1.2, 1.3]) expect(recusas(semLimite(comMao('viva', { polegar }))).join(), `polegar ${polegar}`).toMatch(/atravessam/);
    expect(SEMENTES.filter((n) => recusas(semLimite(sorteada(n))).length).length).toBeGreaterThan(0);
  });
});
