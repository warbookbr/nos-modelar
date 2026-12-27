/* O carro com `raioDosCantos`, no estilo brinquedo dos 19 perfis: fechado, sem face fina, no teto de triângulos, com o raio que cabe em cada um e
   com as faixas arredondadas inteiras depois da união da cabine com o corpo de baixo, que o ajudante das quinas não vê.
 * ---
 * defeito: faixa arredondada que acaba em ponta ou é cortada em lasca, ou linha de coluna que acaba no meio da faixa da cintura, onde a cabine e o corpo de baixo se encontram; e o detalhe que acaba fora das linhas do canto (farol, lanterna, para-choque, vidro, saia)
 * escopo: [procedural/familias/carro-lowpoly/arredondado.js, procedural/familias/carro-lowpoly/pontas.js, procedural/familias/carro-lowpoly/vidros.js, procedural/familias/carro-lowpoly/camadas.js, procedural/familias/carro-lowpoly/detalhes.js, procedural/nucleo/quinas-arredondadas.js, procedural/nucleo/encontro-das-faixas.js]
 * camada: lento
 * teto: 30
 * origem: em 2026-12-26 a pessoa viu conflito entre os cantos do sedã num desenho fechado e com 0 face fina, e depois as colunas fora das linhas de baixo em carros sem nenhum achado; a segunda conferência, a do pé das colunas, vem daí, e a das pontas, dos quatro detalhes que ela viu nos 19 aceitos
 * prova: procedural/familias/carro-lowpoly/arredondado.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { solidoPelasVistas } from '../../nucleo/lacos-pelas-vistas.js';
import { conferirFaixas, conferirPousos, largurasDasFaixas } from '../../nucleo/encontro-das-faixas.js';
import { planosDaQuina } from '../../nucleo/quinas-arredondadas.js';
import { camadasDaFamilia } from './camadas.js';
import { CONTRATO_LIDO, parametrosDoCarro } from './index.js';
import { conferirPontas } from './pontas.js';
import { carroceriaDasVistas, facesFinas, solidoDoCarro } from './solido.js';

const RAIO = 110;
const PERFIS = Object.keys(CONTRATO_LIDO.perfis);
const brinquedo = (perfil, mais = {}) => parametrosDoCarro({ perfil, estilo: 'brinquedo', ...mais });
const seda = () => brinquedo('base');
const partes = (s) => [s.carroceria, ...['vidros', 'paraChoques', 'farois', 'grade', 'lanternas', 'rodas'].flatMap((k) => Object.values(s[k]))];

const faixasDe = ({ corpoDeBaixo, estufa }) => largurasDasFaixas({ 'corpoDeBaixo:': corpoDeBaixo.quinas, 'estufa:': estufa.quinas });
const conferir = (s) => conferirFaixas(s.carroceria, faixasDe(s.camadas));
const daCabine = (nome) => nome.startsWith('estufa:');

/* os perfis cuja lataria em volta da roda não deixa o raio pedido */
const RAIO_MENOR = { compacto: 102.4, hatch: 95.3, 'conversivel-compacto': 107.4, roadster: 101.1 };

