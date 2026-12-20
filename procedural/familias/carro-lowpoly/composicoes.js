/* composicoes.js — a composição da família `carro-lowpoly`: três passos da operação própria da família (`carroLowpoly`, em
   `extensao.js`), a carroceria, as quatro rodas e os seis vidros, e as três partes, nomeadas pelo pedaço conexo que um raio
   toca.

   A carroceria é o pedaço tocado pelo raio que sobe na linha de centro, de 10 m abaixo do chão, no meio do entre-eixos: o fundo
   do corpo de baixo; nenhuma roda fica na linha de centro, e nenhum vidro embaixo (de cima, o raio achava o para-brisa quando ele
   passava do meio do entre-eixos, no carro curto ou no para-brisa deitado).
   Cada roda é o pedaço tocado pelo raio que sobe de baixo do chão, no centro dela na largura e um décimo do raio à frente do centro
   no comprimento, que o `derivar` calcula pelo esqueleto: a carroceria nunca desce ao chão, e o raio só acha a roda. Assim a
   parte não depende da ordem das faces nem do que a receita tem antes da chamada. Cada vidro é o pedaço tocado pelo raio
   que vem de fora para dentro: nas janelas, de 10 m do lado, na altura e no z do meio da janela; no para-brisa e no vidro
   traseiro, de 10 m de altura, na linha de centro e no z do meio da reta do vidro. Os vidros ficam no recorte da carroceria, com
   a face de fora no plano da estufa (ou, na placa, por fora dela), e o raio os acha antes dela. A carroceria que a união deixasse em dois
   pedaços sairia com faces sem parte, e a aprovação reprova. */
import { FORMATO_COMPOSICAO_PROCEDURAL } from '../../nucleo/entrada.js';
import contrato from './familia.json' with { type: 'json' };
import { NOME_DA_OPERACAO } from './extensao.js';
import { VIDROS } from './vidros.js';

export const ID_DO_CARRO = 'carro-lowpoly.carro';
export const RODAS = Object.freeze(['dianteiraEsq', 'dianteiraDir', 'traseiraEsq', 'traseiraDir']);
export const sementeDaRoda = (roda) => `semente${roda[0].toUpperCase()}${roda.slice(1)}`;
export const sementeDoVidro = (vidro) => `sementeVidro${vidro[0].toUpperCase()}${vidro.slice(1)}`;
/** A direção do raio que acha cada vidro: de fora para dentro. */
export const DIRECAO_DO_VIDRO = Object.freeze(Object.fromEntries(VIDROS.map((v) => [v, v.endsWith('Esq') ? [-1, 0, 0] : v.endsWith('Dir') ? [1, 0, 0] : [0, -1, 0]])));
const hifens = (nome) => nome.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`);
const p = (nome) => ({ parametro: nome });
const tipoNaComposicao = ({ tipo }) => (tipo === 'escolha' ? 'texto' : tipo);
const PARAMETROS_DA_FAMILIA = Object.keys(contrato.parametros);
const daFamilia = Object.fromEntries(PARAMETROS_DA_FAMILIA.map((nome) => [nome, p(nome)]));
const BAIXO = -10;

const conexo = (de, dir) => ({ onde: { conexo: { de, dir } } });

export const COMPOSICAO_DO_CARRO = Object.freeze({
  formato: FORMATO_COMPOSICAO_PROCEDURAL,
  id: ID_DO_CARRO,
  versao: '1.0.0',
  parametros: {
    ...Object.fromEntries(PARAMETROS_DA_FAMILIA.map((nome) => [nome, { tipo: tipoNaComposicao(contrato.parametros[nome]) }])),
    ...Object.fromEntries(RODAS.map((roda) => [sementeDaRoda(roda), { tipo: 'vetor3' }])),
    ...Object.fromEntries(VIDROS.map((vidro) => [sementeDoVidro(vidro), { tipo: 'vetor3' }])),
  },
  artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
  nos: [
    { id: 'carroceria', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'carroceria', ...daFamilia } },
    { id: 'rodas', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'rodas', ...daFamilia } },
    { id: 'vidros', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'vidros', ...daFamilia } },
    { id: 'parte-carroceria', operacao: 'parte', argumentos: { nome: 'carroceria', sel: conexo([0, BAIXO, 0], [0, 1, 0]) } },
    ...RODAS.map((roda) => ({ id: `parte-${hifens(roda)}`, operacao: 'parte', argumentos: { nome: 'rodas', sel: conexo(p(sementeDaRoda(roda)), [0, 1, 0]) } })),
    ...VIDROS.map((vidro) => ({ id: `parte-vidro-${hifens(vidro)}`, operacao: 'parte', argumentos: { nome: 'vidros', sel: conexo(p(sementeDoVidro(vidro)), DIRECAO_DO_VIDRO[vidro]) } })),
    { id: 'solido-carroceria', operacao: 'solido', argumentos: { sel: { grupo: 'carroceria' } } },
    { id: 'solido-rodas', operacao: 'solido', argumentos: { sel: { grupo: 'rodas' } } },
    { id: 'solido-vidros', operacao: 'solido', argumentos: { sel: { grupo: 'vidros' } } },
  ],
});

export const COMPOSICOES = Object.freeze([COMPOSICAO_DO_CARRO]);
