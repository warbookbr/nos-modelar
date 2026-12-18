#!/usr/bin/env node
/* indice-das-verificacoes.mjs — gera o índice das verificações (`docs/modelar/gerado/verificacoes.json`) e confere o cabeçalho de
 * cada verificação nova (plano Cérebro 6, fatia 1).
 *
 * Verificação é todo arquivo de teste (`*.test.mjs|js|ts`) e todo gate de `tools/registro-de-ferramentas.json` (`tipo: gate`).
 * Os 782 arquivos de teste não tinham registro e o cabeçalho deles era texto livre; nada obrigava uma verificação nova a dizer o
 * defeito que pega. Aqui o comentário do topo traz um bloco entre `---`, no formato do índice do Cérebro (plano 1), com seis
 * campos: `defeito`, `escopo`, `camada` (rapido, lento ou ci), `teto` (em segundos), `origem` (o achado e a data) e `prova` (o
 * teste ou caso de defeito plantado). Verificação nova é a que não existia na BASE (a ativação do plano): sem um campo, reprova
 * dizendo o campo. O tempo real não se declara: vem de `duracaoGuardada` sobre o histórico das baterias, e a verificação nova cuja
 * medida passa do teto reprova dizendo os dois. As antigas sem cabeçalho ficam pendentes, com a contagem impressa.
 *
 *   node tools/mapa/indice-das-verificacoes.mjs --gerar    regrava o índice
 *   node tools/mapa/indice-das-verificacoes.mjs --check    reprova o índice velho e a verificação nova incompleta
 * ---
 * defeito: verificação nova sem um dos seis campos do cabeçalho, ou com tempo guardado acima do teto declarado, e índice fora de dia
 * escopo: [tools/mapa/indice-das-verificacoes.mjs, docs/modelar/gerado/verificacoes.json]
 * camada: rapido
 * teto: 3
 * origem: brecha notada pela pessoa no contrato das verificações, 2026-12-15
 * prova: tools/mapa/indice-das-verificacoes.test.mjs
 * --- */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cabecalho } from './indice-do-cerebro.mjs';
import { duracaoGuardada } from '../gates/lentos-ligados.mjs';
import { lerHistorico } from '../vitest-duracoes.mjs';
import { ARQUIVO_DOS_PESOS } from '../testes-lentos.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const INDICE = 'docs/modelar/gerado/verificacoes.json';
export const REGISTRO = 'tools/registro-de-ferramentas.json';
/* O commit que ativou o plano: o que já existia nele é antigo, o resto é verificação nova. */
export const BASE = 'babca9fdd7a33c4709167c729688a1972ae1f4bc';
export const CAMPOS = ['defeito', 'escopo', 'camada', 'teto', 'origem', 'prova'];
export const CAMADAS = ['rapido', 'lento', 'ci'];
export const E_TESTE = /\.test\.(m?js|ts)$/;
const ordem = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** O bloco `---` do primeiro comentário do arquivo, como objeto, ou null. No script de shell (que abre com `#` depois da linha `#!`), o comentário é o
 *  bloco de linhas `#` do topo, porque um dos gates registrados (`tools/ci/juntar-a-main.sh`) é shell. */
