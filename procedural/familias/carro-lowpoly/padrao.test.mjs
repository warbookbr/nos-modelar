/* O padrão da família é o carro que a pessoa aprovou: a chamada só com o perfil dá, vértice a vértice e face a face, a geometria da
   variante de mesmo nome da receita do carro de base, e as duas são a geometria gravada antes de o padrão mudar.
 * ---
 * defeito: padrão da família diferente da TABELA do carro de base, perfil cuja chamada sem opção não é o carro que a pessoa viu, ou
 *   opção de antes que deixou de se construir por nome
 * escopo: [procedural/familias/carro-lowpoly/familia.json, procedural/pecas/carro-lowpoly-base/receita.js]
 * camada: rapido
 * teto: 12
 * origem: o padrão do gerador de carro, 2026-12-22
 * prova: procedural/familias/carro-lowpoly/padrao.test.mjs
 * --- */
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { aplicarTrocas, receitaComTabela } from '../../../modulos/esboco-nucleo/src/variantes.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { expandirChamadasDeComposicao } from '../../nucleo/composicoes.js';
import receitaDoCarro, { TABELA, VARIANTES } from '../../pecas/carro-lowpoly-base/receita.js';
import { chamar, criarRegistroDeFamilias } from '../index.js';
import { CARRO_LOWPOLY, CONTRATO_LIDO, carroLowpoly } from './index.js';
import { OPCOES_DE_ANTES } from './opcoes-de-antes.js';

/* a geometria das 5 VARIANTES gravada em 2302af9eb, antes da mudança do padrão: o sha256 de `geometria`.
   compacto e baixo foram regravados em 2026-12-23, quando o chanfro da planta deixou de passar da face da luz no canto reto: no compacto,
   ele passava 3,9 mm na frente e 19,1 atrás; no baixo, 2,5 na frente. Regravados em 2026-12-24, sobre o código de 4392ee635, sem as faces
   da roda, que a pessoa trocou: tudo o mais segue como ela viu */
const GRAVADA = {
  base: 'b0db02c0333cdc8f771b6aa1bd12114c8c1569c76a5423567cfc1b9ee496ebc3',
  /* regravado em 2026-12-24: a ponta do para-choque de trás encurtou 22 mm, para a tira antes do arco */
  compacto: '39fd06da85ddac2276ab7036d211fa73d62286de35a1bb4e1f308ddea80820fd',
  grande: '1b10fee4842ca61eda10903242177e57547a6dd0d6a72d5383ab7310bba50937',
  baixo: '92b6ae677102c60131836e4ffe649f8bea5fa02cdfb17e042022a6620d137716',
  alto: '2c0733ef0f4c7aba8baa05ba7f82fd30786f58b1baa26af51a134b7f5cc8580e',
};
/* a posição de cada vértice e, por face, os vértices e a parte; o material é da receita, e a família não o traz */
/* as faces fora da roda, na ordem, pela posição dos vértices e a parte (`calotas` era a peça da roda de antes) */
const semARoda = ({ V, F }) => {
  const pontos = new Map(V.map(([id, ...ponto]) => [id, ponto]));
  return F.filter(([, , parte]) => !['rodas', 'calotas'].includes(parte)).map(([, vs, parte]) => [parte, vs.map((v) => pontos.get(v))]);
};
const geometria = ({ V, F }) => ({
  V: [...V.entries()].sort((a, b) => a[0] - b[0]).map(([id, p]) => [id, ...p]),
  F: [...F.values()].sort((a, b) => a.id - b.id).map((f) => [f.id, f.vs, f.parte ?? null]),
});
const hash = (g) => createHash('sha256').update(JSON.stringify(g)).digest('hex');
const registro = criarRegistroDeFamilias();
const daFamilia = (parametros) => geometria(executarReceita({
  meta: { nome: 'carro' }, PASSOS: expandirChamadasDeComposicao(registro.registroComposicoes, [chamar(CARRO_LOWPOLY, 'carro', parametros)]).passos,
}).neutro);

describe('o padrão da família carro-lowpoly', () => {
  it('cobre os cinco perfis do sedã, com cada opção igual à da TABELA do carro de base', () => {
    /* o hatch não é variante do carro de base, e a prova dele está em hatch.test.mjs */
    const doSeda = Object.entries(CONTRATO_LIDO.perfis).filter(([, p]) => (p.parametros.perfilDaTraseira ?? 'tres-volumes') === 'tres-volumes').map(([nome]) => nome);
    expect(doSeda).toHaveLength(5);
    expect(Object.keys(GRAVADA).sort()).toEqual(doSeda);
    expect(VARIANTES.map((v) => v.nome).sort()).toEqual(doSeda);
    const { perfil: _perfil, ...escolhas } = TABELA;
    for (const [nome, opcao] of Object.entries(escolhas)) expect(CONTRATO_LIDO.parametros[nome].padrao, nome).toBe(opcao);
  });

  for (const { nome, tabela } of VARIANTES) {
    it(`só com o perfil ${nome}, dá a geometria da variante que a pessoa viu`, () => {
      const daVariante = geometria(executarReceita(receitaComTabela(receitaDoCarro, aplicarTrocas(receitaDoCarro.PARAMS, tabela))).neutro);
      const doPerfil = daFamilia({ perfil: nome });
      expect(doPerfil).toEqual(daVariante);
      expect(hash(semARoda(doPerfil))).toBe(GRAVADA[nome]);
      /* defeito plantado: o mesmo perfil com uma opção de antes */
      expect(hash(semARoda(daFamilia({ perfil: nome, teto: 'tres-faces' })))).not.toBe(GRAVADA[nome]);
    });
  }

  it('cada opção de antes se constrói por nome, sozinha, e muda o carro', () => {
    const padrao = carroLowpoly().impressao;
    for (const [nome, opcao] of Object.entries(OPCOES_DE_ANTES)) {
      const s = carroLowpoly({ [nome]: opcao });
      expect(s.carroceria.fechado, nome).toBe(true);
      expect(s.impressao, nome).not.toBe(padrao);
    }
  });
});
