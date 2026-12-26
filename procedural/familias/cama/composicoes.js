/* composicoes.js — as composições da família `cama`, uma por conjunto de partes, porque a composição v1 só substitui valores. Cada uma chama a
   operação da família uma vez e nomeia as partes: a parte é o pedaço que um raio toca, saindo de meio milímetro acima de uma face livre dela
   (`derivar.js`). */
import { FORMATO_COMPOSICAO_PROCEDURAL } from '../../nucleo/entrada.js';
import { LISO, partesDaCama } from './cama.js';
import contrato from './familia.json' with { type: 'json' };
import { NOME_DA_OPERACAO } from './extensao.js';

const nomes = Object.keys(contrato.parametros);
function lisoDe(nome, { cabeceira }) {
  if (/^travesseiro/.test(nome)) return LISO.travesseiro;
  if (/^(coberta|dobra|manta)/.test(nome) || nome === 'colchao' || (/^cabeceira/.test(nome) && cabeceira === 'estofada')) return LISO.gomo;
  return /^pe/.test(nome) ? LISO.torneado : LISO.caixa;
}

/* os arranjos de cabeceira e de coberta que dão conjuntos diferentes de partes */
const CABECEIRAS = [{ cabeceira: 'madeira', paineis: 1 }, { cabeceira: 'estofada', paineis: 1 }, { cabeceira: 'estofada', paineis: 2 }, { cabeceira: 'nenhuma', paineis: 1 }];
const COBERTAS = [...contrato.parametros.faixa.opcoes.map((faixa) => ({ coberta: 'cama', faixa })), { coberta: 'dobrada', faixa: 'nenhuma' }, { coberta: 'nenhuma', faixa: 'nenhuma' }];

export function idDaCama({ cabeceira, paineis, apoio, travesseiros, coberta, faixa }) {
  const cab = cabeceira === 'estofada' ? `estofada${paineis}` : cabeceira;
  return `cama.${cab}-${apoio}-t${travesseiros}-${coberta === 'cama' ? `cama-${faixa}` : coberta}`;
}

/** Cada conjunto de partes que os parâmetros alcançam. */
export function combinacoes() {
  const { minimo, maximo } = contrato.parametros.travesseiros;
  const travesseiros = Array.from({ length: maximo - minimo + 1 }, (_, k) => minimo + k);
  return CABECEIRAS.flatMap((c) => contrato.parametros.apoio.opcoes.flatMap((apoio) => travesseiros.flatMap((n) => COBERTAS.map((o) => ({ ...c, apoio, travesseiros: n, ...o })))));
}

function composicaoDe(combo) {
  const partes = partesDaCama(combo);
  return Object.freeze({
    formato: FORMATO_COMPOSICAO_PROCEDURAL, id: idDaCama(combo), versao: '1.0.0',
    parametros: { ...Object.fromEntries(nomes.map((n) => [n, { tipo: contrato.parametros[n].tipo === 'escolha' ? 'texto' : contrato.parametros[n].tipo }])), ...Object.fromEntries(partes.flatMap((_, i) => [[`de${i + 1}`, { tipo: 'vetor3' }], [`dir${i + 1}`, { tipo: 'vetor3' }]])) },
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
    nos: [
      { id: 'cama', operacao: NOME_DA_OPERACAO, argumentos: Object.fromEntries(nomes.map((n) => [n, { parametro: n }])) },
      ...partes.map((nome, i) => ({ id: `parte-${i + 1}`, operacao: 'parte', argumentos: { nome, sel: { onde: { conexo: { de: { parametro: `de${i + 1}` }, dir: { parametro: `dir${i + 1}` } } } } } })),
      ...partes.flatMap((nome, i) => [
        { id: `liso-${i + 1}`, operacao: 'liso', argumentos: { sel: { grupo: nome }, angulo: lisoDe(nome, combo) } },
        { id: `solido-${i + 1}`, operacao: 'solido', argumentos: { sel: { grupo: nome } } },
      ]),
    ],
  });
}
export const COMPOSICOES = Object.freeze(combinacoes().map(composicaoDe));
