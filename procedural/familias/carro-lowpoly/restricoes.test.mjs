/* As restrições da família carro-lowpoly: cada uma recusa dizendo o valor que serve dos parâmetros que ela nomeia, e o carro com esse valor
   passa por ela. Saiu de `familia.test.mjs` em 2026-12-25, inteiro, porque os dois juntos passavam do teto de tempo no CI.
 * ---
 * defeito: recusa de restrição sem o valor que serve ou com um valor que não serve, ou restrição que deixa de ser inalcançável
 * escopo: [procedural/familias/carro-lowpoly/composicoes.js, procedural/familias/carro-lowpoly/derivar.js, procedural/familias/carro-lowpoly/extensao.js, procedural/familias/carro-lowpoly/familia.json, procedural/familias/carro-lowpoly/index.js, procedural/familias/index.js]
 * camada: rapido
 * teto: 10
 * origem: fatia 3 do plano 2 do carro low poly, a família no registro, 2026-12-19
 * prova: procedural/familias/carro-lowpoly/restricoes.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { avaliarRestricao } from '../../../src/autoria/familia.js';
import { CONTRATO_LIDO } from './index.js';
import { carroDeAntes, parametrosDeAntes } from './opcoes-de-antes.js';

/* Para cada restrição que uma chamada alcança, um pedido que a viola: a recusa diz o valor que serve de cada parâmetro que ela
   nomeia, e o carro com esse valor passa por ela. Quatro não são alcançáveis dentro das faixas, e uma só onde outra já recusa, e o teste prova isso nos cantos das
   faixas dos parâmetros que elas citam (as contas são lineares em cada parâmetro, e o extremo de cada uma fica num canto). */
