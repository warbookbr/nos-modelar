/* composicoes.js — as composições da família `mesa`, uma por conjunto de partes que os parâmetros alcançam, porque a composição v1 só
   substitui valores. Cada uma chama a operação da família uma vez e nomeia as partes: a parte é o pedaço que um raio toca, saindo de
   meio milímetro acima de uma face livre dela (`derivar.js`). */
import { FORMATO_COMPOSICAO_PROCEDURAL } from '../../nucleo/entrada.js';
import { LISO, mesa } from './mesa.js';
import contrato from './familia.json' with { type: 'json' };
import { NOME_DA_OPERACAO } from './extensao.js';

const nomes = Object.keys(contrato.parametros);
const padroes = Object.fromEntries(nomes.map((n) => [n, contrato.parametros[n].padrao]));

/** O nome da composição, só com o que muda o conjunto de partes (e o jeito do torneado). */
export function idDaMesa({ apoio, redondo, saia, cantoneiras, travessaAlta, travessaBaixa, gavetas }) {
  if (apoio === 'coluna') return `mesa.coluna-${redondo ? 'redonda' : 'quadrada'}`;
  if (apoio === 'cavalete') return 'mesa.cavalete';
  if (apoio === 'painel') return `mesa.painel-g${gavetas}`;
  if (gavetas) return `mesa.pes-g${gavetas}`;
  return `mesa.pes-s${saia ? 1 : 0}-c${saia && cantoneiras ? 1 : 0}-a${travessaAlta}-b${travessaBaixa}`;
}

/** Cada conjunto de partes que as restrições deixam construir. */
export function combinacoes() {
  const { minimo, maximo } = contrato.parametros.gavetas; const gavetas = Array.from({ length: maximo - minimo + 1 }, (_, k) => minimo + k);
  const travessas = [{}, { travessaAlta: 1 }, { travessaBaixa: 1 }, { travessaBaixa: 2 }];
  const saias = [{ saia: 0 }, { saia: 90 }, { saia: 90, cantoneiras: 1 }];
  return [
    { apoio: 'coluna' }, { apoio: 'coluna', redondo: 1 },
    { apoio: 'cavalete' },
    ...gavetas.map((g) => ({ apoio: 'painel', gavetas: g })),
    ...gavetas.filter((g) => g).map((g) => ({ apoio: 'pes', gavetas: g })),
    ...saias.flatMap((s) => travessas.filter((t) => !(s.saia && t.travessaAlta)).map((t) => ({ apoio: 'pes', ...s, ...t }))),
  ].map((c) => ({ ...padroes, ...c }));
}

function composicaoDe(combo) {
  const partes = mesa(combo);
  return Object.freeze({
    formato: FORMATO_COMPOSICAO_PROCEDURAL, id: idDaMesa(combo), versao: '1.0.0',
    parametros: { ...Object.fromEntries(nomes.map((n) => [n, { tipo: contrato.parametros[n].tipo === 'escolha' ? 'texto' : contrato.parametros[n].tipo }])), ...Object.fromEntries(partes.flatMap((_, i) => [[`de${i + 1}`, { tipo: 'vetor3' }], [`dir${i + 1}`, { tipo: 'vetor3' }]])) },
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
    nos: [
      { id: 'mesa', operacao: NOME_DA_OPERACAO, argumentos: Object.fromEntries(nomes.map((n) => [n, { parametro: n }])) },
      ...partes.map(({ nome }, i) => ({ id: `parte-${i + 1}`, operacao: 'parte', argumentos: { nome, sel: { onde: { conexo: { de: { parametro: `de${i + 1}` }, dir: { parametro: `dir${i + 1}` } } } } } })),
      ...partes.flatMap(({ nome, liso }, i) => [
        /* o torneado existe só na coluna redonda, e o ângulo dele vai com a composição */
        { id: `liso-${i + 1}`, operacao: 'liso', argumentos: { sel: { grupo: nome }, angulo: liso ?? LISO.caixa } },
        { id: `solido-${i + 1}`, operacao: 'solido', argumentos: { sel: { grupo: nome } } },
      ]),
    ],
  });
}
export const COMPOSICOES = Object.freeze(combinacoes().map(composicaoDe));
