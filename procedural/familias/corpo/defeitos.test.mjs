/* defeitos.test.mjs — cada defeito de `defeitos-plantados.json`, plantado numa ficha salva e no corpo reprovado em 2026-12-29, é acusado pela medida que o dado nomeia, em
 * recusa que o corpo sem o defeito não tem; e nenhuma ficha salva é acusada pelas medidas paradas. Os dez primeiros são os da revisão de 2026-12-29.
 * ---
 * defeito: medida que deixa de acusar um defeito já visto, ou que passa a acusar ficha salva
 * escopo: [procedural/familias/corpo/]
 * camada: lento
 * teto: 180
 * origem: a revisão de 2026-12-29 plantou dez defeitos e quatro passavam sem acusação; fatia 10 do plano de corpo por nível, ferramenta 5
 * prova: procedural/familias/corpo/defeitos.test.mjs, casos "acusa: ..."
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lerVersao } from '../../../tools/corpo/comparacao.mjs';
import { lerSalva, nomesSalvos } from '../../../tools/corpo/fichas.mjs';
import { conferirMalha } from './conferencia.js';
import { plantar } from './defeitos.js';
import { ESQUELETO_DO_CORPO as E } from './esqueleto.js';
import { VERSOES, malhaDaFicha } from './ficha.js';
import { recusasDaDivisao, recusasDoPeso, recusasDoSaliente } from './limites.js';
import { juntasSemDivisao, pesoSolto, pontoSaliente } from './medidas-do-osso.js';
import { prepararEsqueleto } from './medidas.js';

const prep = prepararEsqueleto(E); const DEFEITOS = JSON.parse(readFileSync(new URL('./defeitos-plantados.json', import.meta.url), 'utf8'));
const REPROVADO = 'docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/corpo-reprovado/malhas.json.gz#medio';
const teto = { timeout: 120000 };
const conferir = (m) => conferirMalha(m, prep, { perto: true, manga: true });
const CORPOS = [['zumbi-b', () => malhaDaFicha(lerSalva('zumbi-b'), VERSOES.perto)], ['corpo reprovado', () => lerVersao(REPROVADO).malhas.perto]].map(([nome, ler]) => {
  let feito; return [nome, () => (feito ??= ((malha) => ({ malha, antes: new Set(conferir(malha)) }))(ler()))];
});
const paradas = (m) => [...recusasDoPeso(pesoSolto(m, E)), ...recusasDaDivisao(juntasSemDivisao(m, E), { doisLados: true }), ...recusasDoSaliente(pontoSaliente(m, E))];

describe.each(CORPOS)('os defeitos plantados no %s', (_, corpo) => {
  it.each(DEFEITOS.map((d) => [d.nome, d.acusa.medida, d]))('acusa: %s, pela medida: %s', teto, (_nome, _medida, d) => {
    const { malha, antes } = corpo(), copia = structuredClone(malha);
    const novas = conferir(plantar(malha, E, d)).filter((r) => !antes.has(r));
    expect(novas).toEqual(expect.arrayContaining([expect.stringMatching(new RegExp(d.acusa.recusa))]));
    expect(malha).toEqual(copia);
  });
});

describe('os defeitos e os corpos certos', () => {
  it('os dez da revisão de 2026-12-29 estão no dado, cada um com id próprio', () => {
    expect(DEFEITOS.filter((d) => d.origem === 'revisao-2026-12-29')).toHaveLength(10); expect(new Set(DEFEITOS.map((d) => d.id)).size).toBe(DEFEITOS.length);
  });
  it.each(nomesSalvos())('a ficha salva %s, de perto e de longe, não é acusada pelo peso, pela junta nem pelo ponto que salta', teto, (nome) => {
    for (const v of ['perto', 'longe']) expect(paradas(malhaDaFicha(lerSalva(nome), VERSOES[v])), v).toEqual([]);
  });
  it('a junta dura dos dois lados só é cobrada da ficha salva, e o osso sem peso, de qualquer corpo', () => {
    const juntas = [{ osso: 'a', pai: 'b', semPeso: false, soDeUmLado: false }, { osso: 'c', pai: 'b', semPeso: true, soDeUmLado: false }];
    expect(recusasDaDivisao(juntas)).toHaveLength(1); expect(recusasDaDivisao(juntas, { doisLados: true })).toHaveLength(2);
  });
  it('o defeito que o corpo não comporta é recusado com o motivo, em vez de passar sem mudar nada', () => {
    const malha = malhaDaFicha(lerSalva('pessoa-1'), VERSOES.perto);
    expect(() => plantar(malha, E, { id: 'x', operacao: 'torcer' })).toThrow(/a operação 'torcer' não existe/);
    expect(() => plantar(malha, E, { id: 'x', operacao: 'tirar-osso', osso: 'asa' })).toThrow(/não tem o osso 'asa'/);
    expect(() => plantar({ ...malha, aneis: [] }, E, DEFEITOS.find((d) => d.operacao === 'escalar-anel'))).toThrow(/não tem anel/);
  });
});
