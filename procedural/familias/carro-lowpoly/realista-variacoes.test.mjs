/* O que quebrava nas variações dos sedãs realistas e se mede sem fazer o carro: só o campo, os contornos, a disposição da cabine e uma peça de cada vez.
 * ---
 * defeito: cabine que sai pela traseira de tampa curta, para-lama que afunda a linha do ombro, linha da porta sobre a ponta da janela, apoio de braço curto que se vara, tamanho em que
 *   ninguém cabe aceito calado, ou face que o corte tirou da chapa e ficou
 * escopo: [procedural/familias/carro-lowpoly/realista-campo.js, procedural/familias/carro-lowpoly/realista-contornos.js, procedural/familias/carro-lowpoly/realista-interior.js, procedural/familias/carro-lowpoly/realista-pedido.js, procedural/familias/carro-lowpoly/realista-malha.js]
 * camada: rapido
 * teto: 24
 * origem: em 2026-12-30, de 40 variações de cada sedã, 24 a 37 tinham algum achado, e só os tamanhos aceitos eram conferidos
 * prova: procedural/familias/carro-lowpoly/realista-variacoes.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { afundamento } from './conferencia-do-realista.js';
import { esqueletoDaFamilia } from './contornos.js';
import { parametrosDoCarro } from './index.js';
import { campoDoCarro, noCaminho } from './realista-campo.js';
import { contornosDoLado, cortesNaAltura, folgaDaPonta } from './realista-contornos.js';
import { foraDaFaixa, forroDaPorta, medidasDoInterior } from './realista-interior.js';
import { encostarNaChapa, piorFace } from './realista-malha.js';
import { eixosDasPortas } from './realista-portas.js';
import { quemNaoCabe } from './realista-pedido.js';
import { caixa, naOficina } from './realista-solidos.js';
import { vizinho } from './vizinhos-do-realista.mjs';

const SEDAS = ['base', 'compacto', 'alto', 'baixo', 'grande'];
/* entre estes está pelo menos um carro que o código antigo reprovava em cada medida; cinco por perfil mantêm o arquivo rápido */
const NUMEROS = [2, 8, 12, 22, 23];
const carroDe = (parametros) => { const E = esqueletoDaFamilia(parametros); return { E, C: campoDoCarro(E) }; };
const realista = (t) => parametrosDoCarro({ detalhe: 'realista', construcao: 'interior', ...t });
/* os vizinhos de um perfil que têm o defeito, com o tamanho dele */
const feitos = new Map();
const vizinhoFeito = (perfil, n) => { const chave = `${perfil} ${n}`; if (!feitos.has(chave)) feitos.set(chave, carroDe(vizinho(perfil, n))); return feitos.get(chave); };
const comDefeito = (perfil, mede) => NUMEROS.flatMap((n) => { const v = mede(vizinhoFeito(perfil, n)); return v ? [[n, v]] : []; });

/** Até onde a cabine sai do corpo, em mm, atrás e abaixo da tampa. */
export function saiPorTras({ E: { A }, C }) {
  let pior = 0;
  for (const s of [0, 0.3, 0.6]) for (let y = A.ySoleira + 60; y < A.yBaseTampa - 60; y += 30) for (let z = C.limites.z[0]; z < A.zTras + 200; z += 10) {
    if (C.cabine(s * A.meiaLargura, y, z) < 0) pior = Math.max(pior, C.corpo(s * A.meiaLargura, y, z));
  }
  return pior > 3 ? Math.round(pior) : 0;
}
/** O quanto a linha do ombro afunda ao longo do carro, em mm, onde o arco da roda deixa mais de 60 mm até ela. */
export function ombroAfunda({ E, C }) {
  const { A } = E;
  const y = E.corpo.at(-1)[1] - 50;
  if (y <= A.R + A.raioDoArco + 60) return 0;
  const linha = [];
  for (let z = A.zT + 100; z <= A.zD - 100; z += 20) linha.push([z, noCaminho(C.carro, [A.meiaLargura + 80, y, z], [0, y, z])[0]]);
  const pior = afundamento(linha);
  return pior > 0.8 ? Number(pior.toFixed(2)) : 0;
}
/** Quantos furos o forro de uma porta tem, com o apoio e o puxador, sobre uma chapa lisa. */
export function furosDoForro({ E, C }, nome) {
  const { A } = E;
  const doLado = (y, z) => noCaminho(C.carro, [A.meiaLargura + 80, y, z], [0, y, z]);
  const { portas } = contornosDoLado(E, C.e);
  const [linha, M] = [portas[nome], medidasDoInterior(E, C)];
  const quem = nome === 'dianteira' ? M.frente : M.tras;
  const z = [Math.min(...linha.map((p) => p[0])) + 46, eixosDasPortas(portas, doLado, A.yCintura)[nome].centro[2] - 34];
  return naOficina(() => {
    const base = caixa([A.meiaLargura - 90, A.meiaLargura - 40], [M.pe, A.yCintura - 14], z, { material: 'forro' });
    const plano = { ...M, doLado: () => A.meiaLargura };
    return forroDaPorta(plano, { base, quem, z, fundo: 72, atras: (y) => Math.min(...cortesNaAltura(linha, y)) + 46, yCintura: A.yCintura }).m.genus();
  });
}

