/* O lugar numa superfície de resposta conhecida: o cilindro de raio dado responde o raio em qualquer direção, e a folga até o vizinho é a distância entre eles.
 * ---
 * defeito: ponto fora da pele, direção ou altura trocada, folga errada, lugar sem pele respondido com um ponto qualquer
 * escopo: [procedural/humanoide/]
 * camada: rapido
 * teto: 10
 * origem: plano do contrato da pessoa, fatia 1, 2026-12-26
 * prova: procedural/humanoide/lugar.test.mjs, caso "acusa o raio errado"
 * --- */
import { describe, expect, it } from 'vitest';
import { ESQUELETO, lugar, superficie } from './cilindro.prova.mjs';
import { direcoesDoOsso, eixoDoOsso } from './esqueleto.js';
import { perguntarLugar } from './lugar.js';

/* o maior erro da resposta contra o cilindro de raio `r`: a distância ao eixo, a altura e a direção */
function erro(s, r) {
  let pior = 0;
  for (const volta of [-180, -137, -90, -33, 0, 1, 45, 90, 152]) for (const em of [0, 0.21, 0.5, 0.93]) {
    const { ponto: [x, y, z] } = perguntarLugar(s, ESQUELETO, lugar(volta, em));
    const g = volta * Math.PI / 180;
    pior = Math.max(pior, Math.abs(Math.hypot(x, z) - r), Math.abs(y - 1000 * em), Math.hypot(x - r * Math.sin(g), z - r * Math.cos(g)));
  }
  return pior;
}

describe('o lugar', () => {
  it('responde o ponto da pele a menos de meio milímetro num cilindro', () => {
    expect(erro(superficie(), 100)).toBeLessThan(0.5);
  });
  it('acusa o raio errado em 3 mm', () => {
    expect(erro(superficie({ raio: 103 }), 100)).toBeGreaterThan(1);
  });
  it('dá a normal para fora e a folga até o cilindro vizinho', () => {
    const s = superficie({ vizinho: 250 });
    const r = perguntarLugar(s, ESQUELETO, lugar(90));
    expect(r.normal[0]).toBeGreaterThan(0.99);
    expect(r.folga).toBeGreaterThan(49); expect(r.folga).toBeLessThan(51);
    expect(perguntarLugar(s, ESQUELETO, lugar(-90)).folga).toBeNull();
  });
  it('recusa o lugar em que o raio não encontra pele e o nome que a superfície não publica', () => {
    expect(() => perguntarLugar(superficie(), ESQUELETO, lugar(0, 2.5))).toThrow(/camada 'lugar', campo 'em' = 2.5/);
    expect(() => perguntarLugar(superficie(), ESQUELETO, 'punho.E')).toThrow(/não publica/);
  });
  it('vai do pivô ao osso seguinte, e a ponta da cadeia segue o pai', () => {
    expect(eixoDoOsso(ESQUELETO, 'a')).toEqual({ de: [0, 0, 0], ate: [0, 1000, 0] });
    expect(eixoDoOsso(ESQUELETO, 'c').ate).toEqual([500, 1400, 0]);
    expect(direcoesDoOsso(ESQUELETO, 'a')).toMatchObject({ eixo: [0, 1, 0], frente: [0, 0, 1], lado: [1, 0, 0] });
  });
});
