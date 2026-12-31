#!/usr/bin/env node
/* mapa.mjs — gera docs/MAPA.md: o inventário do repositório com o resumo de cada
   arquivo. O resumo NÃO mora aqui: mora no PRÓPRIO arquivo (primeiro
   comentário de cabeçalho; H1 nos .md) — este script só projeta. Assim o mapa
   não vira segunda verdade que apodrece: renomeou/criou/apagou arquivo ou
   mudou cabeçalho, `npm run mapa` refaz; `npm run mapa:check` (CI) falha se o
   commitado estiver velho OU se algum arquivo-fonte estiver sem cabeçalho.
   Sem timestamp de propósito: saída 100% determinística do estado do repo,
   senão o check nunca bateria. Zero dependências (git ls-files + fs).
 *
 * ---
 * defeito: docs/MAPA.md fora de dia ou arquivo-fonte sem comentário de cabeçalho
 * escopo: [todo arquivo rastreado, docs/MAPA.md]
 * camada: rapido
 * teto: 3
 * origem: índice gerado do repositório com gate de frescor, D-70, 2026-07-21
 * prova: sem teste de defeito plantado; tools/mapa/mapa.test.mjs confere só o uso, sem mapa velho plantado
 * --- */

import { execFileSync } from 'node:child_process';
import { conferirIndice } from './indice-do-banco.mjs';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SAIDA = path.join(REPO, 'docs', 'MAPA.md');
const CODIGO = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.html']);
const DOCS = new Set(['.md']);
const IGNORAR = new Set(['docs/MAPA.md']); // o mapa não se auto-lista

