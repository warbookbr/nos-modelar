#!/usr/bin/env node
/* movimento.mjs — mede, desenha e mostra os movimentos de `procedural/movimentos/` (`npm run movimento`).
 *
 * As medidas e a resolução são de `modulos/movimento/`; aqui ficam a escolha dos nomes, a imagem e a página. Tudo sai em
 * `tmp/movimento/`, que não é versionado. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { VOLUMES } from '../../procedural/movimentos/index.js';
import { EXTENSAO_SEGURA } from '../../modulos/movimento/src/index.js';
import { aEsperar, aprovar, ARQUIVO, clipesDoCommit, conferir, gravarAprovacao, lerAprovacao, maiorDeslocamento } from './aprovacao.mjs';
import { conferirCorpo, escolher, exigirSemRecusa, medir, medirVizinhas, resolver } from './biblioteca.mjs';
import { trocar } from './trocar.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SAIDA = join(REPO, 'tmp/movimento');

export const AJUDA = `npm run movimento -- <medir|anatomia|tira|pagina|conferir|comparar|aprovar|trocar> [nomes] [opções]

  medir    mede cada clipe e a mistura entre velocidades vizinhas; sai com 1 se alguma medida passar do limite
  anatomia confere cada clipe de humanoide contra a anatomia medida; sai com 1 se houver recusa, que só o de pessoa viva tem
  tira     grava uma imagem de 8 quadros por clipe em tmp/movimento/tiras/
  pagina   grava a página que toca os clipes em tmp/movimento/palitos.html

  conferir compara os clipes de hoje com os que a pessoa aprovou; sai com 1 se houver clipe a mais, a menos ou diferente
  comparar <nome> --com=<commit>: o maior deslocamento entre o clipe daquele commit e o de hoje, com o osso e o instante
  aprovar  <nome> --pessoa=<aaaa-mm-dd>: regrava só esse nome, com o dia em que a pessoa aprovou
  trocar   [nomes] --pessoa=<aaaa-mm-dd>: a versão candidata (procedural/movimentos/ajustes.json) passa a valer e a ser a aprovada; sem nome, todas

  nomes    o movimento inteiro (golpe) ou uma variante (golpe-b); sem nome, todos
  --quadros=<n> --de=<s> --ate=<s>   na tira: quantos quadros e o trecho
  --candidatos                       em medir, anatomia, tira e pagina: os clipes com os candidatos no lugar dos aprovados
  --json                             em medir e anatomia: o resultado inteiro em JSON
  --tudo                             em anatomia: o pior ângulo de cada junta contra o teto, passando ou não
  --ajuda                            esta mensagem`;

const COMANDOS = ['medir', 'anatomia', 'tira', 'pagina', 'conferir', 'comparar', 'aprovar', 'trocar'];
const numero = (x, casas) => (x === null ? '-' : x.toFixed(casas));
export function tabela(medicoes, misturas) {
  const L = [['clipe', 'desvio mm', 'entrada mm', 'flutua mm', 'emenda', 'veloc. %', 'junta graus', 'volume mm', 'arrasto', 'salto m/s', 'na emenda', 'recusas']];
  for (const { id, medidas: m, recusas } of medicoes) {
    L.push([id, numero(m.desvioDoApoio.valor, 2), numero(m.entradaNoChao.valor, 2), numero(m.peFlutuando.valor, 2), m.emendaDoCiclo.valor === null ? '-' : String(m.emendaDoCiclo.valor), numero(m.velocidade.valor, 2),
      `${numero(m.limiteDeJunta.valor, 1)}${m.limiteDeJunta.valor > 0 ? ` ${m.limiteDeJunta.osso}` : ''}${m.limiteDeJunta.situacao === 'exceção' ? ' (exceção)' : ''}`,
      m.entradaDoVolume.valor === null ? '-' : `${numero(m.entradaDoVolume.valor, 1)} ${m.entradaDoVolume.osso}`, m.percursoDoArrasto.valor === null ? '-' : `${numero(m.percursoDoArrasto.valor, 0)} mm, ${numero(m.velocidadeDoArrasto.valor, 2)} m/s`, `${numero(m.saltoDeVelocidade.valor, 2)} ${m.saltoDeVelocidade.osso} ${numero(m.saltoDeVelocidade.instante, 2)}s`, numero(m.saltoNaEmenda.valor, 2), recusas.join(' ') || 'nenhuma']);
  }
  const w = L[0].map((_, i) => Math.max(...L.map((l) => l[i].length)));
  const linhas = L.map((l) => l.map((c, i) => c.padEnd(w[i])).join('  ').trimEnd());
  for (const { id, medidas } of medicoes) for (const [n, m] of Object.entries(medidas)) if (m.situacao === 'recusa') linhas.push(`RECUSA ${id}: ${n} ${numero(m.valor, 2)} ${m.unidade} (limite ${m.limite}) em ${m.osso ?? '-'}, ${numero(m.instante, 3)} s${m.motivo ? `; ${m.motivo}` : ''}`);
  for (const { id, avisos } of medicoes) for (const a of avisos) linhas.push(`aviso ${id}: ${a}`);
  for (const m of misturas) linhas.push(`mistura ${m.ids.join(' + ')}: ${numero(m.valor, 3)} m/s em ${m.osso}, peso ${m.peso} (contra a média das velocidades, ${numero(m.contraAMedia, 3)}); ${m.situacao}; entra ${numero(m.entrada.valor, 1)} mm (${m.entrada.osso}, peso ${m.entrada.peso}), flutua ${numero(m.flutua.valor, 1)} mm`);
  return linhas.join('\n');
}

export function relatoDeAnatomia(conferencias, { tudo = false } = {}) {
  return conferencias.flatMap((c) => [
    `${c.id} (${c.viva ? 'pessoa viva' : 'zumbi'}): ${c.recusas.length || c.avisos.length ? '' : 'nada'}`.trimEnd(),
    ...c.recusas.map((x) => `  RECUSA ${x}`), ...c.avisos.map((x) => `  aviso ${x}`),
    ...(tudo ? [...c.juntas.map((j) => `    . ${j.junta} ${j.lado}: ${j.angulo.toFixed(1)} de ${j.teto}`), ...c.acompanhamentos.map((a) => `    . ${a.membro} ${a.lado} sobe até ${a.maior.toFixed(0)}`)] : []),
  ]).join('\n');
}

/* O comando `aprovar`: regrava a aprovação dos clipes dados, e nada se um deles for recusado. */
export function aprovarClipes(repo, resolvidas, pessoa) {
  exigirSemRecusa(resolvidas);
  gravarAprovacao(repo, aprovar(lerAprovacao(repo), resolvidas, pessoa));
}

