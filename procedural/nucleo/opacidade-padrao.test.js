/* opacidade-padrao.test.js — o adaptador da Oficina e o normalizador do material dão a mesma opacidade ao material transparente. */
import { describe, expect, it } from 'vitest';
import { adaptarV3 } from './entrada.js';
import { OPACIDADE_TRANSPARENTE_PADRAO } from './adaptador.js';
import { normalizarMaterial } from '../../src/autoria/material-da-receita.js';

const ctx = { tex: { texCanvas: (w, h) => ({ width: w, height: h }) }, m4: { ident: () => new Float32Array(16) } };
const lote = (material) => {
  const V = new Map([[1, [0, 0, 0]], [2, [0, 0, 1]], [3, [1, 0, 1]], [4, [1, 0, 0]]]);
  const F = new Map([[1, { id: 1, vs: [1, 2, 3, 4], parte: 'p', material: 'm' }]]);
  return adaptarV3({ V, F }, ctx, { m: material }).lotes[0];
};

describe('opacidade padrão do material transparente', () => {
  it('sem opacidade declarada, o adaptador e o normalizador dão o mesmo valor (0,58)', () => {
    const decl = { mistura: 'transparente' };
    expect(lote(decl).opacidade).toBe(normalizarMaterial('m', decl).opacidade);
    expect(lote(decl).opacidade).toBe(0.58);
    expect(OPACIDADE_TRANSPARENTE_PADRAO).toBe(0.58);
  });
  it('com opacidade declarada, os dois respeitam o valor; o opaco não ganha opacidade no lote', () => {
    const decl = { mistura: 'transparente', opacidade: 0.2 };
    expect(lote(decl).opacidade).toBe(0.2);
    expect(normalizarMaterial('m', decl).opacidade).toBe(0.2);
    expect(lote({ mistura: 'opaco' }).opacidade).toBeUndefined();
    expect(normalizarMaterial('m', {}).opacidade).toBe(1);
  });
});
