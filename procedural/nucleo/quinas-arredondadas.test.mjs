/* quinas-arredondadas.test.mjs — as quinas arredondadas de `solidoPelasVistas`, num gabinete de máquina: o raio medido na malha, a faixa que
   dobra com a face inclinada, o encontro de três quinas, e as recusas com a medida.
 * ---
 * defeito: raio que sai diferente do pedido, faixa que acaba num triângulo comprido ou se cruza em lascas com outra de raio diferente, e raio
 *   grande demais aceito, com sólido fechado e nenhuma face fina
 * escopo: [procedural/nucleo/quinas-arredondadas.js, procedural/nucleo/faixa-da-quina.js, procedural/nucleo/lacos-pelas-vistas.js]
 * camada: rapido
 * teto: 5
 * origem: em 2026-12-26 a pessoa viu conflito entre os cantos num desenho que passava por fechado e sem face fina
 * prova: procedural/nucleo/quinas-arredondadas.test.mjs
 * --- */
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { solidoPelasVistas } from './lacos-pelas-vistas.js';
import { PONTA_MAXIMA, cantoArredondado, larguraDaFaixa, planosDaQuina, pontaDaFaixa } from './quinas-arredondadas.js';

/* um gabinete de 500 x 700 x 800 mm; com `recuo`, a base da porta entra para dentro abaixo de 200 mm de altura */
const gabinete = (recuo = 0) => ({
  lado: { trechos: { base: [[recuo, 0], [800, 0]], fundo: [[800, 0], [800, 700]], tampa: [[800, 700], [0, 700]], ...(recuo ? { porta: [[0, 700], [0, 200]], rodape: [[0, 200], [recuo, 0]] } : { porta: [[0, 700], [0, 0]] }) } },
  frente: { trechos: { base: [[-250, 0], [250, 0]], dir: [[250, 0], [250, 700]], topo: [[250, 700], [-250, 700]], esq: [[-250, 700], [-250, 0]] } },
  planta: { trechos: { porta: [[-250, -1], [250, -1]], dir: [[250, -1], [250, 800]], fundo: [[250, 800], [-250, 800]], esq: [[-250, 800], [-250, -1]] } },
});
const TAMPA_PORTA = { nome: 'tampaPorta', entre: ['lado.tampa', 'lado.porta'] };
const TAMPA_DIR = { nome: 'tampaDir', entre: ['lado.tampa', 'frente.dir'] };
const PORTA_DIR = { nome: 'portaDir', entre: ['lado.porta', 'frente.dir'] };
const RODAPE_DIR = { nome: 'rodapeDir', entre: ['lado.rodape', 'frente.dir'] };
const com = (quinas, raio, faces = 2) => quinas.map((q) => ({ raio, faces, ...q }));
const feito = (recuo, quinas) => solidoPelasVistas({ ...gabinete(recuo), quinas });
const impressao = (s) => createHash('sha256').update(JSON.stringify(s)).digest('hex');
const escalar = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0);
/* os triângulos de cada face de nome começado por `nome` */
const triangulosDe = (s, nome) => s.triangulos.filter((_, i) => s.faces[s.faceDoTriangulo[i]].nomes.some((n) => n.startsWith(nome))).map((t) => t.map((k) => s.vertices[k]));

const normalDe = ([a, b, c]) => {
  const [u, w] = [b.map((v, e) => v - a[e]), c.map((v, e) => v - a[e])];
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  return n.map((v) => v / Math.hypot(...n));
};
/* o raio de cada faixa, só da malha: a face tangente a um cilindro tem 2 r tan(g / 2) de largura, com g o giro até a seguinte. A distância
   a um centro posto pelo raio esperado não serve: 5% de erro no raio aparece nela como 1,7% */
function raiosMedidos(s, nome, faces, primeira) {
  let antes = primeira;
  return Array.from({ length: faces }, (_, k) => {
    const tris = triangulosDe(s, `quina.${nome}.${k + 1}`);
    const normal = normalDe(tris[0]);
    const giro = Math.acos(escalar(antes, normal));
    antes = normal;
    return pontaDaFaixa(tris, [0, 0, 1]).largura / (2 * Math.tan(giro / 2));
  });
}

