/* A cortina, a toalha dobrada e a enrolada, que saem de conta: fechadas, para fora, sem se cruzar, no tamanho e no teto pedidos.
 * ---
 * defeito: pano pendurado ou dobrado com a malha aberta, virada para dentro ou cruzada, fora da medida pedida, com o tecido esticado entre
 *   o alto e a barra, ou acima do teto de triângulos sem recusa
 * escopo: [procedural/familias/tecido/formas.js]
 * camada: rapido
 * teto: 8
 * origem: fatias 3 e 4 do plano de tecido, 2026-12-25
 * prova: procedural/familias/tecido/formas.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { conferirMalha } from './conferir-forma.mjs';
import { chamar } from '../index.js';
import { dobrar, enrolar, pender } from './formas.js';
import { TECIDO } from './index.js';

const CORTINA = { larguraEmCima: 1660, larguraEmbaixo: 1860, alturaDaCortina: 1740, argolas: 8, franzido: 1.18, caimento: 45, alturaDaFaixa: 340, espessura: 8, triangulos: 600 };
const DOBRADA = { larguraDobrada: 250, profundidadeDobrada: 305, alturaDobrada: 74, vezesAoMeio: 2, triangulos: 150 };
const ROLO = { comprimentoDoRolo: 318, diametroDoRolo: 118, voltas: 2, triangulos: 150 };
const caixa = ({ vertices }) => [0, 1, 2].map((e) => [Math.min(...vertices.map((v) => v[e])), Math.max(...vertices.map((v) => v[e]))]);

describe('o pano que sai de conta', () => {
  it('a cortina começa no alto, desce a altura pedida e tem uma linha reta na faixa', () => {
    const r = pender(CORTINA); conferirMalha(r, 600); const [, y] = caixa(r); expect(y).toEqual([-1740, 0]);
    const naFaixa = r.vertices.filter((v) => v[1] < -300 && v[1] > -400); expect(naFaixa.length).toBe(86); expect(Math.max(...naFaixa.map((v) => v[1]))).toBeCloseTo(-340, 1);
    /* em cada argola, no alto, o pano está no varão */
    for (let k = 0; k < 8; k += 1) expect(r.vertices.some((v) => v[1] > -0.5 && Math.abs(v[0] - (-830 + 1660 * k / 7)) < 8 && Math.abs(v[2]) < 8)).toBe(true);
  });

  it('o tecido da cortina tem a mesma largura no alto e na barra, com até 5% de diferença', () => {
    const { vertices } = pender(CORTINA); const K = 43; const fileiras = vertices.length / (2 * K);
    const meio = (j) => Array.from({ length: K }, (_, i) => [0, 2].map((e) => (vertices[j * 2 * K + i][e] + vertices[j * 2 * K + K + i][e]) / 2));
    for (let j = 0; j < fileiras; j += 1) { const L = meio(j); const c = L.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - L[i][0], b[1] - L[i][1]), 0); expect(Math.abs(c / (1.18 * 1860) - 1)).toBeLessThan(0.05); }
  });

  it('a toalha dobrada e o rolo assentam no chão, na medida pedida', () => {
    const d = dobrar(DOBRADA); conferirMalha(d, 150); const [x, y, z] = caixa(d); expect(x).toEqual([-125, 125]); expect(y).toEqual([0, 74]); expect(z[1]).toBeCloseTo(305, 0); expect(z[0]).toBeGreaterThanOrEqual(0); expect(d.medidas.camadas).toBe(4);
    conferirMalha(dobrar({ ...DOBRADA, vezesAoMeio: 1 }), 150);
    const r = enrolar(ROLO); conferirMalha(r, 150); const [rx, ry, rz] = caixa(r); expect(rx).toEqual([-159, 159]); expect(ry[0]).toBe(0); expect(Math.max(ry[1], rz[1])).toBeCloseTo(118, 1); expect(ry[1]).toBeGreaterThan(108); expect(rz[0]).toBe(0);
  });

  it('recusa a forma que não cabe: teto baixo e dobras que se cruzam', () => {
    expect(() => pender({ ...CORTINA, triangulos: 200 })).toThrow(/teto de 200/); expect(() => enrolar({ ...ROLO, triangulos: 100 })).toThrow(/teto de 100/); expect(() => dobrar({ ...DOBRADA, triangulos: 90 })).toThrow(/teto é 90/);
    expect(() => pender({ ...CORTINA, larguraEmCima: 300 })).toThrow(/se atravessam/);
  });

  it('a família recusa antes, pela restrição do modo, e a restrição de um modo não vale no outro', () => {
    const recusa = (p) => { try { chamar(TECIDO, 'pano', p); } catch (e) { return e.restricao; } return null; };
    expect(recusa({ perfil: 'cortina-de-leito', larguraEmCima: 900 })).toBe('cortina-com-espaco-em-cima'); expect(recusa({ perfil: 'toalha-enrolada', voltas: 3 })).toBe('triangulos-do-rolo');
    expect(recusa({ perfil: 'toalha-dobrada' })).toBe(null); expect(recusa({ triangulos: 150 })).toBe('queda-com-350-triangulos');
  });
});