describe('a recusa de cada restrição diz o valor que serve', () => {
  const VIOLACOES = {
    'arco-traseiro-longe-da-traseira': { comprimento: 3000, entreEixos: 0.7 },
    'arco-dianteiro-longe-da-frente': { balancoDianteiro: 0.12, diametroPneu: 0.55 },
    'para-choque-dobra-o-canto': { paraChoque: 'peca', perfil: 'grande', diametroPneu: 0.526, entreEixos: 0.681, altura: 2092 },
    'farol-cabe-na-frente': { farois: 'dois-retangulares', altura: 2100, diametroPneu: 0.49, folgaDoArco: 0.25 },
    'topo-do-arco-abaixo-da-cintura': { alturaDaCintura: 0.5, diametroPneu: 0.55 },
    'teto-antes-do-vidro-traseiro': { comprimentoDoTeto: 0.44 },
    'canto-do-teto-nao-come-o-chanfro': { perfil: 'grande', picoDoTeto: 5 },
    'canto-dianteiro-do-teto-mais-raso-que-o-para-brisa': { comprimentoDoTeto: 0.17, faceCentralDoTeto: 0.8, inclinacaoDoParaBrisa: 65, picoDoTeto: 60 },
    'canto-traseiro-do-teto-mais-raso-que-o-vidro-traseiro': { perfil: 'baixo', comprimentoDoTeto: 0.17, faceCentralDoTeto: 0.78, inclinacaoDoParaBrisa: 25.06, picoDoTeto: 43.58 },
    'vidro-traseiro-antes-da-cauda': { fimDaEstufa: -0.225, entreEixos: 0.6, balancoDianteiro: 0.26 },
    'estufa-antes-da-cauda': { portaMalas: 'tampa-no-pe', fimDaEstufa: -0.225 },
    'janela-traseira-entre-as-colunas': { perfil: 'alto', comprimentoDoTeto: 0.15 },
    /* o fim da estufa do esboço 1, que deixava a aba, e o pé do para-brisa do carro de base levado para a frente */
    'estufa-antes-da-face-de-tras': { perfil: 'hatch', fimDaEstufa: -0.21 },
    'vidro-perto-da-face-de-tras': { perfil: 'hatch', fimDaEstufa: -0.13 },
    /* a perua longa que só mudou as medidas de fora, com o vidro além de 42 graus */
    'vidro-traseiro-ate-42-graus': { perfil: 'perua', comprimento: 5200 },
    'perua-porta-da-frente-atras-do-arco': { perfil: 'perua', fresta: 'vinco', comprimento: 3296, baseDoParaBrisa: 0.116 },
    'perua-porta-antes-do-arco-de-tras': { perfil: 'perua', fresta: 'vinco', comprimento: 3047, baseDoParaBrisa: 0.336, diametroPneu: 0.512 },
    'perua-coluna-de-tras-com-uma-moldura': { perfil: 'perua', comprimento: 2900, molduraDaJanela: 120 },
    'porta-da-frente-atras-do-arco': { fresta: 'vinco', baseDoParaBrisa: 0.09 },
    /* só num canto das faixas: o teto curto e o vidro traseiro deitado num carro curto e baixo */
    'teto-plano-de-ao-menos-150': { teto: 'plano', altura: 1100, alturaDaCintura: 0.72, balancoDianteiro: 0.26, baseDoParaBrisa: 0.09, comprimento: 2720, comprimentoDoTeto: 0.15, entreEixos: 0.5, fimDaEstufa: -0.225, inclinacaoDoParaBrisa: 65, picoDoTeto: 60 },
    'para-brisa-dentro-da-estufa': { afunilamentoDaEstufa: 69 },
  };
  /* sozinhas: nenhum canto das faixas as viola; dominada: onde ela é violada, outra restrição, de id anterior, já recusou */
  const SOZINHAS_INALCANCAVEIS = ['para-brisa-atras-do-nariz', 'pneu-dentro-da-lataria', 'soleira-abaixo-do-arco', 'teto-de-ao-menos-150'];
  const DOMINADAS = {
    'arcos-nao-se-tocam': ['arco-dianteiro-longe-da-frente', 'arco-traseiro-longe-da-traseira'],
  };
  const escolhas = Object.fromEntries(Object.entries(CONTRATO_LIDO.parametros).filter(([, p]) => p.tipo === 'escolha').map(([n, p]) => [n, p.opcoes]));
  const base = parametrosDeAntes({});
  /* os cantos partem do carro de base, com a primeira opção de cada escolha que o `quando` da restrição pede, para ela não ser dispensada */
  const cantos = (nomes, r = {}) => nomes.reduce((feitos, nome) => feitos.flatMap((f) => [CONTRATO_LIDO.parametros[nome].minimo, CONTRATO_LIDO.parametros[nome].maximo].map((v) => ({ ...f, [nome]: v }))), [{ ...base, ...Object.fromEntries(Object.entries(r.quando ?? {}).map(([n, opcoes]) => [n, opcoes[0]])) }]);
  const citados = (r) => Object.keys(CONTRATO_LIDO.parametros).filter((n) => new RegExp(`\\b${n}\\b`).test(r.expressao));
  const avaliar = (id, valores) => avaliarRestricao(CONTRATO_LIDO.restricoes.find((r) => r.id === id), valores, { escolhas }).satisfeita;

  it('cobre todas as restrições, e cada uma nomeia em ajustar os parâmetros que o motivo manda mexer', () => {
    expect([...Object.keys(VIOLACOES), ...SOZINHAS_INALCANCAVEIS, ...Object.keys(DOMINADAS)].sort()).toEqual(CONTRATO_LIDO.restricoes.map(({ id }) => id));
    for (const r of CONTRATO_LIDO.restricoes) expect(r.ajustar?.length, r.id).toBeGreaterThan(0);
  });

  it('as inalcançáveis não são violadas em nenhum canto das faixas, e a dominada só onde a outra já recusa', () => {
    for (const id of SOZINHAS_INALCANCAVEIS) {
      const r = CONTRATO_LIDO.restricoes.find((x) => x.id === id);
      for (const canto of cantos(citados(r), r)) expect(avaliar(id, canto), `${id} ${JSON.stringify(canto)}`).toBe(true);
    }
    for (const [id, antes] of Object.entries(DOMINADAS)) {
      const r = CONTRATO_LIDO.restricoes.find((x) => x.id === id);
      let violada = 0;
      for (const canto of cantos([...new Set([...citados(r), 'balancoDianteiro'])], r)) {
        if (avaliar(id, canto)) continue;
        violada += 1;
        expect(antes.some((outra) => !avaliar(outra, canto)), `${id} ${JSON.stringify(canto)}`).toBe(true);
      }
      expect(violada, id).toBeGreaterThan(0);
    }
  });

  for (const [id, pedido] of Object.entries(VIOLACOES)) {
    it(`${id}: o valor dito serve e o carro passa por ela com ele`, () => {
      let erro;
      try { parametrosDeAntes(pedido); } catch (e) { erro = e; }
      expect(erro).toBeInstanceOf(ErroChamadaDeFamilia);
      expect(erro.restricao).toBe(id);
      const restricao = CONTRATO_LIDO.restricoes.find((r) => r.id === id);
      expect(Object.keys(erro.servem)).toEqual(restricao.ajustar);
      expect(erro.message).toMatch(/o valor que serve, mais perto do que veio/);
      const comValor = Object.entries(erro.servem).filter(([, valor]) => valor !== null);
      expect(comValor.length, id).toBeGreaterThan(0);
      for (const [nome, valor] of comValor) {
        expect(erro.message).toContain(`${nome} ${valor} (veio `);
        let outra = null;
        try { carroDeAntes({ ...pedido, [nome]: valor }); } catch (e) { outra = e; }
        /* com o valor dito, esta restrição fica satisfeita; outra restrição pode ainda recusar, mas não esta */
        if (outra) expect(outra.restricao, `${id} ${nome}=${valor}`).not.toBe(id);
      }
    });
  }
});