describe('as quinas arredondadas de solidoPelasVistas', () => {
  it('o raio medido na malha fica a até 2% do pedido, de 1 a 7 faces, e o corpo sai fechado', () => {
    for (const faces of [1, 2, 3, 7]) for (const raio of [20, 60, 150]) {
      const s = feito(0, com([TAMPA_DIR], raio, faces));
      expect(s.fechado).toBe(true);
      expect(s.faces.filter((f) => f.nomes[0].startsWith('quina.tampaDir.'))).toHaveLength(faces);
      for (const r of raiosMedidos(s, 'tampaDir', faces, [0, 1, 0])) expect(Math.abs(r / raio - 1)).toBeLessThan(0.02);
    }
  });

  it('a medida do raio acusa o raio errado plantado: 60 pedido, 63 construído', () => {
    const erros = raiosMedidos(feito(0, com([TAMPA_DIR], 63)), 'tampaDir', 2, [0, 1, 0]).map((r) => Math.abs(r / 60 - 1));
    expect(Math.min(...erros)).toBeGreaterThan(0.02);
  });

  it('sem o campo a saída não muda, e a lista vazia dá a mesma malha', () => {
    const semCampo = solidoPelasVistas(gabinete(60));
    expect(semCampo).not.toHaveProperty('quinas');
    const { quinas, ...vazia } = feito(60, []);
    expect(quinas).toEqual([]);
    expect(impressao(vazia)).toBe(impressao(semCampo));
  });

  it('é determinístico', () => {
    const pedido = com([TAMPA_PORTA, TAMPA_DIR, PORTA_DIR], 60, 3);
    expect(impressao(feito(0, pedido))).toBe(impressao(feito(0, pedido)));
  });

  it('três quinas no mesmo vértice se fecham num remendo tangente à esfera, com as faixas inteiras até ele', () => {
    for (const [faces, noRemendo] of [[1, 0], [2, 1], [3, 3]]) {
      const s = feito(0, com([TAMPA_PORTA, TAMPA_DIR, PORTA_DIR], 60, faces));
      const doRemendo = s.faces.filter((f) => f.nomes[0].startsWith('encontro.'));
      expect(s.fechado).toBe(true);
      expect(doRemendo).toHaveLength(noRemendo);
      if (noRemendo) expect(doRemendo[0].nomes[0]).toBe('encontro.portaDir+tampaDir+tampaPorta');
      for (const q of s.quinas) expect(q.ponta).toBeLessThan(0.6);
    }
  });

  it('três quinas de raios diferentes no mesmo vértice são recusadas antes do corte', () => {
    expect(() => feito(0, [{ ...TAMPA_PORTA, raio: 60 }, { ...TAMPA_DIR, raio: 40 }, { ...PORTA_DIR, raio: 60 }]))
      .toThrow(/portaDir, tampaDir, tampaPorta chegam ao mesmo vértice.*dê às três o mesmo raio/);
  });

  it('a faixa que segue reta sobre a face inclinada é recusada pela ponta, e com a quina dela dobra e chega ao fundo', () => {
    expect(() => feito(60, com([PORTA_DIR], 60))).toThrow(/portaDir.*acaba em ponta, afinando por [\d,]+ larguras.*segue reta sobre lado\.rodape, que se inclina [\d,]+ graus em relação a lado\.porta; arredonde também a quina entre lado\.rodape e frente\.dir/);
    const s = feito(60, com([PORTA_DIR, RODAPE_DIR], 60));
    expect(s.fechado).toBe(true);
    for (const q of s.quinas) expect(q.ponta).toBeLessThan(0.3);
    expect(Math.min(...triangulosDe(s, 'quina.rodapeDir.').flat().map((p) => p[1]))).toBeCloseTo(0, 3);
  });

  it('a medida da ponta: o controle reto dá 0, a esquadria de 45 graus dá até 1, e a ponta plantada por `cortes` passa do limite', () => {
    const reto = feito(0, com([TAMPA_DIR], 60));
    expect(reto.quinas[0].ponta).toBeCloseTo(0, 3);
    const esquadria = [[[0, 0, 0], [300, 0, 0], [240, 60, 0]], [[0, 0, 0], [240, 60, 0], [0, 60, 0]]];
    expect(pontaDaFaixa(esquadria, [1, 0, 0]).ponta).toBeCloseTo(0.95, 2);
    /* os mesmos planos da quina reta, postos como cortes de três pontos, que nada conferem: o defeito do desenho de 2026-12-26 */
    const { planos } = planosDaQuina([{ normal: [0, 0, -1], d: 0 }, { normal: [1, 0, 0], d: 250 }], 60, 2);
    const cortes = planos.map(({ normal, d }, k) => {
      const p = (y, t) => [normal[0] * d - normal[2] * t, y, normal[2] * d + normal[0] * t];
      return { nome: `reta${k}`, pontos: [['a', p(0, 0)], ['b', p(0, -50)], ['c', p(500, 0)]] };
    });
    const s = solidoPelasVistas({ ...gabinete(60), cortes });
    expect(s.fechado).toBe(true);
    const pontas = [0, 1].map((k) => pontaDaFaixa(triangulosDe(s, `corte.reta${k}`), [0, 1, 0]).ponta);
    expect(Math.max(...pontas)).toBeGreaterThan(PONTA_MAXIMA);
  });

  it('o raio que não cabe é recusado com o que serve, e o que serve é aceito', () => {
    let texto = '';
    try { feito(0, com([TAMPA_DIR, { nome: 'tampaEsq', entre: ['lado.tampa', 'frente.esq'] }], 300)); } catch (e) { texto = e.message; }
    expect(texto).toMatch(/quina tampaDir: o raio de 300 mm não cabe.*Serve até [\d,]+ mm/);
    const serve = Number(/Serve até ([\d,]+) mm/.exec(texto)[1].replace(',', '.'));
    const esq = { nome: 'tampaEsq', entre: ['lado.tampa', 'frente.esq'], raio: 300 };
    expect(feito(0, [{ ...TAMPA_DIR, raio: serve }, esq]).fechado).toBe(true);
    expect(() => feito(0, [{ ...TAMPA_DIR, raio: serve + 1 }, esq])).toThrow('não cabe');
  });

  it('recusa pelo nome a face que não existe, as que não se encontram, o canto para dentro e a quina repetida', () => {
    expect(() => feito(0, com([{ nome: 'x', entre: ['lado.tanpa', 'frente.dir'] }], 20))).toThrow(/a face lado\.tanpa não existe neste corpo; as que têm face são .*lado\.tampa/);
    expect(() => feito(0, com([{ nome: 'x', entre: ['lado.tampa', 'lado.base'] }], 20))).toThrow(/não se encontram em nenhuma aresta; lado\.tampa faz quina com .*lado\.porta/);
    expect(() => feito(0, com([TAMPA_DIR, { ...TAMPA_DIR, nome: 'outra' }], 20))).toThrow(/já é da quina tampaDir/);
    const degrau = gabinete();
    degrau.lado.trechos = { base: [[0, 0], [800, 0]], fundo: [[800, 0], [800, 700]], tampa: [[800, 700], [300, 700]], espelho: [[300, 700], [300, 400]], piso: [[300, 400], [0, 400]], porta: [[0, 400], [0, 0]] };
    expect(() => solidoPelasVistas({ ...degrau, quinas: com([{ nome: 'x', entre: ['lado.espelho', 'lado.piso'] }], 20) })).toThrow('canto para dentro');
    for (const [q, texto] of [[{ ...TAMPA_DIR, raio: 0 }, 'maior que zero'], [{ ...TAMPA_DIR, raio: 20, faces: 13 }, 'inteiro de 1 a 12'], [{ ...TAMPA_DIR, nome: 'a.b', raio: 20 }, 'sem ponto']]) expect(() => feito(0, [q])).toThrow(texto);
  });
});

