/* composicoes.js — as composições da família `cadeira-giratoria`, uma por conjunto de partes, porque a composição v1 só substitui valores.
   Cada uma chama a operação da família uma vez e nomeia as partes: a parte é o pedaço que um raio toca, saindo de meio milímetro acima de
   uma face livre dela (`derivar.js`). */
import { FORMATO_COMPOSICAO_PROCEDURAL } from '../../nucleo/entrada.js';
import { LISO, partesDaCadeira } from './cadeira-giratoria.js';
import contrato from './familia.json' with { type: 'json' };
import { NOME_DA_OPERACAO } from './extensao.js';

const nomes = Object.keys(contrato.parametros);
const ate = (nome) => Array.from({ length: contrato.parametros[nome].maximo - contrato.parametros[nome].minimo + 1 }, (_, k) => contrato.parametros[nome].minimo + k);

/* as partes torneadas têm o sombreado mais vivo que as macias; `haste` é torno na coluna de haste e tubo atrás do encosto na fixa */
function lisoDe(nome, { coluna, assento }) {
  if (nome === 'prato') return LISO.caixa;
  if (/^(cubo|roda\d|base|aro)$/.test(nome) || (nome === 'assento' && assento === 'redondo')) return LISO.torneado;
  return (nome === 'coluna' && coluna === 'fixa') || (nome === 'haste' && coluna === 'haste') ? LISO.torneado : LISO.macio;
}

export function idDaCadeira({ base, pes, coluna, assento, encosto, bracos, aro }) {
  return `cadeira-giratoria.${base}${base === 'disco' ? '' : pes}-${coluna}-${assento === 'redondo' ? 'redondo' : 'macio'}-${encosto === 'nenhum' ? 'sem' : 'com'}-b${bracos}-a${aro}`;
}

/** Cada conjunto de partes que os parâmetros alcançam. */
export function combinacoes() {
  const { base, coluna } = contrato.parametros;
  return base.opcoes.flatMap((b) => (b === 'disco' ? [5] : ate('pes')).flatMap((pes) => coluna.opcoes.flatMap((c) => ['gomo', 'redondo'].flatMap((assento) => ['gomo', 'nenhum'].flatMap((encosto) => ate('bracos').flatMap((bracos) => ate('aro').map((aro) => ({ base: b, pes, coluna: c, assento, encosto, bracos, aro }))))))));
}

function composicaoDe(combo) {
  const partes = partesDaCadeira(combo);
  return Object.freeze({
    formato: FORMATO_COMPOSICAO_PROCEDURAL, id: idDaCadeira(combo), versao: '1.0.0',
    parametros: { ...Object.fromEntries(nomes.map((n) => [n, { tipo: contrato.parametros[n].tipo === 'escolha' ? 'texto' : contrato.parametros[n].tipo }])), ...Object.fromEntries(partes.flatMap((_, i) => [[`de${i + 1}`, { tipo: 'vetor3' }], [`dir${i + 1}`, { tipo: 'vetor3' }]])) },
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
    nos: [
      { id: 'cadeira', operacao: NOME_DA_OPERACAO, argumentos: Object.fromEntries(nomes.map((n) => [n, { parametro: n }])) },
      ...partes.map((nome, i) => ({ id: `parte-${i + 1}`, operacao: 'parte', argumentos: { nome, sel: { onde: { conexo: { de: { parametro: `de${i + 1}` }, dir: { parametro: `dir${i + 1}` } } } } } })),
      ...partes.flatMap((nome, i) => [
        { id: `liso-${i + 1}`, operacao: 'liso', argumentos: { sel: { grupo: nome }, angulo: lisoDe(nome, combo) } },
        { id: `solido-${i + 1}`, operacao: 'solido', argumentos: { sel: { grupo: nome } } },
      ]),
    ],
  });
}
export const COMPOSICOES = Object.freeze(combinacoes().map(composicaoDe));
