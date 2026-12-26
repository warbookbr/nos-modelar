/* composicoes.js — as composições da família `armario`. A repartição da frente dá nomes e quantidades demais para uma composição por conjunto de partes, e
   por isso há uma por quantidade de partes, com o nome de cada uma como argumento. Cada composição chama a operação da família uma vez e nomeia as partes:
   a parte é o pedaço que um raio toca, saindo de meio milímetro acima de uma face livre dela (`derivar.js`). */
import { FORMATO_COMPOSICAO_PROCEDURAL } from '../../nucleo/entrada.js';
import contrato from './familia.json' with { type: 'json' };
import { NOME_DA_OPERACAO } from './extensao.js';

/** O teto de partes, que as restrições `celulas-demais` do contrato mantêm fora de alcance. */
export const PARTES_NO_MAXIMO = 136;
const nomes = Object.keys(contrato.parametros);

export const idDoArmario = (partes) => `armario.partes-${partes}`;

function composicaoDe(n) {
  const indices = Array.from({ length: n }, (_, i) => i + 1);
  return Object.freeze({
    formato: FORMATO_COMPOSICAO_PROCEDURAL, id: idDoArmario(n), versao: '1.0.0',
    parametros: { ...Object.fromEntries(nomes.map((k) => [k, { tipo: contrato.parametros[k].tipo === 'escolha' ? 'texto' : contrato.parametros[k].tipo }])), ...Object.fromEntries(indices.flatMap((i) => [[`nome${i}`, { tipo: 'texto' }], [`de${i}`, { tipo: 'vetor3' }], [`dir${i}`, { tipo: 'vetor3' }]])) },
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
    nos: [
      { id: 'armario', operacao: NOME_DA_OPERACAO, argumentos: Object.fromEntries(nomes.map((k) => [k, { parametro: k }])) },
      ...indices.map((i) => ({ id: `parte-${i}`, operacao: 'parte', argumentos: { nome: { parametro: `nome${i}` }, sel: { onde: { conexo: { de: { parametro: `de${i}` }, dir: { parametro: `dir${i}` } } } } } })),
      ...indices.map((i) => ({ id: `solido-${i}`, operacao: 'solido', argumentos: { sel: { grupo: { parametro: `nome${i}` } } } })),
    ],
  });
}
export const COMPOSICOES = Object.freeze(Array.from({ length: PARTES_NO_MAXIMO }, (_, k) => composicaoDe(k + 1)));