let saidaGit;
try {
  saidaGit = execFileSync(
    'git',
    /* `--deduplicate` porque, no meio de um conflito de junção, o índice guarda
       três estágios do arquivo em conflito e o mapa o listaria três vezes. */
    ['ls-files', '--cached', '--others', '--exclude-standard', '--deduplicate'],
    /* O corpus de evidências contém centenas de PNGs; o inventário pode passar
       do buffer padrão do Node sem que o Git tenha falhado. */
    { cwd: REPO, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
  );
} catch (erro) {
  /* Alguns runtimes reportam EPERM depois de entregar stdout com status 0.
     Nesse caso, o processo terminou e a saída do Git continua válida. */
  if (erro?.status !== 0 || typeof erro?.stdout !== 'string') throw erro;
  saidaGit = erro.stdout;
}
const rastreados = saidaGit
  .split('\n').filter(Boolean)
  .filter((f) => existsSync(path.join(REPO, f)))
  .filter((f) => {
    if (IGNORAR.has(f)) return false;
    const ext = path.extname(f);
    return CODIGO.has(ext) || DOCS.has(ext);
  })
  .sort();

/* Primeiro comentário nas primeiras linhas (o CABEÇALHO). Aceita os três
   sabores (/* … , // …, <!-- …), pula shebang e junta até 3 linhas do mesmo
   comentário (senão cabeçalho multi-linha corta no meio da frase). Nos .md o
   resumo é o H1 — pulando frontmatter (--- … ---), e usando `description:` do
   frontmatter se houver (caso dos agents). Devolve null se não achou — e null
   é ERRO no --check, não silêncio. */
function resumoDe(rel) {
  // A projeção precisa ser idêntica em checkouts CRLF (Windows) e LF (Linux).
  const linhas = readFileSync(path.join(REPO, rel), 'utf8')
    .replace(/\r\n?/g, '\n')
    .split('\n', 40);
  if (DOCS.has(path.extname(rel))) {
    let i = 0;
    if (linhas[0]?.trim() === '---') {           // frontmatter: description vale mais que o H1
      for (i = 1; i < linhas.length && linhas[i].trim() !== '---'; i++) {
        const m = linhas[i].match(/^description:\s*(.+)/);
        if (m) return limpa(m[1].replace(/^['"]|['"]$/g, ''));
      }
      i++;
    }
    for (; i < linhas.length; i++) { const m = linhas[i].match(/^#\s+(.+)/); if (m) return limpa(m[1]); }
    for (const l of linhas) if (l.trim() && l.trim() !== '---') return limpa(l);
    return null;
  }
  const junta = (partes) => limpa(partes.join(' '));
  for (let i = 0; i < Math.min(linhas.length, 15); i++) {
    const l = linhas[i].trim();
    if (i === 0 && l.startsWith('#!')) continue;
    let m = l.match(/\/\*+\s*(.*)/);
    if (m) { // bloco: junta as primeiras linhas do comentário
      const partes = [];
      let t = m[1].replace(/\*+\/\s*$/, '').trim();
      if (t) partes.push(t);
      if (l.includes('*/')) return partes.length ? junta(partes) : null; // bloco de 1 linha: fecha aqui
      for (let j = i + 1; j < linhas.length && partes.length < 3; j++) {
        if (linhas[j].includes('*/') && !linhas[j].replace(/^\s*\*?\s?/, '').replace(/\*+\/.*$/, '').trim()) break;
        t = linhas[j].replace(/^\s*\*?\s?/, '').replace(/\*+\/.*$/, '').trim();
        if (!t) break;                            // linha vazia encerra o resumo
        partes.push(t);
        if (linhas[j].includes('*/')) break;
      }
      return partes.length ? junta(partes) : null;
    }
    if (/^\/\//.test(l)) {                        // linha(s) //: junta a sequência
      const partes = [];
      for (let j = i; j < linhas.length && partes.length < 3; j++) {
        const mm = linhas[j].trim().match(/^\/\/\s?(.*)/);
        if (!mm || !mm[1].trim()) break;
        partes.push(mm[1].trim());
      }
      if (partes.length) return junta(partes);
    }
    m = l.match(/<!--\s*(.*?)(?:-->)?\s*$/);
    if (m && m[1].trim()) return limpa(m[1]);
  }
  return null;
}

function limpa(s) {
  s = s.replace(/\s+/g, ' ').trim();
  return s.length > 160 ? s.slice(0, 157) + '…' : s;
}

function gerar() {
  const semCabecalho = [];
  const porPasta = new Map();
  for (const rel of rastreados) {
    const resumo = resumoDe(rel);
    if (resumo === null) semCabecalho.push(rel);
    const pasta = path.dirname(rel);
    if (!porPasta.has(pasta)) porPasta.set(pasta, []);
    porPasta.get(pasta).push({ nome: path.basename(rel), resumo });
  }
  // Ordem por pontos de código, não pela locale do SO: localeCompare colocava
  // pastas em ordens diferentes no Windows local e no Linux do CI.
  const pastas = [...porPasta.keys()].sort((a, b) => {
    if (a === '.') return -1;
    if (b === '.') return 1;
    return a < b ? -1 : a > b ? 1 : 0;
  });
  const L = [];
  L.push('# MAPA — inventário do Modelar, arquivo por arquivo');
  L.push('');
  L.push('> **GERADO** por `npm run mapa` — não edite à mão. O resumo de cada arquivo');
  L.push('> mora no próprio arquivo (primeiro comentário; H1 nos `.md`); isto é a');
  L.push('> projeção. `npm run mapa:check` (CI) falha se isto estiver velho ou se');
  L.push('> algum arquivo-fonte estiver sem cabeçalho.');
  L.push('');
  L.push(`${rastreados.length} arquivos (código \`.js .mjs .cjs .ts .tsx .html\` + docs \`.md\`).`);
  for (const pasta of pastas) {
    L.push('');
    L.push(`## ${pasta === '.' ? '(raiz)' : pasta + '/'}`);
    L.push('');
    for (const { nome, resumo } of porPasta.get(pasta)) {
      L.push(`- \`${nome}\` — ${resumo ?? '**SEM CABEÇALHO**'}`);
    }
  }
  L.push('');
  return { texto: L.join('\n'), semCabecalho };
}

if (process.argv.includes('--ajuda')) {
  console.log([
    'mapa — gera docs/MAPA.md: uma linha por arquivo rastreado, com a primeira linha de comentário dele.',
    '  npm run mapa          regrava docs/MAPA.md',
    '  npm run mapa:check    confere que o mapa está em dia e que todo arquivo tem cabeçalho, sem regravar',
    '  --ajuda               mostra esta ajuda e não grava nada',
  ].join('\n'));
  process.exit(0);
}

const { texto, semCabecalho } = gerar();

/* O mapa lista também o arquivo que ainda não está no índice do git. Se ele fica fora do commit, o servidor não o vê e
   recusa o mapa (CI de 2026-12-29), por isso o aviso com o nome de cada um. */
function avisarForaDoIndice() {
  const noIndice = new Set(execFileSync('git', ['ls-files', '--cached'], { cwd: REPO, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }).split('\n'));
  const fora = rastreados.filter((f) => !noIndice.has(f));
  if (fora.length) console.warn(`mapa: ATENÇÃO, ${fora.length} arquivo(s) do mapa fora do índice do git; o servidor só aceita o mapa se eles forem no mesmo envio:\n${fora.map((f) => `  - ${f}`).join('\n')}`);
}
avisarForaDoIndice();

if (process.argv.includes('--check')) {
  let falhou = false;
  if (semCabecalho.length) {
    falhou = true;
    console.error(`mapa:check FALHOU — ${semCabecalho.length} arquivo(s) sem cabeçalho (todo arquivo se descreve na primeira linha de comentário):`);
    for (const f of semCabecalho) console.error(`  - ${f}`);
  }
  let atual = '';
  try { atual = readFileSync(SAIDA, 'utf8'); } catch { /* nunca gerado */ }
  if (atual !== texto) {
    falhou = true;
    console.error('mapa:check FALHOU — docs/MAPA.md está desatualizado. Rode `npm run mapa` e commite junto (depois de juntar a main, também: .gitattributes junta o mapa sem conflito, mas o resultado é velho).');
    const atuais = atual.split('\n');
    const esperadas = texto.split('\n');
    const limite = Math.max(atuais.length, esperadas.length);
    for (let i = 0; i < limite; i++) {
      if (atuais[i] !== esperadas[i]) {
        console.error(`  primeira divergência na linha ${i + 1}:`);
        console.error(`  atual:    ${JSON.stringify(atuais[i])}`);
        console.error(`  esperado: ${JSON.stringify(esperadas[i])}`);
        break;
      }
    }
  }
  /* O índice do banco de provas é gerado das pastas (tools/mapa/indice-do-banco.mjs) e conferido aqui, junto do mapa. */
  for (const problema of conferirIndice()) {
    falhou = true;
    console.error(`mapa:check FALHOU — ${problema}`);
  }
  if (falhou) process.exit(1);
  console.log(`mapa:check ok — ${rastreados.length} arquivos, mapa em dia, todos com cabeçalho.`);
} else {
  mkdirSync(path.dirname(SAIDA), { recursive: true });
  writeFileSync(SAIDA, texto);
  console.log(`mapa: ${rastreados.length} arquivos -> docs/MAPA.md${semCabecalho.length ? ` (ATENÇÃO: ${semCabecalho.length} sem cabeçalho)` : ''}`);
}
