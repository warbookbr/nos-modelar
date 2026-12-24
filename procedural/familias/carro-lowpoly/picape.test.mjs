/* A picape de cabine simples (`perfilDaTraseira: 'picape'`), a que a pessoa aprovou por desenho: a malha fechada em até 2.000 triângulos, a
   caçamba aberta por cima, com piso e um volume de chapa cheia sobre cada roda, a parede da cabine em pé, a frente com as três linhas
   paralelas, cada posição de lado contra o desenho comprimido, os extremos de faixa e as recusas próprias, com a conta conferida contra o
   esqueleto.
 * ---
 * defeito: caçamba tampada, sem piso ou furada pelo arco da roda, parede da cabine deitada, linha da porta fora da inclinação do
 *   para-brisa, posição fora do desenho, linha da cabine ou da tampa faltando, piso pintado como bolsão da roda, malha aberta ou acima de
 *   2.000 triângulos, extremo de faixa que quebra a picape sem recusa, e conta de restrição que se afasta da geometria
 * escopo: [procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/cacamba.js, procedural/familias/carro-lowpoly/detalhes.js, procedural/familias/carro-lowpoly/familia.json]
 * camada: lento
 * teto: 40
 * origem: a pessoa aprovou por desenho a picape de cabine simples com a parede de trás em pé, 2026-12-24
 * prova: procedural/familias/carro-lowpoly/picape.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { avaliarRestricao, escolhasDaFamilia } from '../../../src/autoria/familia.js';
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
import { criarRegistroDeFamilias } from '../index.js';
import { MATERIAIS, MATERIAL_DOS_BOLSOES, gerarPassos } from '../../pecas/carro-lowpoly-base/receita.js';
import { vistasDaCacamba } from './cacamba.js';
import { bolsoesDasRodas, camadasDaFamilia, noBolsao } from './camadas.js';
import { CACAMBA, esqueletoDaFamilia } from './contornos.js';
import { CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';
import { carroceriaDasVistas, solidoDoCarro } from './solido.js';

const escolhas = escolhasDaFamilia(CONTRATO_LIDO);
const picape = (parametros = {}) => carroLowpoly({ perfil: 'picape', ...parametros });
/* a picape com um parâmetro que o contrato não deixaria passar */
const semContrato = (parametros) => solidoDoCarro({ ...parametrosDoCarro({ perfil: 'picape' }), ...parametros });
const recusa = (pedido) => { try { parametrosDoCarro({ perfil: 'picape', ...pedido }); } catch (e) { return e; } return null; };
const TETO_DA_PICAPE = 2000;

/* as alturas em que a vertical por [x, z] cruza a carroceria, de cima para baixo */
function naVertical(c, x, z) {
  const ys = [];
  for (const t of c.triangulos) {
    const [a, b, d] = t.map((k) => c.vertices[k]);
    const det = (b[0] - a[0]) * (d[2] - a[2]) - (d[0] - a[0]) * (b[2] - a[2]);
    if (Math.abs(det) < 1e-9) continue;
    const u = ((x - a[0]) * (d[2] - a[2]) - (d[0] - a[0]) * (z - a[2])) / det;
    const v = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / det;
    if (u >= 0 && v >= 0 && u + v <= 1) ys.push(a[1] + u * (b[1] - a[1]) + v * (d[1] - a[1]));
  }
  return ys.sort((p, q) => q - p);
}
/* a caçamba por dentro, numa grade de verticais: a altura do que se vê de cima e a chapa entre isso e o que há embaixo */
function porDentro(c, { cacamba }) {
  const pontos = [];
  for (let i = 0; i < 20; i += 1) for (let j = 0; j < 20; j += 1) {
    const [x, z] = [-cacamba.x + (2 * cacamba.x * (i + 0.47)) / 20, cacamba.zTras + ((cacamba.zFrente - cacamba.zTras) * (j + 0.47)) / 20];
    const [alto, fundo] = naVertical(c, x, z);
    const sobreARoda = Math.abs(x) > cacamba.volume.x && z > cacamba.volume.zTras && z < cacamba.volume.zFrente;
    pontos.push({ x, z, alto, chapa: alto - fundo, sobreARoda });
  }
  return pontos;
}
const tampados = (pontos, { cacamba }) => pontos.filter(({ alto }) => !(alto < cacamba.borda - 1));
const semPiso = (pontos, { cacamba }) => pontos.filter(({ alto, sobreARoda }) => !(Math.abs(alto - (sobreARoda ? cacamba.volume.y : cacamba.piso)) < 0.1));
/* sobre o para-choque de trás, que é peça à parte e enche o recorte dele, a chapa é a folga do piso a ele */
const furados = (pontos, { paraChoques }) => pontos.filter(({ z, chapa }) => !(chapa >= (z < paraChoques.traseiro.zDe ? CACAMBA.sobreOParaChoque - 0.1 : CACAMBA.capa - 6)));

