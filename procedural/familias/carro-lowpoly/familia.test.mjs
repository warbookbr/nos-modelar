/* A família carro-lowpoly chamada por uma receita, como as outras do registro: a composição emite pela operação própria
   `carroLowpoly` a carroceria, as quatro rodas e os seis vidros do mesmo sólido de `solido.js`, as partes `carroceria`, `rodas` e
   `vidros` cobrem todas as faces, cada vidro achado pelo raio que vem de fora, a malha é determinística, cada perfil é chamável, e cada restrição recusa dizendo o valor que serve dos parâmetros que
   ela nomeia (com as opções de antes ditas por nome; as oito partes do padrão, em todo perfil), valor com que o carro então se constrói.
 * ---
 * defeito: família do carro fora do registro ou da receita, parte faltando ou trocada entre carroceria, rodas e vidros, perfil que não
 *   se chama, recusa de restrição sem o valor que serve ou com um valor que não serve, restrição que deixa de ser inalcançável, ou
 *   face sem área, que o adaptador da bancada recusa e a guarda do acervo reprova
 * escopo: [procedural/familias/carro-lowpoly/composicoes.js, procedural/familias/carro-lowpoly/derivar.js, procedural/familias/carro-lowpoly/extensao.js, procedural/familias/carro-lowpoly/familia.json, procedural/familias/carro-lowpoly/index.js, procedural/familias/index.js]
 * camada: lento
 * teto: 40
 * origem: fatia 3 do plano 2 do carro low poly, a família no registro, 2026-12-19
 * prova: procedural/familias/carro-lowpoly/familia.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { avaliarRestricao } from '../../../src/autoria/familia.js';
import { hashDe } from '../../../tools/modelar/aprovacao-da-familia.mjs';
import { medirFaceDegenerada } from '../../../tools/modelar/reguas-de-malha/face-degenerada.mjs';
import { FAMILIAS, chamar, criarRegistroDeFamilias } from '../index.js';
import { CARRO_LOWPOLY, CONTRATO_LIDO, parametrosDoCarro } from './index.js';
import { OPCOES_DE_ANTES, carroDeAntes, parametrosDeAntes } from './opcoes-de-antes.js';

const registro = criarRegistroDeFamilias();
/* as opções de antes, ditas por nome: o carro só com a carroceria, as rodas e os vidros */
const rodarDeAntes = (parametros = {}) => rodar({ ...OPCOES_DE_ANTES, ...parametros });
const receita = (parametros) => ({
  get CHAMADAS_COMPOSICOES() { return [chamar(CARRO_LOWPOLY, 'carro', this.PARAMS)]; },
  PARAMS: { ...parametros }, TOPO: {}, ALIASES: [], MATERIAIS: {},
});
const rodar = (parametros = {}) => executarReceita(receita(parametros), registro).neutro;
const facesDa = (neutro, parte) => [...neutro.F.values()].filter((f) => f.parte === parte);

/* as partes que a cabine aberta soma às do carro de base */
const INTERIOR = ['bancos', 'painel', 'comandos', 'mostradores', 'forro'];
const DA_CABINE = { conversivel: [...INTERIOR, 'capota'], roadster: [...INTERIOR, 'barra'], 'conversivel-compacto': [...INTERIOR, 'barra', 'capota'] };

