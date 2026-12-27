/* A van (`perfilDaTraseira: 'van'`) nos três perfis que a pessoa aprovou por desenho, a minivan, o furgão e a van de passageiros: a malha fechada
   em até 2.000 triângulos, cada posição de lado contra o desenho, as três correções dos desenhos do SUV e a estufa sem aba, em todo tamanho,
   a porta da frente em volta do arco, a linha do ombro que desce com o capô, o lado fechado do furgão, os extremos de faixa e as recusas.
 * ---
 * defeito: sulco de porta que toca ou cruza um arco, linha do ombro nivelada por cima do nariz ou que desce antes do para-brisa, estufa com aba
 *   para fora da lataria, vidro atrás da porta da frente do furgão, coluna da frente grossa ou torta, sobra na traseira, linha da porta fora do
 *   centro da coluna, posição fora do desenho, malha aberta, face fina ou acima de 2.000 triângulos, extremo de faixa que quebra a van sem
 *   recusa, e conta de restrição que se afasta da geometria
 * escopo: [procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/camadas.js, procedural/familias/carro-lowpoly/composicoes.js, procedural/familias/carro-lowpoly/familia.json, procedural/familias/carro-lowpoly/medir-coluna-fina.js]
 * camada: lento
 * teto: 60
 * origem: fatia 2 do plano da van no gerador de carro, a forma van, 2026-12-25
 * prova: procedural/familias/carro-lowpoly/van.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { avaliarRestricao, escolhasDaFamilia } from '../../../src/autoria/familia.js';
import { MATERIAIS, MATERIAL_DOS_BOLSOES, gerarPassos } from '../../pecas/carro-lowpoly-base/receita.js';
import { degrausDe, facesEstreitas, referenciaDaFamilia } from '../../pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs';
import { criarRegistroDeFamilias } from '../index.js';
import { bolsoesDasRodas, noBolsao } from './camadas.js';
import { esqueletoDaFamilia } from './contornos.js';
import { CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';
import { aba, colunaDaFrente, comAba, daPortaAoArco, foraDoCentro, foraDoDesenho, naReta, posicoes, sobraDaTraseira } from './medir-coluna-fina.js';
import { finas, inclinacoes, leque, obliquas, semAcerto } from './medir-picape.js';
import { solidoDoCarro } from './solido.js';

const escolhas = escolhasDaFamilia(CONTRATO_LIDO);
const TETO = 2000;
/* As posições de esbocos-lateral.png (docs/modelar/banco-de-provas/van-lowpoly-2026-12-25), em mm atrás da ponta da lataria; as alturas, do chão. */
const DA_VAN = { rodaDaFrente: 880, rodaDeTras: 3780, peDoParaBrisa: 600, comecoDoTeto: 1180, fimDoTeto: 4660, faceDeTras: 4750, comecoDaPorta: 675, divisaDasPortas: 1980, fimDaPortaDeTras: 3130, yCintura: 1130, ySoleira: 250, yNariz: 960 };
const VANS = {
  van: { medida: [1896, 2000, 4920], vidros: 8, desenho: { ...DA_VAN, comecoDaFixa: 3180, fimDaFixaNoAlto: 4523, fimDaFixaEmbaixo: 4600 } },
  'van-furgao': { medida: [1896, 2000, 4920], vidros: 4, desenho: DA_VAN },
  minivan: { medida: [1800, 1720, 4600], vidros: 8, desenho: { rodaDaFrente: 860, rodaDeTras: 3640, peDoParaBrisa: 830, comecoDoTeto: 1640, fimDoTeto: 4200, faceDeTras: 4450, comecoDaPorta: 905, divisaDasPortas: 2330, fimDaPortaDeTras: 3330, comecoDaFixa: 3380, fimDaFixaNoAlto: 4102, fimDaFixaEmbaixo: 4300, yCintura: 1030, ySoleira: 230, yNariz: 860 } },
};
const recusa = (pedido) => { try { parametrosDoCarro(pedido); } catch (e) { return e; } return null; };
/* a linha do ombro na malha: os vértices da lataria na meia largura que passam dela, e as estações dela (a face de trás, o pé do para-brisa e a
   ponta) sem vértice em cima. Nivelada atrás do pé do para-brisa, desce reta dali ao nariz */
