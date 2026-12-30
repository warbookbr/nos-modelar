/* A picape de cabine estendida e a de cabine dupla, pelas mesmas provas da simples (picape.test.mjs): a malha fechada em até 2.000
   triângulos, a caçamba aberta com piso e volume sobre cada roda, a parede de trás inclinada, cada posição de lado contra o desenho
   comprimido, a linha da cabine que na dupla para no arco, a porta de trás dela em volta dele, os extremos de faixa e as recusas próprias.
 * ---
 * defeito: caçamba tampada, sem piso ou furada pelo arco da roda, volume que não chega à parede na dupla, parede em pé ou caída, posição
 *   fora do desenho, porta de trás por cima do arco, linha da cabine que atravessa o arco, malha aberta, face fina ou acima de 2.000
 *   triângulos, extremo de faixa que quebra a picape sem recusa, e conta de restrição que se afasta da geometria
 * escopo: [procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/cacamba.js, procedural/familias/carro-lowpoly/detalhes.js, procedural/familias/carro-lowpoly/familia.json]
 * camada: lento
 * teto: 60
 * origem: as cabines B e C do desenho que a pessoa aprovou, 2026-12-24
 * prova: procedural/familias/carro-lowpoly/picape-cabines.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { avaliarRestricao, escolhasDaFamilia } from '../../../src/autoria/familia.js';
import { MATERIAIS, MATERIAL_DOS_BOLSOES, gerarPassos } from '../../pecas/carro-lowpoly-base/receita.js';
import { criarRegistroDeFamilias } from '../index.js';
import { vistasDaCacamba } from './cacamba.js';
import { bolsoesDasRodas, camadasDaFamilia, noBolsao } from './camadas.js';
import { esqueletoDaFamilia } from './contornos.js';
import { CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';
import { abaDaCabine, finas, foraDe, furados, inclinacoes, leque, obliquas, porDentro, posicoes, semAcerto, semPiso, tampados } from './medir-picape.js';
import { carroceriaDasVistas, solidoDoCarro } from './solido.js';

const escolhas = escolhasDaFamilia(CONTRATO_LIDO);
const TETO = 2000;
/* As posições dos desenhos B e C de esbocos-lateral.png, em mm atrás da ponta do para-choque da frente, comprimidas de 5.061 a 4.900 mm como
   as da simples; as alturas não se comprimem. Na dupla, a parede e o que a acompanha estão 120 mm atrás do desenho C, e a coluna do meio, 60: a
   pessoa alongou a cabine dela em 2026-12-30. `CURTA` é a cabine de antes, em que cada recusa aparece sozinha. */
