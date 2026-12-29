/* base-2.mjs — a base 2 do corpo no disco: lê os dados de `procedural/familias/corpo/base-2/dados/` e entrega cada versão pelo nome que `npm run corpo` aceita. */
import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
import { VERSOES_DA_BASE_2, construirBase2 } from '../../procedural/familias/corpo/base-2/index.js';

export const PASTA_DA_BASE_2 = new URL('../../procedural/familias/corpo/base-2/dados/', import.meta.url);
export const NOMES_DA_BASE_2 = Object.keys(VERSOES_DA_BASE_2).map((v) => `base2-${v}`);
export const ehBase2 = (nome) => NOMES_DA_BASE_2.includes(nome);
export const arquivoDaBase2 = (nome) => new URL(`${nome.replace(/^base2-/, '')}.bin.br`, PASTA_DA_BASE_2);
export const dadosDaBase2 = (nome) => brotliDecompressSync(readFileSync(arquivoDaBase2(nome)));

/** `{ esqueleto, malha }` de `base2-alto`, `base2-medio` ou `base2-leve`; `opcoes` é o ponto de troca de `construirBase2`. */
export const lerBase2 = (nome, opcoes) => construirBase2(nome.replace(/^base2-/, ''), dadosDaBase2(nome), opcoes);

/** O texto de um corpo em ensaio com essa malha, que é a forma canônica de que se tira o sha256. */
export const textoDaBase2 = ({ esqueleto, malha }) => JSON.stringify({ esqueleto, malhas: { 'medio-perto': malha } }, (k, v) => (v instanceof Map ? { mapa: [...v] } : v));