describe('o carro de brinquedo com os cantos arredondados', () => {
  it.each(PERFIS)('%s: fechado, sem face fina, no teto, com o raio que cabe e as faixas inteiras depois da união', (perfil) => {
    const s = solidoDoCarro(brinquedo(perfil));
    expect(s.esqueleto.raio).toBeCloseTo(RAIO_MENOR[perfil] ?? RAIO, 1);
    expect(partes(s).every((c) => c.fechado)).toBe(true);
    expect(facesFinas(s.carroceria)).toBe(0);
    expect(s.numeroDeTriangulos).toBeLessThanOrEqual(s.esqueleto.cabineAberta ? 2700 : 2000);
    expect(conferir(s)).toEqual([]);
    /* toda linha de coluna acaba no plano ou numa linha da faixa da cintura, que passa inteira por fora da cabine */
    expect(conferirPousos(s.carroceria, faixasDe(s.camadas), daCabine)).toEqual([]);
    /* e os detalhes acabam nas linhas do canto */
    expect(conferirPontas(s)).toEqual([]);
    /* e nenhum lado de janela tem quebra: o corte só do pedaço que chega perto da coluna deixava uma na perua */
    expect(Object.values(s.esqueleto.janelas ?? {}).filter((janela) => janela.length !== 4)).toEqual([]);
    /* o canto de baixo de cada janela do lado é inteiro: um lado só sobe de cada ponta do peitoril, e nenhum é um trecho curto */
    for (const janela of Object.values(s.esqueleto.janelas ?? {})) expect(Math.min(...janela.map((q, i) => Math.hypot(q[0] - janela[(i + 1) % janela.length][0], q[1] - janela[(i + 1) % janela.length][1])))).toBeGreaterThan(s.esqueleto.raio / 2);
  });

  /* a face lateral da cabine passa a `recuo` raios da lateral, na altura da aresta do meio da curva: como era, e exatamente nela */
  const MEIO = 1 - Math.SQRT1_2 / Math.cos(Math.PI / 12);
  it.each(['base', 'suv', 'van', 'conversivel'].flatMap((perfil) => [[perfil, 'fora do meio', MEIO - 0.06], [perfil, 'no meio', MEIO]]))('o defeito plantado, %s: a cabine alargada, %s da curva, morde a faixa da cintura', (perfil, _, recuo) => {
    const { camadas, internas, esqueleto: { raio, corpo } } = camadasDaFamilia(brinquedo(perfil));
    const { estufa } = camadas;
    /* o pé desce 0,6 raio dentro do corpo; o alto fica */
    const alto = estufa.frente.trechos.vidroLateralEsq[1];
    const [xMeio, yMeio] = [corpo.at(-1)[0] - recuo * raio, corpo.at(-1)[1] - MEIO * raio];
    const y = corpo.at(-1)[1] - 0.6 * raio;
    const x = xMeio + ((alto[0] - xMeio) * (y - yMeio)) / (alto[1] - yMeio);
    const yBaixo = Math.min(...Object.values(estufa.lado.trechos).flat().map((q) => q[1]));
    const naReta = (pts) => pts.map((q, i) => { if (q[1] > yBaixo + 1e-6) return q; const o = pts[i ? i - 1 : i + 1]; return o[1] > yBaixo + 1e-6 ? [q[0] + ((o[0] - q[0]) * (y - q[1])) / (o[1] - q[1]), y] : [q[0], y]; });
    const { trechos } = estufa.lado;
    const ladoNovo = Object.fromEntries(Object.entries(trechos).filter(([n]) => n !== 'fundo').map(([n, pts]) => [n, naReta(pts)]));
    const atras = (ladoNovo.vidroTraseiro ?? ladoNovo.trasDaMoldura).at(-1);
    ladoNovo.fundo = [atras, ladoNovo.paraBrisa[0]];
    const lado = [[x, y], alto];
    const outro = lado.map(([a, b]) => [-a, b]).reverse();
    const planta = Object.fromEntries(Object.entries(estufa.planta.trechos).map(([n, pts]) => [n, pts.map(([a, z]) => [Math.sign(a) * (x + 1), z + Math.sign(z - (ladoNovo.paraBrisa[0][0] + atras[0]) / 2) * raio])]));
    const larga = { ...estufa, lado: { trechos: ladoNovo }, frente: { trechos: { vidroLateralEsq: lado, teto: [alto, outro[0]], vidroLateralDir: outro, fundo: [outro[1], lado[0]] } }, planta: { trechos: planta } };
    const pousos = (cabine) => conferirPousos(carroceriaDasVistas({ ...camadas, estufa: cabine }, internas), faixasDe({ corpoDeBaixo: solidoPelasVistas(camadas.corpoDeBaixo), estufa: solidoPelasVistas(cabine) }), daCabine);
    expect(pousos(estufa)).toEqual([]);
    expect(pousos(larga).filter((d) => d.tipo === 'mordida').length).toBeGreaterThanOrEqual(4);
    if (recuo !== MEIO) expect(pousos(larga).filter((d) => d.tipo === 'pouso').length).toBeGreaterThanOrEqual(4);
  });

  it('com o para-choque na lataria ele não some, e o raio menor pedido é o que sai', () => {
    const s = solidoDoCarro(brinquedo('base', { paraChoque: 'na-lataria', raioDosCantos: 80 }));
    expect(s.esqueleto.raio).toBe(80);
    expect(s.carroceria.fechado).toBe(true);
    expect(Math.max(...s.carroceria.vertices.map((v) => v[2]))).toBeCloseTo(s.esqueleto.A.zFrente, 1);
  });

  it('o defeito plantado: a cabine do hatch pousada na curva de trás deixa faixas cortadas em lasca', () => {
    const { camadas, internas, esqueleto } = camadasDaFamilia(brinquedo('hatch'));
    const recuo = 0.75 * esqueleto.raio;
    const paraTras = (trechos, eixo) => Object.fromEntries(Object.entries(trechos).map(([n, pts]) => [n, pts.map((q) => q.map((v, e) => (e === eixo ? v - recuo : v)))]));
    const { estufa } = camadas;
    const errada = { ...estufa, lado: { trechos: paraTras(estufa.lado.trechos, 0) }, planta: { trechos: paraTras(estufa.planta.trechos, 1) } };
    const acusa = (cabine) => conferirFaixas(carroceriaDasVistas({ ...camadas, estufa: cabine }, internas), largurasDasFaixas({ 'corpoDeBaixo:': solidoPelasVistas(camadas.corpoDeBaixo).quinas, 'estufa:': solidoPelasVistas(cabine).quinas }));
    expect(acusa(estufa)).toEqual([]);
    expect(acusa(errada).length).toBeGreaterThan(0);
  });

  it('o defeito plantado: sem as quinas da saia, o corpo de baixo é recusado, e o corte sem conferência acaba em ponta', () => {
    const { corpoDeBaixo } = camadasDaFamilia(seda()).camadas;
    const semSaia = { ...corpoDeBaixo, quinas: corpoDeBaixo.quinas.filter((q) => !/Saia/.test(q.nome)) };
    expect(() => solidoPelasVistas(semSaia)).toThrow(/acaba em ponta/);
    const { quinas, ...vistas } = corpoDeBaixo;
    const zFrente = vistas.lado.trechos.frente[0][0];
    const x = vistas.frente.trechos.lateralEsq[0][0];
    /* os planos do mesmo raio, retos até o chão, como cortes de três pontos, que nada conferem */
    const cortes = planosDaQuina([{ normal: [0, 0, 1], d: zFrente }, { normal: [1, 0, 0], d: x }], RAIO, 2).planos.map(({ normal: [nx, , nz], d }, k) => {
      const em = (y, t) => [nx * d + nz * t, y, nz * d - nx * t];
      return { nome: `reta${k}`, pontos: [['a', em(0, 0)], ['b', em(0, 50)], ['c', em(500, 0)]] };
    });
    const reto = solidoPelasVistas({ ...vistas, cortes });
    expect(quinas.length).toBeGreaterThan(0);
    expect(conferirFaixas(reto, (n) => (n.startsWith('corte.reta') ? 2 * RAIO * Math.tan(Math.PI / 12) : null)).map((d) => d.tipo)).toContain('ponta');
  });

  /* cada defeito na malha pronta: a peça `parte` com cada vértice trocado por `muda` */
  const mover = (peca, muda) => ({ ...peca, vertices: peca.vertices.map(muda) });
  const daFace = (corpo, nome) => new Set(corpo.triangulos.filter((_, t) => corpo.faces[corpo.faceDoTriangulo[t]].nomes.includes(nome)).flat());
  it('os defeitos plantados: a ponta, a parede dela, a quebra do capô, o filete e a saia fora da linha são acusados, cada um pelo tipo e pela medida', () => {
    const s = solidoDoCarro(brinquedo('minivan'));
    const { farois, paraChoques, vidros, carroceria, esqueleto: { perfil } } = s;
    const farolEsq = mover(farois.farolEsq, ([x, y, z]) => [x, y, z + 25]);
    expect(conferirPontas({ ...s, farois: { ...farois, farolEsq } })).toEqual([{ tipo: 'ponta', parte: 'farolEsq', medida: 25 }]);
    const { paraChoqueTraseiro } = paraChoques;
    const daPonta = Math.max(...paraChoqueTraseiro.vertices.map((v) => v[2]));
    const comParede = mover(paraChoqueTraseiro, ([x, y, z]) => [z > daPonta - 1 ? x + Math.sign(x) * 12 : x, y, z]);
    expect(conferirPontas({ ...s, paraChoques: { ...paraChoques, paraChoqueTraseiro: comParede } })).toEqual([{ tipo: 'parede', parte: 'paraChoqueTraseiro', medida: 12 }]);
    const janelaFixaEsq = mover(vidros.janelaFixaEsq, ([x, y, z]) => [x, y, z - 30]);
    const [filete, ...resto] = conferirPontas({ ...s, vidros: { ...vidros, janelaFixaEsq } });
    expect([filete.tipo, filete.parte, resto]).toEqual(['filete', 'janelaFixaEsq', []]);
    expect(filete.medida).toBeLessThan(10);
    const daSaia = daFace(carroceria, 'corpoDeBaixo:lado.saiaTraseira');
    const fundo = Math.min(...carroceria.vertices.map((v) => v[1]));
    const curta = mover(carroceria, ([x, y, z], v) => [x, daSaia.has(v) && y < fundo + 1 ? y + 17 : y, z]);
    expect(conferirPontas({ ...s, carroceria: curta })).toEqual([{ tipo: 'saia', parte: 'saiaTraseira', medida: 17 }]);
    /* o capô do sedã, que muda 10 graus, com a linha do meio 40 mm mais alta */
    const base = solidoDoCarro(seda());
    const [zMeio] = base.esqueleto.perfil.capo[0];
    const doCapo = daFace(base.carroceria, 'corpoDeBaixo:lado.capo');
    const alto = mover(base.carroceria, ([x, y, z], v) => [x, doCapo.has(v) && Math.abs(z - zMeio) < 1 ? y + 40 : y, z]);
    expect(conferirPontas({ ...base, carroceria: alto }).map((d) => d.tipo)).toEqual(['quebra']);
    expect(perfil.capo).toEqual([]);
    expect(() => conferirPontas(solidoDoCarro(parametrosDoCarro({ perfil: 'base' })))).toThrow(/raioDosCantos/);
  });
});
