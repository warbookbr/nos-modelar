/* O ombro num sorteio fixo de fichas e nos cantos de ombro e peito, contra o corpo sem a boca.
 *
 * ---
 * defeito: a boca do braço recusa, em repouso ou em movimento, uma ficha que sem ela gerava
 * escopo: [procedural/familias/corpo/]
 * camada: lento
 * teto: 120
 * origem: a revisão do ombro novo achou 23 recusas em 360 fichas novas, contra 10 antes, 2026-12-27
 * prova: procedural/familias/corpo/ombro-sorteio.test.mjs, caso "acusa a boca posta em toda ficha"
 * --- */
import { describe, expect, it } from 'vitest';
import { corpoDeBase } from './corpo-de-base.js';
import { CANTOS, SORTEIO, recusada } from './ombro-sorteio.mjs';

/* cada ficha é um caso, para o limite de tempo valer por ficha e não pela soma delas; nenhuma pode ser recusada, que é o que dá o corpo sem a boca */
describe('o ombro num sorteio que a busca não viu', () => {
  it.each(SORTEIO)('não recusa a ficha que sem a boca passa: %s', { timeout: 120000 }, (_, f) => { expect(recusada(f)).toBe(false); });
  it('acusa a boca posta em toda ficha', { timeout: 120000 }, () => {
    for (const [nome, f] of CANTOS) expect(recusada(f, corpoDeBase()), nome).toBe(true);
  });
});