function foraDoOmbro({ carroceria: c, esqueleto: { A, corpo, basePB, ombroNoNariz, daFrente } }) {
  const nivel = Math.max(...corpo.filter(([x]) => Math.abs(x - A.meiaLargura) < 1e-6).map(([, y]) => y));
  const naLinha = (z) => (z <= basePB[0] ? nivel : naReta([ombroNoNariz ?? nivel, daFrente.nariz[0]], [nivel, basePB[0]], z));
  const doLado = c.vertices.filter(([x, y]) => Math.abs(Math.abs(x) - A.meiaLargura) < 0.5 && y > A.ySoleira + 200);
  const [tras, frente] = [Math.min(...doLado.map((v) => v[2])), Math.max(...doLado.map((v) => v[2]))];
  return [...doLado.filter(([, y, z]) => y > naLinha(z) + 0.5).map(([, y, z]) => `${y.toFixed(1)} em z ${z.toFixed(0)}`),
    ...[tras, basePB[0], frente].filter((z) => !doLado.some((v) => Math.abs(v[2] - z) < 1 && Math.abs(v[1] - naLinha(z)) < 0.5)).map((z) => `sem ombro em z ${z.toFixed(0)}`)];
}

for (const [perfil, { medida, vidros, desenho }] of Object.entries(VANS)) describe(`o ${perfil} da família carro-lowpoly`, () => {
  const van = (parametros = {}) => carroLowpoly({ perfil, ...parametros });

  it('fecha com cada peça, na medida, sem canto oblíquo nem face fina, em até 2.000 triângulos, e cada posição fica a até 12 mm do desenho', () => {
    const s = van();
    const pecas = [s.vidros, s.rodas, s.paraChoques, s.farois, s.grade, s.lanternas].flatMap((c) => Object.values(c));
    expect(Object.keys(s.vidros)).toHaveLength(vidros);
    expect([s.carroceria, ...pecas].every((c) => c.fechado)).toBe(true);
    expect(s.numeroDeTriangulos).toBeLessThanOrEqual(TETO);
    const todos = [s.carroceria, ...pecas].flatMap((c) => c.vertices);
    expect([0, 1, 2].map((e) => Math.round(Math.max(...todos.map((v) => v[e])) - Math.min(...todos.map((v) => v[e]))))).toEqual(medida);
    expect([obliquas(s), finas(s)]).toEqual([0, 0]);
    expect(foraDoDesenho(s, desenho), JSON.stringify(posicoes(s))).toEqual([]);
    /* defeitos plantados: a roda de 24 lados, o canto cortado, o carro de base sem o acerto, o teto 90 mm mais curto e a moldura larga */
    expect(van({ ladosDoPneu: 24 }).numeroDeTriangulos).toBeGreaterThan(TETO);
    expect(obliquas(van({ cantos: 'chanfro-ate-o-ombro' }))).toBeGreaterThan(0);
    expect(finas(semAcerto())).toBeGreaterThan(0);
    expect(foraDoDesenho(van({ comprimentoDoTeto: s.esqueleto.p.comprimentoDoTeto - 0.02 }), desenho)).toContain('fimDoTeto');
    if (desenho.comecoDaFixa) expect(foraDoDesenho(van({ molduraDaJanela: 70 }), desenho)).toContain('comecoDaFixa');
  });

  it('a coluna da frente é fina e paralela, a traseira não tem sobra e a linha da porta fica no centro da coluna, em qualquer tamanho', () => {
    const c = CONTRATO_LIDO.perfis[perfil].parametros;
    for (const pedido of [{}, { fresta: 'linha' }, { comprimento: c.comprimento * 1.07 }, { comprimento: c.comprimento * 0.95 }, { altura: c.altura * 0.94 }, { largura: 1650 }, { molduraDaJanela: 70 }, { inclinacaoDoParaBrisa: c.inclinacaoDoParaBrisa - 4 }, { comprimentoDoTeto: c.comprimentoDoTeto - 0.02 }, { teto: 'plano' }]) {
      const s = van(pedido);
      expect([colunaDaFrente(s), foraDoCentro(s)], JSON.stringify(pedido)).toEqual([[], []]);
      expect(Math.abs(sobraDaTraseira(s)), JSON.stringify(pedido)).toBeLessThan(0.01);
      expect(leque(inclinacoes(s).frente), JSON.stringify(pedido)).toBeLessThan(0.1);
      expect(aba(s), JSON.stringify(pedido)).toBeLessThan(0.01);
    }
    expect(aba(comAba({ perfil }, 20))).toBeGreaterThan(15);
    /* defeitos plantados: a estufa 20 mm atrás da lataria, as medidas da primeira e da segunda versão do desenho (a porta a 190 do para-brisa e 100 de chapa até a janela
       fixa), a linha torta, e o hatch e a perua, que têm a sobra */
    const s = van();
    const comPortas = (muda) => { const { portas } = s.esqueleto; return { ...s, esqueleto: { ...s.esqueleto, portas: muda(structuredClone(portas)) } }; };
    expect(colunaDaFrente(comPortas((p) => { for (const k of [-4, -3]) p.dianteira.at(k)[0] -= 115; return p; }))).toHaveLength(3);
    expect(colunaDaFrente(comPortas((p) => { p.dianteira.at(-3)[0] -= 20; return p; })).length).toBeGreaterThan(0);
    expect(foraDoCentro(comPortas((p) => { p.dianteira.at(-1)[0] += 50; return p; }))).toHaveLength(vidros === 4 ? 0 : 3);
    if (vidros === 8) expect(foraDoCentro(comPortas((p) => { p.traseira[1][0] += 50; return p; }))).toHaveLength(3);
    for (const outro of ['hatch', 'perua']) expect(sobraDaTraseira(carroLowpoly({ perfil: outro })), outro).toBeGreaterThan(20);
  });

  it('as linhas das portas não tocam nem cruzam nenhum dos dois arcos, em qualquer tamanho', () => {
    /* a 1,15 raio nos vértices; no meio das retas, 1,1 */
    for (const pedido of [{}, { diametroPneu: 0.42 }, { diametroPneu: 0.34 }, { comprimento: 4300 }, { comprimento: 5400 }, { molduraDaJanela: 70 }, { folgaDoArco: 0.12 }, { folgaDoArco: 0.25 }, { baseDoParaBrisa: 0 }, { baseDoParaBrisa: 0.05, comprimentoDoTeto: 0.56 }, { entreEixos: 0.55 }]) {
      const erro = recusa({ perfil, ...pedido });
      if (erro) { expect(erro, JSON.stringify(pedido)).toBeInstanceOf(ErroChamadaDeFamilia); continue; }
      const { esqueleto: E } = van(pedido);
      expect(daPortaAoArco(E), JSON.stringify(pedido)).toBeGreaterThan(1.1);
      expect(Math.max(...E.portas.dianteira.slice(0, -3).map(([, y]) => y)), JSON.stringify(pedido)).toBeLessThanOrEqual(E.A.yCintura);
    }
    /* defeito plantado: a porta que desce reta da cintura ao fundo, por cima da roda, como a dos outros */
    const { esqueleto: E } = van();
    const [joelho, ...resto] = E.portas.dianteira.slice(-4);
    const fundo = E.portas.dianteira[0][1];
    expect(daPortaAoArco({ ...E, portas: { ...E.portas, dianteira: [[joelho[0], fundo], joelho, ...resto.slice(0, -1), [resto.at(-1)[0], fundo]] } })).toBeLessThan(1);
  });

  it('a linha do ombro é nivelada da traseira ao pé do para-brisa e desce com o capô', () => {
    for (const pedido of [{}, { alturaDoNariz: 0.8 }, { salienciaDoOmbro: 100 }, { largura: 1700 }, { ombro: 'simples' }]) expect(foraDoOmbro(van(pedido)), JSON.stringify(pedido)).toEqual([]);
    expect(van().esqueleto.ombroNoNariz).toBeLessThan(van().esqueleto.daFrente.nariz[1]);
    /* a faixa estreita que desce é explicada pela linha dela, e sem a linha a da minivan é degrau */
    const degraus = (s, muda = (r) => r) => degrausDe(facesEstreitas(s.carroceria, { referencia: muda(referenciaDaFamilia(s)), vidros: { ...s.vidros, ...s.paraChoques, ...s.farois, ...s.grade, ...s.lanternas } })).filter((f) => f.nomes.some((n) => /corte\.ombro/.test(n)));
    for (const ombro of ['simples', 'duplo']) expect(degraus(van({ ombro })), ombro).toEqual([]);
    if (perfil === 'minivan') expect(degraus(van({ ombro: 'duplo' }), (r) => ({ ...r, detalhes: Object.fromEntries(Object.entries(r.detalhes).filter(([n]) => !/^ombro/.test(n))) })).length).toBeGreaterThan(0);
    /* defeito plantado: o ombro nivelado até a ponta, o dos outros perfis */
    const s = van();
    expect(foraDoOmbro({ ...carroLowpoly({ perfil: 'suv-longo' }), esqueleto: { ...carroLowpoly({ perfil: 'suv-longo' }).esqueleto, ombroNoNariz: 900 } }).length).toBeGreaterThan(0);
    expect(foraDoOmbro({ ...s, esqueleto: { ...s.esqueleto, ombroNoNariz: null } }).length).toBeGreaterThan(0);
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
      const s = van({ [nome]: valor });
      construidos += 1;
      expect([s.carroceria, ...[s.vidros, s.paraChoques, s.farois, s.grade, s.lanternas, s.frestas].flatMap((c) => Object.values(c))].every((c) => c.fechado), rotulo).toBe(true);
      if (nome !== 'ladosDoPneu' && valor !== 'linha' && valor !== 'detalhado') expect(s.numeroDeTriangulos, rotulo).toBeLessThanOrEqual(TETO);
      expect([colunaDaFrente(s), foraDoCentro(s)], rotulo).toEqual([[], []]);
      expect(Math.abs(sobraDaTraseira(s)), rotulo).toBeLessThan(0.01);
      expect(aba(s), rotulo).toBeLessThan(0.01);
    }
    expect(construidos).toBeGreaterThan(60);
  });
});

