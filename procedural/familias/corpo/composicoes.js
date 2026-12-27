/* composicoes.js — as composições da família `corpo`, uma por corpo, nível e detalhe, porque a composição v1 só substitui valores. O corpo contínuo é uma parte só, que sai
   numa malha só, e as zonas viram material; no nível 0 cada osso é uma parte. As zonas e os ossos vêm declarados em `grupos.js`, porque
   importar a família não gera malha. */
import { FORMATO_COMPOSICAO_PROCEDURAL } from '../../nucleo/entrada.js';
import { GRUPOS } from './grupos.js';
import contrato from './familia.json' with { type: 'json' };
import { NOME_DA_OPERACAO } from './extensao.js';

const ORIGEM = 1;
export const idDoCorpo = ({ corpo, nivel, detalhe }) => `corpo.${corpo}-n${nivel}${detalhe === 'longe' ? '-longe' : ''}`;
/** O nome da peça de um osso no nível 0; o do osso sozinho já é o do nó dele no `.glb`. */
export const pecaDoOsso = (osso) => `peca-${osso}`;

function composicaoDe(corpo, nivel, detalhe) {
  const { zonas, vincos, ossos } = GRUPOS[corpo][nivel][detalhe]; const nomes = Object.keys(contrato.parametros); const de = (grupo) => ({ origem: { op: 'gruposDaExtensao', id: ORIGEM, ...(grupo ? { grupo } : {}) } });
  return Object.freeze({
    formato: FORMATO_COMPOSICAO_PROCEDURAL, id: idDoCorpo({ corpo, nivel, detalhe }), versao: '1.1.0',
    parametros: Object.fromEntries(nomes.map((n) => [n, { tipo: contrato.parametros[n].tipo === 'escolha' ? 'texto' : contrato.parametros[n].tipo }])),
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
    nos: [
      { id: 'corpo', operacao: NOME_DA_OPERACAO, argumentos: { origemId: ORIGEM, ...Object.fromEntries(nomes.map((n) => [n, { parametro: n }])) } },
      ...(ossos.length ? ossos.map((o, i) => ({ id: `parte-${i + 1}`, operacao: 'parte', argumentos: { nome: pecaDoOsso(o), sel: de(`osso.${o}`) } })) : [{ id: 'parte-1', operacao: 'parte', argumentos: { nome: 'corpo', sel: de() } }]),
      ...zonas.map((z, i) => ({ id: `zona-${i + 1}`, operacao: 'material', argumentos: { usa: z, sel: de(`zona.${z}`) } })),
      /* até onde o sombreado é macio: a barra da roupa, a borda da sola, os planos do rosto e as mechas ficam vivos */
      ...vincos.map((v) => ({ id: `liso-${v}`, operacao: 'liso', argumentos: { sel: de(`vinco.${v}`), angulo: v } })),
      ...(ossos.length ? ossos.map((o, i) => ({ id: `solido-${i + 1}`, operacao: 'solido', argumentos: { sel: de(`osso.${o}`) } })) : [{ id: 'solido-1', operacao: 'solido', argumentos: { sel: de() } }]),
    ],
  });
}
export const COMPOSICOES = Object.freeze(contrato.parametros.corpo.opcoes.flatMap((c) => [0, 1].flatMap((n) => contrato.parametros.detalhe.opcoes.map((d) => composicaoDe(c, n, d)))));
