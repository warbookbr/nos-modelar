/* O SUV (`perfilDaTraseira: 'suv'`) nos três perfis que a pessoa aprovou por desenho: a malha fechada em até 2.000 triângulos, cada posição
   de lado contra o desenho, a porta de trás em volta do arco, os extremos de faixa e as recusas próprias; e as três correções que ela fez
   nos desenhos, conferidas em todo tamanho: a coluna da frente fina e de lados paralelos, a traseira sem sobra e a linha da porta no
   centro da coluna entre as janelas.
 * ---
 * defeito: coluna da frente grossa ou torta, degrau entre o pé do vidro traseiro e a face de trás, linha da porta fora do centro da coluna
 *   entre as janelas, posição fora do desenho, porta de trás por cima do arco, malha aberta, face fina ou acima de 2.000 triângulos,
 *   extremo de faixa que quebra o SUV sem recusa, e conta de restrição que se afasta da geometria
 * escopo: [procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/vidros.js, procedural/familias/carro-lowpoly/composicoes.js, procedural/familias/carro-lowpoly/familia.json]
 * camada: lento
 * teto: 60
 * origem: a pessoa corrigiu a coluna da frente, a sobra da traseira e a coluna entre as janelas nos desenhos do SUV, 2026-12-25
 * prova: procedural/familias/carro-lowpoly/suv.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { avaliarRestricao, escolhasDaFamilia } from '../../../src/autoria/familia.js';
import { MATERIAIS, MATERIAL_DOS_BOLSOES, gerarPassos } from '../../pecas/carro-lowpoly-base/receita.js';
import { criarRegistroDeFamilias } from '../index.js';
import { bolsoesDasRodas, noBolsao } from './camadas.js';
import { esqueletoDaFamilia } from './contornos.js';
import { CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';
import { finas, inclinacoes, leque, obliquas } from './medir-picape.js';
import { solidoDoCarro } from './solido.js';

const escolhas = escolhasDaFamilia(CONTRATO_LIDO);
const TETO = 2000;
/* As posições de esbocos-lateral.png (docs/modelar/banco-de-provas/suv-lowpoly-2026-12-25), em mm atrás da ponta da lataria; as alturas, do chão. */
const SUVS = {
  suv: { medida: [1820, 1700, 4560], desenho: { rodaDaFrente: 840, rodaDeTras: 3520, peDoParaBrisa: 1250, comecoDoTeto: 1820, fimDoTeto: 4010, faceDeTras: 4400, comecoDaPorta: 1325, divisaDasPortas: 2370, fimDaPortaDeTras: 3200, comecoDaFixa: 3250, fimDaFixaNoAlto: 3870, fimDaFixaEmbaixo: 4140, yCintura: 1080, ySoleira: 330, yNariz: 975 } },
  'suv-longo': { medida: [1880, 1780, 4920], desenho: { rodaDaFrente: 860, rodaDeTras: 3710, peDoParaBrisa: 1280, comecoDoTeto: 1820, fimDoTeto: 4590, faceDeTras: 4750, comecoDaPorta: 1355, divisaDasPortas: 2450, fimDaPortaDeTras: 3300, comecoDaFixa: 3350, fimDaFixaNoAlto: 4470, fimDaFixaEmbaixo: 4570, yCintura: 1100, ySoleira: 330, yNariz: 1000 } },
  'suv-curto': { medida: [1760, 1780, 3990], desenho: { rodaDaFrente: 740, rodaDeTras: 3090, peDoParaBrisa: 1230, comecoDoTeto: 1530, fimDoTeto: 3750, faceDeTras: 3850, comecoDaPorta: 1305, divisaDasPortas: 2330, comecoDaFixa: 2380, fimDaFixaNoAlto: 3630, fimDaFixaEmbaixo: 3690, yCintura: 1100, ySoleira: 330, yNariz: 1010 } },
};
const recusa = (pedido) => { try { parametrosDoCarro(pedido); } catch (e) { return e; } return null; };
const naReta = ([z0, y0], [z1, y1], y) => z0 + ((z1 - z0) * (y - y0)) / (y1 - y0);
/* o vão em z de um anel [z, y] na altura y */
const vaoEm = (anel, y) => {
  const zs = anel.flatMap((p, i) => { const q = anel[(i + 1) % anel.length]; return (p[1] - y) * (q[1] - y) < 0 ? [naReta(p, q, y)] : []; });
  return [Math.min(...zs), Math.max(...zs)];
};
const doVidro = (s, nome) => s.vidros[`${nome}Esq`]?.projecoes.lado[0];
const janelaDepois = (s) => (s.vidros.janelaTraseiraEsq ? ['janelaTraseira', 'janelaFixa'] : ['janelaFixa']);
const alturas = (anel) => { const ys = anel.map(([, y]) => y); const [a, b] = [Math.min(...ys), Math.max(...ys)]; return [0.1, 0.5, 0.9].map((t) => a + t * (b - a)); };

