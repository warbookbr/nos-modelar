/* As 12 pessoas do lote passam nas poses extremas e nos 13 movimentos, como a página diz à pessoa que julga.
 * ---
 * defeito: pessoa do lote que o gerador ou o movimento passou a recusar
 * escopo: [tools/humanoide/, procedural/familias/corpo/, procedural/movimentos/, modulos/movimento/]
 * camada: lento
 * teto: 90
 * origem: plano do contrato da pessoa, fatia 2, 2026-12-26
 * prova: tools/humanoide/lote-medidas.test.mjs, caso "acusa a largura que não passa"
 * --- */
import { describe, expect, it } from 'vitest';
import { comLargura, conferirPessoa, lerSalva } from './corpo-de-hoje.mjs';
import { PESSOAS } from './lote.mjs';

describe('as medidas do lote', () => {
  it.each(PESSOAS.map((p) => [p.nome, p]))('%s passa', (_, p) => {
    expect(conferirPessoa(p.ficha())).toEqual([]);
  }, 60000);
  it('acusa a largura que não passa', () => {
    expect(conferirPessoa(comLargura(lerSalva('pessoa-2'), 1.15)).join(' ')).toContain('pescoço');
  }, 60000);
});