async function principal(argumentos) {
  const opcoes = Object.fromEntries(argumentos.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : true]; }));
  const [comando, ...nomes] = argumentos.filter((a) => !a.startsWith('--'));
  if (opcoes.ajuda) { console.log(AJUDA); return 0; }
  for (const k of Object.keys(opcoes)) if (!['quadros', 'de', 'ate', 'json', 'com', 'pessoa', 'candidatos', 'tudo'].includes(k)) throw new Error(`opção --${k} não existe; veja npm run movimento -- --ajuda`);
  if (!COMANDOS.includes(comando)) throw new Error(`comando "${comando ?? ''}" não existe; use ${COMANDOS.join(', ')} (npm run movimento -- --ajuda)`);
  if (opcoes.com && comando !== 'comparar') throw new Error('--com=<commit> só vale em comparar');
  if (opcoes.pessoa && !['aprovar', 'trocar'].includes(comando)) throw new Error('--pessoa=<dia> só vale em aprovar e trocar');
  if (opcoes.candidatos && !['medir', 'anatomia', 'tira', 'pagina'].includes(comando)) throw new Error('--candidatos só vale em medir, anatomia, tira e pagina');
  if (opcoes.tudo && comando !== 'anatomia') throw new Error('--tudo só vale em anatomia');
  if (['comparar', 'aprovar'].includes(comando) && nomes.length !== 1) throw new Error(`${comando} pede um nome só; vieram ${nomes.length}`);
  if (comando === 'trocar') {
    for (const t of trocar(REPO, nomes, opcoes.pessoa)) console.log(`${t.id}: candidato adotado e aprovado, ${t.sha256.slice(0, 8)}`);
    return 0;
  }
  const resolvidas = resolver(escolher(nomes), { candidatos: Boolean(opcoes.candidatos) });
  if (comando === 'conferir') {
    if (nomes.length) throw new Error('conferir olha a biblioteca inteira e não aceita nomes');
    const aprovacao = lerAprovacao(REPO), falhas = conferir(resolvidas, aprovacao), espera = aEsperar(resolvidas, aprovacao);
    console.log(falhas.length ? `${falhas.map((f) => `RECUSA ${f}`).join('\n')}\nVeja a diferença com npm run movimento -- comparar <nome> --com=<commit>, e regrave com aprovar só depois de a pessoa ver.` : `${resolvidas.length - espera.length} clipes iguais aos aprovados em ${ARQUIVO}${espera.length ? `; sem aprovação, à espera da pessoa: ${espera.join(', ')}` : ''}`);
    return falhas.length ? 1 : 0;
  }
  if (comando === 'aprovar') {
    aprovarClipes(REPO, resolvidas, opcoes.pessoa);
    for (const r of resolvidas) console.log(`${r.clipe.id}: aprovado, ${r.sha256.slice(0, 8)}`);
    return 0;
  }
  if (comando === 'anatomia') {
    const conferencias = resolvidas.map(conferirCorpo).filter(Boolean);
    console.log(opcoes.json ? JSON.stringify(conferencias, null, 1) : relatoDeAnatomia(conferencias, { tudo: Boolean(opcoes.tudo) }) || 'nenhum dos clipes pedidos é de um esqueleto com tabela de anatomia');
    return conferencias.some((c) => c.recusas.length) ? 1 : 0;
  }
  if (comando === 'comparar') {
    if (typeof opcoes.com !== 'string' || !opcoes.com) throw new Error('falta o commit: --com=<commit>');
    const { sha, clipes } = clipesDoCommit(REPO, opcoes.com, resolvidas.map((r) => r.clipe.id));
    for (const r of resolvidas) {
      const antes = clipes[r.clipe.id];
      if (!antes) { console.log(`${r.clipe.id}: não existe em ${sha.slice(0, 9)}`); continue; }
      const d = maiorDeslocamento(antes, r, VOLUMES[r.esqueleto.id]);
      console.log(`${r.clipe.id}: ${d.mm === 0 ? 'nenhum deslocamento' : `maior deslocamento ${d.mm.toFixed(2)} mm em ${d.osso}, ${d.instante.toFixed(3)} s`} contra ${sha.slice(0, 9)}${antes.sha256 === r.sha256 ? ', clipe igual' : ', clipe diferente'}${d.duracoes[0] === d.duracoes[1] ? '' : `; duração ${d.duracoes[0]} s antes e ${d.duracoes[1]} s hoje, comparados na mesma fração`}${d.ossosSemPar.length ? `; só de um lado: ${d.ossosSemPar.join(', ')}` : ''}`);
    }
    return 0;
  }
  if (comando === 'medir') {
    const medicoes = resolvidas.map(medir), misturas = medirVizinhas(resolvidas);
    if (opcoes.json) console.log(JSON.stringify({ medicoes, misturas, hashes: Object.fromEntries(resolvidas.map((r) => [r.clipe.id, r.sha256])) }, null, 1));
    else {
      console.log(tabela(medicoes, misturas));
      for (const r of resolvidas) for (const [c, a] of Object.entries(r.alcance)) if (a.extensao > EXTENSAO_SEGURA) console.log(`aviso ${r.clipe.id}: a cadeia ${c} chega a ${(a.extensao * 100).toFixed(1)}% do comprimento em ${a.instante.toFixed(3)} s; baixe o corpo, encurte o passo ou aproxime o alvo`);
    }
    return medicoes.some((m) => m.recusas.length) || misturas.some((m) => m.situacao === 'recusa') ? 1 : 0;
  }
  if (comando === 'tira') {
    const { tiraEmSvg } = await import('./tira.mjs');
    const { gravarImagens } = await import('./navegador.mjs');
    const pasta = join(SAIDA, opcoes.candidatos ? 'tiras-candidatos' : 'tiras');
    mkdirSync(pasta, { recursive: true });
    const n = (k) => (opcoes[k] === undefined ? undefined : Number(opcoes[k]));
    const imagens = resolvidas.map((r) => ({ arquivo: join(pasta, `${r.clipe.id}.png`), ...tiraEmSvg({ esqueleto: r.esqueleto, clipe: r.clipe, volumes: VOLUMES[r.esqueleto.id], titulo: `${r.grupo.titulo} ${r.letra}`, quadros: n('quadros'), de: n('de'), ate: n('ate') }) }));
    await gravarImagens(REPO, imagens);
    for (const i of imagens) console.log(i.arquivo);
    return 0;
  }
  const { montarPagina } = await import('./pagina.mjs');
  mkdirSync(SAIDA, { recursive: true });
  const html = await montarPagina(REPO, resolvidas, VOLUMES), arquivo = join(SAIDA, opcoes.candidatos ? 'palitos-candidatos.html' : 'palitos.html');
  writeFileSync(arquivo, html);
  console.log(`${arquivo} (${(html.length / 1e6).toFixed(2)} MB, ${resolvidas.length} clipes)`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.message); process.exitCode = 1; });
}
