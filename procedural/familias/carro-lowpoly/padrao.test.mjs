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
   ele passava 3,9 mm na frente e 19,1 atrás; no baixo, 2,5 na frente */
const GRAVADA = {
  base: 'e9ecc99e33640cbf6040e71275ea9fc9fe4eacb0ddd33c6dcf40c27eac94f96a',
  /* regravado em 2026-12-24: a ponta do para-choque de trás encurtou 22 mm, para a tira antes do arco */
  compacto: 'be684f6ffa768ac603921400764926010b311b75edb46ac96935f261b16bfee9',
  grande: 'e9bea3e7f37aca433a706dc8b153617e8b609d67f3da53d2361a5d757c716323',
  baixo: '2bebf88fb4e04d2baedad389e2451fe5a5d911594b93026489679e24ade4f9fe',
  alto: '4ae9e18682aa775bb9fd0d82b38472b56c11226349a9687ce799faf22bbb3660',
};
/* a posição de cada vértice e, por face, os vértices e a parte; o material é da receita, e a família não o traz */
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
      expect(hash(doPerfil)).toBe(GRAVADA[nome]);
      /* defeito plantado: o mesmo perfil com uma opção de antes */
      expect(hash(daFamilia({ perfil: nome, teto: 'tres-faces' }))).not.toBe(GRAVADA[nome]);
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
