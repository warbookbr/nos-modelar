/* composicoes.js — a composição da família `carro-lowpoly`: dois passos da operação própria da família (`carroLowpoly`, em
   `extensao.js`), a carroceria e as quatro rodas, e as duas partes, nomeadas pelo pedaço conexo que um raio toca.

   A carroceria é o pedaço tocado pelo raio que desce na linha de centro, de 10 m de altura; nenhuma roda fica na linha de centro.
   Cada roda é o pedaço tocado pelo raio que sobe de baixo do chão, no centro dela na largura e um décimo do raio à frente do centro
   no comprimento, que o `derivar` calcula pelo esqueleto: a carroceria nunca desce ao chão, e o raio só acha a roda. Assim a
   parte não depende da ordem das faces nem do que a receita tem antes da chamada. A carroceria que a união deixasse em dois
   pedaços sairia com faces sem parte, e a aprovação reprova. */
import { FORMATO_COMPOSICAO_PROCEDURAL } from '../../nucleo/entrada.js';
import contrato from './familia.json' with { type: 'json' };
import { NOME_DA_OPERACAO } from './extensao.js';

export const ID_DO_CARRO = 'carro-lowpoly.carro';
export const RODAS = Object.freeze(['dianteiraEsq', 'dianteiraDir', 'traseiraEsq', 'traseiraDir']);
export const sementeDaRoda = (roda) => `semente${roda[0].toUpperCase()}${roda.slice(1)}`;
const p = (nome) => ({ parametro: nome });
const tipoNaComposicao = ({ tipo }) => (tipo === 'escolha' ? 'texto' : tipo);
const PARAMETROS_DA_FAMILIA = Object.keys(contrato.parametros);
const daFamilia = Object.fromEntries(PARAMETROS_DA_FAMILIA.map((nome) => [nome, p(nome)]));
const ALTO = 10;

const conexo = (de, dir) => ({ onde: { conexo: { de, dir } } });

export const COMPOSICAO_DO_CARRO = Object.freeze({
  formato: FORMATO_COMPOSICAO_PROCEDURAL,
  id: ID_DO_CARRO,
  versao: '1.0.0',
  parametros: {
    ...Object.fromEntries(PARAMETROS_DA_FAMILIA.map((nome) => [nome, { tipo: tipoNaComposicao(contrato.parametros[nome]) }])),
    ...Object.fromEntries(RODAS.map((roda) => [sementeDaRoda(roda), { tipo: 'vetor3' }])),
  },
  artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
  nos: [
    { id: 'carroceria', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'carroceria', ...daFamilia } },
    { id: 'rodas', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'rodas', ...daFamilia } },
    { id: 'parte-carroceria', operacao: 'parte', argumentos: { nome: 'carroceria', sel: conexo([0, ALTO, 0], [0, -1, 0]) } },
    ...RODAS.map((roda) => ({ id: `parte-${roda.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`)}`, operacao: 'parte', argumentos: { nome: 'rodas', sel: conexo(p(sementeDaRoda(roda)), [0, 1, 0]) } })),
    { id: 'solido-carroceria', operacao: 'solido', argumentos: { sel: { grupo: 'carroceria' } } },
    { id: 'solido-rodas', operacao: 'solido', argumentos: { sel: { grupo: 'rodas' } } },
  ],
});

export const COMPOSICOES = Object.freeze([COMPOSICAO_DO_CARRO]);
