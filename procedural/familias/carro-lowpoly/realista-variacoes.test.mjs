/* O que quebrava nas variações dos sedãs realistas e se mede sem fazer o carro: só o campo, os contornos, a disposição da cabine e uma peça de cada vez.
 * ---
 * defeito: placa mais de 2 mm fora da chapa curva de trás do SUV, emenda da lente larga em cima do ponto medido, pedaço de malha fechado num ponto só, cabine que sai pela traseira de tampa curta, para-lama que afunda a linha do ombro, linha da porta sobre a ponta da janela, apoio de braço curto que se vara, tamanho em que
 *   ninguém cabe aceito calado, ou face que o corte tirou da chapa e ficou
 * escopo: [procedural/familias/carro-lowpoly/realista-campo.js, procedural/familias/carro-lowpoly/realista-contornos.js, procedural/familias/carro-lowpoly/realista-interior.js, procedural/familias/carro-lowpoly/realista-pedido.js, procedural/familias/carro-lowpoly/realista-malha.js, procedural/familias/carro-lowpoly/realista-pecas.js, procedural/familias/carro-lowpoly/realista-luzes.js, procedural/familias/carro-lowpoly/realista-enxugar.js]
 * camada: rapido
 * teto: 24
 * origem: em 2026-12-30, de 40 variações de cada sedã, 24 a 37 tinham algum achado, e só os tamanhos aceitos eram conferidos
 * prova: procedural/familias/carro-lowpoly/realista-variacoes.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { abertas, afundamento } from './conferencia-do-realista.js';
import { esqueletoDaFamilia } from './contornos.js';
import { parametrosDoCarro } from './index.js';
import { campoDoCarro, noCaminho } from './realista-campo.js';
import { contornosDoLado, cortesNaAltura, folgaDaPonta, repartir } from './realista-contornos.js';
import { foraDaFaixa, forroDaPorta, medidasDoInterior } from './realista-interior.js';
import { encostarNaChapa, piorFace } from './realista-malha.js';
import { eixosDasPortas } from './realista-portas.js';
import { semDobras, semFacesFinas, semMigalhas } from './realista-enxugar.js';
import { PASSO_DA_MEDIDA, folgaDaEmenda } from './realista-luzes.js';
import { placa } from './realista-pecas.js';
import { quemNaoCabe } from './realista-pedido.js';
import { caixa, malhaDe, naOficina } from './realista-solidos.js';
import { noVaoDosVidros } from './realista-vista.js';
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

/** O quanto a placa de trás passa da chapa, em mm. */
function placaParaFora({ E, C }) {
  const [y0, y1] = E.luzes.traseira.pecas.find((p) => !p.centro).y;
  const { vertices } = naOficina(() => malhaDe(placa(C, -1, (y0 + y1) / 2, Math.min(62, (y1 - y0) / 2 - 8)).placa));
  return Math.max(...vertices.map((p) => { const n = [0, 1, 2].map((k) => { const [a, b] = [[...p], [...p]]; a[k] += 0.5; b[k] -= 0.5; return C.carro(...a) - C.carro(...b); }); return C.carro(...p) / Math.max(0.3, Math.hypot(...n)); }));
}

