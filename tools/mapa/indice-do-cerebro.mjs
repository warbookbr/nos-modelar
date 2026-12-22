#!/usr/bin/env node
/* indice-do-cerebro.mjs — gera o índice único das Instruções (`docs/modelar/gerado/indice-do-cerebro.md`) do cabeçalho YAML das skills e
 * dos agentes, e confere que ele está em dia e que todo nó está citado pelo mapa ou declarado.
 *
 * Cada skill e agente declara no cabeçalho `tipo`, `assuntos` (da lista fechada ASSUNTOS), `vigencia`, `substitui`, `apoia-se` e
 * `abertura` (`ficha`, quando uma ficha do mapa ou a porta `npm run abrir` o cita pelo nome, ou `descricao`, quando se abre só pela descrição). O
 * índice aponta para os arquivos e não repete o texto deles. Lista também os arquivos de apoio (os mesmos que o `instrucoes:check`
 * conta) com o corpo que os aponta, e as duas instruções avulsas: as regras comuns dos agentes e a instrução do servidor MCP.
 *
 *   node tools/mapa/indice-do-cerebro.mjs --gerar    regrava a página
 *   node tools/mapa/indice-do-cerebro.mjs --check    reprova a página velha e o nó fora
 *
 * ---
 * defeito: índice das Instruções fora de dia, ou skill ou agente sem citação, declaração ou campo do cabeçalho
 * escopo: [.claude/skills, .claude/agents, docs/modelar/gerado/indice-do-cerebro.md]
 * camada: rapido
 * teto: 3
 * origem: Cérebro plano 1, fatia 1, 2026-12-17
 * prova: tools/mapa/indice-do-cerebro.test.mjs, caso "reprova a skill sem citação nem declaração"
 * --- */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { apoiosDaArvore, CAMPOS_DO_INDICE, frases } from './instrucoes-curtas.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const PAGINA = 'docs/modelar/gerado/indice-do-cerebro.md';
/** Onde um nó pode ser citado: as fichas do mapa e a tabela da porta que as abre. */
export const MAPA = 'docs/modelar/cerebro';
export const PORTA_DO_MAPA = 'tools/cerebro/abrir.mjs';
export const ASSUNTOS = ['auditoria', 'critica', 'implementacao', 'modelagem', 'montagem', 'prancha', 'processo', 'referencia', 'revisao'];
export const AVULSAS = [
  { caminho: '.claude/REGRAS-DOS-AGENTES.md', tipo: 'regras', abertura: 'todo agente despachado a lê antes de começar' },
  { caminho: 'tools/mcp/servidor.mjs', tipo: 'instrucao-mcp', abertura: 'o servidor MCP a entrega ao conectar (INSTRUCOES_AGENTE)', marca: 'INSTRUCOES_AGENTE' },
];
const CAMPOS = CAMPOS_DO_INDICE;
const ordem = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** O cabeçalho YAML do topo, só `chave: valor` e listas `[a, b]`. */
export function cabecalho(texto) {
  const m = /^---\n([\s\S]*?)\n---/.exec(texto.replace(/\r\n/g, '\n'));
  if (!m) return null;
  const c = {};
  for (const linha of m[1].split('\n')) {
    const k = /^([\w-]+):\s*(.*)$/.exec(linha);
    if (!k) continue;
    const v = k[2].trim();
    c[k[1]] = /^\[.*\]$/.test(v) ? v.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean) : v;
  }
  return c;
}

/** Os nós de uma árvore: { caminho, nome, texto } das skills e agentes. */
export function nosDaArvore(raiz = REPO) {
  const nos = [];
  const sk = path.join(raiz, '.claude/skills');
  if (existsSync(sk)) for (const n of readdirSync(sk).sort(ordem)) {
    const c = `.claude/skills/${n}/SKILL.md`;
    if (existsSync(path.join(raiz, c))) nos.push({ caminho: c, nome: n, texto: readFileSync(path.join(raiz, c), 'utf8') });
  }
  const ag = path.join(raiz, '.claude/agents');
  if (existsSync(ag)) for (const n of readdirSync(ag).filter((x) => x.endsWith('.md')).sort(ordem)) {
    const c = `.claude/agents/${n}`;
    nos.push({ caminho: c, nome: n.replace(/\.md$/, ''), texto: readFileSync(path.join(raiz, c), 'utf8') });
  }
  return nos;
}

/** O texto do mapa: toda página de `docs/modelar/cerebro/` e a tabela da porta. */
export function textoDoMapa(raiz = REPO) {
  const pasta = path.join(raiz, MAPA);
  const paginas = existsSync(pasta) ? readdirSync(pasta, { recursive: true }).map(String).filter((f) => f.endsWith('.md')).sort(ordem).map((f) => path.join(pasta, f)) : [];
  return [...paginas, path.join(raiz, PORTA_DO_MAPA)].filter((f) => existsSync(f)).map((f) => readFileSync(f, 'utf8')).join('\n');
}

