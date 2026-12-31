/* O corpo sem a boca do braço no mesmo sorteio do ombro: é a régua de ombro-sorteio.test.mjs.
 *
 * ---
 * defeito: uma ficha do sorteio recusada também sem a boca, o que tiraria o sentido de cobrar zero recusas com ela
 * escopo: [procedural/familias/corpo/]
 * camada: lento
 * teto: 120
 * origem: a revisão do ombro novo achou 23 recusas em 360 fichas novas, contra 10 antes, 2026-12-27
 * prova: procedural/familias/corpo/ombro-sem-a-boca.test.mjs, caso "sem a boca, a ficha passa"
 * --- */
import { describe, expect, it } from 'vitest';
import { SORTEIO, recusada, semABoca } from './ombro-sorteio.mjs';

describe('o sorteio do ombro no corpo sem a boca', () => {
  it.each(SORTEIO)('sem a boca, a ficha passa: %s', { timeout: 120000 }, (_, f) => { expect(recusada(f, semABoca())).toBe(false); });
});