const CURTA = { comprimentoDoTeto: 0.259, fimDaEstufa: 0.1268 };
const COMUM = { rodaDaFrente: 914, rodaDeTras: 3780, comecoDaPorta: 1620, peDoParaBrisa: 1453, altoDoParaBrisa: 2075, bordaDaTampa: 4780, faceDeTras: 4825, yBorda: 1008, yDoOmbro: 897, yDaPorta: 1510, yDoArco: 731 };
const CABINES = {
  'picape-estendida': { cabine: 'estendida', desenho: { ...COMUM, fimDaPorta: 2636, parede: 3139, linhaDaCabine: 3176, fimDaJanelaNoAlto: 2969, fimDaJanelaEmbaixo: 3037 } },
  'picape-dupla': {
    cabine: 'dupla',
    desenho: { ...COMUM, fimDaPorta: 2618, parede: 3559, linhaDaCabine: 3595, fimDaJanelaNoAlto: 3360, fimDaJanelaEmbaixo: 3427, zDaPortaDeTras0: 3395, zDaPortaDeTras1: 3467, zDaPortaDeTras2: 3467, yDaPortaDeTras2: 791, zDaPortaDeTras3: 3267, yDaPortaDeTras3: 642, zDaPortaDeTras4: 3228, yDaPortaDeTras4: 319 },
  },
};
const recusa = (pedido) => { try { parametrosDoCarro(pedido); } catch (e) { return e; } return null; };
const distanciaAoSegmento = ([z, y], [a, b], [c, d]) => {
  const t = Math.max(0, Math.min(1, ((z - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
  return Math.hypot(a + t * (c - a) - z, b + t * (d - b) - y);
};
/* a menor distância do centro da roda de trás à linha da porta, em raios do arco */
const daPortaAoArco = ({ A, portas: { traseira } }) => Math.min(...traseira.slice(1).map((q, i) => distanciaAoSegmento([A.zT, A.R], traseira[i], q))) / A.raioDoArco;

for (const [perfil, { cabine, desenho }] of Object.entries(CABINES)) describe(`a ${perfil} da família carro-lowpoly`, () => {
  const picape = (parametros = {}) => carroLowpoly({ perfil, ...parametros });
  const dupla = cabine === 'dupla';

  it('fecha com cada peça, sem aba, canto oblíquo nem face fina, e no padrão em até 2.000 triângulos', () => {
    for (const fresta of ['vinco', 'linha']) {
      const s = picape({ fresta });
      expect(s.carroceria.fechado, fresta).toBe(true);
      if (fresta === 'vinco') expect(s.numeroDeTriangulos).toBeLessThanOrEqual(TETO);
      const pecas = [s.vidros, s.rodas, s.paraChoques, s.farois, s.grade, s.lanternas, s.frestas].flatMap((c) => Object.values(c));
      expect(pecas).toHaveLength(6 + 4 + 2 + 2 + 1 + 2 + (fresta === 'linha' ? 1 : 0));
      for (const peca of pecas) expect(peca.fechado).toBe(true);
      const todos = [s.carroceria, ...pecas].flatMap((c) => c.vertices);
      expect([0, 1, 2].map((e) => Math.round(Math.max(...todos.map((v) => v[e])) - Math.min(...todos.map((v) => v[e]))))).toEqual([1800, 1600, 4900]);
      expect([abaDaCabine(s).length, obliquas(s), finas(s)], fresta).toEqual([0, 0, 0]);
    }
    /* defeitos plantados: as rodas de 24 lados, o canto cortado e o carro de base sem o acerto, com faces finas */
    expect(picape({ ladosDoPneu: 24 }).numeroDeTriangulos).toBeGreaterThan(TETO);
    expect(obliquas(picape({ cantos: 'chanfro-ate-o-ombro' }))).toBeGreaterThan(0);
    expect(finas(semAcerto())).toBeGreaterThan(0);
  });

  it('a caçamba é aberta por cima, com piso, e o arco da roda não a fura; na dupla o volume vai até a parede', () => {
    const s = picape();
    const pontos = porDentro(s.carroceria, s.esqueleto);
    expect(pontos.filter(({ sobreARoda }) => sobreARoda).length).toBeGreaterThan(20);
    expect([tampados(pontos, s.esqueleto), semPiso(pontos, s.esqueleto), furados(pontos, s.esqueleto)]).toEqual([[], [], []]);
    const { cacamba } = s.esqueleto;
    expect(cacamba.volume.zFrente >= cacamba.zFrente).toBe(dupla);
    expect(cacamba.zFrente - cacamba.zTras).toBeGreaterThan(1000);
    /* defeitos plantados: a lataria sem a caçamba, o piso 60 mm mais baixo e a caçamba sem os volumes */
    const { esqueleto: E, camadas, internas } = camadasDaFamilia(parametrosDoCarro({ perfil }));
    const com = (c) => porDentro(carroceriaDasVistas(camadas, internas, c ? vistasDaCacamba({ cacamba: c }) : {}), E);
    expect(tampados(com(null), E)).toHaveLength(pontos.length);
    expect(semPiso(com({ ...cacamba, piso: cacamba.piso - 60 }), E).length).toBeGreaterThan(200);
    expect(furados(com({ ...cacamba, volume: { ...cacamba.volume, y: cacamba.piso } }), E).length).toBeGreaterThan(10);
  });

  it('a parede de trás é inclinada, as três linhas da frente são paralelas e cada posição de lado fica a até 12 mm do desenho', () => {
    const s = picape();
    const { frente } = inclinacoes(s);
    /* em graus da vertical, com o alto para a frente */
    const daParede = (carro) => -inclinacoes(carro).tras.parede;
    const parede = daParede(s);
    expect(leque(frente), JSON.stringify(frente)).toBeLessThan(0.1);
    expect(parede).toBeGreaterThan(10);
    expect(parede).toBeLessThan(15);
    expect(foraDe(desenho)(s), JSON.stringify(posicoes(s))).toEqual([]);
    /* defeitos plantados: o teto 60 mm mais comprido, a parede 34 mm fora do lugar e a cabine simples */
    expect(daParede(picape({ comprimentoDoTeto: s.esqueleto.p.comprimentoDoTeto + 0.0125 }))).toBeLessThan(parede - 3);
    expect(foraDe(desenho)(picape({ fimDaEstufa: s.esqueleto.p.fimDaEstufa + (dupla ? 0.012 : -0.012) }))).toEqual(expect.arrayContaining(['parede', 'linhaDaCabine']));
    expect(foraDe(desenho)(carroLowpoly({ perfil: 'picape' }))).toEqual(expect.arrayContaining(['parede', 'linhaDaCabine', 'fimDaJanelaNoAlto']));
  });

  it(dupla ? 'a porta de trás contorna o arco, e a linha da cabine para nele' : 'tem uma porta por lado, e a linha da cabine desce à quina da soleira', () => {
    const { esqueleto: E } = picape();
    const naMalha = (s) => {
      const vs = s.carroceria.faces.filter((f) => f.nomes.some((n) => n.includes('linhaDaCabine'))).flatMap((f) => f.triangulos.flatMap((t) => s.carroceria.triangulos[t].map((k) => s.carroceria.vertices[k])));
      return { y: Math.min(...vs.map((v) => v[1])), z: (Math.min(...vs.map((v) => v[2])) + Math.max(...vs.map((v) => v[2]))) / 2 };
    };
    const linha = naMalha(picape());
    expect(linha.z).toBeCloseTo(E.baseTampa[0] - 40, 1);
    /* o ponto do arco embaixo da linha, no círculo; as retas do arco ficam a poucos milímetros dele */
    const noCirculo = E.A.R + Math.sqrt(Math.max(0, E.A.raioDoArco ** 2 - (linha.z - E.A.zT) ** 2));
    expect(Math.abs(linha.y - (dupla ? noCirculo : E.corpo[1][1]))).toBeLessThan(15);
    if (!dupla) { expect(Object.keys(E.portas)).toEqual(['dianteira']); return; }
    expect(daPortaAoArco(E)).toBeGreaterThan(1.1);
    for (const pedido of [{ diametroPneu: 0.5 }, { diametroPneu: 0.36 }, { folgaDoArco: 0.25 }, { ...CURTA, fimDaEstufa: 0.16 }, { fimDaEstufa: 0.09 }]) expect(daPortaAoArco(picape(pedido).esqueleto), JSON.stringify(pedido)).toBeGreaterThan(1.1);
    /* defeito plantado: a coluna que desce reta até o fundo, sem o recorte, com a parede 100 mm mais atrás */
    const reta = picape({ fimDaEstufa: 0.09 }).esqueleto.portas.traseira.filter((_, i) => ![3, 4, 5].includes(i));
    expect(daPortaAoArco({ ...E, portas: { traseira: [...reta.slice(0, -1), [reta.at(-2)[0], reta.at(-1)[1]], reta.at(-1)] } })).toBeLessThan(1.1);
  });

  it('na receita, cada face tem parte, e só o bolsão das rodas leva o material dele', () => {
    const registros = criarRegistroDeFamilias();
    for (const tabela of [{ perfil }, { perfil, fresta: 'linha' }]) {
      const { neutro } = executarReceita({ PASSOS: gerarPassos(tabela), MATERIAIS }, registros);
      expect(neutro.orfaos ?? []).toEqual([]);
      const faces = [...neutro.F.values()];
      expect(faces.every((f) => f.parte)).toBe(true);
      const { A, cacamba } = carroLowpoly(tabela).esqueleto;
      const centro = (f) => [0, 1, 2].map((e) => (1000 * f.vs.reduce((s, v) => s + neutro.V.get(v)[e], 0)) / f.vs.length);
      const erradas = (bolsoes) => faces.filter((f) => f.parte === 'carroceria' && (f.material === MATERIAL_DOS_BOLSOES) !== noBolsao(centro(f), bolsoes)).length;
      expect(erradas(bolsoesDasRodas(A, cacamba))).toBe(0);
      expect(erradas(bolsoesDasRodas(A))).toBeGreaterThan(0);
    }
  });

  it('cada extremo de faixa a partir do perfil fecha, com a caçamba aberta e sem furo, ou é recusado por restrição', () => {
    let construidos = 0;
    /* o realista não sai deste sólido, e tem os testes dele, `realista-picape*.test.mjs` */
    for (const [nome, p] of Object.entries(CONTRATO_LIDO.parametros)) for (const valor of p.tipo === 'escolha' ? p.opcoes.filter((o) => nome !== 'detalhe' || o !== 'realista') : [p.minimo, p.maximo]) {
      if (nome === 'perfilDaTraseira' || nome === 'cabine') continue;
      const rotulo = `${nome}=${valor}`;
      const erro = recusa({ perfil, [nome]: valor });
      if (erro) { expect(erro, rotulo).toBeInstanceOf(ErroChamadaDeFamilia); expect(erro.restricao, rotulo).toBeTruthy(); continue; }
      const s = picape({ [nome]: valor });
      construidos += 1;
      expect([s.carroceria, ...[s.vidros, s.paraChoques, s.farois, s.grade, s.lanternas, s.frestas].flatMap((c) => Object.values(c))].every((c) => c.fechado), rotulo).toBe(true);
      if (nome !== 'ladosDoPneu' && valor !== 'linha' && valor !== 'detalhado') expect(s.numeroDeTriangulos, rotulo).toBeLessThanOrEqual(TETO);
      const pontos = porDentro(s.carroceria, s.esqueleto);
      expect([tampados(pontos, s.esqueleto).length, semPiso(pontos, s.esqueleto).length, furados(pontos, s.esqueleto).length], rotulo).toEqual([0, 0, 0]);
    }
    expect(construidos).toBeGreaterThan(60);
  });
});

it('a conta de cada recusa da estendida e da dupla é a distância do esqueleto, e o valor dito constrói o carro', () => {
  const daFrente = ({ cacamba }) => cacamba.zFrente - cacamba.volume.zFrente - 40;
  const comprimento = ({ cacamba }) => cacamba.zFrente - cacamba.zTras - 1000;
  const oVao = (E) => Math.max(E.cacamba.volume.zFrente - E.cacamba.zFrente, daFrente(E));
  const aPorta = (E) => E.A.zD - E.portas.dianteira[0][0] - E.A.raioDoArco - 20;
  const aJanela = (E) => E.portas.dianteira[2][0] - E.portas.dianteira[3][0] - 3 * E.p.molduraDaJanela;
  /* a janela fixa no alto e a coluna atrás dela, no alto da janela, contra uma moldura */
  const aJanelaFixa = (E) => {
    const { A, p, bordaT, baseTampa, portas } = E;
    const y = A.yAltoDaPorta - p.molduraDaJanela;
    const noVidro = baseTampa[0] + ((bordaT[0] - baseTampa[0]) * (y - baseTampa[1])) / (A.yBordaDoTeto - baseTampa[1]);
    const d = portas.dianteira.at(-1)[0] - noVidro;
    return Math.min(d * (1 - 0.171894) - 2 * p.molduraDaJanela, d * 0.171894 - p.molduraDaJanela);
  };
  const aPortaDeTras = ({ A, p, portas: { dianteira, traseira }, bordaT }) => {
    const zB = dianteira.at(-1)[0];
    const naColuna = A.zBaseTampa + ((bordaT[0] - A.zBaseTampa) * (A.yAltoDaPorta - A.yBaseTampa)) / (A.yBordaDoTeto - A.yBaseTampa);
    expect(traseira[0][0]).toBe(zB);
    return Math.min((zB - naColuna) * (1 - 0.061358), zB - A.zT - 1.4118 * A.raioDoArco) - 3 * p.molduraDaJanela;
  };
  const aInclinacao = ({ A, bordaT }) => { const v = bordaT[0] - A.zBaseTampa; return Math.min(v, Math.tan((42 * Math.PI) / 180) * (A.yBordaDoTeto - A.yBaseTampa) - v); };
  for (const [id, folga, nome, pedido] of [
    ['picape-estendida-cacamba-curta-demais', daFrente, 'fimDaEstufa', { perfil: 'picape-estendida', fimDaEstufa: 0.1872 }],
    ['picape-dupla-cacamba-curta-demais', comprimento, 'fimDaEstufa', { perfil: 'picape-dupla', ...CURTA, fimDaEstufa: -0.0038 }],
    ['picape-dupla-volume-solto-da-parede', oVao, 'fimDaEstufa', { perfil: 'picape-dupla', ...CURTA, fimDaEstufa: 0.189 }],
    ['picape-estendida-porta-contra-arco-da-frente', aPorta, 'baseDoParaBrisa', { perfil: 'picape-estendida', comprimentoDoTeto: 0.23, altura: 1953, baseDoParaBrisa: 0.1, fimDaEstufa: 0.24 }],
    ['picape-dupla-porta-contra-arco-da-frente', aPorta, 'baseDoParaBrisa', { perfil: 'picape-dupla', ...CURTA, entreEixos: 0.5, baseDoParaBrisa: 0.1 }],
    ['picape-estendida-janela-da-porta-estreita', aJanela, 'inclinacaoDoParaBrisa', { perfil: 'picape-estendida', inclinacaoDoParaBrisa: 64.25 }],
    ['picape-dupla-janela-da-porta-estreita', aJanela, 'inclinacaoDoParaBrisa', { perfil: 'picape-dupla', ...CURTA, inclinacaoDoParaBrisa: 60.9 }],
    ['picape-estendida-janela-de-tras-estreita', aJanelaFixa, 'molduraDaJanela', { perfil: 'picape-estendida', molduraDaJanela: 77 }],
    ['picape-dupla-porta-de-tras-estreita', aPortaDeTras, 'comprimentoDoTeto', { perfil: 'picape-dupla', ...CURTA, inclinacaoDoParaBrisa: 45, comprimentoDoTeto: 0.15, molduraDaJanela: 102 }],
    ['picape-parede-inclinada-ate-42-graus', aInclinacao, 'comprimentoDoTeto', { perfil: 'picape-dupla', ...CURTA, inclinacaoDoParaBrisa: 23.2 }],
  ]) {
    const erro = recusa(pedido);
    const rotulo = `${id} ${JSON.stringify(pedido)}`;
    expect(erro?.restricao, rotulo).toBe(id);
    expect(erro.message, rotulo).toContain(`${nome} ${erro.servem[nome]} (veio `);
    const { perfil, ...resto } = pedido;
    const pedidos = { ...parametrosDoCarro({ perfil }), ...resto };
    const servido = { ...pedidos, [nome]: erro.servem[nome] };
    expect(folga(esqueletoDaFamilia(pedidos)), rotulo).toBeLessThan(0);
    expect(folga(esqueletoDaFamilia(servido)), rotulo).toBeGreaterThan(-0.05);
    /* o ponto em que a conta da restrição vira, por bisseção, é o limite no esqueleto */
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