describe('a família carro-lowpoly no registro', () => {
  it('está em FAMILIAS, aprovada por perfis, e traz a operação carroLowpoly ao registro de operações', () => {
    expect(FAMILIAS).toContain(CARRO_LOWPOLY);
    expect(CONTRATO_LIDO.aprovacao).toBe('por-perfis');
    expect(Object.keys(CONTRATO_LIDO.perfis)).toEqual(['alto', 'baixo', 'base', 'compacto', 'conversivel', 'conversivel-compacto', 'grande', 'hatch', 'minivan', 'perua', 'picape', 'picape-dupla', 'picape-estendida', 'roadster', 'suv', 'suv-curto', 'suv-longo', 'van', 'van-furgao']);
    for (const perfil of Object.values(CONTRATO_LIDO.perfis)) expect(perfil.motivo).toMatch(/\S/);
    expect(registro.registroOperacoes.resolver('carroLowpoly')).toBeTruthy();
  });

  it('a receita gera a carroceria, as quatro rodas e os seis vidros do sólido da família, com as três partes cobrindo todas as faces, em metro', () => {
    const neutro = rodarDeAntes();
    const s = carroDeAntes();
    const soma = (corpos) => Object.values(corpos).reduce((t, r) => t + r.numeroDeTriangulos, 0);
    expect(neutro.orfaos ?? []).toEqual([]);
    expect(facesDa(neutro, 'carroceria')).toHaveLength(s.carroceria.numeroDeTriangulos);
    expect(facesDa(neutro, 'rodas')).toHaveLength(soma(s.rodas));
    expect(facesDa(neutro, 'vidros')).toHaveLength(soma(s.vidros));
    expect(facesDa(neutro, 'carroceria').length + facesDa(neutro, 'rodas').length + facesDa(neutro, 'vidros').length).toBe(neutro.F.size);
    /* a roda é o que toca o chão, a carroceria fica acima dele: o raio de cada parte não pegou a outra */
    const alturas = (faces) => faces.flatMap((f) => f.vs.map((v) => neutro.V.get(v)[1]));
    expect(Math.min(...alturas(facesDa(neutro, 'rodas')))).toBeCloseTo(0, 6);
    expect(Math.min(...alturas(facesDa(neutro, 'carroceria')))).toBeCloseTo(s.carroceria.vertices.reduce((m, v) => Math.min(m, v[1]), Infinity) / 1000, 6);
    expect(Math.max(...alturas(facesDa(neutro, 'carroceria')))).toBeCloseTo(CONTRATO_LIDO.parametros.altura.padrao / 1000, 6);
  });

  /* a união das camadas deixava triângulos sem área nas colunas e nos cantos do teto (vértices a 0,0001 mm um do outro), e a bancada
     não abria o carro: a aprovação e os testes não mediam a face sem área, só a guarda do acervo (2026-12-19) */
  it('nenhum perfil tem face sem área pela régua da bancada e da guarda, e a régua acusa a face plantada', () => {
    for (const perfil of Object.keys(CONTRATO_LIDO.perfis)) {
      const medida = medirFaceDegenerada(rodarDeAntes({ perfil }));
      expect(medida.faces, perfil).toEqual([]);
      expect(medida.soNaPecaInteira, perfil).toEqual([]);
    }
    /* defeito plantado: uma face da carroceria com o terceiro canto no lugar do segundo */
    const neutro = rodarDeAntes();
    const [id, face] = [...neutro.F.entries()].find(([, f]) => f.parte === 'carroceria');
    neutro.F.set(id, { ...face, vs: [face.vs[0], face.vs[1], face.vs[1]] });
    expect(medirFaceDegenerada(neutro).faces.map((f) => f.id)).toEqual([id]);
  });

  it('no padrão, a receita gera as oito partes do carro de base cobrindo todas as faces, em todo perfil, sem face sem área', () => {
    for (const perfil of Object.keys(CONTRATO_LIDO.perfis)) {
      const neutro = rodar({ perfil });
      expect(neutro.orfaos ?? [], perfil).toEqual([]);
      expect([...new Set([...neutro.F.values()].map((f) => f.parte))].sort(), perfil).toEqual(['carroceria', 'farois', 'grade', 'lanternas', 'paraChoques', 'rodas', 'vidros', ...(DA_CABINE[perfil] ?? [])].sort());
      expect(medirFaceDegenerada(neutro).faces, perfil).toEqual([]);
    }
  });

  it('é determinística, cada perfil é chamável pelo nome e muda a malha', () => {
    const base = hashDe(rodarDeAntes());
    expect(hashDe(rodarDeAntes())).toBe(base);
    expect(hashDe(rodarDeAntes({ perfil: 'base' }))).toBe(base);
    const hashes = new Set(['alto', 'baixo', 'compacto', 'grande'].map((perfil) => hashDe(rodarDeAntes({ perfil }))));
    expect(hashes.size).toBe(4);
    expect(hashes.has(base)).toBe(false);
  });
});

