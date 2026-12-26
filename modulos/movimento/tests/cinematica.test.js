/* cinematica.test.js — a ponta chega ao alvo, a dobra vai para o lado pedido e os ângulos voltam iguais.
 * ---
 * defeito: ponta da cadeia que não chega ao alvo, joelho que dobra para o lado errado, ângulo de junta lido errado
 * escopo: [modulos/movimento/]
 * camada: rapido
 * teto: 12
 * origem: plano de corpo com ossos e movimento, fatia 2, 2026-12-26
 * prova: modulos/movimento/tests/cinematica.test.js, caso "a ponta chega ao alvo e a dobra vai para o lado pedido"
 * --- */
import { describe, expect, it } from 'vitest';
import { angulosDoOsso, cinematicaDireta, giroDosEixos, posturaDeRepouso, prepararEsqueleto, resolverCadeia } from '../src/cinematica.js';
import { compor, distancia, escalar, girar, inverso, menos } from '../src/vetor.js';

const osso = (nome, pai, pivo) => ({ nome, pai, pivo });
const perna = { formato: 'modelar.esqueleto@1', id: 'p', ossos: [osso('b', null, [0, 0.9, 0]), osso('c', 'b', [0, 0.9, 0]), osso('j', 'c', [0, 0.5, 0.01]), osso('p', 'j', [0, 0.08, 0])], cadeias: { x: { ossos: ['c', 'j', 'p'], dobra: [0, 0, 1] } } };
const tres = { ...perna, ossos: [osso('b', null, [0, 0.9, 0]), osso('c', 'b', [0, 0.9, 0]), osso('j', 'c', [0, 0.6, 0.1]), osso('m', 'j', [0, 0.35, -0.12]), osso('p', 'm', [0, 0.05, -0.05])], cadeias: { x: { ossos: ['c', 'j', 'm', 'p'], dobra: [0, 0, 1] } } };

function levar(e, alvo, polo) {
  const prep = prepararEsqueleto(e), c = prep.cadeias.x, r = resolverCadeia(c, menos(alvo, [0, 0.9, 0]), polo);
  const postura = posturaDeRepouso(prep);
  postura.giros[c.indices[0]] = r.primeiro;
  r.meio.forEach((q, i) => { postura.giros[c.indices[i + 1]] = q; });
  return { r, corpo: cinematicaDireta(prep, postura), c };
}

describe('cinemática inversa', () => {
  for (const [nome, e] of [['dois trechos', perna], ['três trechos', tres]]) {
    it(`${nome}: a ponta chega ao alvo e a dobra vai para o lado pedido`, () => {
      for (const alvo of [[0, 0.2, 0.3], [0.1, 0.3, -0.2], [0, 0.15, 0], [-0.2, 0.5, 0.2]]) {
        for (const polo of [[0, 0, 1], [0.6, 0, 0.8]]) {
          const { r, corpo, c } = levar(e, alvo, polo);
          expect(r.falta).toBeLessThan(1e-9);
          expect(distancia(corpo.posicoes[c.indices.at(-1)], alvo)).toBeLessThan(1e-9);
          const reta = menos(alvo, [0, 0.9, 0]), t = escalar(menos(corpo.posicoes[c.indices[1]], [0, 0.9, 0]), reta) / escalar(reta, reta);
          const desvio = menos(corpo.posicoes[c.indices[1]], [0, 0.9 + reta[1] * t, reta[2] * t]);
          expect(escalar(menos(desvio, [reta[0] * t, 0, 0]), polo)).toBeGreaterThan(0);
        }
      }
    });
    it(`${nome}: alvo fora de alcance fica na direção dele e diz quanto faltou`, () => {
      const { r } = levar(e, [0, -1.1, 0], [0, 0, 1]);
      expect(r.falta).toBeGreaterThan(1);
    });
  }
  it('no repouso a solução é o próprio repouso', () => {
    for (const e of [perna, tres]) {
      const { r } = levar(e, e.ossos.at(-1).pivo, [0, 0, 1]);
      for (const q of [r.primeiro, ...r.meio]) expect(Math.abs(q[3])).toBeCloseTo(1, 9);
    }
  });
});

describe('ângulos nos eixos do osso', () => {
  const k = Math.SQRT1_2;
  const casos = {
    ortogonais: { a: [1, 0, 0], b: [0, 0, 1], c: [0, 1, 0] },
    espelhados: { a: [1, 0, 0], b: [0, 0, -1], c: [0, -1, 0] },
    'braço em diagonal': { a: [-1, 0, 0], b: [0, 0, 1], c: [k, -k, 0] },
    'dois eixos': { a: [1, 0, 0], b: [0, 1, 0] },
    'um eixo': { a: [-k, -k, 0] },
  };
  for (const [nome, eixos] of Object.entries(casos)) {
    it(`${nome}: vai e volta`, () => {
      for (const [a, b, c] of [[30, -40, 20], [-70, 10, -35], [100, -20, 5], [0, 0, 0]]) {
        const pedido = Object.fromEntries(Object.keys(eixos).map((n, i) => [n, [a, b, c][i]]));
        const { angulos, fora } = angulosDoOsso({ eixos }, giroDosEixos({ eixos }, pedido));
        for (const n of Object.keys(eixos)) expect(angulos[n]).toBeCloseTo(pedido[n], 6);
        expect(fora).toBeCloseTo(0, 6);
      }
    });
  }
  it('giro fora do único eixo aparece em `fora`', () => {
    const q = compor(giroDosEixos({ eixos: casos['um eixo'] }, { a: 30 }), giroDosEixos({ eixos: { z: [0, 0, 1] } }, { z: 12 }));
    expect(angulosDoOsso({ eixos: casos['um eixo'] }, q).fora).toBeGreaterThan(10);
  });
});

it('girar e inverso desfazem', () => {
  const q = giroDosEixos({ eixos: { a: [0, 1, 0] } }, { a: 50 });
  expect(distancia(girar(inverso(q), girar(q, [1, 2, 3])), [1, 2, 3])).toBeLessThan(1e-12);
});
