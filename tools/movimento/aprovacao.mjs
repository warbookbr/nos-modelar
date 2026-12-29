/* aprovacao.mjs — confere, regrava e compara os clipes que a pessoa aprovou (`procedural/movimentos/aprovacao.json`).
 *
 * O clipe guarda só o nome do esqueleto, e o mesmo clipe num corpo de braços mais compridos é outro movimento. Por isso a aprovação
 * guarda dois sha256: o do clipe e o do esqueleto em que ele foi visto.
 *
 * `comparar` resolve os dois lados cada um com o código do seu commit: a árvore do commit sai com `git archive` para uma pasta
 * temporária, e um processo separado importa a biblioteca de lá. O `tar` recebe só caminho relativo, porque o do Git no Windows lê
 * `C:` como nome de máquina. */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { lerClipe, prepararEsqueleto } from '../../modulos/movimento/src/index.js';
import { hashDoClipe } from '../../modulos/movimento/src/hash.js';
import { distancia, girar, menos, soma } from '../../modulos/movimento/src/vetor.js';

const ESTE = fileURLToPath(import.meta.url);
export const ARQUIVO = 'procedural/movimentos/aprovacao.json';
const FORMATO = 'modelar.aprovacao-de-movimento@1';
/* O sha256 é do JSON com as chaves em ordem, igual para clipe e esqueleto. */
export const hashDoEsqueleto = hashDoClipe;

export function lerAprovacao(repo, arquivo = ARQUIVO) {
  const a = JSON.parse(readFileSync(join(repo, arquivo), 'utf8'));
  if (a.formato !== FORMATO) throw new Error(`${arquivo}: formato "${a.formato}" não é ${FORMATO}`);
  return a;
}

/* Os clipes de grupo que `aguarda` a pessoa e que ela ainda não aprovou. */
export const aEsperar = (resolvidas, aprovacao) => resolvidas.filter((r) => r.grupo.aguarda && !aprovacao.clipes[r.clipe.id]).map((r) => r.clipe.id);

/* As diferenças entre o que se resolve hoje e o aprovado, cada uma com o nome do clipe. Vazia quer dizer conferido. */
export function conferir(resolvidas, aprovacao) {
  const hoje = new Map(resolvidas.map((r) => [r.clipe.id, r])), falhas = [];
  for (const [id, r] of hoje) {
    const a = aprovacao.clipes[id];
    if (!a) { if (!r.grupo.aguarda) falhas.push(`${id}: existe e não foi aprovado`); continue; }
    if (a.sha256 !== r.sha256) falhas.push(`${id}: o clipe mudou desde a aprovação (${String(a.sha256).slice(0, 8)} aprovado, ${r.sha256.slice(0, 8)} hoje)`);
    const e = hashDoEsqueleto(r.esqueleto);
    if (a.esqueleto !== e) falhas.push(`${id}: o esqueleto "${r.esqueleto.id}" mudou desde a aprovação (${String(a.esqueleto).slice(0, 8)} aprovado, ${e.slice(0, 8)} hoje)`);
  }
  for (const id of Object.keys(aprovacao.clipes)) if (!hoje.has(id)) falhas.push(`${id}: foi aprovado e não existe mais`);
  return falhas;
}

/* A aprovação com os clipes dados regravados, e só eles. `pessoa` é o dia em que a pessoa aprovou. */
export function aprovar(aprovacao, resolvidas, pessoa) {
  const dia = /^\d{4}-\d{2}-\d{2}$/.test(pessoa ?? '') ? new Date(`${pessoa}T00:00:00Z`) : null;
  if (!dia || Number.isNaN(dia.getTime()) || dia.toISOString().slice(0, 10) !== pessoa) throw new Error('falta o dia em que a pessoa aprovou: --pessoa=<aaaa-mm-dd>');
  const clipes = { ...aprovacao.clipes };
  for (const r of resolvidas) clipes[r.clipe.id] = { ...clipes[r.clipe.id], sha256: r.sha256, esqueleto: hashDoEsqueleto(r.esqueleto), pessoa, em: clipes[r.clipe.id]?.em ?? 'palitos' };
  return { ...aprovacao, clipes };
}
export const gravarAprovacao = (repo, a, arquivo = ARQUIVO) => writeFileSync(join(repo, arquivo), `${JSON.stringify(a, null, 2)}\n`);

/* O maior deslocamento de um osso entre dois lados `{ clipe, esqueleto }`. Vale o pivô, os pontos de apoio e as pontas dos volumes de
 * cada osso, e é assim que o giro da cabeça ou da mão, que não move o pivô, aparece. Com durações diferentes os dois são lidos na mesma
 * fração do clipe. */