const normal = (c, t) => {
  const [a, b, d] = t.map((k) => c.vertices[k]);
  const [u, w] = [b, d].map((q) => q.map((x, i) => x - a[i]));
  return { n: [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], pts: [a, b, d], L: Math.max(Math.hypot(...u), Math.hypot(...w), Math.hypot(...b.map((x, i) => x - d[i]))) };
};
const finas = ({ carroceria: c }) => c.triangulos.filter((t) => { const { n, L } = normal(c, t); return Math.hypot(...n) / 2 / (L * L) < LIMITE_DE_FACE_FINA; }).length;
/* as faces verticais oblíquas do canto, entre o para-choque e a linha do ombro */
const obliquas = ({ carroceria: c, esqueleto: { corpo, A, paraChoques } }) => {
  const yDoOmbro = Math.max(...corpo.filter(([x]) => Math.abs(x - A.meiaLargura) < 1e-6).map(([, y]) => y));
  return c.triangulos.filter((t) => {
    const { n, pts } = normal(c, t);
    const angulo = (Math.atan2(Math.abs(n[0]), Math.abs(n[2])) * 180) / Math.PI;
    const pc = pts[0][2] > 0 ? paraChoques.dianteiro : paraChoques.traseiro;
    const ys = pts.map(([, y]) => y);
    return Math.abs(n[1]) < 0.01 * Math.hypot(...n) && angulo > 5 && angulo < 85 && Math.max(...ys) > pc.yAte + 0.5 && Math.min(...ys) < yDoOmbro - 0.5;
  }).length;
};
/* as faces da estufa atrás da linha da cabine com a caçamba: a cabine não passa por cima dela */
const abaDaCabine = ({ carroceria: c, esqueleto }) => c.faces.filter((f) => f.intersecao === 'estufa' && f.triangulos.some((t) => c.triangulos[t].some((k) => c.vertices[k][2] < esqueleto.cacamba.zFrente - 0.01)));

/* a inclinação, em graus da vertical, das bordas da cabine de lado: as do para-brisa, da janela e da porta na frente, e as de trás */
const graus = ([z0, y0], [z1, y1]) => (Math.atan2(z0 - z1, y1 - y0) * 180) / Math.PI;
function inclinacoes(s) {
  /* a borda mais comprida de cada lado do anel, fora as deitadas */
  const borda = (anel, frente) => {
    const meio = (Math.min(...anel.map(([z]) => z)) + Math.max(...anel.map(([z]) => z))) / 2;
    const lados = anel.map((q, i) => [q, anel[(i + 1) % anel.length]].sort((a, b) => a[1] - b[1])).filter(([a, b]) => b[1] - a[1] > 60 && ((a[0] + b[0]) / 2 > meio) === frente);
    return graus(...lados.sort((p, q) => Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) - Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]))[0]);
  };
  const janela = s.vidros.janelaDianteiraEsq.projecoes.lado[0];
  const [, joelho, alto, altoDeTras, fundoDeTras] = s.esqueleto.portas.dianteira;
  const parede = s.carroceria.faces.filter((f) => f.intersecao === 'estufa' && f.nomes.some((n) => /vidroTraseiro/.test(n))).flatMap((f) => f.triangulos.flatMap((t) => s.carroceria.triangulos[t].map((k) => s.carroceria.vertices[k])));
  const pe = parede.reduce((m, q) => (q[1] < m[1] ? q : m));
  const topo = parede.reduce((m, q) => (q[1] > m[1] ? q : m));
  return {
    frente: { paraBrisa: borda(s.vidros.paraBrisa.projecoes.lado[0], true), janela: borda(janela, true), porta: graus(joelho, alto) },
    tras: { parede: graus([pe[2], pe[1]], [topo[2], topo[1]]), janela: borda(janela, false), porta: graus(fundoDeTras, altoDeTras) },
  };
}
const leque = (angulos) => Math.max(...Object.values(angulos)) - Math.min(...Object.values(angulos));

