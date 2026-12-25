/* composicoes.js — as composições da família `estofado`, uma por conjunto de partes, porque a composição v1 só substitui valores. Cada uma chama a operação
   da família uma vez e nomeia as partes: a parte é o pedaço que um raio toca, saindo de meio milímetro acima de uma face livre dela (`derivar.js`). */
import { FORMATO_COMPOSICAO_PROCEDURAL } from '../../nucleo/entrada.js';
import { LISO, partesDoEstofado } from './estofado.js';
import contrato from './familia.json' with { type: 'json' };
import { NOME_DA_OPERACAO } from './extensao.js';

const nomes = Object.keys(contrato.parametros);
const lisoDe = (nome) => (/^(estofado|vies|almofada)/.test(nome) ? LISO.almofada : /^(assento|encosto|costas|braco)/.test(nome) ? LISO.gomo : /^(pe\d|botao)/.test(nome) ? LISO.torneado : LISO.caixa);

export function idDoEstofado({ modelo, encosto, lugares, almofadas, vies, botao }) {
  if (modelo === 'almofada') return `estofado.almofada-v${vies}-b${botao}`;
  return modelo === 'banco' ? `estofado.banco-${lugares}` : `estofado.sofa-${encosto}-${lugares}-a${almofadas}`;
}

/** Cada conjunto de partes que os parâmetros alcançam. As restrições de largura decidem quais delas se constroem. */
export function combinacoes() {
  const ate = (nome) => Array.from({ length: contrato.parametros[nome].maximo - contrato.parametros[nome].minimo + 1 }, (_, k) => contrato.parametros[nome].minimo + k);
  return [
    ...contrato.parametros.encosto.opcoes.flatMap((encosto) => ate('lugares').flatMap((lugares) => ate('almofadas').map((almofadas) => ({ modelo: 'sofa', encosto, lugares, almofadas })))),
    ...ate('lugares').map((lugares) => ({ modelo: 'banco', lugares })),
    ...ate('vies').flatMap((vies) => ate('botao').map((botao) => ({ modelo: 'almofada', vies, botao }))),
  ];
}

function composicaoDe(combo) {
  const partes = partesDoEstofado(combo);
  return Object.freeze({
    formato: FORMATO_COMPOSICAO_PROCEDURAL, id: idDoEstofado(combo), versao: '1.0.0',
    parametros: { ...Object.fromEntries(nomes.map((n) => [n, { tipo: contrato.parametros[n].tipo === 'escolha' ? 'texto' : contrato.parametros[n].tipo }])), ...Object.fromEntries(partes.flatMap((_, i) => [[`de${i + 1}`, { tipo: 'vetor3' }], [`dir${i + 1}`, { tipo: 'vetor3' }]])) },
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
    nos: [
      { id: 'estofado', operacao: NOME_DA_OPERACAO, argumentos: Object.fromEntries(nomes.map((n) => [n, { parametro: n }])) },
      ...partes.map((nome, i) => ({ id: `parte-${i + 1}`, operacao: 'parte', argumentos: { nome, sel: { onde: { conexo: { de: { parametro: `de${i + 1}` }, dir: { parametro: `dir${i + 1}` } } } } } })),
      ...partes.flatMap((nome, i) => [
        { id: `liso-${i + 1}`, operacao: 'liso', argumentos: { sel: { grupo: nome }, angulo: lisoDe(nome) } },
        { id: `solido-${i + 1}`, operacao: 'solido', argumentos: { sel: { grupo: nome } } },
      ]),
    ],
  });
}
export const COMPOSICOES = Object.freeze(combinacoes().map(composicaoDe));
