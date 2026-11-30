/* executar-receita.test.mjs — a execução lê cada envelope da receita uma vez por chamada.
 *
 * A receita do acervo escreve `get PASSOS() { return gerarPassos(this.PARAMS); }`, e cada leitura gera os passos de novo: na lataria do
 * carro com 331 passos, de 12 a 22 s por leitura. A validação lia `PASSOS` e a preparação o lia outra vez, e a execução pagava duas
 * gerações (análise do custo das rodadas do carro, 2026-11-30). */
import { describe, expect, it } from 'vitest';
import { entradaDaReceita, executarReceita, validarReceita } from './executar-receita.js';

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