/* As posições de lado do desenho aprovado (esboco-a-cacamba.png), em mm atrás da ponta do para-choque da frente. O desenho tem 4.900 mm só de
   lataria e 5.061 com os para-choques; os comprimentos estão comprimidos na proporção, e as alturas não. */
const DESENHO = {
  rodaDaFrente: 914, rodaDeTras: 3780, comecoDaPorta: 1620, fimDaPorta: 2637, peDoParaBrisa: 1453, altoDoParaBrisa: 2075, parede: 2742, linhaDaCabine: 2783, bordaDaTampa: 4780, faceDeTras: 4825,
  yBorda: 1008, yDoOmbro: 897, yDaPorta: 1510, yDoArco: 731, yDoCapoNaPonta: 897,
};
function posicoes({ esqueleto: E }) {
  const z = (v) => E.A.zFrente - v;
  return {
    rodaDaFrente: z(E.A.zD), rodaDeTras: z(E.A.zT), comecoDaPorta: z(E.portas.dianteira[0][0]), fimDaPorta: z(E.portas.dianteira.at(-1)[0]), peDoParaBrisa: z(E.basePB[0]), altoDoParaBrisa: z(E.topoD[0]),
    parede: z(E.baseTampa[0]), linhaDaCabine: z(E.cacamba?.linhaDaCabine[0][0] ?? 0), bordaDaTampa: z(E.deTras.bordaDaTampa?.[0] ?? 0), faceDeTras: z(E.deTras.altoDaFaceTraseira[0]),
    yBorda: E.corpo.at(-1)[1], yDoOmbro: E.corpo.at(-2)[1], yDaPorta: E.yAltoDaPorta, yDoArco: E.A.R + E.A.raioDoArco, yDoCapoNaPonta: E.daFrente.nariz[1],
  };
}
const foraDoDesenho = (s) => { const p = posicoes(s); return Object.keys(DESENHO).filter((nome) => Math.abs(p[nome] - DESENHO[nome]) > 12); };

