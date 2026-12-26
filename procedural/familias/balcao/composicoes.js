/* composicoes.js — as composições da família `balcao`, uma por conjunto de partes, porque a composição v1 só substitui valores. Cada uma chama a operação
   da família uma vez e nomeia as partes: a parte é o pedaço que um raio toca, saindo de meio milímetro acima de uma face livre dela (`derivar.js`). */
import { FORMATO_COMPOSICAO_PROCEDURAL } from '../../nucleo/entrada.js';
import { nomesDasPartes } from './balcao.js';
import contrato from './familia.json' with { type: 'json' };
import { NOME_DA_OPERACAO } from './extensao.js';

/** O teto de ripas, que a restrição `ripas-demais` do contrato repete. */
export const RIPAS_NO_MAXIMO = 24;
const nomes = Object.keys(contrato.parametros);

export const idDoBalcao = ({ frente, rodape, mesa, friso, filete, ripas, prateleiras }) => `balcao.${frente}-r${rodape}-m${mesa}-f${friso}-l${filete}-n${ripas}-p${prateleiras}`;

/** Cada conjunto de partes que os parâmetros alcançam. */
export function combinacoes() {
  const liga = [0, 1]; const ate = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
  const { minimo, maximo } = contrato.parametros.prateleiras;
  return contrato.parametros.frente.opcoes.flatMap((frente) => liga.flatMap((rodape) => liga.flatMap((mesa) => (frente === 'vidro' ? [0] : liga).flatMap((friso) => (frente === 'painel' || frente === 'faixa' ? liga : [0]).flatMap((filete) => (frente === 'ripas' ? ate(1, RIPAS_NO_MAXIMO) : [0]).flatMap((ripas) => (frente === 'vidro' ? ate(minimo, maximo) : [0]).map((prateleiras) => ({ frente, rodape, mesa, friso, filete, ripas, prateleiras }))))))));
}

function composicaoDe(combo) {
  const partes = nomesDasPartes(combo);
  return Object.freeze({
    formato: FORMATO_COMPOSICAO_PROCEDURAL, id: idDoBalcao(combo), versao: '1.0.0',
    parametros: { ...Object.fromEntries(nomes.map((n) => [n, { tipo: contrato.parametros[n].tipo === 'escolha' ? 'texto' : contrato.parametros[n].tipo }])), ...Object.fromEntries(partes.flatMap((_, i) => [[`de${i + 1}`, { tipo: 'vetor3' }], [`dir${i + 1}`, { tipo: 'vetor3' }]])) },
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
    nos: [
      { id: 'balcao', operacao: NOME_DA_OPERACAO, argumentos: Object.fromEntries(nomes.map((n) => [n, { parametro: n }])) },
      ...partes.map((nome, i) => ({ id: `parte-${i + 1}`, operacao: 'parte', argumentos: { nome, sel: { onde: { conexo: { de: { parametro: `de${i + 1}` }, dir: { parametro: `dir${i + 1}` } } } } } })),
      ...partes.map((nome, i) => ({ id: `solido-${i + 1}`, operacao: 'solido', argumentos: { sel: { grupo: nome } } })),
    ],
  });
}
export const COMPOSICOES = Object.freeze(combinacoes().map(composicaoDe));