/** Classifica cada nó e devolve as falhas. `mapa` é o texto das fichas e da porta. */
export function classificar(nos, mapa) {
  const falhas = [];
  const linhas = nos.map(({ caminho, nome, texto }) => {
    const c = cabecalho(texto) ?? {};
    const faltam = CAMPOS.filter((k) => !(k in c));
    const citado = new RegExp(`(^|[^a-z-])${nome}([^a-z-]|$)`).test(mapa);
    const declarado = c.abertura === 'descricao';
    for (const a of Array.isArray(c.assuntos) ? c.assuntos : []) if (!ASSUNTOS.includes(a)) falhas.push(`${caminho}: assunto "${a}" fora da lista fechada (${ASSUNTOS.join(', ')})`);
    if (faltam.length) falhas.push(`${caminho}: cabeçalho sem ${faltam.join(', ')}`);
    if (!citado && !declarado) falhas.push(`${caminho}: nenhuma ficha do mapa nem a porta o cita, e o cabeçalho não declara \`abertura: descricao\``);
    return { caminho, nome, c, citado, declarado, fora: !citado && !declarado };
  });
  return { linhas, falhas };
}

const lista = (v) => (Array.isArray(v) && v.length ? v.join(', ') : '—');

/** Os apoios com o corpo que os aponta. `corpos` e `apoios` são { caminho: texto }. */
export function apontadores(corpos, apoios) {
  return Object.keys(apoios).sort(ordem).map((a) => {
    const nome = a.split('/').pop();
    const por = Object.entries(corpos).filter(([, t]) => frases(t).some((f) => f.includes(a) || f.includes(nome))).map(([c]) => c).sort(ordem);
    return { apoio: a, por };
  });
}

export function gerarPagina({ linhas }, apoios) {
  const L = ['# Índice do Cérebro', '', '> Gerado por `node tools/mapa/indice-do-cerebro.mjs --gerar` do cabeçalho YAML das skills e dos agentes; não edite à mão.', '',
    'Este índice aponta para as Instruções e não repete o texto delas. Um nó está citado quando uma ficha de `docs/modelar/cerebro/` ou a tabela de `npm run abrir` traz o nome dele, e declarado quando o cabeçalho diz que ele se abre só pela descrição.', '',
    `Fora: ${linhas.filter((l) => l.fora).length} de ${linhas.length}.`, '',
    '## Skills e agentes', '', '| Nó | Tipo | Assuntos | Vigência | Apoia-se em | Substitui | Abertura | Citado |', '|---|---|---|---|---|---|---|---|'];
  for (const l of linhas) L.push(`| \`${l.caminho}\` | ${l.c.tipo ?? '—'} | ${lista(l.c.assuntos)} | ${l.c.vigencia ?? '—'} | ${lista(l.c['apoia-se'])} | ${lista(l.c.substitui)} | ${l.c.abertura ?? '—'} | ${l.citado ? 'sim' : l.fora ? 'FORA' : 'não'} |`);
  L.push('', '## Instruções avulsas', '', '| Arquivo | Tipo | Abertura |', '|---|---|---|');
  for (const a of AVULSAS) L.push(`| \`${a.caminho}\` | ${a.tipo} | ${a.abertura} |`);
  L.push('', `## Arquivos de apoio (${apoios.length})`, '', 'Cada apoio se abre na situação que a frase do corpo apontado diz.', '', '| Apoio | Apontado por |', '|---|---|');
  for (const a of apoios) L.push(`| \`${a.apoio}\` | ${a.por.length ? a.por.map((p) => `\`${p}\``).join(', ') : '—'} |`);
  return L.join('\n') + '\n';
}

export function montar(raiz = REPO) {
  const nos = nosDaArvore(raiz);
  const r = classificar(nos, textoDoMapa(raiz));
  const ler = (c) => readFileSync(path.join(raiz, c), 'utf8');
  const corpos = Object.fromEntries([...nos.map((n) => [n.caminho, n.texto]), ...(existsSync(path.join(raiz, AVULSAS[0].caminho)) ? [[AVULSAS[0].caminho, ler(AVULSAS[0].caminho)]] : [])]);
  const apoios = apontadores(corpos, Object.fromEntries(apoiosDaArvore(raiz).map((c) => [c, ler(c)])));
  for (const a of AVULSAS) {
    if (!existsSync(path.join(raiz, a.caminho))) r.falhas.push(`${a.caminho}: instrução avulsa do índice não existe`);
    else if (a.marca && !ler(a.caminho).includes(a.marca)) r.falhas.push(`${a.caminho}: não traz mais ${a.marca}; a instrução avulsa saiu do lugar que o índice aponta`);
  }
  return { ...r, apoios, pagina: gerarPagina(r, apoios) };
}

/** Falhas da árvore: os nós fora, assunto fora da lista e a página velha. */
export function conferir(raiz = REPO) {
  const m = montar(raiz);
  const falhas = [...m.falhas];
  const atual = existsSync(path.join(raiz, PAGINA)) ? readFileSync(path.join(raiz, PAGINA), 'utf8') : null;
  if (atual !== m.pagina) falhas.push(`${PAGINA} está fora de dia; rode \`node tools/mapa/indice-do-cerebro.mjs --gerar\``);
  return { ...m, falhas };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--gerar')) {
    const m = montar();
    writeFileSync(path.join(REPO, PAGINA), m.pagina);
    console.log(`indice-do-cerebro: ${m.linhas.length} nós (${m.linhas.filter((l) => l.fora).length} fora), ${m.apoios.length} apoios, ${AVULSAS.length} avulsas.`);
    for (const f of m.falhas) console.log(`  aviso: ${f}`);
  } else {
    const r = conferir();
    if (r.falhas.length) { console.error(`indice-do-cerebro FALHOU:\n  ${r.falhas.join('\n  ')}`); process.exit(1); }
    console.log(`indice-do-cerebro: ${r.linhas.length} nós em dia, ${r.apoios.length} apoios, ${AVULSAS.length} avulsas.`);
  }
}
