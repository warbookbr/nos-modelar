#!/usr/bin/env node
/* contar-registro-de-estudo.mjs — conta, no registro JSONL de um agente de estudo, os arquivos avulsos e as leituras de código:
 * `node tools/modelar/contar-registro-de-estudo.mjs <registro.jsonl> [...]`.
 *
 * É a medida do item 5 do gate do plano da ferramenta de material: um agente com só a ficha da capacidade
 * (docs/modelar/banco-de-provas/ferramenta-de-material-2026-12-17/FICHA-DO-MATERIAL.md) cria um material, mostra a folha de opções e
 * aplica a escolha com 0 arquivos avulsos e 0 leituras de `src/` ou `modulos/`.
 *
 * ARQUIVO AVULSO é todo arquivo que o agente grava por conta própria: Write, Edit, NotebookEdit, ou um comando de shell que redireciona
 * para um caminho (`>`, `>>`, `tee`) ou chama `writeFileSync`. O que os comandos `material:*` gravam não aparece como escrita no registro
 * e não conta. Não conta também o arquivo de entrada que um comando `material:*` recebe depois pelo caminho (o `opcoes.json` ou o material
 * avulso em JSON): a ficha manda escrevê-lo. Caminho em `/dev/` não conta.
 *
 * LEITURA DE CÓDIGO é toda chamada que lê caminho em `src/` ou `modulos/` da raiz do repositório: Read, Grep e Glob pelo `path`, `file_path`
 * ou `pattern`, e o trecho de comando de shell que começa por um leitor (cat, sed, head, tail, less, more, awk, grep, rg, find, ls, wc,
 * diff, git show/diff/log) e nomeia um caminho desses. Caminho absoluto conta quando, depois da pasta da cópia, começa por `src/` ou `modulos/`.
 *
 * A saída diz as duas contagens e cada ocorrência; a saída do processo é 1 quando alguma passa de 0. `--json` imprime o objeto.
 * O registro de um subagente fica em `/root/.claude/projects/<pasta do projeto>/<sessão>/subagents/agent-*.jsonl` (o do agente
 * principal é `<sessão>.jsonl` ao lado); `ls -t /root/.claude/projects/*\/*\/subagents/*.jsonl | head` lista os mais recentes. */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { escritasDoComando, trechosDoComando } from './medir-transcricao.mjs';

const ESCRITAS = new Set(['Write', 'Edit', 'NotebookEdit', 'MultiEdit']);
const LEITORES = new Set(['cat', 'sed', 'head', 'tail', 'less', 'more', 'awk', 'grep', 'rg', 'find', 'ls', 'wc', 'diff', 'git', 'bat', 'nl', 'xxd', 'od']);

/* O caminho relativo à raiz da cópia: tira a pasta da cópia isolada ou a do repositório. */
export function relativoARaiz(caminho) {
  let c = String(caminho).replace(/^['"]|['"]$/g, '');
  c = c.replace(/^.*\/\.claude\/worktrees\/[^/]+\//, '').replace(/^\/home\/[^/]+\/[^/]+\//, '').replace(/^\.\//, '');
  return c;
}

export const ehCodigo = (caminho) => /^(?:src|modulos)(?:\/|$)/.test(relativoARaiz(caminho));

function leiturasDoComando(comando) {
  const achadas = [];
  for (const trecho of trechosDoComando(comando)) {
    const palavras = trecho.split(/\s+/).filter(Boolean);
    let i = 0;
    while (i < palavras.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(palavras[i])) i++;
    if (palavras[i] === 'sudo') i++;
    if (!LEITORES.has(palavras[i])) continue;
    for (const p of palavras.slice(i + 1)) {
      for (const parte of p.replace(/^-[^=]*=/, '').split(/[:,]/)) if (ehCodigo(parte)) achadas.push(parte.replace(/^['"]|['"]$/g, ''));
    }
  }
  return achadas;
}

/* { avulsos: [{ caminho, por }], leituras: [{ caminho, por }] } de um registro JSONL. */
export function contarRegistro(jsonl) {
  const escritas = [];
  const leituras = [];
  const comandos = [];
  const vistos = new Set();
  for (const linha of String(jsonl).split('\n')) {
    if (!linha.trim()) continue;
    let o;
    try { o = JSON.parse(linha); } catch { continue; }
    if (o.type !== 'assistant' || !Array.isArray(o.message?.content)) continue;
    for (const b of o.message.content) {
      if (b.type !== 'tool_use' || vistos.has(b.id)) continue;
      vistos.add(b.id);
      const e = b.input ?? {};
      if (ESCRITAS.has(b.name)) escritas.push({ caminho: e.file_path ?? e.notebook_path ?? '', por: b.name, ordem: comandos.length });
      else if (b.name === 'Read' || b.name === 'Grep' || b.name === 'Glob') {
        for (const c of [e.file_path, e.path, e.pattern, e.glob]) if (typeof c === 'string' && ehCodigo(c)) { leituras.push({ caminho: c, por: b.name }); break; }
      } else if (b.name === 'Bash') {
        const comando = String(e.command ?? '');
        for (const w of escritasDoComando(comando)) if (!w.caminho.startsWith('/dev/')) escritas.push({ caminho: w.caminho, por: 'Bash', ordem: comandos.length + 1 });
        for (const c of leiturasDoComando(comando)) leituras.push({ caminho: c, por: 'Bash' });
        comandos.push(comando);
      }
    }
  }
  const nomeDe = (c) => c.split('/').pop();
  const entrada = (w) => comandos.slice(Math.max(0, w.ordem - 1)).some((c) => /material:(?:opcoes|amostra|aplicar)|tools\/modelar\/material-/.test(c)
    && c.split(/\s+/).some((t) => t.replace(/^--[a-z]+=/, '').endsWith(nomeDe(w.caminho))));
  const avulsos = escritas.filter((w) => !entrada(w)).map(({ caminho, por }) => ({ caminho, por }));
  return { avulsos, leituras };
}

export function textoDaContagem(nome, r) {
  const linhas = [`${nome}`, `  arquivos avulsos: ${r.avulsos.length}`];
  for (const a of r.avulsos) linhas.push(`    ${a.por} ${a.caminho}`);
  linhas.push(`  leituras de src/ ou modulos/: ${r.leituras.length}`);
  for (const l of r.leituras) linhas.push(`    ${l.por} ${l.caminho}`);
  return linhas.join('\n');
}

export const AJUDA = `uso: node tools/modelar/contar-registro-de-estudo.mjs <registro.jsonl> [...] [--json]

Conta os arquivos avulsos e as leituras de src/ ou modulos/ no registro de um agente (item 5 do gate da ferramenta de material).
Sai com 1 quando alguma contagem passa de 0. O registro de um subagente está em
/root/.claude/projects/<projeto>/<sessão>/subagents/agent-*.jsonl.`;

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2);
  const arquivos = args.filter((a) => !a.startsWith('--'));
  if (args.includes('--ajuda') || arquivos.length === 0) { console.log(AJUDA); process.exit(arquivos.length === 0 && !args.includes('--ajuda') ? 2 : 0); }
  let falhou = false;
  const saida = {};
  for (const f of arquivos) {
    const r = contarRegistro(readFileSync(f, 'utf8'));
    saida[f] = r;
    if (r.avulsos.length || r.leituras.length) falhou = true;
    if (!args.includes('--json')) console.log(textoDaContagem(f, r));
  }
  if (args.includes('--json')) console.log(JSON.stringify(saida, null, 2));
  process.exit(falhou ? 1 : 0);
}
