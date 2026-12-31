/* defeitos-de-longe.test.mjs — os defeitos de `defeitos-plantados.json` na versão de longe: cada um é recusado nos três corpos, por alguma medida, nas poses ou, se nelas
 * nada sai, nos movimentos que não são queda. O que o dado declara em `escapaDeLonge` passa em ao menos um deles, e a declaração sai quando deixar de passar.
 * ---
 * defeito: medida que só acusa na malha de perto, sem que o dado e o relatório o digam
 * escopo: [procedural/familias/corpo/]
 * camada: lento
 * teto: 240
 * origem: a revisão das ferramentas de 2026-12-29 achou dois defeitos que passavam de longe na conferência inteira; fatia 10 do plano de corpo por nível, ferramenta 5
 * prova: procedural/familias/corpo/defeitos-de-longe.test.mjs, casos "de longe: ..."
 * --- */
import { describe, expect, it } from 'vitest';
import { clipesDoCorpo } from '../../../tools/corpo/biblioteca.mjs';
import { lerVersao } from '../../../tools/corpo/comparacao.mjs';
import { lerSalva } from '../../../tools/corpo/fichas.mjs';
import { acabaNoChao, conferirMalha } from './conferencia.js';
import defeitos from './defeitos-plantados.json' with { type: 'json' };
import { plantar } from './defeitos.js';
import { ESQUELETO_DO_CORPO as E } from './esqueleto.js';
import { VERSOES, malhaDaFicha } from './ficha.js';
import { prepararEsqueleto } from './medidas.js';

const prep = prepararEsqueleto(E);
const REPROVADO = 'docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/corpo-reprovado/malhas.json.gz#medio';
const movimentos = clipesDoCorpo().map((r) => r.clipe).filter((c) => !acabaNoChao(prep, c));
const conferir = (m, clipes = []) => conferirMalha(m, prep, { perto: false, manga: true, clipes });
const guardado = (ler) => { let feito; return () => (feito ??= ler()); };
const CORPOS = [() => malhaDaFicha(lerSalva('zumbi-b'), VERSOES.longe), () => malhaDaFicha(lerSalva('pessoa-1'), VERSOES.longe), () => lerVersao(REPROVADO).malhas.longe].map((ler) => {
  const malha = guardado(ler);
  return { malha, nasPoses: guardado(() => new Set(conferir(malha()))), comMovimentos: guardado(() => new Set(conferir(malha(), movimentos))) };
});
/* se o defeito plantado dá recusa que o corpo sem ele não dá */
function acusado({ malha, nasPoses, comMovimentos }, d) {
  const plantada = plantar(malha(), E, d);
  return conferir(plantada).some((r) => !nasPoses().has(r)) || conferir(plantada, movimentos).some((r) => !comMovimentos().has(r));
}

describe('os defeitos plantados na versão de longe', () => {
  it.each(defeitos.filter((d) => !d.escapaDeLonge).map((d) => [d.nome, d]))('de longe: %s é acusado', { timeout: 240000 }, (_, d) => {
    expect(CORPOS.map((c) => acusado(c, d))).toEqual([true, true, true]);
  });
  it.each(defeitos.filter((d) => d.escapaDeLonge).map((d) => [d.nome, d]))('de longe: %s ainda escapa em algum corpo, como o dado declara', { timeout: 240000 }, (_, d) => {
    expect(CORPOS.map((c) => acusado(c, d))).toContain(false);
  });
});
