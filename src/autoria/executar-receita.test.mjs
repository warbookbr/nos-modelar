/* executar-receita.test.mjs — a execução lê cada envelope da receita uma vez por chamada, e o registro da receita traz as operações
 * das famílias.
 *
 * A receita do acervo escreve `get PASSOS() { return gerarPassos(this.PARAMS); }`, e cada leitura gera os passos de novo: na lataria do
 * carro com 331 passos, de 12 a 22 s por leitura. A validação lia `PASSOS` e a preparação o lia outra vez, e a execução pagava duas
 * gerações (análise do custo das rodadas do carro, 2026-11-30).
 *
 * A família `carro-lowpoly` foi aprovada com a operação própria `carroLowpoly` só no registro das famílias, e a peça que a chamava
 * falhava na bancada e na `guarda:acervo` com "operação desconhecida" (2026-12-19): toda família com extensão roda aqui pelo
 * registro da receita, sem `registroOperacoes`.
 * ---
 * defeito: a execução lê PASSOS ou CHAMADAS_COMPOSICOES mais de uma vez, ou uma família com operação própria não executa pelo
 *   registro da receita que a bancada, as variantes, o descrever e a guarda do acervo usam
 * escopo: [src/autoria/executar-receita.js, procedural/familias/index.js]
 * camada: rapido
 * teto: 10
 * origem: plano 2 do carro low poly, a operação da família fora do registro da receita, 2026-12-19
 * prova: src/autoria/executar-receita.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { REGISTRO_OPERACOES, criarRegistroComExtensoes } from '../../procedural/nucleo/entrada.js';
import { MANIFESTO as MANIFESTO_BARRAS } from '../../procedural/extensoes/estrutura-de-barras/manifesto.js';
import { implementar as implementarBarras } from '../../procedural/extensoes/estrutura-de-barras/implementacao.js';
import { MANIFESTO as MANIFESTO_CASCA } from '../../procedural/extensoes/casca/manifesto.js';
import { implementar as implementarCasca } from '../../procedural/extensoes/casca/implementacao.js';
import { FAMILIAS, chamar, criarRegistroDeFamilias, extensoesTrazidasPelasFamilias } from '../../procedural/familias/index.js';
import { expandirChamadasDeComposicao } from '../../procedural/nucleo/composicoes.js';
import { REGISTRO_DA_RECEITA, entradaDaReceita, executarReceita, validarReceita } from './executar-receita.js';

function receitaContada() {
  const leituras = { passos: 0, chamadas: 0 };
  const receita = {
    PARAMS: { lado: 0.1 },
    get PASSOS() {
      leituras.passos += 1;
      return [
        ['cubo', { origemId: 1, larg: this.PARAMS.lado, alt: this.PARAMS.lado, prof: this.PARAMS.lado }],
        ['parte', { nome: 'bloco', sel: { origem: { op: 'cubo', id: 1 } } }],
      ];
    },
    get CHAMADAS_COMPOSICOES() { leituras.chamadas += 1; return undefined; },
  };
  return { receita, leituras };
}

describe('executar-receita: cada envelope lido uma vez', () => {
  it('a execução lê PASSOS e CHAMADAS_COMPOSICOES uma vez cada, e a entrada também', () => {
    const { receita, leituras } = receitaContada();
    const { entrada, neutro } = executarReceita(receita);
    expect(leituras).toEqual({ passos: 1, chamadas: 1 });
    expect(entrada.PASSOS).toHaveLength(2);
    expect(neutro.F.size ?? Object.keys(neutro.F).length).toBeGreaterThan(0);
    entradaDaReceita(receita);
    expect(leituras).toEqual({ passos: 2, chamadas: 2 });
  });

  it('a validação continua recusando a receita sem envelope e a que traz os dois', () => {
    expect(() => validarReceita({})).toThrow(/exatamente um envelope/);
    expect(() => validarReceita({ PASSOS: [], CHAMADAS_COMPOSICOES: [] })).toThrow(/exatamente um envelope/);
    expect(() => validarReceita([])).toThrow(/objeto já carregado/);
    expect(() => executarReceita({ get PASSOS() { return null; } })).toThrow(/exatamente um envelope/);
    expect(() => validarReceita({ PASSOS: [] })).not.toThrow();
  });
});

describe('executar-receita: as operações das famílias no registro da receita', () => {
  const comExtensao = FAMILIAS.filter((familia) => familia.extensoes?.length);
  const { registroComposicoes } = criarRegistroDeFamilias();
  /* a chamada que usa a operação da família: a padrão ou, quando ela não a usa (a `cadeira` só a chama com almofada), a do primeiro perfil que usa */
  const usaAOperacao = (familia, argumentos) => {
    const id = chamar(familia, 'corpo', argumentos).composicao, nomes = familia.extensoes.map((e) => e.manifesto.operacao.nome);
    return familia.composicoes.find((c) => c.id === id).nos.some((no) => nomes.includes(no.operacao));
  };
  const argumentosDa = (familia) => [{}, ...Object.keys(familia.contrato.perfis).map((perfil) => ({ perfil }))].find((a) => usaAOperacao(familia, a));
  const receitaDa = (familia) => ({
    get CHAMADAS_COMPOSICOES() { return [chamar(familia, 'corpo', argumentosDa(familia))]; },
    PARAMS: {}, TOPO: {}, ALIASES: [], MATERIAIS: {},
  });

  it('há família com operação própria, e cada operação dela resolve no registro da receita', () => {
    expect(comExtensao.map((f) => f.contrato.id)).toContain('carro-lowpoly');
    for (const familia of comExtensao) {
      for (const { manifesto } of familia.extensoes) expect(REGISTRO_DA_RECEITA.resolver(manifesto.operacao.nome), manifesto.operacao.nome).toBeTruthy();
    }
    expect(extensoesTrazidasPelasFamilias().map((e) => e.manifesto.operacao.nome)).toEqual(comExtensao.flatMap((f) => f.extensoes.map((e) => e.manifesto.operacao.nome)));
  });

  it('toda família com extensão executa pelo registro da receita, sem órfão e com face, e o registro sem elas recusa', () => {
    for (const familia of comExtensao) {
      const receita = receitaDa(familia), { passos } = expandirChamadasDeComposicao(registroComposicoes, receita.CHAMADAS_COMPOSICOES);
      receita.MATERIAIS = Object.fromEntries(passos.filter(([op, a]) => op === 'material' && a?.usa).map(([, a]) => [a.usa, { cor: '#888888' }]));
      const { neutro } = executarReceita(receita, { registroComposicoes });
      expect(neutro.orfaos ?? [], familia.contrato.id).toEqual([]);
      expect(neutro.F.size, familia.contrato.id).toBeGreaterThan(0);
    }
    /* defeito plantado: o registro da receita como era, só com o núcleo, a estrutura de barras e a casca */
    const semAsFamilias = criarRegistroComExtensoes({
      registroBase: REGISTRO_OPERACOES,
      extensoes: [{ manifesto: MANIFESTO_BARRAS, implementacao: implementarBarras }, { manifesto: MANIFESTO_CASCA, implementacao: implementarCasca }],
    });
    for (const familia of comExtensao) {
      const inteira = executarReceita(receitaDa(familia), { registroComposicoes }).neutro;
      const { neutro } = executarReceita(receitaDa(familia), { registroComposicoes, registroOperacoes: semAsFamilias });
      /* some a forma toda ou, na família em que a operação faz só uma peça, essa peça */
      if (familia.contrato.id === 'cadeira') expect(neutro.F.size, familia.contrato.id).toBeLessThan(inteira.F.size);
      else expect(neutro.F.size, familia.contrato.id).toBe(0);
      expect((neutro.orfaos ?? []).map((o) => o.motivo).join('\n'), familia.contrato.id).toMatch(/operação desconhecida/);
    }
  });
});
