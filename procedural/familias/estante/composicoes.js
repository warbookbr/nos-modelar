/* composicoes.js — as composições da família `estante`, uma por quantidade de partes: a composição chama a operação da família uma
   vez e nomeia cada parte pelo nome que vem como argumento, porque o conjunto de nomes muda com os parâmetros. A parte é o pedaço
   que um raio toca, saindo de meio milímetro acima de uma face livre dela (`derivar.js`). */
import { FORMATO_COMPOSICAO_PROCEDURAL } from '../../nucleo/entrada.js';
import { NOME_DA_OPERACAO } from './extensao.js';
import contrato from './familia.json' with { type: 'json' };

const nomes = Object.keys(contrato.parametros);
const LISO = 20;

export const idDaEstante = (quantas) => `estante.p${quantas}`;

/* o mínimo são dois lados e um nível; o máximo, quatro montantes, duas ligações, topo, fundo, base e cada nível com a sua borda */
const MENOS = 3;
const MAIS = 9 + 2 * contrato.parametros.niveis.maximo;

function composicaoDe(quantas) {
  const partes = Array.from({ length: quantas }, (_, i) => i + 1);
  return Object.freeze({
    formato: FORMATO_COMPOSICAO_PROCEDURAL, id: idDaEstante(quantas), versao: '1.0.0',
    parametros: {
      ...Object.fromEntries(nomes.map((n) => [n, { tipo: contrato.parametros[n].tipo === 'escolha' ? 'texto' : contrato.parametros[n].tipo }])),
      ...Object.fromEntries(partes.flatMap((i) => [[`nome${i}`, { tipo: 'texto' }], [`de${i}`, { tipo: 'vetor3' }], [`dir${i}`, { tipo: 'vetor3' }]])),
    },
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
    nos: [
      { id: 'estante', operacao: NOME_DA_OPERACAO, argumentos: Object.fromEntries(nomes.map((n) => [n, { parametro: n }])) },
      ...partes.map((i) => ({ id: `parte-${i}`, operacao: 'parte', argumentos: { nome: { parametro: `nome${i}` }, sel: { onde: { conexo: { de: { parametro: `de${i}` }, dir: { parametro: `dir${i}` } } } } } })),
      ...partes.flatMap((i) => [
        { id: `liso-${i}`, operacao: 'liso', argumentos: { sel: { grupo: { parametro: `nome${i}` } }, angulo: LISO } },
        { id: `solido-${i}`, operacao: 'solido', argumentos: { sel: { grupo: { parametro: `nome${i}` } } } },
      ]),
    ],
  });
}
export const COMPOSICOES = Object.freeze(Array.from({ length: MAIS - MENOS + 1 }, (_, k) => composicaoDe(MENOS + k)));