/* um gabinete com o alto desenhado por `alto`, de trás para a frente, em [z, y] */
const comAlto = (alto) => {
  const g = gabinete();
  const pontos = [[0, 0], [800, 0], ...alto.map(([, p]) => p), [0, alto.at(-1)[2][1]]];
  const nomes = ['base', 'fundo', ...alto.map(([n]) => n)];
  g.lado.trechos = Object.fromEntries([...nomes.map((n, i) => [n, [pontos[i], pontos[i + 1]]]), ['porta', [pontos.at(-1), [0, 0]]]]);
  return g;
};
const RASGO = comAlto([['tampaA', [800, 700], [500, 700]], ['desce', [500, 700], [500, 500]], ['vale', [500, 500], [300, 500]], ['sobe', [300, 500], [300, 700]], ['tampaB', [300, 700], [0, 700]]]);
const CUME = comAlto([['tampa', [800, 700], [500, 700]], ['desce', [500, 700], [500, 400]], ['vale', [500, 400], [300, 400]], ['sobe', [300, 400], [150, 700]], ['ladeira', [150, 700], [0, 400]]]);
const DEGRAU = comAlto([['tampa', [800, 700], [300, 700]], ['espelho', [300, 700], [300, 400]], ['piso', [300, 400], [0, 400]]]);
const doAlto = (nome, face, raio = 60) => ({ nome, entre: [`lado.${face}`, 'frente.dir'], raio, faces: 2 });
const recusa = (f) => { try { f(); } catch (e) { return e.message; } return 'aceito'; };

