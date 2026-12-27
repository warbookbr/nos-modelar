/* As ferramentas gerais de pintar uma imagem: preencher triângulos, sangrar a borda, mancha e mistura, certas e com defeito plantado.
 * ---
 * defeito: pixel fora do triângulo pintado ou de dentro esquecido, borda sem sangria que escurece ao reduzir, mancha que muda de uma geração para outra, gerador registrado duas vezes
 * escopo: [modulos/textura/]
 * camada: rapido
 * teto: 6
 * origem: plano dos humanoides com variações, fatia 4, 2026-12-26
 * prova: modulos/textura/tests/pintura.test.js, casos "acusa" e "recusa"
 * --- */
import { describe, expect, it } from 'vitest';
import { cobertura, corDeHex, manchaEm, misturarCor, preencher, registrarGerador, sangrar } from '../src/index.js';

const L = 16;
/* quantos pixels de fora encostam na forma e ficaram sem a cor dela */
const semSangria = (cor, cheio) => { let n = 0; for (let y = 0; y < L; y += 1) for (let x = 0; x < L; x += 1) { const k = y * L + x; if (!cheio[k] && cor[3 * k] !== 200) n += 1; } return n; };

describe('preencher e sangrar', () => {
  it('cada pixel do triângulo tem dono e pesos que somam um, e os de fora não têm', () => {
    const { dono, pesos, dentro } = preencher(L, L, [[[2, 2], [14, 2], [2, 14]]]);
    expect(dono[5 * L + 5]).toBe(0); expect(dentro[5 * L + 5]).toBe(1); expect(dono[15 * L + 15]).toBe(-1); expect(pesos[3 * (5 * L + 5)] + pesos[3 * (5 * L + 5) + 1] + pesos[3 * (5 * L + 5) + 2]).toBeCloseTo(1, 9);
    expect([...dentro].filter(Boolean).length).toBeGreaterThan(60); expect([...dentro].filter(Boolean).length).toBeLessThan(90);
  });
  it('a sangria leva a cor da borda a todo pixel vazio, e acusa a imagem sem ela', () => {
    const cor = new Uint8Array(3 * L * L), cheio = new Uint8Array(L * L);
    for (let y = 5; y < 11; y += 1) for (let x = 5; x < 11; x += 1) { cheio[y * L + x] = 1; cor.set([200, 100, 50], 3 * (y * L + x)); }
    expect(semSangria(cor, cheio)).toBe(L * L - 36);
    const copia = Uint8Array.from(cheio); sangrar({ largura: L, altura: L, cor, cheio: copia }); expect(semSangria(cor, cheio)).toBe(0);
  });
});

describe('mancha e cor', () => {
  it('a mancha é a mesma no mesmo ponto, fica entre 0 e 1 e muda com a semente', () => {
    const pontos = Array.from({ length: 200 }, (_, i) => [i * 7 - 500, i * 3, -i]);
    const um = pontos.map((p) => manchaEm(p, 40, 1)); expect(pontos.map((p) => manchaEm(p, 40, 1))).toEqual(um); expect(Math.min(...um)).toBeGreaterThanOrEqual(0); expect(Math.max(...um)).toBeLessThanOrEqual(1); expect(pontos.map((p) => manchaEm(p, 40, 2))).not.toEqual(um);
  });
  it('a cobertura vale 1 dentro, 0 fora e meio na beira, e a mistura anda de uma cor à outra', () => {
    expect([cobertura(-5, 1), cobertura(0, 1), cobertura(5, 1)]).toEqual([1, 0.5, 0]); expect(misturarCor(corDeHex('#000000'), corDeHex('#ff8040'), 0.5)).toEqual([127.5, 64, 32]);
  });
  it('recusa registrar um gerador que já existe', () => { expect(() => registrarGerador('xadrez', {}, () => null)).toThrow(/xadrez/); });
});
