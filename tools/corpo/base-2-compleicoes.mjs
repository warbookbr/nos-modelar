#!/usr/bin/env node
/* base-2-compleicoes.mjs — `npm run corpo:compleicoes -- <magro.json.gz> <forte.json.gz> <pesado.json.gz>`: grava o dado das compleições da base 2 a partir das três
 * formas paradas, cada uma um corpo em ensaio com a mesma malha da alta gravada. Só a posição dos pontos é lida; a conta que aplica o dado está em
 * `procedural/familias/corpo/base-2/compleicoes.js`. Rodar de novo com as mesmas formas grava os mesmos bytes. */
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { brotliCompressSync, constants } from 'node:zlib';
import { decodificar } from '../../procedural/familias/corpo/base-2/codec.js';
import { CAMPOS_DA_COMPLEICAO, codificarCampos } from '../../procedural/familias/corpo/base-2/compleicoes.js';
import { ARQUIVO_DAS_COMPLEICOES, dadosDaBase2 } from './base-2.mjs';

/** O dado comprimido dos campos de `formas`, uma malha por nome de campo, contra a alta `partida`. */
export function camposDasFormas(partida, formas) {
  const campos = Object.fromEntries(CAMPOS_DA_COMPLEICAO.map((nome) => {
    const forma = formas[nome];
    if (forma.vertices.length !== partida.vertices.length || JSON.stringify(forma.faces) !== JSON.stringify(partida.faces)) throw new Error(`base-2: a forma '${nome}' não tem a malha da alta gravada`);
    return [nome, forma.vertices.map((p, v) => p.map((x, e) => x - partida.vertices[v][e]))];
  }));
  return brotliCompressSync(codificarCampos(campos), { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arquivos = process.argv.slice(2);
  if (arquivos.length !== CAMPOS_DA_COMPLEICAO.length) { const ajuda = arquivos[0] === '--ajuda'; console[ajuda ? 'log' : 'error']('use: npm run corpo:compleicoes -- <magro.json.gz> <forte.json.gz> <pesado.json.gz>; grava o dado das compleições da base 2'); process.exit(ajuda ? 0 : 1); }
  const { lerVersao } = await import('./comparacao.mjs');
  const formas = Object.fromEntries(CAMPOS_DA_COMPLEICAO.map((nome, i) => [nome, Object.values(lerVersao(arquivos[i]).malhas)[0]]));
  const bytes = camposDasFormas(decodificar(dadosDaBase2('base2-alto')), formas);
  writeFileSync(ARQUIVO_DAS_COMPLEICOES, bytes);
  console.log(`compleicoes.bin.br: ${bytes.length} bytes`);
}
