/* composicoes.js — a composição da família `tecido`: o pano pela operação da família, a parte `pano`, o sombreado macio e o sólido dela. A parte é achada
   por um raio que sai de meio milímetro acima do pano (`derivar.js`), e por isso não depende do que mais a receita tem em volta. */
import { FORMATO_COMPOSICAO_PROCEDURAL } from '../../nucleo/entrada.js';
import contrato from './familia.json' with { type: 'json' };
import { NOME_DA_OPERACAO } from './extensao.js';

/** O sombreado do pano é macio entre faces que dobram até este ângulo, em graus; a quina da espessura fica viva. A imagem do `vestir` usa o mesmo. */
export const ANGULO_LISO = 50;
export const ID_DO_PANO = 'tecido.pano';
const nomes = Object.keys(contrato.parametros);

export const COMPOSICOES = Object.freeze([Object.freeze({
  formato: FORMATO_COMPOSICAO_PROCEDURAL, id: ID_DO_PANO, versao: '1.0.0',
  parametros: { ...Object.fromEntries(nomes.map((n) => [n, { tipo: contrato.parametros[n].tipo === 'escolha' ? 'texto' : contrato.parametros[n].tipo }])), semente: { tipo: 'vetor3' }, direcao: { tipo: 'vetor3' } },
  artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
  nos: [
    { id: 'pano', operacao: NOME_DA_OPERACAO, argumentos: Object.fromEntries(nomes.map((n) => [n, { parametro: n }])) },
    { id: 'parte-pano', operacao: 'parte', argumentos: { nome: 'pano', sel: { onde: { conexo: { de: { parametro: 'semente' }, dir: { parametro: 'direcao' } } } } } },
    { id: 'liso-pano', operacao: 'liso', argumentos: { sel: { grupo: 'pano' }, angulo: ANGULO_LISO } },
    { id: 'solido-pano', operacao: 'solido', argumentos: { sel: { grupo: 'pano' } } },
  ],
})]);
