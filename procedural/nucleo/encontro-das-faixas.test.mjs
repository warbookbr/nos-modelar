/* encontro-das-faixas.test.mjs — a conferência das faixas de quina arredondada num corpo pronto: calada num gabinete limpo e na união de dois, e cada
   um dos quatro defeitos plantado e acusado pelo tipo.
 * ---
 * defeito: conferência que deixa passar a faixa que acaba em ponta, a lasca, a faixa morta no meio de uma face ou a sobra, ou que acusa o corpo limpo
 * escopo: [procedural/nucleo/encontro-das-faixas.js, procedural/nucleo/quinas-arredondadas.js]
 * camada: rapido
 * teto: 5
 * origem: em 2026-12-26 a pessoa marcou seis encontros sujos num corpo fechado e sem face fina, e nenhuma medida os acusava
 * prova: procedural/nucleo/encontro-das-faixas.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { conferirFaixas, largurasDasFaixas } from './encontro-das-faixas.js';
import { solidoPelasVistas } from './lacos-pelas-vistas.js';
import { planosDaQuina } from './quinas-arredondadas.js';

const gabinete = (recuo = 0) => ({
  lado: { trechos: { base: [[recuo, 0], [800, 0]], fundo: [[800, 0], [800, 700]], tampa: [[800, 700], [0, 700]], porta: [[0, 700], [0, 200]], rodape: [[0, 200], [recuo, 0]] } },
  frente: { trechos: { base: [[-250, 0], [250, 0]], dir: [[250, 0], [250, 700]], topo: [[250, 700], [-250, 700]], esq: [[-250, 700], [-250, 0]] } },
  planta: { trechos: { porta: [[-250, -1], [250, -1]], dir: [[250, -1], [250, 800]], fundo: [[250, 800], [-250, 800]], esq: [[-250, 800], [-250, -1]] } },
});
const quina = (nome, a, b) => ({ nome, entre: [a, b], raio: 60, faces: 2 });
const TODAS = [quina('tp', 'lado.tampa', 'lado.porta'), quina('td', 'lado.tampa', 'frente.dir'), quina('pd', 'lado.porta', 'frente.dir'), quina('rd', 'lado.rodape', 'frente.dir')];
const conferir = (s) => conferirFaixas(s, largurasDasFaixas({ '': s.quinas }));
const tipos = (defeitos) => [...new Set(defeitos.map((d) => d.tipo))].sort();
/* um corte de três pontos pelo plano normal·p = d, com a normal deitada em xz ou em xy */
const corte = (nome, normal, d, ao) => {
  const outro = [normal[1] * ao[2] - normal[2] * ao[1], normal[2] * ao[0] - normal[0] * ao[2], normal[0] * ao[1] - normal[1] * ao[0]];
  const em = (a, b) => normal.map((v, e) => v * d + a * ao[e] + b * outro[e]);
  return { nome, pontos: [['a', em(0, 0)], ['b', em(400, 0)], ['c', em(0, 400)]] };
};

describe('conferirFaixas', () => {
  it('fica calada no corpo sem curva, no arredondado e no que tem a quina de uma face inclinada', () => {
    expect(conferirFaixas(solidoPelasVistas(gabinete()), () => null)).toEqual([]);
    expect(conferir(solidoPelasVistas({ ...gabinete(), quinas: TODAS.slice(0, 3) }))).toEqual([]);
    expect(conferir(solidoPelasVistas({ ...gabinete(60), quinas: TODAS }))).toEqual([]);
  });

  it('acusa a ponta: os planos da quina, retos sobre a base que recua', () => {
    const cortes = planosDaQuina([{ normal: [0, 0, -1], d: 0 }, { normal: [1, 0, 0], d: 250 }], 60, 2).planos.map(({ normal, d }, k) => corte(`curva${k}`, normal, d, [0, 1, 0]));
    const defeitos = conferirFaixas(solidoPelasVistas({ ...gabinete(60), cortes }), (n) => (/curva/.test(n) ? 2 * 60 * Math.tan(Math.PI / 12) : null));
    expect(tipos(defeitos)).toEqual(['ponta']);
  });

  it('acusa a lasca e a sobra: dois chanfros que deixam 20 mm da tampa entre eles, e um com menos de meia largura', () => {
    const h = Math.SQRT1_2;
    const cortes = [corte('chanfroD', [h, h, 0], h * (10 + 700), [0, 0, 1]), corte('chanfroE', [-h, h, 0], h * (10 + 700), [0, 0, 1])];
    const s = solidoPelasVistas({ ...gabinete(), cortes });
    const laterais = (n) => (/chanfro|porta|fundo/.test(n) ? 340 : null);
    expect(tipos(conferirFaixas(s, laterais))).toContain('sobra');
    expect(tipos(conferirFaixas(s, (n) => (/chanfro/.test(n) ? 340 : null)))).toEqual([]);
    expect(tipos(conferirFaixas(s, (n) => (/chanfro/.test(n) ? 800 : null)))).toEqual(['estreita']);
  });

  it('acusa a faixa que morre no meio de uma face', () => {
    /* um tampo plano de 400 x 400, com uma faixa de 60 mm que entra pela borda e fecha em ponta no centro dele */
    const vertices = [[0, 0, 0], [170, 0, 0], [230, 0, 0], [400, 0, 0], [400, 0, 400], [0, 0, 400], [200, 0, 230]];
    const faixa = [1, 2, 6];
    const resto = [[0, 1, 6], [2, 3, 6], [3, 4, 6], [4, 5, 6], [5, 0, 6]];
    const corpo = { vertices, triangulos: [faixa, ...resto], faceDoTriangulo: [0, 1, 1, 1, 1, 1], faces: [{ nomes: ['faixa'] }, { nomes: ['tampo'] }] };
    expect(tipos(conferirFaixas(corpo, (n) => (n === 'faixa' ? 60 : null)))).toEqual(['noMeio', 'ponta']);
  });
});