describe('o que o corte alcança (revisão adversarial de 2026-12-26)', () => {
  it('o cume isolado que toca a reta da quina longe dela é recusado, com o lugar', () => {
    expect(recusa(() => solidoPelasVistas({ ...CUME, quinas: [doAlto('x', 'tampa')] }))).toMatch(/o corte alcança outra parte do corpo, em \[250; 700; 150\], longe da quina/);
  });

  it('a quina de um degrau, em que o corpo segue para fora do plano, é recusada com a medida e a face', () => {
    expect(recusa(() => solidoPelasVistas({ ...DEGRAU, quinas: [doAlto('x', 'piso')] }))).toMatch(/o corpo passa 300 mm para fora do plano de lado\.piso.*Nenhum raio menor serve/);
    expect(solidoPelasVistas({ ...DEGRAU, quinas: [doAlto('x', 'tampa')] }).fechado).toBe(true);
  });

  it('dois trechos no mesmo plano: pedir um é recusado, pedir os dois dá a cada um o nome dele, e raios diferentes são recusados', () => {
    expect(recusa(() => solidoPelasVistas({ ...RASGO, quinas: [doAlto('a', 'tampaA')] }))).toMatch(/quina a: a aresta entre .*lado\.tampaB.* está nos mesmos dois planos da pedida.*peça as duas/);
    const s = solidoPelasVistas({ ...RASGO, quinas: [doAlto('a', 'tampaA'), doAlto('b', 'tampaB')] });
    expect(s.fechado).toBe(true);
    expect(s.quinas.map((q) => [q.nome, q.arestas.map((a) => [a.entre, a.comprimento])])).toEqual([['a', [[['lado.tampaA', 'frente.dir'], 300]]], ['b', [[['lado.tampaB', 'frente.dir'], 300]]]]);
    expect(s.faces.flatMap((f) => f.nomes).filter((n) => n.startsWith('quina.'))).toEqual(['quina.a.1', 'quina.b.1', 'quina.a.2', 'quina.b.2']);
    expect(recusa(() => solidoPelasVistas({ ...RASGO, quinas: [doAlto('a', 'tampaA'), doAlto('b', 'tampaB', 40)] }))).toMatch(/as quinas a e b ficam nos mesmos dois planos.*mesmo raio/);
  });

  it('no topo em L, a causa é o canto para dentro, e não a face vizinha dele', () => {
    const pts = [[0, 0], [600, 0], [600, 200], [200, 200], [200, 600], [0, 600]];
    const caixa = (u, v) => ({ trechos: { base: [[u[0], 0], [u[1], 0]], fim: [[u[1], 0], [u[1], v]], tampa: [[u[1], v], [u[0], v]], inicio: [[u[0], v], [u[0], 0]] } });
    const L = { lado: caixa([-9, 609], 300), frente: caixa([-9, 609], 300), planta: { trechos: Object.fromEntries(pts.map((p, i) => [`t${i}`, [p, pts[(i + 1) % 6]]])) } };
    const quinas = pts.map((_, i) => ({ nome: `n${i}`, entre: ['lado.tampa', `planta.t${i}`], raio: 20 }));
    expect(recusa(() => solidoPelasVistas({ ...L, quinas }))).toMatch(/quina n2: .*o corpo passa 400 mm para fora do plano de planta\.t2/);
  });

  it('a face que a curva engole inteira é recusada pelo nome', () => {
    const cortes = [{ nome: 'bico', pontos: [['a', [250, 680, 0]], ['b', [230, 700, 0]], ['c', [250, 700, 20]]] }];
    expect(recusa(() => solidoPelasVistas({ ...gabinete(), cortes, quinas: com([TAMPA_DIR], 80) }))).toMatch(/a face corte\.bico some inteira/);
    expect(solidoPelasVistas({ ...gabinete(), cortes, quinas: com([TAMPA_DIR], 10) }).fechado).toBe(true);
  });
});