it('o furgão é o corpo da van só com a janela da porta da frente: o mesmo esqueleto, as duas portas no sulco e a chapa lisa atrás', () => {
  const [furgao, van] = ['van-furgao', 'van'].map((perfil) => carroLowpoly({ perfil }));
  expect(Object.keys(furgao.vidros).sort()).toEqual(['janelaDianteiraDir', 'janelaDianteiraEsq', 'paraBrisa', 'vidroTraseiro']);
  expect(furgao.esqueleto.portas).toEqual(van.esqueleto.portas);
  /* atrás do fim da segunda porta, acima da cintura, a chapa do lado não tem recorte nem vértice fora das bordas dela */
  const noMeio = ({ carroceria: c, esqueleto: E }) => c.vertices.filter(([x, y, z]) => x > 0 && y > E.A.yCintura + 5 && y < E.yAltoDaPorta - 5 && z < E.portas.traseira[1][0] - 20 && z > E.baseTampa[0] + (E.A.yCintura * 0.2));
  expect(noMeio(furgao)).toEqual([]);
  expect(noMeio(van).length).toBeGreaterThan(0);
  /* nos outros perfis a escolha não muda o carro */
  for (const perfil of ['base', 'suv']) expect(carroLowpoly({ perfil, janelasDoLado: 'so-na-frente' }).carroceria.vertices).toEqual(carroLowpoly({ perfil }).carroceria.vertices);
});


