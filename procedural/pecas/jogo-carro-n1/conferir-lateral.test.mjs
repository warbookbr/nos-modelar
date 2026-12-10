/* Testes de `rascunho-jogo/contornos-da-prancha.mjs` (item 1) e `rascunho-jogo/conferir-lateral.mjs` (item 2) numa lateral sintética pequena. */
import { describe, it, expect } from 'vitest';
import { contornosDaPrancha, anelDaSilhueta } from '../../../rascunho-jogo/contornos-da-prancha.mjs';
import { conferirLateral } from '../../../rascunho-jogo/conferir-lateral.mjs';

/* uma caixa de 1000 (z) por 400 (y) com o canto de cima direito em filete de raio 50, um arco de roda e um vidro */
const ESPEC = {
  envelope: { comprimento: 1000 },
  camadas: [
    { nome: 'silhueta', vista: 'lateral', classe: 'carater', contorno: true, tipo: 'filete', fechado: true, pts: [[-500, 0], [-500, 400, 50], [500, 400, 50], [500, 0]] },
    { nome: 'vidroTeste', vista: 'lateral', classe: 'vidro', tipo: 'poli', fechado: true, pts: [[-300, 250], [-300, 350], [300, 350], [300, 250]] },
  ],
};

/** Uma parede em x = 100 vista de +x, em células de 10 mm: a caixa [-500,500] x [0,400], com o vidro como parte à parte. */
function parede({ dy = 0, dz = 0 } = {}) {
  const tris = [];
  const quad = (z0, z1, y0, y1, x, parte) => {
    tris.push({ parte, p: [[x, y0, z0], [x, y0, z1], [x, y1, z1]] }, { parte, p: [[x, y0, z0], [x, y1, z1], [x, y1, z0]] });
  };
  for (let z = -500; z < 500; z += 10) {
    for (let y = 0; y < 400; y += 10) {
      const vidro = z >= -300 && z < 300 && y >= 250 && y < 350;
      quad(z + dz, z + dz + 10, y + dy, y + dy + 10, vidro ? 120 : 100, vidro ? 'vidroTeste' : 'corpo');
    }
  }
  return tris;
}

describe('contornosDaPrancha', () => {
  it('resolve o filete e devolve a camada em mm', () => {
    const m = contornosDaPrancha(ESPEC);
    const c = m.get('silhueta');
    expect(c.fechado).toBe(true);
    expect(c.pts.length).toBeGreaterThan(4);
    expect(Math.max(...c.pts.map((p) => p[1]))).toBeCloseTo(400, 6);
    /* o canto de cima direito foi arredondado: nenhum ponto chega em [500, 400] */
    expect(c.pts.some((p) => Math.hypot(p[0] - 500, p[1] - 400) < 1)).toBe(false);
  });
  it('aplica escala e deslocamento', () => {
    const m = contornosDaPrancha(ESPEC, { escala: 2, deslocamento: [10, 5] });
    const ys = m.get('vidroTeste').pts.map((p) => p[1]);
    expect(Math.min(...ys)).toBeCloseTo(505, 6);
    expect(Math.max(...ys)).toBeCloseTo(705, 6);
  });
  it('o anel da silhueta fecha', () => {
    const anel = anelDaSilhueta(contornosDaPrancha(ESPEC), { semArcos: true });
    expect(anel.length).toBeGreaterThan(4);
  });
});

describe('conferirLateral', () => {
  it('passa quando a malha acompanha a prancha', () => {
    const r = conferirLateral({ tris: parede(), espec: ESPEC, celula: 5 });
    expect(r.falhas).toEqual([]);
    expect(r.bordas.find((b) => b.nome === 'vidroTeste').max).toBeLessThan(15);
  });
  it('reprova um defeito plantado: a malha 40 mm abaixo da prancha', () => {
    const r = conferirLateral({ tris: parede({ dy: -40 }), espec: ESPEC, celula: 5 });
    expect(r.falhas.length).toBeGreaterThan(0);
    expect(r.falhas.some((f) => /silhueta topo/.test(f))).toBe(true);
    expect(r.falhas.some((f) => /vidroTeste/.test(f))).toBe(true);
  });
  it('mede longe dos pontos que a prancha fixa: o desvio sobe com o defeito em z', () => {
    const r = conferirLateral({ tris: parede({ dz: 40 }), espec: ESPEC, celula: 5 });
    expect(r.bordas.find((b) => b.nome === 'vidroTeste').max).toBeGreaterThan(30);
  });
});
