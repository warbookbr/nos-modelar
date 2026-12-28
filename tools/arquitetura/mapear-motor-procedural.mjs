/* Mapa estático da fachada procedural. É uma evidência de arquitetura: não é
   importado pelo motor e não participa da execução de receitas.
 *
 * ---
 * defeito: mapa estático da fachada procedural fora de dia com o motor
 * escopo: [procedural/nucleo, docs/modelar/gerado]
 * camada: rapido
 * teto: 3
 * origem: linha de base do motor procedural, 2026-08-18
 * prova: sem teste de defeito plantado; tools/arquitetura/mapear-motor-procedural.test.mjs confere o conteúdo do mapa, sem mapa velho plantado
 * --- */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '../..');
const rel = (arquivo) => relative(raiz, arquivo).replaceAll('\\', '/');
const arquivoFachada = resolve(raiz, 'procedural/nucleo/entrada.js');
const arquivoNucleo = resolve(raiz, 'procedural/nucleo/nucleo.js');
const ignorados = new Set(['.git', 'node_modules', 'dist', 'coverage', 'tmp']);

function arquivosSob(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entrada) => {
    const arquivo = resolve(dir, entrada.name);
    /* uma pasta com `.git` próprio é outra cópia do repositório (worktree de agente), e não parte dele */
    if (entrada.isDirectory()) return ignorados.has(entrada.name) || existsSync(resolve(arquivo, '.git')) ? [] : arquivosSob(arquivo);
    return entrada.isFile() ? [arquivo] : [];
  });
}

function linhaDe(texto, indice) { return texto.slice(0, indice).split('\n').length; }

function importsDo(texto) {
  return [...texto.matchAll(/^import\s+(?:[^'"\n]+?\s+from\s+)?['"]([^'"]+)['"];?/gm)]
    .map((m) => m[1]).sort();
}

function operacoesDo(texto) {
  const inicio = texto.indexOf('export const OPS = {');
  const base = inicio < 0 ? 0 : inicio;
  const trecho = texto.slice(base);
  const achados = [...trecho.matchAll(/^  ([a-zA-Z][\w]*)\(st, a, i\) \{/gm)];
  return achados.map((m, indice) => {
    const posicao = base + m.index;
    const proxima = achados[indice + 1];
    const fim = proxima ? base + proxima.index : texto.indexOf('\n};', posicao);
    return { nome: m[1], linhaInicial: linhaDe(texto, posicao), linhas: linhaDe(texto, fim) - linhaDe(texto, posicao) };
  });
}

function exportsDo(texto) {
  return [...texto.matchAll(/^export\s+(?:const|function|class)\s+([\w$]+)/gm)].map((m) => m[1]).sort();
}

function exportsDaFachada(texto) {
  return [...texto.matchAll(/export\s*\{([\s\S]*?)\}\s*from/g)]
    .flatMap((m) => m[1].split(','))
    .map((nome) => nome.trim().split(/\s+as\s+/)[0])
    .filter(Boolean).sort();
}

export function mapearMotorProcedural() {
  const fonte = readFileSync(arquivoNucleo, 'utf8');
  const fachada = readFileSync(arquivoFachada, 'utf8');
  const arquivosDoMotor = arquivosSob(resolve(raiz, 'procedural/nucleo'));
  const moduloMotor = arquivosDoMotor.map(rel).sort();
  const consumidores = arquivosSob(raiz)
    .filter((arquivo) => arquivo !== arquivoNucleo && /\.(?:[cm]?[jt]sx?)$/.test(arquivo))
    .filter((arquivo) => readFileSync(arquivo, 'utf8').includes('nucleo/entrada.js'))
    .map((arquivo) => rel(arquivo)).sort();
  return {
    formato: 'mecanifica.mapa-motor-procedural',
    versao: 1,
    fachada: { arquivo: rel(arquivoFachada), linhas: fachada.split('\n').length },
    fonte: { arquivo: rel(arquivoNucleo), sha256: createHash('sha256').update(fonte).digest('hex'), linhas: fonte.split('\n').length },
    exportacoes: exportsDaFachada(fachada),
    exportacoesInternasDoNucleo: exportsDo(fonte),
    operacoes: arquivosDoMotor.flatMap((arquivo) => operacoesDo(readFileSync(arquivo, 'utf8'))).sort((a, b) => a.nome < b.nome ? -1 : a.nome > b.nome ? 1 : 0),
    dependenciasDiretas: importsDo(fonte),
    modulosDoMotor: moduloMotor,
    consumidores,
  };
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const mapa = mapearMotorProcedural();
  if (process.argv.includes('--json')) console.log(JSON.stringify(mapa, null, 2));
  else console.log(`${mapa.operacoes.length} operações; ${mapa.exportacoes.length} exportações; ${mapa.consumidores.length} consumidores.`);
  if (process.argv.includes('--check') && (!mapa.operacoes.length || !mapa.consumidores.length || !existsSync(arquivoFachada) || !existsSync(arquivoNucleo))) process.exitCode = 1;
}