it('a conta de cada recusa da van é a distância do esqueleto, e o valor dito constrói o carro', () => {
  const noAlto = (anel) => { const y = Math.max(...anel.map((q) => q[1])); const zs = anel.filter((q) => q[1] > y - 0.01).map(([z]) => z); return { y, tras: Math.min(...zs), frente: Math.max(...zs) }; };
  const oCapo = ({ daFrente, basePB }) => daFrente.nariz[0] - basePB[0] - 350;
  const porCima = ({ A }) => A.yCintura - A.R - 1.15 * A.raioDoArco - 60;
  const aInclinacao = ({ A, baseTampa, topoT, bordaT = topoT }) => { const z = bordaT[0] - baseTampa[0]; return Math.min(z, Math.tan((42 * Math.PI) / 180) * (A.yBordaDoTeto - baseTampa[1]) - z); };
  const aPortaDaFrente = (E) => { const v = noAlto(E.janelas.dianteira); return Math.min(v.frente - v.tras - E.p.molduraDaJanela, E.A.zD - 1.15 * E.A.raioDoArco - E.portas.dianteira.at(-1)[0] - 3 * E.p.molduraDaJanela); };
  const aPortaDeTras = ({ A, p, portas: { traseira } }) => Math.min(traseira[0][0] - traseira[1][0], traseira[0][0] - A.zT - 1.15 * A.raioDoArco) - 3 * p.molduraDaJanela;
  const aFixa = ({ A, p, janelas, baseTampa, bordaT }) => { const v = noAlto(janelas.fixa); return Math.min(v.frente - v.tras, v.tras - naReta(baseTampa, [bordaT[0], A.yBordaDoTeto], v.y)) - p.molduraDaJanela; };
  for (const [id, folga, nome, pedido] of [
    ['van-capo-curto-demais', oCapo, 'balancoDianteiro', { perfil: 'van', balancoDianteiro: 0.13 }],
    ['van-porta-por-cima-do-arco', porCima, 'diametroPneu', { perfil: 'van', diametroPneu: 0.47 }],
    ['suv-traseira-ate-42-graus', aInclinacao, 'comprimentoDoTeto', { perfil: 'van', comprimentoDoTeto: 0.4 }],
    ['van-quatro-porta-da-frente-estreita', aPortaDaFrente, 'inclinacaoDoParaBrisa', { perfil: 'minivan', alturaDaCintura: 0.5, altura: 2100, comprimentoDoTeto: 0.4, inclinacaoDoParaBrisa: 60 }],
    ['van-quatro-longo-porta-da-frente-estreita', aPortaDaFrente, 'molduraDaJanela', { perfil: 'van', inclinacaoDoParaBrisa: 17, comprimento: 2973, diametroPneu: 0.4, farois: 'nenhum' }],
    ['van-duas-porta-da-frente-estreita', aPortaDaFrente, 'molduraDaJanela', { perfil: 'van', portas: 'duas', baseDoParaBrisa: -0.12, entreEixos: 0.5, comprimento: 3377, inclinacaoDoParaBrisa: 15 }],
    ['van-quatro-porta-de-tras-estreita', aPortaDeTras, 'molduraDaJanela', { perfil: 'minivan', molduraDaJanela: 119, comprimento: 3487, inclinacaoDoParaBrisa: 31, comprimentoDoTeto: 0.5, baseDoParaBrisa: 0.25 }],
    ['van-quatro-longo-porta-de-tras-estreita', aPortaDeTras, 'molduraDaJanela', { perfil: 'van', comprimentoDoTeto: 0.5, inclinacaoDoParaBrisa: 15, comprimento: 2720, folgaDoArco: 0.25, baseDoParaBrisa: 0.2, entreEixos: 0.5, farois: 'nenhum' }],
    ['van-quatro-janela-fixa-estreita', aFixa, 'molduraDaJanela', { perfil: 'minivan', balancoDianteiro: 0.26, inclinacaoDoParaBrisa: 15, molduraDaJanela: 71 }],
    ['van-quatro-longo-janela-fixa-estreita', aFixa, 'molduraDaJanela', { perfil: 'van', entreEixos: 0.7, molduraDaJanela: 111 }],
    ['van-duas-janela-fixa-estreita', aFixa, 'comprimentoDoTeto', { perfil: 'van', portas: 'duas', molduraDaJanela: 120, comprimento: 4160, comprimentoDoTeto: 0.6 }],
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
