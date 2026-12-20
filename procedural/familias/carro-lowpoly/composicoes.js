/* composicoes.js — as composições da família `carro-lowpoly`: os passos da operação própria da família (`carroLowpoly`, em
   `extensao.js`), a carroceria, as quatro rodas e os seis vidros, e, conforme os detalhes (`detalhes.js`), os para-choques e as frestas,
   com as partes nomeadas pelo pedaço conexo que um raio toca. Há uma composição por combinação dos detalhes à parte, e o `derivar`
   escolhe a da chamada: a parte sem pedaço não existe.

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

/** As sementes dos detalhes: a de cada para-choque, pelo raio que vem da ponta, e a das frestas de cada lado, pelo raio que vem do lado. */
export const PARA_CHOQUES_DA_COMPOSICAO = Object.freeze(['dianteiro', 'traseiro']);
export const LADOS_DAS_FRESTAS = Object.freeze(['Esq', 'Dir']);
export const sementeDoParaChoque = (nome) => `sementeParaChoque${nome[0].toUpperCase()}${nome.slice(1)}`;
export const sementeDaFresta = (lado) => `sementeFresta${lado}`;
export const DIRECAO_DO_PARA_CHOQUE = Object.freeze({ dianteiro: [0, 0, -1], traseiro: [0, 0, 1] });
export const DIRECAO_DA_FRESTA = Object.freeze({ Esq: [-1, 0, 0], Dir: [1, 0, 0] });

/** O id da composição de cada combinação dos detalhes: os para-choques à parte (o `paraChoque` no `peca`) e as frestas à parte (a
    `fresta` na `linha`). Sem nenhum dos dois, a composição de antes da camada de detalhes. */
export function idDaComposicao({ paraChoques = false, frestas = false } = {}) {
  if (paraChoques && frestas) return `${ID_DO_CARRO}-com-para-choques-e-frestas`;
  if (paraChoques) return `${ID_DO_CARRO}-com-para-choques`;
  if (frestas) return `${ID_DO_CARRO}-com-frestas`;
  return ID_DO_CARRO;
}

/* A composição de uma combinação dos detalhes: a carroceria, as rodas e os vidros, sempre, e as partes `paraChoques` e `frestas` quando
   a combinação as tem, cada uma pelo raio que vem de fora até ela (a ponta do para-choque, que só ele tem na altura dele; o meio do
   fundo da porta dianteira, onde a tira enche o sulco e a carroceria fica no fundo dele). */
function composicao({ paraChoques = false, frestas = false } = {}) {
  return Object.freeze({
    formato: FORMATO_COMPOSICAO_PROCEDURAL,
    id: idDaComposicao({ paraChoques, frestas }),
    versao: '1.0.0',
    parametros: {
      ...Object.fromEntries(PARAMETROS_DA_FAMILIA.map((nome) => [nome, { tipo: tipoNaComposicao(contrato.parametros[nome]) }])),
      ...Object.fromEntries(RODAS.map((roda) => [sementeDaRoda(roda), { tipo: 'vetor3' }])),
      ...Object.fromEntries(VIDROS.map((vidro) => [sementeDoVidro(vidro), { tipo: 'vetor3' }])),
      ...(paraChoques ? Object.fromEntries(PARA_CHOQUES_DA_COMPOSICAO.map((nome) => [sementeDoParaChoque(nome), { tipo: 'vetor3' }])) : {}),
      ...(frestas ? Object.fromEntries(LADOS_DAS_FRESTAS.map((lado) => [sementeDaFresta(lado), { tipo: 'vetor3' }])) : {}),
    },
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
    nos: [
      { id: 'carroceria', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'carroceria', ...daFamilia } },
      { id: 'rodas', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'rodas', ...daFamilia } },
      { id: 'vidros', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'vidros', ...daFamilia } },
      ...(paraChoques ? [{ id: 'para-choques', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'paraChoques', ...daFamilia } }] : []),
      ...(frestas ? [{ id: 'frestas', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'frestas', ...daFamilia } }] : []),
      { id: 'parte-carroceria', operacao: 'parte', argumentos: { nome: 'carroceria', sel: conexo([0, BAIXO, 0], [0, 1, 0]) } },
      ...RODAS.map((roda) => ({ id: `parte-${hifens(roda)}`, operacao: 'parte', argumentos: { nome: 'rodas', sel: conexo(p(sementeDaRoda(roda)), [0, 1, 0]) } })),
      ...VIDROS.map((vidro) => ({ id: `parte-vidro-${hifens(vidro)}`, operacao: 'parte', argumentos: { nome: 'vidros', sel: conexo(p(sementeDoVidro(vidro)), DIRECAO_DO_VIDRO[vidro]) } })),
      ...(paraChoques ? PARA_CHOQUES_DA_COMPOSICAO.map((nome) => ({ id: `parte-para-choque-${nome}`, operacao: 'parte', argumentos: { nome: 'paraChoques', sel: conexo(p(sementeDoParaChoque(nome)), DIRECAO_DO_PARA_CHOQUE[nome]) } })) : []),
      ...(frestas ? LADOS_DAS_FRESTAS.map((lado) => ({ id: `parte-fresta-${lado.toLowerCase()}`, operacao: 'parte', argumentos: { nome: 'frestas', sel: conexo(p(sementeDaFresta(lado)), DIRECAO_DA_FRESTA[lado]) } })) : []),
      { id: 'solido-carroceria', operacao: 'solido', argumentos: { sel: { grupo: 'carroceria' } } },
      { id: 'solido-rodas', operacao: 'solido', argumentos: { sel: { grupo: 'rodas' } } },
      { id: 'solido-vidros', operacao: 'solido', argumentos: { sel: { grupo: 'vidros' } } },
      ...(paraChoques ? [{ id: 'solido-para-choques', operacao: 'solido', argumentos: { sel: { grupo: 'paraChoques' } } }] : []),
      ...(frestas ? [{ id: 'solido-frestas', operacao: 'solido', argumentos: { sel: { grupo: 'frestas' } } }] : []),
    ],
  });
}

export const COMPOSICAO_DO_CARRO = composicao();
export const COMPOSICOES = Object.freeze([
  COMPOSICAO_DO_CARRO,
  composicao({ paraChoques: true }),
  composicao({ frestas: true }),
  composicao({ paraChoques: true, frestas: true }),
]);
