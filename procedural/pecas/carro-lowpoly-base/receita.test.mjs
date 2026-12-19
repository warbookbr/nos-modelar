/* A receita do carro low poly de base: o PLANO passa pela normalização com a família, as VARIANTES são os cinco perfis do contrato
   da família, nem mais nem menos, e cada variante, executada com o registro das famílias, sai sem órfão, com toda face na carroceria
   ou nas rodas, cada parte fechada (toda aresta em duas faces), e a variante base é a receita sem troca e o sólido da família.
 * ---
 * defeito: VARIANTES sem um perfil do contrato ou com perfil que o contrato não tem, PLANO recusado, variante com órfão, face sem
 *   parte ou parte aberta, ou a receita de base diferente do sólido da família
 * escopo: [procedural/pecas/carro-lowpoly-base/receita.js]
 * camada: rapido
 * teto: 10
 * origem: plano 2 do carro low poly, a receita do carro de base pela família, 2026-12-19
 * prova: procedural/pecas/carro-lowpoly-base/receita.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { normalizarPlanoDeModelagem } from '../../../src/autoria/plano-de-modelagem.js';
import { aplicarTrocas, lerVariantes, receitaComTabela } from '../../../modulos/esboco-nucleo/src/variantes.js';
import { criarRegistroDeFamilias } from '../../familias/index.js';
import { CONTRATO_LIDO, carroLowpoly } from '../../familias/carro-lowpoly/index.js';
import * as modulo from './receita.js';

const registroOperacoes = criarRegistroDeFamilias().registroOperacoes;
const receita = modulo.default;

/* Os perfis do contrato que faltam nas variantes e os das variantes que o contrato não tem. */
function perfisForaDoContrato(variantes, perfis) {
  const nas = variantes.map((v) => v.tabela.perfil);
  return { faltam: perfis.filter((p) => !nas.includes(p)).sort(), sobram: nas.filter((p) => !perfis.includes(p)).sort() };
}

/* Arestas de uma parte que não estão em exatamente duas faces dela. */
function arestasAbertas(neutro, parte) {
  const conta = new Map();
  for (const f of neutro.F.values()) {
    if (f.parte !== parte) continue;
    f.vs.forEach((a, i) => {
      const b = f.vs[(i + 1) % f.vs.length];
      const chave = a < b ? `${a}_${b}` : `${b}_${a}`;
      conta.set(chave, (conta.get(chave) ?? 0) + 1);
    });
  }
  return [...conta.values()].filter((n) => n !== 2).length;
}

describe('a receita carro-lowpoly-base', () => {
  it('o PLANO passa pela normalização, com a família de objeto veículo e a família procedural carro-lowpoly', () => {
    const plano = normalizarPlanoDeModelagem(receita.PLANO);
    expect(plano.familia).toBe('veiculo');
    expect(plano.familiaProcedural).toBe('carro-lowpoly');
    expect(plano.partes.map((p) => p.nome)).toEqual(['carroceria', 'rodas']);
  });

  it('as VARIANTES são os cinco perfis do contrato, e a conferência acusa o perfil que falta e o que sobra', () => {
    const perfis = Object.keys(CONTRATO_LIDO.perfis);
    const variantes = lerVariantes(modulo);
    expect(perfisForaDoContrato(variantes, perfis)).toEqual({ faltam: [], sobram: [] });
    /* defeito plantado: sem o alto e com um perfil inventado */
    const plantadas = [...variantes.filter((v) => v.nome !== 'alto'), { nome: 'perua', tabela: { perfil: 'perua' } }];
    expect(perfisForaDoContrato(plantadas, perfis)).toEqual({ faltam: ['alto'], sobram: ['perua'] });
  });

  it('cada variante, com o registro das famílias, sai sem órfão, com toda face numa parte e cada parte fechada', () => {
    for (const v of lerVariantes(modulo)) {
      const copia = receitaComTabela(receita, aplicarTrocas(receita.PARAMS, v.tabela));
      const { neutro } = executarReceita(copia, { registroOperacoes });
      expect(neutro.orfaos ?? [], v.nome).toEqual([]);
      const faces = [...neutro.F.values()];
      expect(faces.filter((f) => f.parte !== 'carroceria' && f.parte !== 'rodas'), v.nome).toEqual([]);
      expect(arestasAbertas(neutro, 'carroceria'), v.nome).toBe(0);
      expect(arestasAbertas(neutro, 'rodas'), v.nome).toBe(0);
    }
  });

  it('a receita sem troca é o sólido de base da família, com o número de triângulos dele', () => {
    const { neutro } = executarReceita(receita, { registroOperacoes });
    const s = carroLowpoly();
    const rodas = Object.values(s.rodas).reduce((soma, r) => soma + r.numeroDeTriangulos, 0);
    expect(neutro.F.size).toBe(s.carroceria.numeroDeTriangulos + rodas);
  });
});
