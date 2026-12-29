#!/usr/bin/env node
/* base-2-forma.mjs — `node tools/corpo/base-2-forma.mjs <forma.json.gz> [--sem-musculos]`: grava as três versões da base 2 a partir de uma forma parada nova da alta (um corpo em
 * ensaio), e refaz os ossos de músculo. A conta está em `procedural/familias/corpo/base-2/forma.js`. O movimento sai do que está gravado: rodar de novo a mesma forma não muda
 * nada. Os pesos do arquivo de entrada não valem, porque as juntas saem de `base-2/pesos/`. */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants } from 'node:zlib';
import { codificar, decodificar } from '../../procedural/familias/corpo/base-2/codec.js';
import { altaNova, levarAForma } from '../../procedural/familias/corpo/base-2/forma.js';
import { construirBase2 } from '../../procedural/familias/corpo/base-2/index.js';
import { facesCruzadas } from '../../procedural/familias/corpo/medidas.js';
import { PASTA_DA_BASE_2, dadosDaBase2, textoDaBase2 } from './base-2.mjs';
import { lerVersao } from './comparacao.mjs';

const forma = process.argv[2];
if (!forma || forma.startsWith('--')) { console.error('use: node tools/corpo/base-2-forma.mjs <forma.json.gz> [--sem-musculos]'); process.exit(1); }
const atual = Object.fromEntries(['alto', 'medio', 'leve'].map((v) => [v, decodificar(dadosDaBase2(`base2-${v}`))]));
const [malhaDaForma] = Object.values(lerVersao(forma).malhas);
const alto = altaNova(atual.alto, malhaDaForma);
const novas = { alto, medio: levarAForma(atual.medio, atual.alto, alto), leve: levarAForma(atual.leve, atual.alto, alto) };

const origem = {};
for (const [versao, malha] of Object.entries(novas)) {
  const bytes = codificar(malha), comprimido = brotliCompressSync(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } });
  const corpo = construirBase2(versao, bytes);
  origem[versao] = createHash('sha256').update(textoDaBase2(corpo)).digest('hex');
  writeFileSync(new URL(`${versao}.bin.br`, PASTA_DA_BASE_2), comprimido);
  console.log(`${versao}: ${malha.faces.length} triângulos, ${corpo.malha.vertices.length} pontos, ${facesCruzadas(corpo.malha.vertices, corpo.malha.faces).length} pares de faces atravessadas, ${comprimido.length} bytes, sha256 ${origem[versao]}`);
}
writeFileSync(new URL('origem.json', PASTA_DA_BASE_2), `${JSON.stringify(origem, null, 2)}\n`);
if (!process.argv.includes('--sem-musculos')) execFileSync(process.execPath, [fileURLToPath(new URL('base-2-musculos.mjs', import.meta.url))], { stdio: 'inherit' });
