#!/usr/bin/env node
/* corpos.mjs — os três corpos de prova: grava em `tools/fixtures/humanoide/` e confere que o gerador ainda faz os mesmos. Eles são regravados quando o corpo
 * sem roupa existir e quando os clipes mudarem, com um comando:
 *
 *   node tools/humanoide/corpos.mjs gravar     confere que cada corpo passa nas poses e nos 13 movimentos e grava (uns 40 s)
 *   node tools/humanoide/corpos.mjs conferir   sai com código 1 quando o gerador ou os movimentos já não dão o que está gravado
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { serializarSuperficie } from '../../procedural/humanoide/superficie.js';
import { clipesDoZumbi } from '../corpo/biblioteca.mjs';
import { ESQUELETO, comLargura, conferirPessoa, lerSalva, superficieDaFicha } from './corpo-de-hoje.mjs';

export const PASTA = join(resolve(dirname(fileURLToPath(import.meta.url)), '../..'), 'tools/fixtures/humanoide');
export const LARGURAS = Object.freeze({ 'corpo-090': 0.9, 'corpo-100': 1, 'corpo-115': 1.15 });
const sha = (texto) => `sha256:${createHash('sha256').update(texto).digest('hex')}`;
const lf = (t) => t.replace(/\r\n/g, '\n');

export const fichaDoCorpo = (id) => comLargura(lerSalva('pessoa-1'), LARGURAS[id], id);
/** O texto de cada arquivo, por nome, como o gerador o faz agora. */
export function arquivos() {
  const clipes = clipesDoZumbi();
  const corpos = Object.fromEntries(Object.keys(LARGURAS).map((id) => [`${id}.json`, serializarSuperficie(superficieDaFicha(fichaDoCorpo(id), id))]));
  const texto = { 'esqueleto.json': `${JSON.stringify(ESQUELETO)}\n`, ...corpos };
  const manifesto = {
    origem: 'pessoa-1', larguras: LARGURAS, clipes: Object.fromEntries(clipes.map((r) => [r.clipe.id, r.sha256])),
    sha256: Object.fromEntries(Object.entries(texto).map(([n, t]) => [n, sha(t)])),
  };
  return { ...texto, 'manifesto.json': `${JSON.stringify(manifesto, null, 1)}\n` };
}
/** Os nomes dos arquivos gravados que já não são o que o gerador faz. */
export function diferencas(pasta = PASTA, agora = arquivos()) {
  return Object.entries(agora).filter(([n, t]) => !existsSync(join(pasta, n)) || lf(readFileSync(join(pasta, n), 'utf8')) !== t).map(([n]) => n);
}
export function gravar(pasta = PASTA) {
  const resolvidas = clipesDoZumbi();
  for (const id of Object.keys(LARGURAS)) {
    const recusas = conferirPessoa(fichaDoCorpo(id), resolvidas);
    if (recusas.length) throw new Error(`corpos: '${id}' não passa nas medidas (${recusas.length}):\n  ${recusas.slice(0, 8).join('\n  ')}`);
  }
  const agora = arquivos(); mkdirSync(pasta, { recursive: true });
  for (const [n, t] of Object.entries(agora)) writeFileSync(join(pasta, n), t);
  return Object.fromEntries(Object.entries(agora).map(([n, t]) => [n, Buffer.byteLength(t)]));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [comando] = process.argv.slice(2);
  try {
    if (comando === 'gravar') for (const [n, b] of Object.entries(gravar())) console.log(`${n}: ${(b / 1024).toFixed(0)} KB`);
    else if (comando === 'conferir') { const d = diferencas(); console.log(d.length ? `mudaram: ${d.join(', ')}; rode node tools/humanoide/corpos.mjs gravar` : 'os corpos gravados são os que o gerador faz'); process.exitCode = d.length ? 1 : 0; }
    else throw new Error('use gravar ou conferir');
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
