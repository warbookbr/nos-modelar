/* O SUV realista inteiro: os três faróis passam na conferência da superfície, e a receita feita só com a tabela diz a verdade.
   As portas em peças e o interior dele têm os arquivos deles.
 * ---
 * defeito: maçaneta em cima da linha da porta, vidro de trás dobrado no pé, vinco de lado a lado na tampa, chapa de trás amassada na tampa ou na quina, linha da porta que ondula por cima da roda ou se cruza, chapa ondulada, peça solta ou
 *   cruzada, carro fora da medida, ou contato e forma declarados que a malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-contornos.js, procedural/familias/carro-lowpoly/conferencia-do-realista.js, procedural/familias/carro-lowpoly/provas-do-realista.mjs]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-29 o SUV passou a sair realista, depois do hatch
 * prova: procedural/familias/carro-lowpoly/realista-suv.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { conferirRealista, dobraDoLadoDoVidro, LIMITES, vincoAtras, vincoNaQuina } from './conferencia-do-realista.js';
import { ondulacaoAtras } from './realista-ondulacao.js';
import { esqueletoDaFamilia } from './contornos.js';
import { contornosDoLado } from './realista-contornos.js';
import { carroRealistaDe, parametrosDoCarro } from './index.js';
import { comPecas, mexer, receitaDesmentida } from './provas-do-realista.mjs';

const TEMPO = 300_000;
/* quantas vezes um contorno fechado se cruza */
const cruzamentos = (pts) => {
  const lado = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const s = pts.map((a, i) => [a, pts[(i + 1) % pts.length]]);
  return s.reduce((n, [a, b], i) => n + s.slice(i + 2).filter(([c, d]) => lado(a, b, c) * lado(a, b, d) < 0 && lado(c, d, a) * lado(c, d, b) < 0).length, 0);
};
const pedido = (farol) => ({ perfil: 'suv', farol });

describe('o SUV realista', () => {
  it.each(['projetores', 'refletor', 'regua'])('o farol %s passa na conferência, e a receita diz a verdade', (farol) => {
    expect(conferirRealista(carroRealistaDe(pedido(farol))).defeitos).toEqual([]);
    if (farol === 'regua') expect(receitaDesmentida(pedido(farol))).toEqual([]);
  }, TEMPO);

  it('defeito plantado: o vidro de trás dobrado no pé, no ângulo com que o SUV saiu pela primeira vez, reprova', () => {
    const carro = carroRealistaDe(pedido('regua'));
    const pe = Math.min(...carro.corpos.find((c) => c.nome === 'vidroTraseiro').vertices.map((p) => p[1]));
    const plantado = comPecas(carro, { vidroTraseiro: mexer(([x, y, z]) => [x, y, y < pe + 60 ? z + 0.3 * (pe + 60 - y) : z]) });
    expect(conferirRealista(plantado).defeitos.join('\n')).toMatch(/^vidro: vidroTraseiro vira/m);
  }, TEMPO);

  it('defeito plantado: a chapa da tampa com o vinco de 10 graus com que o SUV curto saiu, e a quina com um de 21, reprovam', () => {
    const { campo } = carroRealistaDe(pedido('regua'));
    const E = esqueletoDaFamilia(parametrosDoCarro({ perfil: 'suv' }));
    expect(vincoAtras(E, campo.carro)).toBeLessThan(LIMITES.vinco);
    const y0 = E.A.yCauda - 40;
    expect(vincoAtras(E, (x, y, z) => campo.carro(x, y, z - 0.18 * Math.max(0, y - y0)))).toBeGreaterThan(LIMITES.vinco);
    expect(vincoNaQuina(E, campo.carro)).toBeLessThan(LIMITES.vincoDaQuina);
    expect(vincoNaQuina(E, (x, y, z) => campo.carro(x, y, z - 0.8 * Math.max(0, y - y0)))).toBeGreaterThan(LIMITES.vincoDaQuina);
  }, TEMPO);

  it('defeito plantado: a chapa pronta com o calombo de 5 mm acima da lanterna, que a pessoa viu como amassado, reprova na tampa e na quina, e o lado do vidro com o pé aberto também', () => {
    const carro = carroRealistaDe(pedido('regua'));
    const { A, corpo } = carro.esqueleto;
    const piores = (c) => ['tampa em pé', 'quina', 'tampa de través'].map((onde) => Math.max(...Object.entries(ondulacaoAtras(c)).filter(([nome]) => nome.startsWith(onde)).map(([, g]) => g)));
    for (const g of piores(carro)) expect(g).toBeLessThan(LIMITES.amassado);
    /* a cabine e o corpo misturados numa faixa de 30 mm sobem um sexto dela onde são a mesma chapa */
    const y0 = corpo.at(-1)[1] - 110;
    const naTampa = comPecas(carro, { carroceria: mexer(([x, y, z]) => [x, y, z < A.zTras + 500 ? z - 5 * Math.exp(-(((y - y0) / 40) ** 2)) : z]) });
    const [emPe, quina] = piores(naTampa);
    expect(emPe).toBeGreaterThan(LIMITES.amassado);
    expect(quina).toBeGreaterThan(LIMITES.amassado);
    expect(conferirRealista(naTampa).defeitos.join('\n')).toMatch(/^amassada: tampa em pé.*\n(.*\n)*amassada: quina/m);
    const deTraves = comPecas(carro, { carroceria: mexer(([x, y, z]) => [x, y, z < A.zTras + 500 ? z - 5 * Math.exp(-(((Math.abs(x) - 300) / 40) ** 2)) : z]) });
    expect(piores(deTraves)[2]).toBeGreaterThan(LIMITES.amassado);
    const vidro = carro.corpos.find((c) => c.nome === 'vidroTraseiro');
    const pe = Math.min(...vidro.vertices.map((p) => p[1]));
    expect(dobraDoLadoDoVidro(vidro)).toBeLessThan(LIMITES.ladoDoVidro);
    /* 11 mm para fora no pé, como o SUV curto saiu */
    expect(dobraDoLadoDoVidro(mexer(([x, y, z]) => [x + Math.sign(x) * 0.09 * Math.max(0, pe + 170 - y), y, z])(vidro))).toBeGreaterThan(LIMITES.ladoDoVidro);
  }, TEMPO);

  it('a linha da porta de trás não se cruza com a roda longe dela, no tamanho em que se cruzou, e a linha com o pé trocado reprova', () => {
    const longe = { perfil: 'suv-longo', comprimento: 5238, largura: 1972, altura: 1667.1, entreEixos: 0.57748, comprimentoDoTeto: 0.55456, inclinacaoDoParaBrisa: 36.553, alturaDaCintura: 0.60581, diametroPneu: 0.39879 };
    const { traseira } = contornosDoLado(esqueletoDaFamilia(parametrosDoCarro(longe)), 1).portas;
    expect(cruzamentos(traseira)).toBe(0);
    const pe = Math.min(...traseira.map((p) => p[1]));
    const meio = (Math.min(...traseira.map((p) => p[0])) + Math.max(...traseira.map((p) => p[0]))) / 2;
    expect(cruzamentos(traseira.map(([z, y]) => (y < pe + 40 ? [2 * meio - z, y] : [z, y])))).toBeGreaterThan(0);
  });
});