function posicoes(s) {
  const { A, basePB, topoD, topoT, portas, daFrente } = s.esqueleto;
  const zPonta = daFrente.nariz[0];
  const fixa = doVidro(s, 'janelaFixa');
  const [baixo, , alto] = alturas(fixa);
  const naBorda = (y, lado) => naReta([vaoEm(fixa, baixo)[lado], baixo], [vaoEm(fixa, alto)[lado], alto], y);
  const ys = fixa.map(([, y]) => y);
  const de = {
    rodaDaFrente: A.zD, rodaDeTras: A.zT, peDoParaBrisa: naReta(basePB, topoD, A.yCintura + 5), comecoDoTeto: topoD[0], fimDoTeto: topoT[0], faceDeTras: Math.min(...s.carroceria.vertices.map((v) => v[2])),
    comecoDaPorta: portas.dianteira[0][0], divisaDasPortas: portas.dianteira.at(-1)[0], ...(portas.traseira ? { fimDaPortaDeTras: portas.traseira[1][0] } : {}),
    comecoDaFixa: naBorda(ys[0], 1), fimDaFixaNoAlto: naBorda(Math.max(...ys), 0), fimDaFixaEmbaixo: naBorda(Math.min(...ys), 0),
  };
  return { ...Object.fromEntries(Object.entries(de).map(([nome, z]) => [nome, zPonta - z])), yCintura: A.yCintura, ySoleira: A.ySoleira, yNariz: daFrente.nariz[1] };
}
const foraDoDesenho = (s, desenho) => { const p = posicoes(s); return Object.keys(desenho).filter((nome) => !(Math.abs(p[nome] - desenho[nome]) <= 12)); };

/* As três conferências gerais, em mm: devolvem o que passa da folga de 1. */
/** 1. A coluna da frente: do para-brisa à linha da porta, 75, e dela ao vidro, 55, na horizontal, em três alturas. */
function colunaDaFrente(s) {
  const { basePB, topoD, portas: { dianteira: [, joelho, alto] } } = s.esqueleto;
  return alturas(doVidro(s, 'janelaDianteira')).flatMap((y) => {
    const [paraBrisa, porta, vidro] = [naReta(basePB, topoD, y), naReta(joelho, alto, y), vaoEm(doVidro(s, 'janelaDianteira'), y)[1]];
    return Math.abs(paraBrisa - porta - 75) > 1 || Math.abs(porta - vidro - 55) > 1 ? [`${(paraBrisa - porta).toFixed(1)} e ${(porta - vidro).toFixed(1)} na altura ${y.toFixed(0)}`] : [];
  });
}
/** 2. A sobra da traseira: o quanto o pé do vidro traseiro, na malha, fica à frente do ponto mais de trás da lataria acima do
    para-choque, que na opção `na-lataria` faz parte dela. */