export function cabecalhoDaVerificacao(texto) {
  const semShebang = texto.replace(/^#!.*(\r?\n|$)/, '');
  const corpo = semShebang.startsWith('#')
    ? (/^(#.*(\r?\n|$))+/.exec(semShebang)?.[0] ?? '').split(/\r?\n/).map((l) => l.replace(/^#\s?/, '')).join('\n')
    : /\/\*([\s\S]*?)\*\//.exec(semShebang)?.[1];
  if (corpo == null) return null;
  const linhas = corpo.split(/\r?\n/).map((l) => l.replace(/^\s*\*\s?/, '').trimEnd());
  const i = linhas.findIndex((l) => l.trim() === '---');
  if (i < 0) return null;
  const j = linhas.findIndex((l, k) => k > i && /^---/.test(l.trim()));
  if (j < 0) return null;
  return cabecalho(['---', ...linhas.slice(i + 1, j), '---'].join('\n'));
}

/** Os problemas do cabeçalho: campos ausentes ou vazios, camada fora da lista e teto não numérico. */
export function problemasDoCabecalho(c) {
  if (!c) return [`sem cabeçalho de verificação (bloco \`---\` com ${CAMPOS.join(', ')})`];
  const p = [];
  const faltam = CAMPOS.filter((k) => !(k in c) || (Array.isArray(c[k]) ? !c[k].length : !String(c[k]).trim()));
  if (faltam.length) p.push(`cabeçalho sem ${faltam.join(', ')}`);
  if (c.camada && !CAMADAS.includes(c.camada)) p.push(`camada "${c.camada}" fora de ${CAMADAS.join(', ')}`);
  if (c.teto && !(Number(c.teto) > 0)) p.push(`teto "${c.teto}" não é um número de segundos`);
  return p;
}

/**
 * Classifica as verificações. `verificacoes`: [{ caminho, tipo, comandos? }]. `antigas`: Set dos caminhos da BASE. `ler(c)`: texto.
 * `historico`: { arquivo: [ms] } e `pesos`: { arquivo: s }, a medida guardada.
 */
export function classificar({ verificacoes, antigas, ler, historico = {}, pesos = {} }) {
  const falhas = [];
  const linhas = verificacoes.map(({ caminho, tipo, comandos }) => {
    const c = cabecalhoDaVerificacao(ler(caminho));
    const problemas = problemasDoCabecalho(c);
    const nova = !antigas.has(caminho);
    if (nova) for (const p of problemas) falhas.push(`${caminho}: verificação nova com ${p}`);
    const medido = historico[caminho]?.length || pesos[caminho] > 0;
    if (nova && !problemas.length && medido) {
      const ms = duracaoGuardada(caminho, historico, pesos);
      const teto = Number(c.teto) * 1000;
      if (ms > teto) falhas.push(`${caminho}: tempo guardado ${(ms / 1000).toFixed(1)} s passa do teto declarado ${c.teto} s`);
    }
    const id = caminho.replace(/\.(m?js|ts)$/, '');
    const l = { id, caminho, tipo, nova, completo: !problemas.length };
    if (comandos) l.comandos = comandos;
    if (!problemas.length) l.cabecalho = Object.fromEntries(CAMPOS.map((k) => [k, c[k]]));
    return l;
  }).sort((a, b) => ordem(a.caminho, b.caminho));
  const contar = (f) => linhas.filter(f).length;
  const contagem = {
    verificacoes: linhas.length,
    gates: contar((l) => l.tipo === 'gate'),
    testes: contar((l) => l.tipo === 'teste'),
    completas: contar((l) => l.completo),
    pendentes: contar((l) => !l.completo),
    gatesPendentes: contar((l) => l.tipo === 'gate' && !l.completo),
  };
  return { linhas, contagem, falhas };
}

export const gerarIndice = ({ linhas, contagem }) =>
  `${JSON.stringify({ gerado: `node tools/mapa/indice-das-verificacoes.mjs --gerar; não edite à mão`, base: BASE, campos: CAMPOS, contagem, verificacoes: linhas }, null, 1)}\n`;

const git = (args) => execFileSync('git', args, { cwd: REPO, encoding: 'utf8', maxBuffer: 64 << 20 }).split('\n').filter(Boolean);

export function montar() {
  const registro = JSON.parse(readFileSync(path.join(REPO, REGISTRO), 'utf8'));
  const gates = registro.ferramentas.filter((f) => f.tipo === 'gate').map((f) => ({ caminho: f.arquivo, tipo: 'gate', comandos: f.comandos }));
  const testes = [...new Set(git(['ls-files', '--cached', '--others', '--exclude-standard']))]
    .filter((c) => E_TESTE.test(c) && existsSync(path.join(REPO, c))).map((c) => ({ caminho: c, tipo: 'teste' }));
  const antigas = new Set(git(['ls-tree', '-r', '--name-only', BASE]));
  const historico = { ...lerHistorico('rapidos', REPO), ...lerHistorico('lentos', REPO) };
  let pesos = {};
  try { pesos = JSON.parse(readFileSync(ARQUIVO_DOS_PESOS, 'utf8')); } catch { /* sem pesos, só o histórico */ }
  const r = classificar({ verificacoes: [...gates, ...testes], antigas, ler: (c) => readFileSync(path.join(REPO, c), 'utf8'), historico, pesos });
  return { ...r, indice: gerarIndice(r) };
}

export function conferir() {
  const m = montar();
  const atual = existsSync(path.join(REPO, INDICE)) ? readFileSync(path.join(REPO, INDICE), 'utf8') : null;
  const falhas = [...m.falhas];
  if (atual !== m.indice) falhas.push(`${INDICE} está fora de dia; rode \`npm run verificacoes:gerar\``);
  return { ...m, falhas };
}

const resumo = ({ contagem: c }) => `${c.verificacoes} verificações (${c.gates} gates, ${c.testes} testes), ${c.completas} com cabeçalho completo, ${c.pendentes} pendentes (${c.gatesPendentes} gates)`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--ajuda')) {
    console.log('uso: node tools/mapa/indice-das-verificacoes.mjs --gerar | --check\n  --gerar  regrava docs/modelar/gerado/verificacoes.json\n  --check  reprova o índice velho e a verificação nova sem os seis campos ou acima do teto');
  } else if (process.argv.includes('--gerar')) {
    const m = montar();
    writeFileSync(path.join(REPO, INDICE), m.indice);
    console.log(`indice-das-verificacoes: ${resumo(m)}.`);
    for (const f of m.falhas) console.log(`  aviso: ${f}`);
  } else {
    const r = conferir();
    if (r.falhas.length) { console.error(`indice-das-verificacoes FALHOU:\n  ${r.falhas.join('\n  ')}`); process.exit(1); }
    console.log(`indice-das-verificacoes: ${resumo(r)}.`);
  }
}