export function maiorDeslocamento(antes, depois, volumes = {}) {
  const lado = ({ clipe, esqueleto }) => {
    const prep = prepararEsqueleto(esqueleto), leitor = lerClipe(prep, clipe);
    return { prep, em: (f) => leitor.corpo(f * clipe.duracao) };
  };
  const a = lado(antes), b = lado(depois), faltam = [...new Set([...a.prep.nomes, ...b.prep.nomes])].filter((n) => !a.prep.indice.has(n) || !b.prep.indice.has(n));
  const pontosDe = ({ prep }, nome) => {
    const i = prep.indice.get(nome), pivo = prep.esqueleto.ossos[i].pivo;
    return { i, pontos: [[0, 0, 0], ...Object.values(prep.apoios).filter((x) => x.osso === i).flatMap((x) => Object.values(x.pontos)), ...(volumes[nome] ?? []).map((v) => menos(v.ate, pivo))] };
  };
  const pares = a.prep.nomes.filter((n) => b.prep.indice.has(n)).map((n) => ({ nome: n, a: pontosDe(a, n), b: pontosDe(b, n) }));
  const n = Math.max(2, Math.ceil(Math.max(antes.clipe.duracao, depois.clipe.duracao) * 240)), maior = { mm: 0, osso: null, instante: null };
  for (let k = 0; k <= n; k++) {
    const A = a.em(k / n), B = b.em(k / n);
    for (const p of pares) for (let j = 0; j < Math.min(p.a.pontos.length, p.b.pontos.length); j++) {
      const mm = 1000 * distancia(soma(A.posicoes[p.a.i], girar(A.orientacoes[p.a.i], p.a.pontos[j])), soma(B.posicoes[p.b.i], girar(B.orientacoes[p.b.i], p.b.pontos[j])));
      if (mm > maior.mm) Object.assign(maior, { mm, osso: p.nome, instante: (k / n) * depois.clipe.duracao });
    }
  }
  return { ...maior, ossosSemPar: faltam, duracoes: [antes.clipe.duracao, depois.clipe.duracao] };
}

const DA_ARVORE = ['package.json', 'modulos/movimento', 'procedural/movimentos', 'procedural/nucleo', 'tools/movimento'];
/* Os clipes pedidos como o commit os resolve: `{ id: { clipe, esqueleto, sha256 } }`. O nome que não existe lá fica de fora. */
export function clipesDoCommit(repo, commit, ids) {
  const git = (...a) => execFileSync('git', a, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  let sha;
  try { sha = git('rev-parse', '--verify', '--quiet', '--end-of-options', `${commit}^{commit}`); } catch { throw new Error(`o commit "${commit}" não existe neste repositório; confira com git log`); }
  if (!git('ls-tree', '--name-only', sha, '--', 'tools/movimento/biblioteca.mjs')) throw new Error(`o commit ${sha.slice(0, 9)} ainda não tem a biblioteca de movimentos`);
  const pasta = mkdtempSync(join(tmpdir(), 'movimento-'));
  const desfazer = () => rmSync(pasta, { recursive: true, force: true });
  process.once('exit', desfazer);
  try {
    mkdirSync(join(pasta, 'arvore'));
    git('archive', '--format=tar', '-o', join(pasta, 'arvore.tar'), sha, '--', ...DA_ARVORE);
    execFileSync('tar', ['-x', '-f', 'arvore.tar', '-C', 'arvore'], { cwd: pasta, stdio: ['ignore', 'ignore', 'pipe'] });
    const r = spawnSync(process.execPath, [ESTE, '--lado', join(pasta, 'arvore'), JSON.stringify(ids), join(pasta, 'saida.json')], { cwd: pasta, encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`o commit ${sha.slice(0, 9)} não resolveu os clipes: ${r.stderr.trim().slice(-800)}`);
    return { sha, clipes: JSON.parse(readFileSync(join(pasta, 'saida.json'), 'utf8')) };
  } finally {
    desfazer();
    process.removeListener('exit', desfazer);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href && process.argv[2] === '--lado') {
  const [, , , arvore, ids, saida] = process.argv;
  const { escolher, resolver } = await import(pathToFileURL(join(arvore, 'tools/movimento/biblioteca.mjs')).href);
  const pedidos = new Set(JSON.parse(ids)), l = resolver(escolher().filter((v) => pedidos.has(v.movimento.id)));
  writeFileSync(saida, JSON.stringify(Object.fromEntries(l.map((r) => [r.clipe.id, { clipe: r.clipe, esqueleto: r.esqueleto, sha256: r.sha256 }]))));
}
