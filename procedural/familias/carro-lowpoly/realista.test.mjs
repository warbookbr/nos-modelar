/* O carro realista: os três faróis passam na conferência da superfície, que acusa um defeito plantado de cada tipo, e o carro sai igual duas vezes. O que a
   receita declara está em `realista-receita.test.mjs`.
 * ---
 * defeito: chapa ondulada, dobrada ou virada, linha de porta que muda de sentido, aresta aberta, peça solta, cruzada ou fora da chapa, pé do
 *   retrovisor na lataria, fresta da lente desigual, carro fora da medida pedida, ou malha que muda entre duas execuções
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-campo.js, procedural/familias/carro-lowpoly/realista-malha.js, procedural/familias/carro-lowpoly/realista-solidos.js, procedural/familias/carro-lowpoly/realista-contornos.js, procedural/familias/carro-lowpoly/realista-luzes.js, procedural/familias/carro-lowpoly/realista-pecas.js, procedural/familias/carro-lowpoly/realista-enxugar.js, procedural/familias/carro-lowpoly/conferencia-do-realista.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-28 a pessoa aprovou o sedã de chapa curva por desenho, e o gerador passou a fazê-lo; as linhas das portas e o pé do retrovisor já tinham saído errados antes de haver medida
 * prova: procedural/familias/carro-lowpoly/realista.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { conferirRealista, trocas } from './conferencia-do-realista.js';
import { carroRealistaDe } from './index.js';
import { comPecas, mexer } from './provas-do-realista.mjs';
import { carroRealista } from './realista.js';

const TEMPO = 300_000;
const andar = (c, d) => mexer((p) => p.map((v, k) => v + d[k]))(c);

describe('o carro realista', () => {
  it.each(['regua', 'refletor'])('o farol %s passa na conferência', (farol) => {
    expect(conferirRealista(carroRealistaDe({ farol })).defeitos).toEqual([]);
  }, TEMPO);

  it('o sedã de base e um sedã de outras medidas passam na conferência, no tamanho pedido', () => {
    const { defeitos, medidas } = conferirRealista(carroRealistaDe({ perfil: 'compacto', comprimento: 4000 }));
    expect(defeitos).toEqual([]);
    expect(medidas.medidas.comprimento).toBeCloseTo(4000, 0);
    const carro = carroRealistaDe();
    expect(conferirRealista(carro).defeitos).toEqual([]);
    /* o que outra construção vai usar sai pelo nome */
    expect(Object.keys(carro.contornos.portas)).toEqual(['dianteira', 'traseira']);
    expect(Object.keys(carro.linhasDasPortas)).toEqual(['dianteira', 'traseira']);
    expect(carro.contornos.triangulo.pe).toHaveLength(2);
    expect(Object.keys(carro.contornos.janelas)).toEqual(expect.arrayContaining(['dianteira', 'traseira']));
  }, TEMPO);

  it('sai igual em duas execuções', () => {
    const carro = carroRealistaDe();
    const outro = carroRealista(carro.esqueleto, { farol: 'projetores' });
    const semCampo = ({ corpos }) => JSON.stringify(corpos.map(({ nome, vertices, triangulos, etiquetas }) => [nome, vertices, triangulos, etiquetas.map((e) => e.material)]));
    expect(semCampo(outro) === semCampo(carro)).toBe(true);
  }, TEMPO);

  it('defeito plantado na chapa: a onda, a dobra, a face virada, a aberta e a porta que muda de sentido', () => {
    const carro = carroRealistaDe();
    const naPorta = ([x, y, z]) => Math.max(0, 1 - Math.hypot(y - 480, z + 60) / 110) * (x > 700 ? 1 : 0);
    const plantado = comPecas(carro, {
      carroceria: (c) => ({ ...c, vertices: c.vertices.map((p) => [p[0] - 30 * naPorta(p), p[1], p[2]]), triangulos: c.triangulos.map(([a, b, d], i) => (i % 9000 ? [a, b, d] : [a, d, b])) }),
      espelhoEsq: (c) => ({ ...c, triangulos: c.triangulos.slice(1) }),
    });
    plantado.chapa = { ...carro.chapa, vertices: carro.chapa.vertices.map(([x, y, z]) => [x, y > 1200 ? y + 1.5 * Math.sin(z / 40) : y, z]) };
    plantado.linhasDasPortas = { ...carro.linhasDasPortas, dianteira: carro.linhasDasPortas.dianteira.map(([x, y, z]) => [x + 8 * Math.sin(y / 60), y, z]) };
    const { defeitos } = conferirRealista(plantado);
    for (const acusa of [/^aberta: .*espelhoEsq com 3/, /^virada:/, /^dobrada: uma face da lataria/, /^longe:/, /^ondulada: teto ao comprido/, /^dobrada: porta dianteira.*na seção/]) expect(defeitos.join('\n')).toMatch(new RegExp(acusa.source, 'm'));
    expect(trocas(Array.from({ length: 60 }, (_, i) => [i * 10, (i * i) / 20]))).toBe(0);
    expect(trocas(Array.from({ length: 60 }, (_, i) => [i * 10, 20 * Math.sin(i / 8)]))).toBeGreaterThan(1);
  }, TEMPO);

  it('defeito plantado nas peças: a solta, a cruzada, a fora da chapa, a barra na silhueta, o pé do retrovisor, a lente e a medida', () => {
    const carro = carroRealistaDe();
    const { defeitos } = conferirRealista(comPecas(carro, {
      macanetaDianteiraDir: (c) => andar(c, [-40, 0, 0]),
      macanetaTraseiraEsq: (c) => andar(c, [-6, 0, 0]),
      lenteDoFarolEsq: (c) => andar(c, [1.2, 0, 0]),
      lenteDoLanternaDir: (c) => andar(c, [0, 0, -6]),
      barra3DaGrade: (c) => andar(c, [0, 0, 25]),
      peDoRetrovisorEsq: (c) => andar(c, [0, -30, 0]),
      retrovisorDir: (c) => andar(c, [-70, 0, 0]),
    }));
    const texto = defeitos.join('\n');
    for (const acusa of [/^solta: .*macanetaDianteiraDir/, /^cruzada: .*carroceria e macanetaTraseiraEsq/, /^fora da chapa: lenteDoLanternaDir/, /^fora da chapa: barra3DaGrade aparece/, /^retrovisor: o pé fica a .* da lataria/, /^fresta da lente: vai de/, /^medida: largura/]) expect(texto).toMatch(new RegExp(acusa.source, 'm'));
  }, TEMPO);
});
