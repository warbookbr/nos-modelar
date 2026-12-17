#!/usr/bin/env node
/* material-aplicar.mjs — grava na receita a opção de material que a pessoa escolheu numa folha de `material:opcoes`.
 *
 * Plano da ferramenta de material, fatia 3. A escolha só vale contra a folha: o registro `folha.json` precisa ser da mesma peça,
 * trazer a opção e a imagem da folha precisa ter o sha256 registrado (a folha que a pessoa viu). A declaração do material em
 * `MATERIAIS` da receita é trocada inteira pela da opção, com um comentário que diz a opção, a folha e o sha256; a receita é
 * importada de novo e o material dela conferido contra a opção. A escolha de material de uma peça aprovada é da pessoa: o comando
 * aplica o que ela escolheu, e não escolhe.
 *
 * Uso: npm run material:aplicar -- <peça ou receita.js> <folha.json> <opção>
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CAMPOS, normalizarMaterial } from '../../src/autoria/material-da-receita.js';
import { lerArgumentos } from './argumentos.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const rel = (caminho) => relative(REPO, caminho).split('\\').join('/');

export const AJUDA = `npm run material:aplicar -- <peça ou receita.js> <folha.json> <opção>

Grava em MATERIAIS da receita a declaração da opção escolhida, conferida contra o registro da folha (folha.json de
material:opcoes): a peça, a opção e o sha256 da folha.png precisam bater. O material é trocado inteiro, com um comentário
que cita a opção e a folha, e a receita é relida e conferida.

  --ajuda   esta ajuda
`;

export class ErroDeUso extends Error {}

/** Lê o registro da folha e a opção escolhida; recusa opção que não está na folha e folha cuja imagem mudou. */
export function escolhaDaFolha(caminhoDaFolha, opcao, { peca = null, raiz = REPO } = {}) {
  const arquivo = resolve(raiz, String(caminhoDaFolha));
  if (!existsSync(arquivo)) throw new ErroDeUso(`o registro da folha '${caminhoDaFolha}' não existe; gere-o com npm run material:opcoes -- <peça> <opcoes.json>.`);
  const registro = JSON.parse(readFileSync(arquivo, 'utf8'));
  if (!registro?.opcoes || typeof registro.material !== 'string') throw new ErroDeUso(`'${caminhoDaFolha}' não é registro de folha de material:opcoes (falta material ou opcoes).`);
  if (peca && registro.peca !== peca) throw new ErroDeUso(`a folha '${caminhoDaFolha}' é de '${registro.peca}', e a peça pedida é '${peca}'.`);
  if (!Object.hasOwn(registro.opcoes, opcao)) throw new ErroDeUso(`a opção '${opcao}' não está na folha '${caminhoDaFolha}'; as opções dela são ${Object.keys(registro.opcoes).join(', ')}.`);
  const imagem = resolve(raiz, registro.folha ?? '');
  if (!registro.folha || !existsSync(imagem)) throw new ErroDeUso(`a imagem da folha '${registro.folha}' não existe; a escolha só vale contra a folha que a pessoa viu.`);
  const sha = createHash('sha256').update(readFileSync(imagem)).digest('hex');
  if (sha !== registro.sha256) throw new ErroDeUso(`a imagem '${registro.folha}' mudou desde o registro (sha256 ${sha.slice(0, 12)} contra ${String(registro.sha256).slice(0, 12)}); gere a folha de novo.`);
  const declaracao = registro.opcoes[opcao];
  normalizarMaterial(registro.material, declaracao);
  return { material: registro.material, declaracao, folha: registro.folha, sha256: sha };
}

/** A declaração como literal JS, na ordem do schema. */
export function literalDoMaterial(declaracao) {
  const ordem = [...Object.keys(CAMPOS).filter((c) => Object.hasOwn(declaracao, c)), ...Object.keys(declaracao).filter((c) => !Object.hasOwn(CAMPOS, c))];
  return `{ ${ordem.map((c) => `${c}: ${JSON.stringify(declaracao[c])}`).join(', ')} }`;
}

