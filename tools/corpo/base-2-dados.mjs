#!/usr/bin/env node
/* base-2-dados.mjs — `node tools/corpo/base-2-dados.mjs <pasta>`: grava os dados da base 2 a partir da pasta da construção, que tem `parado.json.gz` (a forma parada alta
 * com os pesos de partida), `alto.json.gz`, `medio.json.gz` e `leve.json.gz`. Só grava quando o construtor devolve os três corpos byte a byte; se a alta divergir, a
 * junta que mudou lá precisa antes ser levada a `procedural/familias/corpo/base-2/pesos/`. */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { brotliCompressSync, constants, gunzipSync } from 'node:zlib';
import { codificar } from '../../procedural/familias/corpo/base-2/codec.js';
import { construirBase2 } from '../../procedural/familias/corpo/base-2/index.js';
import { PASTA_DA_BASE_2, textoDaBase2 } from './base-2.mjs';

const pasta = process.argv[2]; if (!pasta) { console.error('use: node tools/corpo/base-2-dados.mjs <pasta da construção>'); process.exit(1); }
const texto = (nome) => gunzipSync(readFileSync(join(pasta, `${nome}.json.gz`))).toString();
const malhaDe = (t) => { const [m] = Object.values(JSON.parse(t).malhas); return { ...m, pesos: m.pesos.map((w) => new Map(w.mapa ?? Object.entries(w))) }; };
const sha = (t) => createHash('sha256').update(t).digest('hex');

const origem = {}, dados = {};
for (const [versao, de] of [['alto', 'parado'], ['medio', 'medio'], ['leve', 'leve']]) {
  const esperado = texto(versao), bytes = codificar(malhaDe(texto(de)));
  const saiu = textoDaBase2(construirBase2(versao, bytes));
  if (saiu !== esperado) { console.error(`base-2: '${versao}' não sai igual a ${versao}.json.gz (${sha(saiu).slice(0, 12)} contra ${sha(esperado).slice(0, 12)}); nada foi gravado`); process.exit(1); }
  origem[versao] = sha(esperado); dados[versao] = bytes;
}
mkdirSync(PASTA_DA_BASE_2, { recursive: true });
for (const [versao, bytes] of Object.entries(dados)) {
  const z = brotliCompressSync(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }); writeFileSync(new URL(`${versao}.bin.br`, PASTA_DA_BASE_2), z);
  console.log(`${versao}: ${z.length} bytes, sha256 ${origem[versao]}`);
}
writeFileSync(new URL('origem.json', PASTA_DA_BASE_2), `${JSON.stringify(origem, null, 2)}\n`);