describe('as variações dos SUVs realistas', () => {
  it.each([['suv-longo', 13], ['suv-longo', 29], ['suv-curto', 47], ['suv', 41]])('a placa de trás de %s, no tamanho %i, fica rente à chapa curva', (perfil, n) => { expect(placaParaFora(vizinhoFeito(perfil, n))).toBeLessThan(2); });

  it('a emenda da lente só estreita quando um ponto medido da volta cai em cima dela', () => {
    const contorno = [[0, 0], [200, 0], [200, 90], [0, 90]];
    const medidos = repartir(contorno, 6, true).filter((_, i) => i % PASSO_DA_MEDIDA === 0).map(([u]) => u).filter((u) => u > 20 && u < 180);
    expect(folgaDaEmenda(contorno, medidos[0])).toBe(1);
    expect(folgaDaEmenda(contorno, medidos[0] + 0.4)).toBe(1.4);
  });

  it('o pedaço que o corte fechou num ponto só sai da malha, e a malha sem ele volta como veio', () => {
    const quatro = [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]];
    const boa = { vertices: [[0, 0, 0], [10, 0, 0], [0, 10, 0], [0, 0, 10]], triangulos: quatro, etiquetas: quatro.map(() => 'chapa') };
    const comMigalha = { vertices: [...Array.from({ length: 4 }, () => [5, 5, 5]), ...boa.vertices], triangulos: [...quatro, ...quatro.map((t) => t.map((v) => v + 4))], etiquetas: [...quatro.map(() => 'borracha'), ...boa.etiquetas] };
    expect(semMigalhas(comMigalha)).toEqual(boa);
    expect(semMigalhas(boa)).toBe(boa);
  });

  it('a face que a bancada recusa por falta de área some, e a malha segue fechada', () => {
    /* um cubo de 10 mm com a face de cima repartida: um ponto a 0,0005 mm da aresta deixa uma face sem área que se veja */
    const vertices = [[0, 0, 0], [10, 0, 0], [10, 0, 10], [0, 0, 10], [0, 10, 0], [10, 10, 0], [10, 10, 10], [0, 10, 10], [1, 10, 0.0005]];
    const triangulos = [[0, 1, 2], [0, 2, 3], [0, 5, 1], [0, 4, 5], [1, 6, 2], [1, 5, 6], [2, 7, 3], [2, 6, 7], [3, 4, 0], [3, 7, 4], [4, 8, 5], [5, 8, 6], [6, 8, 7], [7, 8, 4]];
    const cubo = { vertices, triangulos, etiquetas: triangulos.map(() => 'chapa') };
    const limpo = semFacesFinas(cubo, 0.016);
    expect(limpo.triangulos).toHaveLength(12);
    expect(abertas(limpo)).toBe(0);
    expect(new Set(limpo.triangulos.flat()).size).toBe(limpo.vertices.length);
    expect(semFacesFinas(limpo, 0.016)).toBe(limpo);
  });

  it('a dobra da chapa, um vértice com uma face virada sobre as outras duas, some, e a malha segue fechada', () => {
    /* a pirâmide de base repartida por um ponto fora dela: uma das três faces da base olha para dentro */
    const lados = [[0, 3, 1], [1, 3, 2], [2, 3, 0]];
    const de = (base, vertices) => { const triangulos = [...lados, ...base]; return { vertices, triangulos, etiquetas: triangulos.map(() => ({ material: 'lataria' })) }; };
    const cantos = [[0, 0, 0], [40, 0, 0], [0, 40, 0], [10, 10, -30]];
    const lisa = de([[0, 1, 2]], cantos);
    const dobrada = de([[0, 1, 4], [1, 2, 4], [2, 0, 4]], [...cantos, [-6, 15, 0.1]]);
    const limpa = semDobras(dobrada);
    expect(limpa.triangulos).toHaveLength(4);
    expect(abertas(limpa)).toBe(0);
    expect(limpa.vertices).toHaveLength(4);
    expect(semDobras(lisa)).toBe(lisa);
  });

  it('a borracha que sobra no meio do vão do vidro se vê, e a da junta e a do forro atrás dela não contam', () => {
    naOficina(() => {
      const vidro = { nome: 'vidroTraseiro', parte: 'vidros', ...malhaDe(caixa([-500, 500], [0, 400], [0, 20])) };
      const carro = (...m) => [vidro, { nome: 'carroceria', parte: 'carroceria', ...malhaDe(m.reduce((a, b) => a.mais(b))) }];
      const junta = caixa([-500, -478], [0, 400], [-6, -0.1]);
      const forro = caixa([-500, -440], [0, 400], [-90, -50]);
      expect(noVaoDosVidros(carro(junta, forro))).toEqual([]);
      expect(noVaoDosVidros(carro(junta, forro, caixa([52, 78], [102, 128], [-2, -0.1])))).toEqual([['vidroTraseiro', 625]]);
    });
  });
});