function sobraDaTraseira(s) {
  const c = s.carroceria;
  const parede = c.faces.filter((f) => f.intersecao === 'estufa' && f.nomes.some((n) => /vidroTraseiro/.test(n))).flatMap((f) => f.triangulos.flatMap((t) => c.triangulos[t].map((k) => c.vertices[k])));
  const pe = parede.reduce((m, q) => (q[1] < m[1] ? q : m));
  return pe[2] - Math.min(...c.vertices.filter((v) => v[1] > s.esqueleto.paraChoques.traseiro.yAte + 1).map((v) => v[2]));
}
/** 3. A linha de cada porta no centro da coluna entre as janelas: a chapa dos dois lados é uma moldura. */
function foraDoCentro(s) {
  const { portas, p } = s.esqueleto;
  const linhas = [portas.dianteira.at(-1)[0], ...(portas.traseira ? [portas.traseira[1][0]] : [])];
  const nomes = ['janelaDianteira', ...janelaDepois(s)];
  return linhas.flatMap((z, i) => alturas(doVidro(s, nomes[i])).flatMap((y) => {
    const chapas = [vaoEm(doVidro(s, nomes[i]), y)[0] - z, z - vaoEm(doVidro(s, nomes[i + 1]), y)[1]];
    return chapas.some((c) => Math.abs(c - p.molduraDaJanela) > 1) ? [`${nomes[i]}: ${chapas.map((c) => c.toFixed(1)).join(' e ')}`] : [];
  }));
}
const distanciaAoSegmento = ([z, y], [a, b], [c, d]) => {
  const t = Math.max(0, Math.min(1, ((z - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
  return Math.hypot(a + t * (c - a) - z, b + t * (d - b) - y);
};
/* a menor distância do centro da roda de trás à linha da porta de trás, em raios do arco */
const daPortaAoArco = ({ A, portas: { traseira } }) => Math.min(...traseira.slice(1).map((q, i) => distanciaAoSegmento([A.zT, A.R], traseira[i], q))) / A.raioDoArco;

for (const [perfil, { medida, desenho }] of Object.entries(SUVS)) describe(`o ${perfil} da família carro-lowpoly`, () => {
  const suv = (parametros = {}) => carroLowpoly({ perfil, ...parametros });

  it('fecha com cada peça, na medida, sem canto oblíquo nem face fina, em até 2.000 triângulos, e cada posição fica a até 12 mm do desenho', () => {
    const s = suv();
    const pecas = [s.vidros, s.rodas, s.paraChoques, s.farois, s.grade, s.lanternas].flatMap((c) => Object.values(c));
    expect(Object.keys(s.vidros)).toHaveLength(perfil === 'suv-curto' ? 6 : 8);
    expect([s.carroceria, ...pecas].every((c) => c.fechado)).toBe(true);
    expect(s.numeroDeTriangulos).toBeLessThanOrEqual(TETO);
    const todos = [s.carroceria, ...pecas].flatMap((c) => c.vertices);
    expect([0, 1, 2].map((e) => Math.round(Math.max(...todos.map((v) => v[e])) - Math.min(...todos.map((v) => v[e]))))).toEqual(medida);
    expect([obliquas(s), finas(s)]).toEqual([0, 0]);
    expect(foraDoDesenho(s, desenho), JSON.stringify(posicoes(s))).toEqual([]);
    /* defeitos plantados: a roda de 24 lados, o canto cortado, o carro de base, o teto 90 mm mais curto e a moldura larga */
    expect(suv({ ladosDoPneu: 24 }).numeroDeTriangulos).toBeGreaterThan(TETO);
    expect(obliquas(suv({ cantos: 'chanfro-ate-o-ombro' }))).toBeGreaterThan(0);
    expect(finas(carroLowpoly())).toBeGreaterThan(0);
    expect(foraDoDesenho(suv({ comprimentoDoTeto: s.esqueleto.p.comprimentoDoTeto - 0.02 }), desenho)).toContain('fimDoTeto');
    expect(foraDoDesenho(suv({ molduraDaJanela: 70 }), desenho)).toContain('comecoDaFixa');
  });

  it('a coluna da frente é fina e paralela, a traseira não tem sobra e a linha da porta fica no centro da coluna, em qualquer tamanho', () => {
    const c = CONTRATO_LIDO.perfis[perfil].parametros;
    for (const pedido of [{}, { fresta: 'linha' }, { comprimento: c.comprimento * 1.07 }, { comprimento: c.comprimento * 0.95 }, { altura: c.altura * 0.94 }, { largura: 1650 }, { molduraDaJanela: 70 }, { inclinacaoDoParaBrisa: c.inclinacaoDoParaBrisa - 4 }, { comprimentoDoTeto: c.comprimentoDoTeto - 0.02 }, { teto: 'plano' }]) {
      const s = suv(pedido);
      expect([colunaDaFrente(s), foraDoCentro(s)], JSON.stringify(pedido)).toEqual([[], []]);
      expect(Math.abs(sobraDaTraseira(s)), JSON.stringify(pedido)).toBeLessThan(0.01);
      expect(leque(inclinacoes(s).frente), JSON.stringify(pedido)).toBeLessThan(0.1);
    }
    /* defeitos plantados: as medidas da primeira e da segunda versão do desenho (a porta a 190 do para-brisa e 100 de chapa até a janela
       fixa), a linha torta, e o hatch e a perua, que têm a sobra */
    const s = suv();
    const comPortas = (muda) => { const { portas } = s.esqueleto; return { ...s, esqueleto: { ...s.esqueleto, portas: muda(structuredClone(portas)) } }; };
    expect(colunaDaFrente(comPortas((p) => { for (const k of [0, 1, 2]) p.dianteira[k][0] -= 115; return p; }))).toHaveLength(3);
    expect(colunaDaFrente(comPortas((p) => { p.dianteira[2][0] -= 20; return p; })).length).toBeGreaterThan(0);
    expect(foraDoCentro(comPortas((p) => { p.dianteira.at(-1)[0] += 50; return p; }))).toHaveLength(3);
    if (s.esqueleto.portas.traseira) expect(foraDoCentro(comPortas((p) => { p.traseira[1][0] += 50; return p; }))).toHaveLength(3);
    for (const outro of ['hatch', 'perua']) expect(sobraDaTraseira(carroLowpoly({ perfil: outro })), outro).toBeGreaterThan(20);
  });

  it(perfil === 'suv-curto' ? 'tem uma porta por lado' : 'a porta de trás contorna o arco', () => {
    const { esqueleto: E } = suv();
    if (perfil === 'suv-curto') { expect(Object.keys(E.portas)).toEqual(['dianteira']); return; }
    for (const pedido of [{}, { diametroPneu: 0.38 }, { comprimento: 4700 }, { molduraDaJanela: 70 }, { folgaDoArco: 0.12 }]) expect(daPortaAoArco(suv(pedido).esqueleto), JSON.stringify(pedido)).toBeGreaterThan(1.1);
    /* defeito plantado: a coluna que desce reta até o fundo */
    const [a, b] = E.portas.traseira;
    expect(daPortaAoArco({ ...E, portas: { traseira: [a, b, [b[0], E.portas.traseira.at(-1)[1]], E.portas.traseira.at(-1)] } })).toBeLessThan(1.1);
  });

  it('na receita, cada face tem parte, os vidros são todos vidro e só o bolsão das rodas leva o material dele', () => {
    const registros = criarRegistroDeFamilias();
    for (const tabela of [{ perfil }, { perfil, fresta: 'linha' }]) {
      const { neutro } = executarReceita({ PASSOS: gerarPassos(tabela), MATERIAIS }, registros);
      expect(neutro.orfaos ?? []).toEqual([]);
      const faces = [...neutro.F.values()];
      expect(faces.every((f) => f.parte)).toBe(true);
      const s = carroLowpoly(tabela);
      expect(faces.filter((f) => f.parte === 'vidros')).toHaveLength(Object.values(s.vidros).reduce((n, v) => n + v.numeroDeTriangulos, 0));
      const centro = (f) => [0, 1, 2].map((e) => (1000 * f.vs.reduce((soma, v) => soma + neutro.V.get(v)[e], 0)) / f.vs.length);
      expect(faces.filter((f) => f.parte === 'carroceria' && (f.material === MATERIAL_DOS_BOLSOES) !== noBolsao(centro(f), bolsoesDasRodas(s.esqueleto.A)))).toEqual([]);
    }
  });

  it('cada extremo de faixa a partir do perfil fecha, com as três correções, ou é recusado por restrição', () => {
    let construidos = 0;
    for (const [nome, p] of Object.entries(CONTRATO_LIDO.parametros)) for (const valor of p.tipo === 'escolha' ? p.opcoes : [p.minimo, p.maximo]) {
      if (nome === 'perfilDaTraseira') continue;
      const rotulo = `${nome}=${valor}`;
      const erro = recusa({ perfil, [nome]: valor });
      if (erro) { expect(erro, rotulo).toBeInstanceOf(ErroChamadaDeFamilia); expect(erro.restricao, rotulo).toBeTruthy(); continue; }
      const s = suv({ [nome]: valor });
      construidos += 1;
      expect([s.carroceria, ...[s.vidros, s.paraChoques, s.farois, s.grade, s.lanternas, s.frestas].flatMap((c) => Object.values(c))].every((c) => c.fechado), rotulo).toBe(true);
      if (nome !== 'ladosDoPneu' && valor !== 'linha') expect(s.numeroDeTriangulos, rotulo).toBeLessThanOrEqual(TETO);
      expect([colunaDaFrente(s), foraDoCentro(s)], rotulo).toEqual([[], []]);
      expect(Math.abs(sobraDaTraseira(s)), rotulo).toBeLessThan(0.01);
    }
    expect(construidos).toBeGreaterThan(60);
  });
});

it('a conta de cada recusa do SUV é a distância do esqueleto, e o valor dito constrói o carro', () => {
  const noAlto = (anel) => { const y = Math.max(...anel.map((q) => q[1])); const zs = anel.filter((q) => q[1] > y - 0.01).map(([z]) => z); return { y, tras: Math.min(...zs), frente: Math.max(...zs) }; };
  const aPorta = (E) => E.A.zD - E.portas.dianteira[0][0] - E.A.raioDoArco - 20;
  const aInclinacao = ({ A, baseTampa, topoT, bordaT = topoT }) => { const z = bordaT[0] - baseTampa[0]; return Math.min(z, Math.tan((42 * Math.PI) / 180) * (A.yBordaDoTeto - baseTampa[1]) - z); };
  const aJanela = (E) => { const v = noAlto(E.janelas.dianteira); return v.frente - v.tras - E.p.molduraDaJanela; };
  const aPortaDeTras = ({ A, p, portas: { traseira } }) => Math.min(traseira[0][0] - traseira[1][0], traseira[0][0] - A.zT - 1.15 * A.raioDoArco) - 3 * p.molduraDaJanela;
  const aFixa = ({ A, p, janelas, baseTampa, bordaT }) => { const v = noAlto(janelas.fixa); return Math.min(v.frente - v.tras, v.tras - naReta(baseTampa, [bordaT[0], A.yBordaDoTeto], v.y)) - p.molduraDaJanela; };
  for (const [id, folga, nome, pedido] of [
    ['suv-porta-contra-arco-da-frente', aPorta, 'baseDoParaBrisa', { perfil: 'suv', diametroPneu: 0.5 }],
    ['suv-traseira-ate-42-graus', aInclinacao, 'comprimentoDoTeto', { perfil: 'suv', altura: 1100 }],
    ['suv-traseira-ate-42-graus', aInclinacao, 'comprimentoDoTeto', { perfil: 'suv-curto', comprimentoDoTeto: 0.4 }],
    ['suv-quatro-janela-da-frente-estreita', aJanela, 'inclinacaoDoParaBrisa', { perfil: 'suv', alturaDaCintura: 0.6, altura: 2077, inclinacaoDoParaBrisa: 52, baseDoParaBrisa: 0.203 }],
    ['suv-quatro-longo-janela-da-frente-estreita', aJanela, 'inclinacaoDoParaBrisa', { perfil: 'suv-longo', altura: 1942, inclinacaoDoParaBrisa: 49, baseDoParaBrisa: 0.3, entreEixos: 0.5 }],
    ['suv-duas-janela-da-frente-estreita', aJanela, 'inclinacaoDoParaBrisa', { perfil: 'suv-curto', inclinacaoDoParaBrisa: 65 }],
    ['suv-quatro-porta-de-tras-estreita', aPortaDeTras, 'baseDoParaBrisa', { perfil: 'suv', comprimento: 2877, inclinacaoDoParaBrisa: 25, baseDoParaBrisa: 0.3 }],
    ['suv-quatro-longo-porta-de-tras-estreita', aPortaDeTras, 'baseDoParaBrisa', { perfil: 'suv-longo', molduraDaJanela: 120, baseDoParaBrisa: 0.33, entreEixos: 0.5 }],
    ['suv-quatro-janela-fixa-estreita', aFixa, 'comprimentoDoTeto', { perfil: 'suv', diametroPneu: 0.34, folgaDoArco: 0.098, comprimentoDoTeto: 0.4, entreEixos: 0.7 }],
    ['suv-quatro-longo-janela-fixa-estreita', aFixa, 'comprimentoDoTeto', { perfil: 'suv-longo', comprimentoDoTeto: 0.13 }],
    ['suv-duas-janela-fixa-estreita', aFixa, 'comprimentoDoTeto', { perfil: 'suv-curto', comprimentoDoTeto: 0.13 }],
  ]) {
    const rotulo = `${id} ${JSON.stringify(pedido)}`;
    const erro = recusa(pedido);
    expect(erro?.restricao, rotulo).toBe(id);
    expect(erro.message, rotulo).toContain(`${nome} ${erro.servem[nome]} (veio `);
    const { perfil, ...resto } = pedido;
    const pedidos = { ...parametrosDoCarro({ perfil }), ...resto };
    const servido = { ...pedidos, [nome]: erro.servem[nome] };
    const restricao = CONTRATO_LIDO.restricoes.find((x) => x.id === id);
    expect(avaliarRestricao(restricao, servido, { escolhas }).satisfeita, rotulo).toBe(true);
    expect(folga(esqueletoDaFamilia(servido)), rotulo).toBeGreaterThan(-0.05);
    /* o ponto em que a conta da restrição vira, por bisseção, é o limite no esqueleto */
    let [fora, dentro] = [pedidos[nome], erro.servem[nome]];
    for (let i = 0; i < 40; i += 1) {
      const meio = (fora + dentro) / 2;
      if (avaliarRestricao(restricao, { ...servido, [nome]: meio }, { escolhas }).satisfeita) dentro = meio; else fora = meio;
    }
    expect(Math.abs(folga(esqueletoDaFamilia({ ...servido, [nome]: dentro }))), rotulo).toBeLessThan(0.1);
    expect(solidoDoCarro(servido).carroceria.fechado, rotulo).toBe(true);
  }
});
