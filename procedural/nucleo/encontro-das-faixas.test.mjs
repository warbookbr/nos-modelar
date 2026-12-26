/* encontro-das-faixas.test.mjs — a conferência das faixas de quina arredondada num corpo pronto: calada num gabinete limpo e na união de dois, e cada
   um dos cinco defeitos plantado e acusado pelo tipo.
 * ---
 * defeito: conferência que deixa passar a faixa que acaba em ponta, a lasca, a faixa morta no meio de uma face ou a sobra, ou que acusa o corpo limpo
 * escopo: [procedural/nucleo/encontro-das-faixas.js, procedural/nucleo/faixa-da-quina.js, procedural/nucleo/quinas-arredondadas.js]
 * camada: rapido
 * teto: 5
 * origem: em 2026-12-26 a pessoa marcou seis encontros sujos num corpo fechado e sem face fina, e nenhuma medida os acusava
 * prova: procedural/nucleo/encontro-das-faixas.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { conferirFaixas, conferirPousos, largurasDasFaixas } from './encontro-das-faixas.js';
import { solidoPelasVistas } from './lacos-pelas-vistas.js';
import { planosDaQuina } from './quinas-arredondadas.js';

const gabinete = (recuo = 0) => ({
  lado: { trechos: { base: [[recuo, 0], [800, 0]], fundo: [[800, 0], [800, 700]], tampa: [[800, 700], [0, 700]], ...(recuo ? { porta: [[0, 700], [0, 200]], rodape: [[0, 200], [recuo, 0]] } : { porta: [[0, 700], [0, 0]] }) } },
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
    /* o chanfro tem 339 mm: 0,47 e 0,51 da largura pedida */
    expect(tipos(conferirFaixas(s, (n) => (/chanfro/.test(n) ? 720 : null)))).toEqual(['estreita']);
    expect(tipos(conferirFaixas(s, (n) => (/chanfro/.test(n) ? 660 : null)))).toEqual([]);
  });

  it('acusa a faixa que morre no meio de uma face', () => {
    /* um tampo plano de 400 x 400, com uma faixa de 60 mm que entra pela borda e fecha em ponta no centro dele */
    const vertices = [[0, 0, 0], [170, 0, 0], [230, 0, 0], [400, 0, 0], [400, 0, 400], [0, 0, 400], [200, 0, 230]];
    const faixa = [1, 2, 6];
    const resto = [[0, 1, 6], [2, 3, 6], [3, 4, 6], [4, 5, 6], [5, 0, 6]];
    const corpo = { vertices, triangulos: [faixa, ...resto], faceDoTriangulo: [0, 1, 1, 1, 1, 1], faces: [{ nomes: ['faixa'] }, { nomes: ['tampo'] }] };
    expect(tipos(conferirFaixas(corpo, (n) => (n === 'faixa' ? 60 : null)))).toEqual(['noMeio', 'ponta']);
  });

  it('acusa a faixa que morre no meio de uma face também quando a irmã dela morre junto', () => {
    const vertices = [[0, 0, 0], [140, 0, 0], [200, 0, 0], [260, 0, 0], [400, 0, 0], [400, 0, 400], [0, 0, 400], [200, 0, 230]];
    const corpo = { vertices, triangulos: [[1, 2, 7], [2, 3, 7], [0, 1, 7], [3, 4, 7], [4, 5, 7], [5, 6, 7], [6, 0, 7]], faceDoTriangulo: [0, 1, 2, 2, 2, 2, 2], faces: [{ nomes: ['x.1'] }, { nomes: ['x.2'] }, { nomes: ['tampo'] }] };
    expect(conferirFaixas(corpo, (n) => (/^x/.test(n) ? 60 : null)).filter((d) => d.tipo === 'noMeio' && d.onde[2] === 230).map((d) => d.face)).toEqual(['x.1', 'x.2']);
  });

  it('a ponta que encosta no começo de uma quina viva não morre no meio: a face dobra 12 graus dali em diante', () => {
    const h = 200 * Math.tan((6 * Math.PI) / 180);
    const corpo = (cume) => ({ vertices: [[0, -cume, 0], [170, 0, 0], [230, 0, 0], [400, -cume, 0], [400, -cume, 400], [0, -cume, 400], [200, 0, 230], [200, 0, 400]],
      triangulos: [[1, 2, 6], [0, 1, 6], [2, 3, 6], [3, 4, 6], [4, 7, 6], [7, 5, 6], [5, 0, 6]], faceDoTriangulo: [0, 1, 2, 2, 2, 1, 1], faces: [{ nomes: ['faixa'] }, { nomes: ['esq'] }, { nomes: ['dir'] }] });
    const noMeio = (c) => conferirFaixas(c, (n) => (n === 'faixa' ? 60 : null)).filter((d) => d.tipo === 'noMeio' && d.onde[2] === 230).length;
    expect(noMeio(corpo(h))).toBe(0);
    expect(noMeio(corpo(0))).toBeGreaterThan(0);
  });

  it('acusa os raios diferentes na aresta que duas quinas dividem, na esquadria e depois da união, e cala com 2% ou menos', () => {
    const par = (a, b) => conferir(solidoPelasVistas({ ...gabinete(), quinas: [{ ...TODAS[0], raio: a }, { ...TODAS[1], raio: b }] }));
    const achados = par(60, 50);
    expect(tipos(achados)).toEqual(['raios']);
    expect(achados[0]).toMatchObject({ medida: 1.2, face: 'quina.tp.1' });
    expect(achados[0].com).toMatch(/^quina\.td\./);
    expect(par(60, 60)).toEqual([]);
    expect(par(60, 59)).toEqual([]);
    expect(tipos(par(60, 58))).toEqual(['raios']);
  });

  it('a mesma quina em arestas de giros diferentes não é estreita, nem a faixa curta de uma chapa fina', () => {
    const p = [[-300, 0], [300, 0], [330, 60], [330, 700], [-300, 700]];
    const giros = { ...gabinete(), planta: { trechos: { casca: p.slice(0, 4), resto: [p[3], p[4], p[0]] } } };
    giros.frente.trechos = { base: [[-400, 0], [400, 0]], dir: [[400, 0], [400, 700]], topo: [[400, 700], [-400, 700]], esq: [[-400, 700], [-400, 0]] };
    const s = solidoPelasVistas({ ...giros, quinas: [{ nome: 'c', entre: ['planta.casca', 'planta.casca'], raio: 30 }] });
    expect(s.quinas[0].arestas.map((a) => Math.round(a.giro))).toEqual([63, 27]);
    expect(conferir(s)).toEqual([]);
    const chapa = gabinete();
    chapa.lado.trechos = { base: [[0, 0], [800, 0]], fundo: [[800, 0], [800, 12]], tampa: [[800, 12], [0, 12]], porta: [[0, 12], [0, 0]] };
    expect(conferir(solidoPelasVistas({ ...chapa, quinas: [TODAS[2]] }))).toEqual([]);
  });

  it('o canto agudo de um corpo arredondado por inteiro fica calado: a esquadria comprida entre faixas do mesmo raio está certa', () => {
    const lado = { trechos: { base: [[-300, 0], [300, 0]], a: [[300, 0], [0, 400]], b: [[0, 400], [-300, 0]] } };
    const frente = { trechos: { base: [[-300, 0], [300, 0]], c: [[300, 0], [0, 400]], d: [[0, 400], [-300, 0]] } };
    const planta = { trechos: { t: [[-310, -310], [310, -310], [310, 310], [-310, 310], [-310, -310]] } };
    const quinas = [['ac', 'lado.a', 'frente.c'], ['cb', 'frente.c', 'lado.b'], ['bd', 'lado.b', 'frente.d'], ['da', 'frente.d', 'lado.a']].map(([n, a, b]) => ({ ...quina(n, a, b), raio: 20 }));
    const s = solidoPelasVistas({ lado, frente, planta, quinas });
    expect(Math.max(...s.quinas.map((q) => q.ponta))).toBeGreaterThan(1.3);
    expect(conferir(s)).toEqual([]);
  });

  it('o remendo do vértice conta como faixa: a face de fora cercada dele e das faixas é sobra, e ele mesmo nunca é acusado', () => {
    const faixas = largurasDasFaixas({ '': [] });
    expect(faixas('encontro.a+b+c', [0, 1, 0])).toBe(Infinity);
    expect(faixas('corpo:encontro.a+b+c', [0, 1, 0])).toBe(Infinity);
    expect(faixas('lado.tampa', [0, 1, 0])).toBe(null);
  });

  it('recusa o prefixo que o corpo não tem, e o do corpo que não foi dado', () => {
    const s = solidoPelasVistas({ ...gabinete(), quinas: TODAS.slice(0, 1) });
    expect(() => conferirFaixas(s, largurasDasFaixas({ 'corpo:': s.quinas }))).toThrow("os prefixos dados são 'corpo:', e as faixas do corpo têm ''");
    expect(() => conferirFaixas(s, largurasDasFaixas({}))).toThrow("os prefixos dados são nenhum, e as faixas do corpo têm ''");
  });
});

