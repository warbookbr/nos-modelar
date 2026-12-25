/* A família carro-lowpoly chamada por uma receita, como as outras do registro: a composição emite pela operação própria
   `carroLowpoly` a carroceria, as quatro rodas e os seis vidros do mesmo sólido de `solido.js`, as partes `carroceria`, `rodas` e
   `vidros` cobrem todas as faces, cada vidro achado pelo raio que vem de fora, a malha é determinística, e cada perfil é chamável
   (com as opções de antes ditas por nome; as oito partes do padrão, em todo perfil). As restrições, uma a uma, estão em `restricoes.test.mjs`.
 * ---
 * defeito: família do carro fora do registro ou da receita, parte faltando ou trocada entre carroceria, rodas e vidros, perfil que não
 *   se chama, recusa que diz um valor que não serve, extremo de faixa que nenhuma base aceita, ou
 *   face sem área, que o adaptador da bancada recusa e a guarda do acervo reprova
 * escopo: [procedural/familias/carro-lowpoly/composicoes.js, procedural/familias/carro-lowpoly/derivar.js, procedural/familias/carro-lowpoly/extensao.js, procedural/familias/carro-lowpoly/familia.json, procedural/familias/carro-lowpoly/index.js, procedural/familias/index.js]
 * camada: rapido
 * teto: 10
 * origem: fatia 3 do plano 2 do carro low poly, a família no registro, 2026-12-19
 * prova: procedural/familias/carro-lowpoly/familia.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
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

describe('a família carro-lowpoly no registro', () => {
  it('está em FAMILIAS, aprovada por perfis, e traz a operação carroLowpoly ao registro de operações', () => {
    expect(FAMILIAS).toContain(CARRO_LOWPOLY);
    expect(CONTRATO_LIDO.aprovacao).toBe('por-perfis');
    expect(Object.keys(CONTRATO_LIDO.perfis)).toEqual(['alto', 'baixo', 'base', 'compacto', 'grande', 'hatch', 'perua']);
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
      expect([...new Set([...neutro.F.values()].map((f) => f.parte))].sort(), perfil).toEqual(['calotas', 'carroceria', 'farois', 'grade', 'lanternas', 'paraChoques', 'rodas', 'vidros']);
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

  it('cada extremo de cada faixa é aceito a partir do padrão ou de algum perfil: a faixa não promete o que nenhuma sonda da aprovação constrói', () => {
    const { parametros, perfis } = CONTRATO_LIDO;
    const bases = [{}, ...Object.keys(perfis).map((perfil) => ({ perfil }))];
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