describe('a geometria e a resposta das recusas (revisão adversarial de 2026-12-26)', () => {
  it('cada plano da quina e do remendo fica à distância pedida do eixo e do centro', () => {
    const eixo = [190, 640, 0];
    const { planos } = planosDaQuina([{ normal: [0, 1, 0], d: 700 }, { normal: [1, 0, 0], d: 250 }], 60, 3);
    for (const { normal, d } of planos) expect(d - escalar(normal, eixo)).toBeCloseTo(60, 6);
    const s = feito(0, com([TAMPA_PORTA, TAMPA_DIR, PORTA_DIR], 60, 3));
    const doRemendo = triangulosDe(s, 'encontro.');
    expect(doRemendo.length).toBeGreaterThan(2);
    for (const t of doRemendo) expect(escalar(normalDe(t), t[0].map((v, e) => v - [190, 640, 60][e]))).toBeCloseTo(60, 2);
  });

  it('as faces vão da primeira de `entre` à segunda, e o resultado diz o eixo e a normal de cada uma', () => {
    const { quinas: [direta], ...s } = feito(0, com([TAMPA_DIR], 60));
    const { quinas: [inversa] } = feito(0, com([{ ...TAMPA_DIR, entre: ['frente.dir', 'lado.tampa'] }], 60));
    expect(direta.arestas[0].entre).toEqual(['lado.tampa', 'frente.dir']);
    expect(direta.arestas[0].normais[0][1]).toBeGreaterThan(direta.arestas[0].normais[1][1]);
    expect(inversa.arestas[0].normais).toEqual([...direta.arestas[0].normais].reverse());
    expect(normalDe(triangulosDe(s, 'quina.tampaDir.1')[0])[1]).toBeCloseTo(direta.arestas[0].normais[0][1], 4);
    expect(Math.abs(direta.arestas[0].eixo[2])).toBe(1);
  });

  it('o canto agudo acaba em esquadria comprida, e é aceito: o triângulo com as três quinas do topo, e a cunha com uma só, que a face virada para trás corta', () => {
    const topo = (angulos, quantas) => {
      const pts = angulos.map((g) => [400 * Math.cos((g * Math.PI) / 180), 400 * Math.sin((g * Math.PI) / 180)]);
      const caixa = (nome) => ({ trechos: { base: [[-420, 0], [420, 0]], fim: [[420, 0], [420, 300]], [nome]: [[420, 300], [-420, 300]], inicio: [[-420, 300], [-420, 0]] } });
      const s = solidoPelasVistas({ lado: caixa('tampa'), frente: caixa('topo'), planta: { trechos: Object.fromEntries(pts.map((p, i) => [`t${i}`, [p, pts[(i + 1) % 3]]])) },
        quinas: pts.slice(0, quantas).map((_, i) => ({ nome: `n${i}`, entre: ['lado.tampa', `planta.t${i}`], raio: 20 })) });
      expect(s.fechado).toBe(true);
      for (const q of s.quinas) expect(q.ponta).toBeGreaterThan(PONTA_MAXIMA);
    };
    topo([90, 210, 330], 3);
    topo([0, 160, 200], 1);
  });

  it('a ponta de menos de 2 larguras também é recusada: a base que recua 24 graus', () => {
    const texto = recusa(() => feito(90, com([PORTA_DIR], 60)));
    const afina = Number(/afinando por ([\d,]+) larguras/.exec(texto)?.[1].replace(',', '.'));
    expect(afina).toBeGreaterThan(PONTA_MAXIMA);
    expect(afina).toBeLessThan(1.9);
  });

  it('duas quinas de raios bem diferentes no mesmo vértice: a causa dita é a vizinha', () => {
    expect(recusa(() => feito(0, [{ ...TAMPA_PORTA, raio: 120 }, { ...TAMPA_DIR, raio: 40 }]))).toMatch(/quina tampaDir: .*encontra a da quina tampaPorta, de raio 120.*com a quina tampaPorta também a 40 mm, serve/);
  });

  it('o raio enorme ainda recebe o que serve, e o minúsculo, o menor que serve', () => {
    for (const raio of [600, 1e5, 1e9]) expect(recusa(() => feito(0, com([TAMPA_DIR], raio)))).toMatch(/Serve até 499,9 mm/);
    expect(recusa(() => feito(0, com([TAMPA_DIR], 1e-6)))).toMatch(/o raio de 0,000001 mm é pequeno demais.*Serve a partir de 0,075 mm/);
    expect(feito(0, com([TAMPA_DIR], 0.075)).fechado).toBe(true);
    expect(larguraDaFaixa(0.075, Math.PI / 2, 2)).toBeGreaterThanOrEqual(0.04);
  });

  it('as três do mesmo encontro recebem o valor juntas, e ele serve para as três', () => {
    const tres = [TAMPA_PORTA, TAMPA_DIR, PORTA_DIR];
    expect(recusa(() => feito(0, com(tres, 600)))).toMatch(/Serve até 499,9 mm \(com portaDir, tampaDir, do mesmo encontro/);
    expect(feito(0, com(tres, 499.9)).fechado).toBe(true);
  });

  it('quando a outra quina toma a face toda, a resposta é a fração que serve para todas', () => {
    const texto = recusa(() => feito(0, [{ ...TAMPA_DIR, raio: 10 }, { nome: 'tampaEsq', entre: ['lado.tampa', 'frente.esq'], raio: 500 }]));
    const k = Number(/com todas a ([\d,]+)% do pedido, serve/.exec(texto)[1].replace(',', '.')) / 100;
    expect(feito(0, [{ ...TAMPA_DIR, raio: 10 * k }, { nome: 'tampaEsq', entre: ['lado.tampa', 'frente.esq'], raio: 500 * k }]).fechado).toBe(true);
  });

  it('a quina quase plana é recusada pelo giro dela, e não como se não existisse; e o campo nulo é dito nulo', () => {
    const plana = comAlto([['t2', [800, 696], [400, 700]], ['t1', [400, 700], [0, 700]]]);
    plana.lado.trechos.fundo = [[800, 0], [800, 696]];
    const quinas = [{ nome: 'x', entre: ['lado.t1', 'lado.t2'], raio: 60 }];
    expect(recusa(() => solidoPelasVistas({ ...plana, quinas }))).toMatch(/se encontram com 0,57\d? graus de giro, e abaixo de 1/);
    expect(recusa(() => solidoPelasVistas({ ...gabinete(), quinas: null }))).toMatch(/quinas: recebido null/);
  });
});

describe('cantoArredondado', () => {
  it('dá na planta os mesmos planos da quina do sólido', () => {
    const { planos } = planosDaQuina([{ normal: [0, -1, 0], d: 0 }, { normal: [1, 0, 0], d: 500 }], 80, 2);
    const pts = cantoArredondado([0, 0], [500, 0], [500, 300], { raio: 80, faces: 2 });
    expect(pts).toHaveLength(3);
    planos.forEach(({ normal, d }, k) => { for (const p of [pts[k], pts[k + 1]]) expect(escalar(normal, [...p, 0])).toBeCloseTo(d, 6); });
  });

  it('recusa o raio que passa do lado, com o que serve, e o canto que não vira', () => {
    expect(() => cantoArredondado([0, 0], [500, 0], [500, 30], { raio: 80 })).toThrow('serve até 30 mm');
    expect(() => cantoArredondado([0, 0], [500, 0], [900, 0], { raio: 80 })).toThrow('não há canto');
  });
});
