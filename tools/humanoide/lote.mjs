#!/usr/bin/env node
/* lote.mjs — a página em que a pessoa julga um lote de 12 de uma vez, e a leitura da resposta. O que ele gera sai em `tmp/contrato/`, que não é versionado.
 *
 *   node tools/humanoide/lote.mjs pagina [--antes=<página anterior.html>] [--saida=<arquivo>]
 *   node tools/humanoide/lote.mjs ler <arquivo com a resposta> [--pagina=<página.html>]
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { clipesDoZumbi } from '../corpo/biblioteca.mjs';
import { comLargura, comoZumbi, exportarFicha, lerSalva } from './corpo-de-hoje.mjs';
import { lerNova } from './ficha-de-hoje.mjs';
import { dadosDaPagina, montarPagina } from './pagina.mjs';
import { ASSUNTOS, FORMATO_DA_RESPOSTA, lerResposta, resumoDaResposta } from './resposta.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
/* as quatro salvas entram pela `@2`; a página aceita ficha das duas versões */
const base = (nome) => () => lerNova(nome);
const larga = (nome, k) => () => comLargura(lerSalva(nome), k);
const zumbi = (nome) => () => comoZumbi(lerSalva(nome));
/** As 12 pessoas de hoje: as quatro fichas salvas, as duas pessoas no estado zumbi e seis larguras que passam nas poses e nos 13 movimentos. */
export const PESSOAS = Object.freeze([
  ['Pessoa 1', base('pessoa-1')], ['Pessoa 1, fina', larga('pessoa-1', 0.9)], ['Pessoa 1, larga', larga('pessoa-1', 1.15)],
  ['Pessoa 2', base('pessoa-2')], ['Pessoa 2, fina', larga('pessoa-2', 0.9)], ['Pessoa 1, zumbi largo', () => comLargura(comoZumbi(lerSalva('pessoa-1')), 1.1)],
  ['Pessoa 1, zumbi', zumbi('pessoa-1')], ['Pessoa 2, zumbi', zumbi('pessoa-2')], ['Zumbi A', base('zumbi-a')], ['Zumbi B', base('zumbi-b')],
  ['Zumbi A, largo', larga('zumbi-a', 1.1)], ['Zumbi B, largo', larga('zumbi-b', 1.15)],
].map(([nome, ficha]) => Object.freeze({ nome, ficha })));

/** Os movimentos da página; `clipe` nulo é a pessoa em pé, reta, como foi feita. */
export const MOVIMENTOS = Object.freeze([['Em pé, reto', null], ['Parado', 'parado'], ['Andar', 'arrastado-a'], ['Andar rápido', 'trote-a'], ['Correr', 'perseguir-a'], ['Golpe', 'golpe-a']]);
const sha = (b) => createHash('sha256').update(b).digest('hex').slice(0, 8);
const b64 = (b) => Buffer.from(b).toString('base64');

/** Os clipes que vão na página. */
export function clipesDoPacote() {
  const usados = MOVIMENTOS.map(([, c]) => c).filter(Boolean);
  return clipesDoZumbi().map((r) => r.clipe).filter((c) => usados.includes(c.id));
}

/** Os dados da página. `antes` são os dados de uma página anterior: quem mudou de versão leva as duas. */
export function dadosDoLote({ pessoas = PESSOAS, antes = null, clipes = clipesDoPacote() } = {}) {
  /* os clipes têm versão própria: mudar um deles muda o lote, mesmo com as peles iguais */
  const movimento = sha(JSON.stringify(clipes));
  let portador = null;
  const lista = pessoas.map(({ nome, ficha }) => {
    const f = ficha(); const { bytes, altura } = exportarFicha(f);
    portador ??= exportarFicha(f, clipes).bytes;
    const versao = sha(bytes); const velha = antes?.pessoas.find((p) => p.id === f.id);
    return { id: f.id, nome, versao, altura: Math.round(altura), glb: b64(bytes), ...(velha && velha.versao !== versao ? { antes: { versao: velha.versao, altura: velha.altura, glb: velha.glb } } : {}) };
  });
  return {
    lote: sha([`movimento:${movimento}`, ...lista.map((p) => `${p.id}:${p.versao}`)].join(' ')), movimento, formato: FORMATO_DA_RESPOSTA, assuntos: ASSUNTOS,
    movimentos: MOVIMENTOS.map(([titulo, clipe]) => ({ titulo, clipe })), portador: b64(portador), pessoas: lista,
  };
}
export const paginaDoLote = (dados) => montarPagina('lote', dados);

async function principal(args) {
  const [comando, alvo] = args.filter((a) => !a.startsWith('--'));
  const opcao = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
  if (comando === 'pagina') {
    const antes = opcao('antes') ? dadosDaPagina(readFileSync(opcao('antes'), 'utf8')) : null;
    const dados = dadosDoLote({ antes }); const html = await paginaDoLote(dados);
    const saida = opcao('saida') ?? join(REPO, 'tmp/contrato/lote.html'); mkdirSync(dirname(saida), { recursive: true }); writeFileSync(saida, html);
    console.log(`${saida} (${(Buffer.byteLength(html) / 1e6).toFixed(2)} MB, lote ${dados.lote}, ${dados.pessoas.filter((p) => p.antes).length} com antes e depois)`);
    return 0;
  }
  if (comando === 'ler' && alvo) {
    if (!opcao('pagina')) { console.error('falta --pagina=<html>: a resposta só se confere contra a página que a pessoa julgou'); return 1; }
    const lote = dadosDaPagina(readFileSync(opcao('pagina'), 'utf8'));
    console.log(resumoDaResposta(lerResposta(readFileSync(alvo, 'utf8'), lote))); return 0;
  }
  console.error('use: lote.mjs pagina [--antes=<html>] [--saida=<html>], ou lote.mjs ler <arquivo> --pagina=<html>'); return 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.message); process.exitCode = 1; });
}
