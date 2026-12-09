#!/usr/bin/env node
/* medir.mjs — a medida de partida do plano das instruções curtas: palavras e bytes de cada instrução do escopo, a leitura de partida
 * de cada roteiro pelo `comecar` e os atritos de rodada que citam regra ou instrução, para a triagem à mão do README.
 * Uso: node docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/medir.mjs > docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/medida.json */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TETOS, apoiosDaArvore, contarPalavras } from '../../../../tools/mapa/instrucoes-curtas.mjs';

const RAIZ = join(import.meta.dirname, '../../../..');
const ler = (c) => readFileSync(join(RAIZ, c), 'utf8');
const git = (...a) => execFileSync('git', a, { cwd: RAIZ, encoding: 'utf8' }).trim();

const arquivos = [...Object.keys(TETOS), '.claude/agents/critico-visual.md'].map((c) => {
  const t = ler(c);
  return { arquivo: c, palavras: contarPalavras(t), bytes: Buffer.byteLength(t), linhas: t.split('\n').length, noEscopo: c in TETOS };
}).sort((a, b) => b.palavras - a.palavras);
const apoios = apoiosDaArvore(RAIZ).map((c) => ({ arquivo: c, palavras: contarPalavras(ler(c)) }));

const roteirosJson = JSON.parse(ler('docs/modelar/roteiros/roteiros.json'));
const roteiros = roteirosJson.roteiros.map((r) => {
  const saida = execFileSync(process.execPath, ['tools/modelar/comecar.mjs', r.id], { cwd: RAIZ, encoding: 'utf8' });
  const m = saida.match(/Ler antes \(([\d.]+) bytes, orçamento ([\d.]+)/);
  const n = (s) => Number(s.replace(/\./g, ''));
  return { roteiro: r.id, skill: r.skill ?? null, bytes: m ? n(m[1]) : null, orcamento: m ? n(m[2]) : null };
});
const skillsNosRoteiros = new Set(roteiros.map((r) => r.skill).filter(Boolean));
const skillsForaDosRoteiros = Object.keys(TETOS).filter((c) => c.endsWith('/SKILL.md')).map((c) => c.split('/')[2]).filter((s) => !skillsNosRoteiros.has(s));

const REGRA = /(instru|regra|modelador\.md|SKILL|skill|\.claude\/|pulou|ignor|apesar|esquec|não seguiu|já diz|escrit[ao] n)/i;
const rodadas = git('ls-files', 'procedural/pecas').split('\n').filter((c) => /\/rodadas\/[^/]+\.json$/.test(c));
let atritos = 0; let arquivosComAtrito = 0; const citamRegra = [];
for (const c of rodadas) {
  const j = JSON.parse(ler(c));
  if (!j.atrito) continue;
  const lista = Array.isArray(j.atrito) ? j.atrito : [j.atrito];
  if (lista.length) arquivosComAtrito++;
  atritos += lista.length;
  lista.forEach((s, i) => { s = typeof s === 'string' ? s : JSON.stringify(s); if (REGRA.test(s)) citamRegra.push({ arquivo: c, indice: i, texto: s }); });
}

console.log(JSON.stringify({
  commit: git('rev-parse', '--short=8', 'HEAD'),
  contagem: 'palavras como sequências separadas por espaço, cabeçalho incluído (contarPalavras de tools/mapa/instrucoes-curtas.mjs)',
  arquivos, apoios, roteiros, skillsForaDosRoteiros,
  atritosDeRodada: { arquivos: rodadas.length, arquivosComAtrito, atritos, filtro: String(REGRA), citamRegra },
}, null, 2));
