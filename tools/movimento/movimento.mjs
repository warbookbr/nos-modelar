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
import { escolher, medir, medirVizinhas, resolver } from './biblioteca.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SAIDA = join(REPO, 'tmp/movimento');

export const AJUDA = `npm run movimento -- <medir|tira|pagina> [nomes] [opções]

  medir    mede cada clipe e a mistura entre velocidades vizinhas; sai com 1 se alguma medida passar do limite
  tira     grava uma imagem de 8 quadros por clipe em tmp/movimento/tiras/
  pagina   grava a página que toca os clipes em tmp/movimento/palitos.html

  nomes    o movimento inteiro (golpe) ou uma variante (golpe-b); sem nome, todos
  --quadros=<n> --de=<s> --ate=<s>   na tira: quantos quadros e o trecho
  --json                             em medir: o resultado inteiro em JSON
  --ajuda                            esta mensagem`;

const numero = (x, casas) => (x === null ? '-' : x.toFixed(casas));
export function tabela(medicoes, misturas) {
  const L = [['clipe', 'desvio mm', 'entrada mm', 'flutua mm', 'emenda', 'veloc. %', 'junta graus', 'salto m/s', 'na emenda', 'recusas']];
  for (const { id, medidas: m, recusas } of medicoes) {
    L.push([id, numero(m.desvioDoApoio.valor, 2), numero(m.entradaNoChao.valor, 2), numero(m.peFlutuando.valor, 2), m.emendaDoCiclo.valor === null ? '-' : String(m.emendaDoCiclo.valor), numero(m.velocidade.valor, 2),
      `${numero(m.limiteDeJunta.valor, 1)}${m.limiteDeJunta.valor > 0 ? ` ${m.limiteDeJunta.osso}` : ''}`, `${numero(m.saltoDeVelocidade.valor, 2)} ${m.saltoDeVelocidade.osso} ${numero(m.saltoDeVelocidade.instante, 2)}s`, numero(m.saltoNaEmenda.valor, 2), recusas.join(' ') || 'nenhuma']);
  }
  const w = L[0].map((_, i) => Math.max(...L.map((l) => l[i].length)));
  const linhas = L.map((l) => l.map((c, i) => c.padEnd(w[i])).join('  ').trimEnd());
  for (const { id, medidas } of medicoes) for (const [n, m] of Object.entries(medidas)) if (m.situacao === 'recusa') linhas.push(`RECUSA ${id}: ${n} ${numero(m.valor, 2)} ${m.unidade} (limite ${m.limite}) em ${m.osso ?? '-'}, ${numero(m.instante, 3)} s${m.motivo ? `; ${m.motivo}` : ''}`);
  for (const m of misturas) linhas.push(`mistura ${m.ids.join(' + ')}: ${numero(m.valor, 3)} m/s em ${m.osso} (contra a média das velocidades, ${numero(m.contraAMedia, 3)}); ${m.situacao}`);
  return linhas.join('\n');
}

async function principal(argumentos) {
  const opcoes = Object.fromEntries(argumentos.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : true]; }));
  const [comando, ...nomes] = argumentos.filter((a) => !a.startsWith('--'));
  if (opcoes.ajuda) { console.log(AJUDA); return 0; }
  for (const k of Object.keys(opcoes)) if (!['quadros', 'de', 'ate', 'json'].includes(k)) throw new Error(`opção --${k} não existe; veja npm run movimento -- --ajuda`);
  if (!['medir', 'tira', 'pagina'].includes(comando)) throw new Error(`comando "${comando ?? ''}" não existe; use medir, tira ou pagina (npm run movimento -- --ajuda)`);
  const resolvidas = resolver(escolher(nomes));
  if (comando === 'medir') {
    const medicoes = resolvidas.map(medir), misturas = medirVizinhas(resolvidas);
    if (opcoes.json) console.log(JSON.stringify({ medicoes, misturas, hashes: Object.fromEntries(resolvidas.map((r) => [r.clipe.id, r.sha256])) }, null, 1));
    else {
      console.log(tabela(medicoes, misturas));
      for (const r of resolvidas) for (const [c, a] of Object.entries(r.alcance)) if (a.extensao > EXTENSAO_SEGURA) console.log(`aviso ${r.clipe.id}: a cadeia ${c} chega a ${(a.extensao * 100).toFixed(1)}% do comprimento em ${a.instante.toFixed(3)} s${a.extensao > 1 ? ' e não alcança o alvo' : ''}; baixe o corpo, encurte o passo ou aproxime o alvo`);
    }
    return medicoes.some((m) => m.recusas.length) || misturas.some((m) => m.situacao === 'recusa') ? 1 : 0;
  }
  if (comando === 'tira') {
    const { tiraEmSvg } = await import('./tira.mjs');
    const { gravarImagens } = await import('./navegador.mjs');
    const pasta = join(SAIDA, 'tiras');
    mkdirSync(pasta, { recursive: true });
    const n = (k) => (opcoes[k] === undefined ? undefined : Number(opcoes[k]));
    const imagens = resolvidas.map((r) => ({ arquivo: join(pasta, `${r.clipe.id}.png`), ...tiraEmSvg({ esqueleto: r.esqueleto, clipe: r.clipe, volumes: VOLUMES[r.esqueleto.id], titulo: `${r.grupo.titulo} ${r.letra}`, quadros: n('quadros'), de: n('de'), ate: n('ate') }) }));
    await gravarImagens(REPO, imagens);
    for (const i of imagens) console.log(i.arquivo);
    return 0;
  }
  const { montarPagina } = await import('./pagina.mjs');
  mkdirSync(SAIDA, { recursive: true });
  const html = await montarPagina(REPO, resolvidas, VOLUMES), arquivo = join(SAIDA, 'palitos.html');
  writeFileSync(arquivo, html);
  console.log(`${arquivo} (${(html.length / 1e6).toFixed(2)} MB, ${resolvidas.length} clipes)`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.message); process.exitCode = 1; });
}