describe('a picape de cabine simples da família carro-lowpoly', () => {
  it('fecha em até 2.000 triângulos, na medida do perfil, com cada peça fechada e sem aba, canto oblíquo nem face fina', () => {
    for (const fresta of ['vinco', 'linha']) {
      const s = picape({ fresta });
      expect(s.carroceria.fechado, fresta).toBe(true);
      expect(s.numeroDeTriangulos, fresta).toBeLessThanOrEqual(TETO_DA_PICAPE);
      const pecas = [s.vidros, s.rodas, s.paraChoques, s.farois, s.grade, s.lanternas, s.frestas].flatMap((c) => Object.values(c));
      expect(pecas).toHaveLength(4 + 4 + 2 + 2 + 1 + 2 + (fresta === 'linha' ? 1 : 0));
      for (const peca of pecas) expect(peca.fechado).toBe(true);
      const todos = [s.carroceria, ...pecas].flatMap((c) => c.vertices);
      expect([0, 1, 2].map((e) => Math.round(Math.max(...todos.map((v) => v[e])) - Math.min(...todos.map((v) => v[e]))))).toEqual([1800, 1600, 4900]);
      expect(abaDaCabine(s)).toEqual([]);
      expect(obliquas(s)).toBe(0);
      expect(finas(s)).toBe(0);
    }
    /* defeitos plantados: as rodas de 24 lados e o arco de 16 passam do teto, a cabine por cima da caçamba, o canto cortado e o carro de base, com faces finas */
    expect(picape({ ladosDoPneu: 24, ladosDoArco: 16 }).numeroDeTriangulos).toBeGreaterThan(TETO_DA_PICAPE);
    expect(abaDaCabine({ ...picape(), esqueleto: semContrato({ comprimentoDoTeto: 0.1 }).esqueleto }).length).toBeGreaterThan(0);
    expect(obliquas(picape({ cantos: 'chanfro-ate-o-ombro' }))).toBeGreaterThan(0);
    expect(finas(carroLowpoly())).toBeGreaterThan(0);
  });

  it('a caçamba é aberta por cima, com piso, e o arco da roda não a fura', () => {
    const s = picape();
    const pontos = porDentro(s.carroceria, s.esqueleto);
    expect(pontos.filter(({ sobreARoda }) => sobreARoda).length).toBeGreaterThan(20);
    expect(tampados(pontos, s.esqueleto)).toEqual([]);
    expect(semPiso(pontos, s.esqueleto)).toEqual([]);
    expect(furados(pontos, s.esqueleto)).toEqual([]);
    /* defeitos plantados: a mesma lataria sem a caçamba, o piso 60 mm mais baixo e a caçamba sem os volumes */
    const { esqueleto: E, camadas, internas } = camadasDaFamilia(parametrosDoCarro({ perfil: 'picape' }));
    const com = (cacamba) => porDentro(carroceriaDasVistas(camadas, internas, cacamba ? vistasDaCacamba({ cacamba }) : {}), E);
    expect(tampados(com(null), E)).toHaveLength(pontos.length);
    expect(semPiso(com({ ...E.cacamba, piso: E.cacamba.piso - 60 }), E).length).toBeGreaterThan(200);
    expect(furados(com({ ...E.cacamba, volume: { ...E.cacamba.volume, y: E.cacamba.piso } }), E).length).toBeGreaterThan(10);
  });

  it('a borda fica na altura da lataria, com as paredes da espessura declarada, e o para-choque não entra na caçamba', () => {
    const { esqueleto: { cacamba, corpo, paraChoques, deTras, baseTampa }, carroceria } = picape();
    const [xPe, yPe] = corpo.at(-1);
    for (const [x, z] of [[cacamba.x + 10, 0], [cacamba.x + 10, 1], [0, 2], [0, 3]].map(([x0, onde]) => [x0, [cacamba.zTras + 200, cacamba.zFrente - 200, cacamba.zTras - 10, cacamba.zFrente + 10][onde]])) expect(naVertical(carroceria, x, z)[0], `${x} ${z}`).toBeCloseTo(yPe, 1);
    expect([xPe - cacamba.x, cacamba.zTras - deTras.bordaDaTampa[0], baseTampa[0] - CACAMBA.folga - cacamba.zFrente].map(Math.round)).toEqual([70, 70, 70]);
    /* o para-choque enche a lataria de lado a lado, e a cauda alta o leva acima da fração do piso: o piso sobe com ele */
    for (const alturaDaCauda of [0.8, 0.93, 1.05]) { const E = picape({ alturaDaCauda }).esqueleto; expect(E.cacamba.piso - E.paraChoques.traseiro.yAte, alturaDaCauda).toBeGreaterThanOrEqual(CACAMBA.sobreOParaChoque - 1e-6); }
    expect(paraChoques.traseiro.yAte).toBeLessThan(cacamba.piso);
  });

  it('a parede da cabine, a linha de trás da porta e a da janela são verticais, e as três da frente têm a mesma inclinação', () => {
    const { frente, tras } = inclinacoes(picape());
    for (const [nome, g] of Object.entries(tras)) expect(Math.abs(g), nome).toBeLessThan(0.05);
    expect(frente.paraBrisa).toBeCloseTo(47.6, 0);
    expect(leque(frente), JSON.stringify(frente)).toBeLessThan(0.1);
    for (const inclinacaoDoParaBrisa of [30, 55]) expect(leque(inclinacoes(picape({ inclinacaoDoParaBrisa })).frente), inclinacaoDoParaBrisa).toBeLessThan(0.1);
    /* defeitos plantados: a porta com o alto 40 mm à frente e o mesmo carro com a traseira do hatch, de vidro deitado */
    const s = picape();
    const [pe, joelho, alto, ...resto] = s.esqueleto.portas.dianteira;
    expect(leque(inclinacoes({ ...s, esqueleto: { ...s.esqueleto, portas: { dianteira: [pe, joelho, [alto[0] + 40, alto[1]], ...resto] } } }).frente)).toBeGreaterThan(1);
    expect(Math.abs(inclinacoes(semContrato({ perfilDaTraseira: 'hatch', comprimentoDoTeto: 0.3, fimDaEstufa: 0 })).tras.parede)).toBeGreaterThan(5);
  });

  it('cada posição de lado fica a até 12 mm do desenho comprimido na caixa de 4.900 mm', () => {
    const s = picape();
    expect(foraDoDesenho(s), JSON.stringify(posicoes(s))).toEqual([]);
    /* o esqueleto e a malha dizem o mesmo da parede da cabine e da ponta da lataria */
    const estufa = s.carroceria.faces.filter((f) => f.intersecao === 'estufa').flatMap((f) => f.triangulos.flatMap((t) => s.carroceria.triangulos[t].map((k) => s.carroceria.vertices[k][2])));
    expect(Math.min(...estufa)).toBeCloseTo(s.esqueleto.baseTampa[0], 1);
    /* defeitos plantados: o teto 60 mm mais comprido e o desenho sem comprimir (a caixa de 5.061 mm) */
    expect(foraDoDesenho(picape({ comprimentoDoTeto: 0.155 }))).toEqual(expect.arrayContaining(['parede', 'fimDaPorta', 'linhaDaCabine']));
    expect(foraDoDesenho(picape({ comprimento: 5061 }))).toContain('rodaDeTras');
  });

  it('a fresta desenha a linha entre a cabine e a caçamba e as duas da tampa, por dentro das lanternas', () => {
    const linhas = (s) => ['linhaDaCabine', 'linhaDaTampa'].map((nome) => new Set(s.carroceria.faces.filter((f) => f.nomes.some((n) => n.includes(nome))).map((f) => Math.sign(s.carroceria.vertices[s.carroceria.triangulos[f.triangulos[0]][0]][0]))).size);
    for (const fresta of ['vinco', 'linha']) expect(linhas(picape({ fresta })), fresta).toEqual([2, 2]);
    const { esqueleto: { baseTampa, cacamba, luzes } } = picape();
    /* na malha, o sulco da cabine fica 40 mm atrás da parede dela, e cada um da tampa, 40 mm para dentro da lanterna */
    const meio = (nome, eixo) => { const s = picape(); const vs = s.carroceria.faces.filter((f) => f.nomes.some((n) => n.includes(nome))).flatMap((f) => f.triangulos.flatMap((t) => s.carroceria.triangulos[t].map((k) => Math.abs(s.carroceria.vertices[k][eixo])))); return (Math.min(...vs) + Math.max(...vs)) / 2; };
    expect(meio('linhaDaCabine', 2)).toBeCloseTo(Math.abs(baseTampa[0]) + 40, 1);
    expect(meio('linhaDaTampa', 0)).toBeCloseTo(luzes.traseira.pecas[0].x[0] - 40, 1);
    expect(cacamba.linhaDaTampa.x).toBeLessThan(luzes.traseira.pecas[0].x[0]);
    /* defeito plantado: a picape sem a fresta */
    expect(linhas(picape({ fresta: 'nenhuma' }))).toEqual([0, 0]);
  });

  it('na receita, cada face tem parte, e só o bolsão das rodas leva o material dele: o piso da caçamba fica na lataria', () => {
    const registros = criarRegistroDeFamilias();
    for (const tabela of [{ perfil: 'picape' }, { perfil: 'picape', fresta: 'linha' }]) {
      const { neutro } = executarReceita({ PASSOS: gerarPassos(tabela), MATERIAIS }, registros);
      expect(neutro.orfaos ?? []).toEqual([]);
      const faces = [...neutro.F.values()];
      expect(faces.every((f) => f.parte)).toBe(true);
      const { A, cacamba } = carroLowpoly(tabela).esqueleto;
      const centro = (f) => [0, 1, 2].map((e) => (1000 * f.vs.reduce((s, v) => s + neutro.V.get(v)[e], 0)) / f.vs.length);
      const erradas = (bolsoes) => faces.filter((f) => f.parte === 'carroceria' && (f.material === MATERIAL_DOS_BOLSOES) !== noBolsao(centro(f), bolsoes)).length;
      expect(erradas(bolsoesDasRodas(A, cacamba))).toBe(0);
      /* defeito plantado: a regra só pela distância ao eixo, que pintava o piso */
      expect(erradas(bolsoesDasRodas(A))).toBeGreaterThan(0);
    }
  });

  it('cada extremo de faixa a partir do perfil fecha, com a caçamba aberta e sem furo, ou é recusado por restrição', () => {
    let construidos = 0;
    for (const [nome, p] of Object.entries(CONTRATO_LIDO.parametros)) for (const valor of p.tipo === 'escolha' ? p.opcoes : [p.minimo, p.maximo]) {
      if (nome === 'perfilDaTraseira') continue;
      const rotulo = `${nome}=${valor}`;
      const erro = recusa({ [nome]: valor });
      if (erro) { expect(erro, rotulo).toBeInstanceOf(ErroChamadaDeFamilia); expect(erro.restricao, rotulo).toBeTruthy(); continue; }
      const s = picape({ [nome]: valor });
      construidos += 1;
      expect(s.carroceria.fechado, rotulo).toBe(true);
      /* cada lado do pneu acima dos 12 do padrão soma 14 triângulos por roda */
      expect(s.numeroDeTriangulos, rotulo).toBeLessThanOrEqual(2000 + 56 * Math.max(0, s.esqueleto.p.ladosDoPneu - 12));
      const pontos = porDentro(s.carroceria, s.esqueleto);
      expect([tampados(pontos, s.esqueleto).length, semPiso(pontos, s.esqueleto).length, furados(pontos, s.esqueleto).length], rotulo).toEqual([0, 0, 0]);
    }
    expect(construidos).toBeGreaterThan(60);
  });

  it('a conta de cada recusa é a distância do esqueleto, e o valor dito constrói o carro', () => {
    const comprimento = ({ cacamba }) => cacamba.zFrente - cacamba.zTras - 1000;
    const daFrente = ({ cacamba }) => cacamba.zFrente - cacamba.volume.zFrente - 40;
    const daTampa = ({ cacamba }) => cacamba.volume.zTras - cacamba.zTras - 40;
    const aBorda = ({ cacamba }) => cacamba.borda - cacamba.volume.y - 40;
    const oPiso = ({ cacamba }) => cacamba.volume.y - cacamba.piso - 40;
    const aPorta = (E) => E.A.zD - E.portas.dianteira[0][0] - E.A.raioDoArco - 20;
    const aJanela = (E) => E.portas.dianteira[2][0] - E.portas.dianteira[3][0] - 3 * E.p.molduraDaJanela;
    for (const [id, folga, nome, pedido] of [
      ['picape-cacamba-curta-demais', daFrente, 'comprimentoDoTeto', { comprimentoDoTeto: 0.27 }],
      ['picape-cacamba-curta-demais', comprimento, 'comprimentoDoTeto', { diametroPneu: 0.36, comprimentoDoTeto: 0.3, entreEixos: 0.61, balancoDianteiro: 0.26 }],
      ['picape-cacamba-curta-demais', daTampa, 'balancoDianteiro', { balancoDianteiro: 0.258, entreEixos: 0.62, baseDoParaBrisa: 0.15 }],
      ['picape-volume-abaixo-da-borda', aBorda, 'alturaDaCintura', { alturaDaCintura: 0.5 }],
      ['picape-piso-contra-arco', oPiso, 'diametroPneu', { diametroPneu: 0.34 }],
      ['picape-piso-contra-arco', oPiso, 'alturaDaCauda', { diametroPneu: 0.35, alturaDaCauda: 1.05 }],
      ['picape-porta-contra-arco-da-frente', aPorta, 'baseDoParaBrisa', { baseDoParaBrisa: 0.09, diametroPneu: 0.45 }],
      ['picape-janela-da-porta-estreita', aJanela, 'molduraDaJanela', { comprimento: 3650, comprimentoDoTeto: 0.13, molduraDaJanela: 120 }],
    ]) {
      const erro = recusa(pedido);
      const rotulo = `${id} ${JSON.stringify(pedido)}`;
      expect(erro?.restricao, rotulo).toBe(id);
      expect(erro.message, rotulo).toContain(`${nome} ${erro.servem[nome]} (veio `);
      const pedidos = { ...parametrosDoCarro({ perfil: 'picape' }), ...pedido };
      const servido = { ...pedidos, [nome]: erro.servem[nome] };
      expect(folga(esqueletoDaFamilia(pedidos)), rotulo).toBeLessThan(0);
      expect(folga(esqueletoDaFamilia(servido)), rotulo).toBeGreaterThan(-0.05);
      /* o ponto em que a conta da restrição vira, por bisseção entre o valor que veio e o que serve, é o limite no esqueleto */
      const restricao = CONTRATO_LIDO.restricoes.find((x) => x.id === id);
      let [fora, dentro] = [pedidos[nome], erro.servem[nome]];
      for (let i = 0; i < 40; i += 1) {
        const meio = (fora + dentro) / 2;
        if (avaliarRestricao(restricao, { ...servido, [nome]: meio }, { escolhas }).satisfeita) dentro = meio; else fora = meio;
      }
      expect(Math.abs(folga(esqueletoDaFamilia({ ...servido, [nome]: dentro }))), rotulo).toBeLessThan(0.1);
      expect(solidoDoCarro(servido).carroceria.fechado, rotulo).toBe(true);
    }
  });
});