describe('conferirPousos', () => {
  /* uma faixa de 60 mm deitada, x de 0 a 60, e uma face plana ao lado, x de 60 a 200; duas paredes de um corpo de cima fazem uma linha que desce ao ponto x */
  const pousado = (x) => {
    const naFaixa = x <= 60;
    const [a, b] = naFaixa ? [0, 60] : [60, 200];
    const vertices = [[a, 0, 0], [b, 0, 0], [b, 0, 400], [a, 0, 400], [x, 0, 200], [x, 300, 200], [x - 50, 300, 260], [x + 50, 300, 260], [0, 0, 0], [60, 0, 0], [60, 0, 400], [0, 0, 400]];
    const embaixo = [[1, 0, 4], [2, 1, 4], [3, 2, 4], [0, 3, 4]].filter((t) => { const [p, q, r] = t.map((k) => vertices[k]); return Math.abs((q[0] - p[0]) * (r[2] - p[2]) - (r[0] - p[0]) * (q[2] - p[2])) > 1; });
    const inteira = naFaixa ? [] : [[9, 8, 10], [10, 8, 11]];
    return {
      vertices,
      triangulos: [...embaixo, ...inteira, [4, 5, 6], [5, 4, 7]],
      faceDoTriangulo: [...embaixo.map(() => (naFaixa ? 0 : 1)), ...inteira.map(() => 0), 2, 3],
      faces: ['faixa', 'plano', 'cima.a', 'cima.b'].map((n) => ({ nomes: [n] })),
    };
  };
  const conferirEm = (x) => conferirPousos(pousado(x), (n) => (n === 'faixa' ? { largura: 60, raio: 100, eixo: [0, 0, 1] } : null), (n) => n.startsWith('cima'));

  it('acusa a linha que acaba no meio da faixa, com a distância à linha dela, e cala na linha da faixa e na face plana', () => {
    expect(conferirEm(30)).toEqual([{ tipo: 'pouso', face: 'cima.a + cima.b', medida: 0.5, onde: [30, 0, 200], com: 'faixa' }]);
    expect(conferirEm(54)[0].medida).toBe(0.1);
    expect(conferirEm(60)).toEqual([]);
    expect(conferirEm(0)).toEqual([]);
    expect(conferirEm(130)).toEqual([]);
  });

  it('acusa a que raspa: acaba na face plana a 3 mm da faixa, e não a 10', () => {
    expect(conferirEm(63)).toEqual([{ tipo: 'raspa', face: 'cima.a + cima.b', medida: 0.05, onde: [63, 0, 200], com: 'faixa' }]);
    expect(conferirEm(70)).toEqual([]);
  });

  it('acusa a mordida: a face de cima que corta a faixa de través, ou a mesma tira dela de ponta a ponta, e cala na que encosta na linha dela', () => {
    /* a faixa de x 0 a 60 vai de z 0 até uma parede que sobe da reta entre (0, z0) e (x1, z1); a sobra dela segue ao lado */
    const comParede = (vertices, faixa, parede) => ({ vertices, triangulos: [...faixa, ...parede], faceDoTriangulo: [...faixa.map(() => 0), ...parede.map(() => 1)], faces: [{ nomes: ['faixa'] }, { nomes: ['cima'] }] });
    const aoLongo = (x) => comParede([[0, 0, 0], [x, 0, 0], [x, 0, 400], [0, 0, 400], [x, 300, 0], [x, 300, 400]], [[1, 0, 2], [2, 0, 3]], [[1, 2, 5], [1, 5, 4]]);
    const deTraves = comParede([[0, 0, 0], [60, 0, 0], [60, 0, 400], [0, 0, 300], [60, 300, 400], [0, 300, 300]], [[1, 0, 2], [2, 0, 3]], [[2, 3, 5], [2, 5, 4]]);
    const conferir = (c) => conferirPousos(c, (n) => (n === 'faixa' ? { largura: 60, raio: 100, eixo: [0, 0, 1] } : null), (n) => n === 'cima').map(({ tipo, medida }) => [tipo, medida]);
    expect(conferir(aoLongo(60))).toEqual([]);
    expect(conferir(aoLongo(40))).toEqual([['mordida', 0.33]]);
    expect(conferir(deTraves)).toEqual([['mordida', 1]]);
  });

  it('acusa a linha que acaba dentro de um remendo, e recusa a separação que não separa', () => {
    expect(conferirPousos(pousado(30), (n) => (n === 'faixa' ? Infinity : null), (n) => n.startsWith('cima'))).toHaveLength(1);
    expect(() => conferirPousos(pousado(30), () => null, () => false)).toThrow(/nenhuma face/);
    expect(() => conferirPousos(pousado(30), () => null, () => true)).toThrow(/todas as faces/);
  });
});
