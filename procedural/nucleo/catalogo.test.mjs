/* catálogo-capacidades.test.mjs — R05: descoberta deriva do registro, sem tabela paralela. */
import { describe, expect, it } from 'vitest';
import Ajv2020 from 'ajv/dist/2020.js';
import { OPS, REGISTRO_OPERACOES, nucleo } from './entrada.js';
import { buscarCapacidades, catalogoDeCapacidades, explicarCapacidade } from './catalogo.js';
import { sha256Hex } from './sha256.js';

describe('catálogo de capacidades — R05', () => {
  const catalogo = catalogoDeCapacidades(REGISTRO_OPERACOES);

  it('deriva as 37 operações do registro, em ordem e com assinatura reproduzível', () => {
    expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(catalogo.operacoes.map(({ nome }) => nome).sort()).toEqual(Object.keys(OPS).sort());
    expect(catalogo.assinatura).toBe(REGISTRO_OPERACOES.assinatura);
    expect(catalogo.assinatura).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(catalogoDeCapacidades(REGISTRO_OPERACOES)).toEqual(catalogo);
  });

  it('publica contrato de uso e exemplo válido para cada operação sem inflar a descoberta', () => {
    const ajv = new Ajv2020({ strict: false });
    for (const registrada of REGISTRO_OPERACOES.listar()) {
      expect(catalogo.operacoes.find(({ id }) => id === registrada.id)?.uso).toMatchObject({
        intencao: expect.any(String), schema: registrada.uso.schemaArgumentos.$id,
      });
      const validar = ajv.compile(registrada.uso.schemaArgumentos);
      const argumentos = registrada.uso.exemplo.PASSOS.find(([nome]) => nome === registrada.nome)?.[1];
      expect(validar(argumentos), `${registrada.nome}: ${JSON.stringify(validar.errors)}`).toBe(true);
      const exemplo = registrada.uso.exemplo;
      expect(nucleo(exemplo.PASSOS, exemplo.PARAMS, exemplo.TOPO, exemplo.MATERIAIS, exemplo.ESQUELETO, exemplo.ALIASES).orfaos).toEqual([]);
    }
    /* O teto mede crescimento, não um número redondo. Medido em 2026-09-29:
       36 operações somam 32 574 bytes, e cada operação nova custa ~1 050 bytes,
       porque o formato @1 do catálogo a repete inteira em `modulos[].operacoes`
       e em `operacoes` (a maior, arredondarCostura, tem 523 bytes em cada
       lista). Tirar a repetição seria um formato @2, com os consumidores do
       MCP junto; fica registrado como atrito, e o teto deixa folga para quatro
       operações do tamanho da maior: 32 574 + 4 × 1 100 ≈ 37 000. Em 2026-11-05 a
       aberturaPorContorno levou o catálogo a 37 358 bytes, e o teto passou a
       38 000, de novo com folga para uma operação do tamanho da maior. Em
       2026-11-11 a limparLascas (569 bytes por lista, a ficha já enxuta) levou
       o catálogo a 38 498 bytes, e o teto passou a 39 000. Em 2026-11-12 a
       aparar (1 098 bytes, com o exemplo da calota) levou o catálogo a 39 596 bytes,
       e o teto passou a 40 000. Em 2026-11-19 a divisaoPorContorno (1 258 bytes, com
       o exemplo da chapa) levou o catálogo a 40 854 bytes, e o teto passou a 41 500. Em 2026-12-17 a cortarPorPlano, com o
       exemplo do cubo, levou o catálogo a 42 008 bytes, e o teto passou a 42 500. */
    expect(Buffer.byteLength(JSON.stringify(catalogo))).toBeLessThan(42_500);
  });

  it('busca por efeito, artefato e identidade sem executar receita', () => {
    expect(buscarCapacidades(catalogo, { efeito: 'publica-porta' }).operacoes).toMatchObject([{
      nome: 'publicarPorta', uso: { schema: 'mecanifica.argumentos.publicarPorta@1', obrigatorios: ['de'] },
    }]);
    expect(buscarCapacidades(catalogo, { produz: 'mecanifica.parte@1' }).operacoes.map(({ nome }) => nome)).toEqual(['parte']);
    expect(buscarCapacidades(catalogo, { identidade: 'cria-por-passo' }).total).toBe(12);
  });

  it('explica ausência com candidatas e não inventa capacidade', () => {
    expect(explicarCapacidade(catalogo, 'cubo')).toMatchObject({ encontrada: true, operacao: { id: 'mecanifica.operacao.cubo' } });
    expect(explicarCapacidade(catalogo, 'cubo', { registro: REGISTRO_OPERACOES })).toMatchObject({
      encontrada: true,
      operacao: { uso: { formato: 'mecanifica.uso-operacao@1', schemaArgumentos: { $id: 'mecanifica.argumentos.cubo@1' }, exemplo: { formato: 'mecanifica.exemplo-operacao@1' } } },
    });
    expect(explicarCapacidade(catalogo, 'colisao-global')).toMatchObject({ encontrada: false, diagnostico: 'capacidade não registrada', candidatas: [] });
  });

  it('busca também por intenção e pagina de modo estável sob orçamento explícito', () => {
    expect(buscarCapacidades(catalogo, { texto: 'revolucionar' }).operacoes.map(({ nome }) => nome)).toContain('lathe');
    const primeira = buscarCapacidades(catalogo, { limite: 3 });
    const segunda = buscarCapacidades(catalogo, { limite: 3, cursor: primeira.proximoCursor });
    expect(primeira).toMatchObject({ total: 44, retornadas: 3, truncado: true, omitidas: 41 });
    expect(segunda.operacoes.map(({ id }) => id)).not.toEqual(expect.arrayContaining(primeira.operacoes.map(({ id }) => id)));
  });
});
