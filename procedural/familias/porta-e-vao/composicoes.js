/* composicoes.js — as composições da família `porta-e-vao`, uma por quantidade de partes: o nome, o raio e o sombreado de cada parte entram como
   argumento, porque a grade de ripas dá combinações demais para uma composição cada. Cada uma chama a operação da família uma vez e nomeia as partes. */
import { FORMATO_COMPOSICAO_PROCEDURAL } from '../../nucleo/entrada.js';
import contrato from './familia.json' with { type: 'json' };
import { NOME_DA_OPERACAO } from './extensao.js';

const nomes = Object.keys(contrato.parametros);
/** O máximo de partes: a grade no teto das restrições, com os montantes, as travessas, os enchimentos e os puxadores. */
export const MAXIMO_DE_PARTES = 96;
export const idDaPorta = (quantas) => `porta.partes-${quantas}`;

function composicaoDe(quantas) {
  const ordem = Array.from({ length: quantas }, (_, k) => k + 1);
  return Object.freeze({
    formato: FORMATO_COMPOSICAO_PROCEDURAL, id: idDaPorta(quantas), versao: '1.0.0',
    parametros: {
      ...Object.fromEntries(nomes.map((n) => [n, { tipo: contrato.parametros[n].tipo === 'escolha' ? 'texto' : contrato.parametros[n].tipo }])),
      ...Object.fromEntries(ordem.flatMap((i) => [[`nome${i}`, { tipo: 'texto' }], [`de${i}`, { tipo: 'vetor3' }], [`dir${i}`, { tipo: 'vetor3' }], [`liso${i}`, { tipo: 'numero' }]])),
    },
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
    nos: [
      { id: 'porta', operacao: NOME_DA_OPERACAO, argumentos: Object.fromEntries(nomes.map((n) => [n, { parametro: n }])) },
      ...ordem.map((i) => ({ id: `parte-${i}`, operacao: 'parte', argumentos: { nome: { parametro: `nome${i}` }, sel: { onde: { conexo: { de: { parametro: `de${i}` }, dir: { parametro: `dir${i}` } } } } } })),
      ...ordem.flatMap((i) => [
        { id: `liso-${i}`, operacao: 'liso', argumentos: { sel: { grupo: { parametro: `nome${i}` } }, angulo: { parametro: `liso${i}` } } },
        { id: `solido-${i}`, operacao: 'solido', argumentos: { sel: { grupo: { parametro: `nome${i}` } } } },
      ]),
    ],
  });
}
export const COMPOSICOES = Object.freeze(Array.from({ length: MAXIMO_DE_PARTES }, (_, k) => composicaoDe(k + 1)));
