#!/usr/bin/env node
/* ficha.mjs — as fichas `modelar.humanoide@2`. As salvas em `@1` continuam onde estão; a migração delas sai em `tools/fixtures/humanoide/fichas/`.
 *
 *   node tools/humanoide/ficha.mjs migrar [nome...] [--substituir]   grava a @2 de cada ficha salva; a que já existe e mudaria pede --substituir
 *   node tools/humanoide/ficha.mjs conferir [nome ou arquivo...]     confere a forma, o que o gerador faz e os sha256 nas quatro versões; sai com 1 na recusa
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PASTA, lerSalva, nomesSalvos, shaDaImagem, shaDasCores, shasDa } from '../corpo/fichas.mjs';
import { PASTA_DAS_FICHAS, lerNova, migrarFicha, paraOGerador, serializar } from './ficha-de-hoje.mjs';

const lf = (t) => t.replace(/\r\n/g, '\n');
export const textoMigrado = (nome, pasta = PASTA) => serializar(migrarFicha(lerSalva(nome, pasta)));

export function migrarSalvas(nomes = nomesSalvos(), { destino = PASTA_DAS_FICHAS, substituir = false } = {}) {
  const feitas = (nomes.length ? nomes : nomesSalvos()).map((nome) => {
    const arquivo = join(destino, `${nome}.json`); const novo = textoMigrado(nome);
    const antes = existsSync(arquivo) ? lf(readFileSync(arquivo, 'utf8')) : null;
    if (antes !== null && antes !== novo && !substituir) throw new Error(`ficha: '${arquivo}' já existe e é diferente da migração de '${nome}'; para trocar, use --substituir`);
    return { nome, arquivo, novo, mudou: antes !== novo };
  });
  /* só grava depois de todas passarem */
  mkdirSync(destino, { recursive: true }); for (const f of feitas) if (f.mudou) writeFileSync(f.arquivo, f.novo);
  return feitas.map(({ nome, arquivo, mudou }) => ({ nome, arquivo, mudou }));
}

const de = (x, v) => (v === 'cores' || v === 'imagem' ? x[v] : x.malha?.[v]);
/** O que há de errado numa ficha `@2`; lista vazia é ficha boa. Com a `@1` de mesmo id, a comparação é contra ela também. */
export function conferirNova(ficha, { pasta = PASTA } = {}) {
  let antiga;
  try { antiga = paraOGerador(ficha); } catch (e) { return [e.message]; }
  const falhas = [];
  let gerado;
  try { gerado = { malha: shasDa(antiga), cores: shaDasCores(antiga), imagem: shaDaImagem(antiga) }; } catch (e) { return [e.message]; }
  const todos = [...Object.keys(gerado.malha), 'cores', 'imagem'];
  if (ficha.malha) for (const v of todos) if (de(ficha, v) !== de(gerado, v)) falhas.push(`camada 'ficha', campo '${v}': o gravado não é o que o gerador faz agora${ficha.forma === 'sem-aprovacao' ? '' : `; a forma ${ficha.forma} era de outra`}`);
  if (existsSync(join(pasta, `${ficha.id}.json`))) {
    const salva = lerSalva(ficha.id, pasta);
    if (salva.forma !== ficha.forma) falhas.push(`camada 'ficha', campo 'forma' = "${ficha.forma}": a ficha salva em @1 diz "${salva.forma}"; só a pessoa aprova`);
    for (const v of todos) if (de(salva, v) !== de(gerado, v)) falhas.push(`camada 'ficha', campo '${v}': difere da ficha salva em @1`);
  }
  return falhas;
}

function principal(args) {
  const [comando, ...alvos] = args.filter((a) => !a.startsWith('--'));
  if (comando === 'migrar') {
    for (const f of migrarSalvas(alvos, { substituir: args.includes('--substituir') })) console.log(`${f.arquivo}: ${f.mudou ? 'gravada' : 'igual'}`);
    return 0;
  }
  if (comando === 'conferir') {
    const quais = alvos.length ? alvos : nomesSalvos(); let ruins = 0;
    for (const q of quais) {
      const falhas = conferirNova(q.endsWith('.json') ? JSON.parse(readFileSync(q, 'utf8')) : lerNova(q));
      console.log(`${q}: ${falhas.length ? falhas.join('\n  ') : 'a mesma malha, pesos, cores e imagem nas quatro versões'}`); ruins += falhas.length ? 1 : 0;
    }
    return ruins ? 1 : 0;
  }
  console.error('use: ficha.mjs migrar [nome...] [--substituir], ou ficha.mjs conferir [nome ou arquivo.json...]'); return 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.exitCode = principal(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
