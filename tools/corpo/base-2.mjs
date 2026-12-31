/* base-2.mjs — a base 2 do corpo no disco: lê os dados de `procedural/familias/corpo/base-2/dados/` e entrega cada versão pelo nome que `npm run corpo` aceita,
 * com a compleição depois de dois pontos (`base2-alto:pesado`, `base2-leve:gordura=0.5,musculo=0.3`). */
import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
import { VERSOES_DA_BASE_2, construirBase2, lerCompleicao } from '../../procedural/familias/corpo/base-2/index.js';

export const PASTA_DA_BASE_2 = new URL('../../procedural/familias/corpo/base-2/dados/', import.meta.url);
export const NOMES_DA_BASE_2 = Object.keys(VERSOES_DA_BASE_2).map((v) => `base2-${v}`);
export const ARQUIVO_DAS_COMPLEICOES = new URL('compleicoes.bin.br', PASTA_DA_BASE_2);

/** `base2-leve:pesado` ou `base2-alto:gordura=0.5,musculo=0.3` em `{ versao, compleicao }`; sem os dois pontos, o médio. Compleição errada é recusada. */
export function lerNomeDaBase2(nome) {
  const [base, ...resto] = String(nome).split(':');
  if (!NOMES_DA_BASE_2.includes(base) || resto.length > 1) throw new Error(`base-2: '${nome}' não é ${NOMES_DA_BASE_2.join(', ')}, com ou sem ':<compleição>'`);
  return { versao: base.replace(/^base2-/, ''), base, ...(resto.length ? { compleicao: lerCompleicao(resto[0]), pedida: resto[0] } : {}) };
}
/** Se `nome` é da base 2; o que começa como ela e traz compleição errada é recusado com o motivo, e não tomado por outra coisa. */
export function ehBase2(nome) {
  const base = String(nome).split(':')[0]; if (!NOMES_DA_BASE_2.includes(base)) return false;
  lerNomeDaBase2(nome); return true;
}
/** O nome sem o que um arquivo não aceita: `base2-alto:gordura=0.5,musculo=0.3` vira `base2-alto-gordura0.5-musculo0.3`. */
export const nomeDeArquivo = (nome) => String(nome).replace(/[:,]/g, '-').replace(/=/g, '');
export const arquivoDaBase2 = (nome) => new URL(`${lerNomeDaBase2(nome).versao}.bin.br`, PASTA_DA_BASE_2);
export const dadosDaBase2 = (nome) => brotliDecompressSync(readFileSync(arquivoDaBase2(nome)));

/** `{ esqueleto, malha }` de um nome da base 2; `opcoes` é o ponto de troca de `construirBase2`. */
export function lerBase2(nome, opcoes) {
  const { versao, compleicao } = lerNomeDaBase2(nome);
  const dado = compleicao && { ...compleicao, campos: brotliDecompressSync(readFileSync(ARQUIVO_DAS_COMPLEICOES)), alta: dadosDaBase2('base2-alto') };
  return construirBase2(versao, dadosDaBase2(nome), { ...opcoes, ...(dado ? { compleicao: dado } : {}) });
}

/** O texto de um corpo em ensaio com essa malha, que é a forma canônica de que se tira o sha256. */
export const textoDaBase2 = ({ esqueleto, malha }) => JSON.stringify({ esqueleto, malhas: { 'medio-perto': malha } }, (k, v) => (v instanceof Map ? { mapa: [...v] } : v));