/** Troca, no texto da receita, a declaração de `material` dentro de `MATERIAIS = {`; recusa quando não acha uma só. */
export function trocarNoTexto(texto, material, declaracao, comentario) {
  const inicio = texto.search(/MATERIAIS\s*=\s*\{/);
  if (inicio < 0) throw new ErroDeUso('a receita não declara MATERIAIS = { ... } num literal; aplique à mão.');
  const abre = texto.indexOf('{', inicio);
  let fim = abre;
  for (let p = 1; p > 0;) { fim += 1; if (texto[fim] === '{') p += 1; else if (texto[fim] === '}') p -= 1; if (fim >= texto.length) throw new ErroDeUso('MATERIAIS não fecha.'); }
  const bloco = texto.slice(abre, fim);
  const chave = new RegExp(`\\n([ \\t]*)(?:'${material}'|"${material}"|${material})\\s*:\\s*(?:\\{|comBase\\()`, 'g');
  const achados = [...bloco.matchAll(chave)];
  if (achados.length !== 1) throw new ErroDeUso(`MATERIAIS da receita traz ${achados.length} declaração(ões) de '${material}' em literal; aplique à mão.`);
  const [achado] = achados;
  const comeco = abre + achado.index;
  let fecha = abre + achado.index + achado[0].length - 1;
  /* a declaração é um literal `{ ... }` ou uma chamada `comBase(...)` da biblioteca; a opção aplicada a substitui inteira */
  const [abreCom, fechaCom] = texto[fecha] === '(' ? ['(', ')'] : ['{', '}'];
  for (let p = 1; p > 0;) { fecha += 1; if (texto[fecha] === abreCom) p += 1; else if (texto[fecha] === fechaCom) p -= 1; }
  let depois = fecha + 1;
  if (texto[depois] === ',') depois += 1;
  const recuo = achado[1];
  return `${texto.slice(0, comeco)}\n${recuo}/* ${comentario} */\n${recuo}${material}: ${literalDoMaterial(declaracao)},${texto.slice(depois)}`;
}

export async function aplicarEscolha({ alvo, folha, opcao, raiz = REPO }) {
  const { resolverCaminhoReceita } = await import('./resolver-caminho-receita.mjs');
  const caminho = /\.m?js$/.test(alvo) ? resolve(raiz, alvo) : resolverCaminhoReceita(alvo, { raiz });
  const escolha = escolhaDaFolha(folha, opcao, { peca: /\.m?js$/.test(alvo) ? null : alvo, raiz });
  const texto = readFileSync(caminho, 'utf8');
  const novo = trocarNoTexto(texto, escolha.material, escolha.declaracao, `opção '${opcao}' da folha ${escolha.folha} (sha256 ${escolha.sha256.slice(0, 12)}), aplicada por material:aplicar`);
  writeFileSync(caminho, novo);
  const modulo = await import(`${pathToFileURL(caminho).href}?v=${createHash('sha1').update(novo).digest('hex')}`);
  const receita = modulo.default ?? modulo;
  const lido = (receita.MATERIAIS ?? modulo.MATERIAIS ?? {})[escolha.material];
  if (JSON.stringify(normalizarMaterial(escolha.material, lido)) !== JSON.stringify(normalizarMaterial(escolha.material, escolha.declaracao))) {
    writeFileSync(caminho, texto);
    throw new Error(`a receita relida não traz a opção '${opcao}' em '${escolha.material}'; o arquivo voltou ao que era.`);
  }
  return { receita: rel(caminho), ...escolha, opcao };
}

export async function comoCLI(argv) {
  if (argv.includes('--ajuda') || argv.includes('--help') || argv.includes('-h')) return { codigo: 0, stdout: AJUDA };
  try {
    lerArgumentos(argv.filter((a) => a.startsWith('-')), {});
    const soltos = argv.filter((a) => !a.startsWith('-'));
    if (soltos.length !== 3) throw new ErroDeUso(`espero <peça> <folha.json> <opção>, e recebi ${soltos.length} argumento(s).\n${AJUDA}`);
    const [alvo, folha, opcao] = soltos;
    const r = await aplicarEscolha({ alvo, folha, opcao });
    return { codigo: 0, stdout: `material '${r.material}' de ${r.receita} recebeu a opção '${r.opcao}' da folha ${r.folha}.\n`, resultado: r };
  } catch (erro) {
    return { codigo: erro instanceof ErroDeUso ? 2 : 1, stderr: `material:aplicar: ${erro.message}\n` };
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const r = await comoCLI(process.argv.slice(2));
  if (r.stdout) process.stdout.write(r.stdout);
  if (r.stderr) process.stderr.write(r.stderr);
  process.exit(r.codigo);
}