/* Para cada restrição que uma chamada alcança, um pedido que a viola: a recusa diz o valor que serve de cada parâmetro que ela
   nomeia, e o carro com esse valor passa por ela. Quatro não são alcançáveis dentro das faixas, e uma só onde outra já recusa, e o teste prova isso nos cantos das
   faixas dos parâmetros que elas citam (as contas são lineares em cada parâmetro, e o extremo de cada uma fica num canto). */
describe('a recusa de cada restrição diz o valor que serve', () => {
  const VIOLACOES = {
    'raio-dos-cantos-sem-forma': { raioDosCantos: 60 },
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
    'picape-cacamba-curta-demais': { perfil: 'picape', comprimentoDoTeto: 0.27 },
    'picape-volume-abaixo-da-borda': { perfil: 'picape', alturaDaCintura: 0.5 },
    'picape-piso-contra-arco': { perfil: 'picape', diametroPneu: 0.34 },
    'picape-porta-contra-arco-da-frente': { perfil: 'picape', fresta: 'vinco', baseDoParaBrisa: 0.09, diametroPneu: 0.45 },
    'picape-janela-da-porta-estreita': { perfil: 'picape', comprimento: 3650, comprimentoDoTeto: 0.13, molduraDaJanela: 120 },
    'picape-estendida-cacamba-curta-demais': { perfil: 'picape-estendida', fimDaEstufa: 0.1872 },
    'picape-estendida-janela-da-porta-estreita': { perfil: 'picape-estendida', comprimento: 4648, inclinacaoDoParaBrisa: 63.3 },
    'picape-estendida-janela-de-tras-estreita': { perfil: 'picape-estendida', molduraDaJanela: 77 },
    'picape-estendida-porta-contra-arco-da-frente': { perfil: 'picape-estendida', fresta: 'vinco', comprimentoDoTeto: 0.25, diametroPneu: 0.5, fimDaEstufa: 0.24, baseDoParaBrisa: 0.09 },
    'picape-dupla-cacamba-curta-demais': { perfil: 'picape-dupla', entreEixos: 0.6414 },
    'picape-dupla-janela-da-porta-estreita': { perfil: 'picape-dupla', comprimentoDoTeto: 0.259, fimDaEstufa: 0.1268, inclinacaoDoParaBrisa: 60.6 },
    'picape-dupla-porta-contra-arco-da-frente': { perfil: 'picape-dupla', fresta: 'vinco', comprimentoDoTeto: 0.259, fimDaEstufa: 0.1268, entreEixos: 0.5, baseDoParaBrisa: 0.1 },
    'picape-dupla-porta-de-tras-estreita': { perfil: 'picape-dupla', inclinacaoDoParaBrisa: 16, balancoDianteiro: 0.12, comprimentoDoTeto: 0.19 },
    'picape-dupla-volume-solto-da-parede': { perfil: 'picape-dupla', comprimento: 5600, fimDaEstufa: 0.17 },
    'picape-parede-inclinada-ate-42-graus': { perfil: 'picape-estendida', baseDoParaBrisa: 0.294 },
    'suv-porta-contra-arco-da-frente': { perfil: 'suv', fresta: 'vinco', diametroPneu: 0.5 },
    'suv-traseira-ate-42-graus': { perfil: 'suv', altura: 1100 },
    'suv-quatro-janela-da-frente-estreita': { perfil: 'suv', alturaDaCintura: 0.6, altura: 2077, inclinacaoDoParaBrisa: 52, baseDoParaBrisa: 0.203 },
    'suv-quatro-porta-de-tras-estreita': { perfil: 'suv', comprimento: 2877, inclinacaoDoParaBrisa: 25, baseDoParaBrisa: 0.3 },
    'suv-quatro-janela-fixa-estreita': { perfil: 'suv', comprimentoDoTeto: 0.13 },
    'suv-quatro-longo-janela-da-frente-estreita': { perfil: 'suv-longo', altura: 1942, inclinacaoDoParaBrisa: 49, baseDoParaBrisa: 0.3, entreEixos: 0.5 },
    'suv-quatro-longo-porta-de-tras-estreita': { perfil: 'suv-longo', molduraDaJanela: 120, baseDoParaBrisa: 0.33, entreEixos: 0.5 },
    'suv-quatro-longo-janela-fixa-estreita': { perfil: 'suv-longo', comprimentoDoTeto: 0.13 },
    'suv-duas-janela-da-frente-estreita': { perfil: 'suv-curto', inclinacaoDoParaBrisa: 65 },
    'capo-de-antes-fora-da-van': { baseDoParaBrisa: 0.05 },
    'conversivel-estreito': { perfil: 'conversivel', largura: 1350 },
    'conversivel-raso': { perfil: 'roadster', alturaDaSoleira: 0.87 },
    'conversivel-para-brisa-sobre-o-banco': { perfil: 'conversivel', altura: 1957 },
    'conversivel-vao-contra-arco-da-frente': { perfil: 'conversivel-compacto', diametroPneu: 0.53 },
    'conversivel-arco-acima-da-prateleira': { perfil: 'roadster', alturaDaCintura: 0.51 },
    'conversivel-quatro-pernas': { perfil: 'conversivel', altura: 1823 },
    'conversivel-quatro-com-barra-pernas': { perfil: 'conversivel-compacto', diametroPneu: 0.54 },
    'conversivel-quatro-capota-contra-o-banco': { perfil: 'conversivel', diametroPneu: 0.39 },
    'conversivel-quatro-com-barra-capota-contra-o-banco': { perfil: 'conversivel-compacto', folgaDoArco: 0.12 },
    'conversivel-quatro-tampa-curta': { perfil: 'conversivel', entreEixos: 0.65, balancoDianteiro: 0.25, folgaDoArco: 0.12 },
    'conversivel-quatro-com-barra-tampa-curta': { perfil: 'conversivel-compacto', entreEixos: 0.65, balancoDianteiro: 0.24 },
    'conversivel-dois-barra-contra-o-banco': { perfil: 'roadster', baseDoParaBrisa: 0.27 },
    'conversivel-quatro-com-barra-barra-contra-o-banco': { perfil: 'conversivel-compacto', baseDoParaBrisa: 0.33 },
    'van-capo-curto-demais': { perfil: 'van', balancoDianteiro: 0.13 },
    'van-porta-por-cima-do-arco': { perfil: 'van', diametroPneu: 0.47 },
    'van-quatro-porta-da-frente-estreita': { perfil: 'minivan', alturaDaCintura: 0.5, altura: 2100, comprimentoDoTeto: 0.4, inclinacaoDoParaBrisa: 60 },
    'van-quatro-porta-de-tras-estreita': { perfil: 'minivan', molduraDaJanela: 119, comprimento: 3487, inclinacaoDoParaBrisa: 31, comprimentoDoTeto: 0.5, baseDoParaBrisa: 0.25 },
    'van-quatro-janela-fixa-estreita': { perfil: 'minivan', balancoDianteiro: 0.26, inclinacaoDoParaBrisa: 15, molduraDaJanela: 71 },
    'van-quatro-longo-porta-da-frente-estreita': { perfil: 'van', inclinacaoDoParaBrisa: 17, comprimento: 2973, diametroPneu: 0.4 },
    'van-quatro-longo-porta-de-tras-estreita': { perfil: 'van', comprimentoDoTeto: 0.5, inclinacaoDoParaBrisa: 15, comprimento: 2720, folgaDoArco: 0.25, baseDoParaBrisa: 0.2, entreEixos: 0.5 },
    'van-quatro-longo-janela-fixa-estreita': { perfil: 'van', entreEixos: 0.7, molduraDaJanela: 111 },
    'van-duas-porta-da-frente-estreita': { perfil: 'van', portas: 'duas', baseDoParaBrisa: -0.12, entreEixos: 0.5, comprimento: 3377, inclinacaoDoParaBrisa: 15 },
    'van-duas-janela-fixa-estreita': { perfil: 'van', portas: 'duas', molduraDaJanela: 120, comprimento: 4160, comprimentoDoTeto: 0.6 },
    'suv-duas-janela-fixa-estreita': { perfil: 'suv-curto', comprimentoDoTeto: 0.13 },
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

/* Revisão adversarial (2026-12-19). Os três casos descrevem o que se espera e FALHAM no código de 161066dc3 e 8a063e1b1. */
describe('a família carro-lowpoly sob ataque (revisão adversarial)', () => {
  it('o valor que a recusa diz que serve é aceito pela chamada, e não cai em outra restrição', () => {
    /* 2413,21, o pedido da revisão, saiu da faixa quando o mínimo do comprimento subiu a 2490, e 2500, quando subiu a 2720; 2720 viola a mesma restrição */
    const pedido = { perfil: 'compacto', comprimento: 2720 };
    let erro;
    try { parametrosDeAntes(pedido); } catch (e) { erro = e; }
    expect(erro).toBeInstanceOf(ErroChamadaDeFamilia);
    expect(erro.restricao).toBe('arco-traseiro-longe-da-traseira');
    const recusados = Object.entries(erro.servem).filter(([, valor]) => valor !== null).flatMap(([nome, valor]) => {
      try { parametrosDeAntes({ ...pedido, [nome]: valor }); return []; } catch (e) { return [`${nome} ${valor}: ${e.restricao}`]; }
    });
    expect(recusados).toEqual([]);
  });

  it('cada extremo de cada faixa é aceito a partir do padrão, de algum perfil ou de algum estilo: a faixa não promete o que nenhuma sonda da aprovação constrói', () => {
    const { parametros, perfis, estilos } = CONTRATO_LIDO;
    /* o raio dos cantos só tem forma num estilo */
    const bases = [{}, ...Object.keys(perfis).map((perfil) => ({ perfil })), ...Object.keys(estilos).map((estilo) => ({ estilo }))];
    for (const completar of [parametrosDeAntes, parametrosDoCarro]) {
      const aceito = (pedido) => { try { completar(pedido); return true; } catch { return false; } };
      const nunca = Object.entries(parametros).filter(([, p]) => p.tipo !== 'escolha').flatMap(([nome, p]) => ['minimo', 'maximo']
        .filter((extremo) => !bases.some((base) => aceito({ ...base, [nome]: p[extremo] }))).map((extremo) => `${nome}=${p[extremo]}`));
      expect(nunca).toEqual([]);
    }
  });

  it('a combinação aceita pelo contrato não deixa o corte do canto do teto levar uma face nomeada da estufa', () => {
    const pedido = { perfil: 'baixo', comprimentoDoTeto: 0.17, faceCentralDoTeto: 0.78, inclinacaoDoParaBrisa: 25.06, picoDoTeto: 43.58 };
    /* o controle: no perfil sozinho os quatro cortes somam menos de 1% da estufa e nenhum trecho fica sem face */
    expect(carroDeAntes({ perfil: 'baixo' }).camadas.estufa.semFace).toEqual([]);
    let solido = null;
    try { solido = carroDeAntes(pedido); } catch (e) { expect(e).toBeInstanceOf(ErroChamadaDeFamilia); }
    /* ou a chamada é recusada com restrição declarada, ou a estufa sai com todas as faces: o corte traseiro levava 16% da estufa
       e a face planta.traseira, com 591.807 mm² em cada face de corte (as do perfil têm 7.232) */
    if (solido) expect(solido.camadas.estufa.semFace).toEqual([]);
  });
});
