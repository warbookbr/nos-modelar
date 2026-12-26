/* Guarda que o mapa R00 continue descrevendo a fachada procedural real. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { OPS } from '../../procedural/nucleo/entrada.js';
import { mapearMotorProcedural } from './mapear-motor-procedural.mjs';

describe('mapa estático do motor procedural', () => {
  it('expõe a fachada, operações e consumidores que a R00 precisa congelar', () => {
    const mapa = mapearMotorProcedural();
    expect(mapa.formato).toBe('mecanifica.mapa-motor-procedural');
    expect(mapa.operacoes.map(({ nome }) => nome).sort()).toEqual(Object.keys(OPS).sort());
    expect(mapa.exportacoes).toContain('nucleo');
    expect(mapa.exportacoes).toContain('neutroCanonico');
    expect(mapa.dependenciasDiretas).toEqual([
      './animacao.js', './artefatos.js', './expressoes.js', './manifold.js', './memoria-de-execucao.js', './operacoes/abertura-por-contorno.js', './operacoes/atributos.js', './operacoes/booleanas.js', './operacoes/cortar-por-plano.js', './operacoes/divisao-por-contorno.js', './operacoes/edicao-direta.js',
      './operacoes/estruturais.js', './operacoes/friso.js', './operacoes/geradores-avancados.js', './operacoes/limpar-lascas.js', './operacoes/perfis.js',
      './operacoes/primitivas-basicas.js', './operacoes/primitivas-superficie.js', './operacoes/subdivisao.js',
      './operacoes/transformacoes.js', './pedacos-da-divisao.js',
      './planejador/chave-do-prefixo.js', './planejador/impressao-do-neutro.js', './planejador/leitura-declarada.js', './planejador/leitura-do-contexto.js', './planejador/leitura-do-passo.js',
      './registro.js', './selecao-geometrica.js', './uso-operacoes.js', 'earcut',
    ]);
    expect(mapa.consumidores).toContain('src/autoria/executar-receita.js');
  });

  it('não deixa corpo de operação no núcleo após a R03', () => {
    const fonte = readFileSync(new URL('../../procedural/nucleo/nucleo.js', import.meta.url), 'utf8');
    expect(fonte).not.toMatch(/^  [A-Za-z]\w*\(st, a, i\) \{/m);
  });
});