describe('as variações dos sedãs realistas', () => {
  it.each(SEDAS)('a cabine de %s não sai pela traseira', (perfil) => { expect(comDefeito(perfil, saiPorTras)).toEqual([]); });
  it.each(SEDAS)('a linha do ombro de %s não afunda sobre o para-lama', (perfil) => { expect(comDefeito(perfil, ombroAfunda)).toEqual([]); });
  it.each(SEDAS)('a linha da porta de %s passa longe da ponta da janela', (perfil) => {
    expect(comDefeito(perfil, ({ E, C }) => { const { portas, janelas } = contornosDoLado(E, C.e); const folga = folgaDaPonta(portas.dianteira, janelas.dianteira); return folga < 5 ? folga : 0; })).toEqual([]);
  });
  it.each(SEDAS)('o apoio de braço das portas de %s não se vara', (perfil) => { expect(comDefeito(perfil, (carro) => furosDoForro(carro, 'dianteira') + furosDoForro(carro, 'traseira'))).toEqual([]); });
  it.each(SEDAS)('quem o contrato aceita em volta de %s cabe na cabine', (perfil) => { expect(comDefeito(perfil, ({ E, C }) => foraDaFaixa(medidasDoInterior(E, C).uso).length)).toEqual([]); });

  it('o tamanho em que ninguém cabe é recusado com a medida e o que mudar, só com o interior', () => {
    const baixo = { perfil: 'baixo', altura: 1120, inclinacaoDoParaBrisa: 62 };
    expect(() => realista(baixo)).toThrow(/a folga da cabeça ao teto.*aumente a altura/s);
    expect(realista({ ...baixo, construcao: 'portas' }).altura).toBe(1120);
    for (const perfil of [...SEDAS, 'hatch', 'suv', 'suv-longo', 'suv-curto']) expect(quemNaoCabe(realista({ perfil })), perfil).toBeNull();
  });

  it('a face que o corte tirou da chapa volta para ela, e a malha segue fechada', () => {
    const bola = ([x, y, z]) => Math.hypot(x, y, z) - 100;
    const f = (x, y, z) => bola([x, y, z]);
    const vertices = [[100, 0, 0], [-100, 0, 0], [0, 100, 0], [0, -100, 0], [0, 0, 100], [0, 0, -100]];
    const triangulos = [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]];
    const oito = { vertices, triangulos, etiquetas: triangulos.map(() => 'chapa') };
    expect(piorFace(oito, f, () => true).longe).toBeCloseTo(100 - 100 / Math.sqrt(3), 1);
    const perto = encostarNaChapa(oito, f, () => true, { longe: 12, giro: 90 }, 200);
    expect(piorFace(perto, f, () => true).longe).toBeLessThanOrEqual(12);
    const lados = new Map();
    for (const t of perto.triangulos) t.forEach((a, k) => { const c = `${a} ${t[(k + 1) % 3]}`; lados.set(c, (lados.get(c) ?? 0) + 1); });
    for (const [c, n] of lados) { expect(n).toBe(1); expect(lados.get(c.split(' ').reverse().join(' ')), c).toBe(1); }
  });
});
