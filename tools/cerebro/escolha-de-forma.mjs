#!/usr/bin/env node
/* escolha-de-forma.mjs — grava a escolha da pessoa entre as opções de forma, no `.esboco.json` que a deixou em aberto.
 *
 * O esboço com `"emAberto": true` diz em `plano` o que está em disputa, e a regra 5 do lugar o cobra até ele ter `escolha`:
 * `{ "opcao": "<titulo>", "por": "<quem, data: palavras>" }`. As opções podem estar noutro arquivo (um `.esboco.mjs` ou as `VARIANTES` da
 * receita); o `.esboco.json` leva então só o `titulo` e a `nota` de cada uma, que é contra o que o nome escolhido se confere.
 *
 * Uso: npm run escolha -- <peça> --opcao="<titulo>" --por="<quem>, <AAAA-MM-DD>: <palavras>" [--ajuda] */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerArgumentos } from '../modelar/argumentos.mjs';
import { defeitoDoPor } from '../modelar/quem-decidiu.mjs';

const FIM = '.esboco.json';

/** Os esboços das referências que declaram uma escolha de forma, em ordem de nome: `[{ arquivo, esboco }]`. */
export function esbocosComEscolha(f) {
  const pasta = f.pastaDasReferencias;
  if (!pasta || !existsSync(pasta) || !statSync(pasta).isDirectory()) return [];
  return readdirSync(pasta).filter((n) => n.endsWith(FIM)).sort().flatMap((arquivo) => {
    let esboco;
    try { esboco = JSON.parse(readFileSync(join(pasta, arquivo), 'utf8')); } catch (erro) { throw new Error(`${relative(f.raiz, join(pasta, arquivo))}: recebido um texto que não é JSON (${erro.message.split('\n')[0]}); esperado um objeto JSON. Corrija o arquivo.`); }
    if (![undefined, true, false].includes(esboco?.emAberto)) throw new Error(`${relative(f.raiz, join(pasta, arquivo))}: "emAberto" recebeu ${JSON.stringify(esboco.emAberto)}; esperado true ou false.`);
    return esboco?.emAberto === true ? [{ arquivo, esboco }] : [];
  });
}

/* A escolha escrita à mão que não é uma opção, ou que não diz quem escolheu, não conta: o lugar continua este. A data futura só se recusa contra um relógio, que o comando tem. */
const SEM_RELOGIO = '9999-12-01T00:00:00.000Z';
const escolhida = (esboco) => titulos(esboco).includes(esboco.escolha?.opcao) && !defeitoDoPor(esboco.escolha.por, { agora: SEM_RELOGIO });

/** O primeiro esboço em aberto sem uma escolha que valha, ou null. */
export const escolhaEmAberto = (f) => esbocosComEscolha(f).find(({ esboco }) => !escolhida(esboco)) ?? null;

/** As linhas das escolhas: as que esperam a pessoa ou, com `feitas`, as que ela já fez. */
export const linhasDasEscolhas = (f, { feitas = false } = {}) => esbocosComEscolha(f).filter(({ esboco }) => escolhida(esboco) === feitas).map(({ arquivo, esboco }) => (feitas
  ? `escolha de forma, \`${arquivo}\`: ${esboco.escolha.opcao}${notaDe(esboco)}; ${esboco.escolha.por}`
  : `escolha de forma em aberto, \`${arquivo}\`: ${esboco.plano ?? 'o campo `plano` não diz o que está em disputa'}; opções: ${titulos(esboco).join(', ') || 'nenhuma ainda'}${esboco.escolha ? `; o campo "escolha" traz ${JSON.stringify(esboco.escolha)}, que não vale: falta uma das opções, ou quem escolheu` : ''}`));
const titulos = (esboco) => (esboco.opcoes ?? []).map((o) => o?.titulo).filter(Boolean);
const notaDe = (esboco) => { const nota = esboco.opcoes?.find((o) => o?.titulo === esboco.escolha.opcao)?.nota; return nota ? ` (${nota})` : ''; };

const AJUDA = `npm run escolha -- <peça> --opcao="<titulo>" --por="<quem>, <AAAA-MM-DD>: <palavras>"   (node tools/cerebro/escolha-de-forma.mjs)
Grava no .esboco.json em aberto a opção de forma que a pessoa escolheu, com as palavras dela, e diz o lugar seguinte.

  <peça>     o nome da pasta em procedural/pecas/
  --opcao    o titulo de uma das opções do esboço, como está escrito nele
  --por      quem escolheu, quando e com que palavras
  --ajuda    este texto

Recusa se não há esboço em aberto ou se a opção não está nele.`;

/** Grava a escolha. `agora` é o instante ISO de hoje, que a linha de comando dá. Devolve `{ arquivo, lugar }`, com o lugar seguinte. */
export async function gravarEscolha(peca, { opcao, por, agora, raiz }) {
  const { lerFatos, linhaDoLugar, lugarDosFatos } = await import('./lugar.mjs');
  const defeito = defeitoDoPor(por, { agora });
  if (defeito) throw new Error(`--por recebeu ${JSON.stringify(por)}: ${defeito}.`);
  const fatos = await lerFatos(peca, { raiz });
  if (!fatos.existe) throw new Error(`não há peça \`${peca}\` em procedural/pecas/.`);
  const aberto = escolhaEmAberto(fatos);
  if (!aberto) throw new Error(`${peca} não tem esboço com "emAberto": true e sem "escolha" nas referências. Se a pessoa mudou de ideia sobre uma escolha gravada, apague o campo "escolha" do esboço e rode de novo com as palavras novas. Para saber onde a peça está: npm run lugar -- ${peca}.\n${linhaDoLugar(lugarDosFatos(fatos))}`);
  const opcoes = titulos(aberto.esboco);
  if (opcoes.length < 2) throw new Error(`${aberto.arquivo} tem ${opcoes.length} opção(ões) com "titulo"; esperadas duas ou mais, as que a pessoa viu.`);
  if (!opcoes.includes(opcao)) throw new Error(`--opcao recebeu ${JSON.stringify(opcao)}; esperado um dos títulos de ${aberto.arquivo}: ${opcoes.map((t) => JSON.stringify(t)).join(', ')}.`);
  const caminho = join(fatos.pastaDasReferencias, aberto.arquivo);
  writeFileSync(caminho, `${JSON.stringify({ ...aberto.esboco, escolha: { opcao, por: por.trim() } }, null, 2)}\n`);
  return { arquivo: relative(raiz, caminho), lugar: lugarDosFatos(await lerFatos(peca, { raiz })) };
}

/** A linha de comando: devolve `{ codigo, texto }` sem sair do processo. */
export async function rodar(argv, { raiz = resolve(fileURLToPath(new URL('../..', import.meta.url))), agora = new Date().toISOString() } = {}) {
  try {
    const lido = lerArgumentos(argv, { opcoes: ['opcao', 'por'], bandeiras: ['ajuda'], posicional: { nome: 'a peça', obrigatorio: false } });
    if (lido.bandeira('ajuda')) return { codigo: 0, texto: AJUDA };
    if (!lido.posicional || lido.opcao('opcao') === null || lido.opcao('por') === null) return { codigo: 2, texto: `escolha: diga a peça, --opcao e --por.\n${AJUDA}` };
    const { arquivo, lugar } = await gravarEscolha(lido.posicional, { opcao: lido.opcao('opcao'), por: lido.opcao('por'), agora, raiz });
    const { linhaDoLugar } = await import('./lugar.mjs');
    return { codigo: 0, texto: `gravada em ${arquivo}: ${lido.opcao('opcao')}. Leve-a agora à \`forma\` da parte no PLANO.\n${linhaDoLugar(lugar)}` };
  } catch (erro) { return { codigo: 2, texto: `escolha: ${erro.message}` }; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  /* sem `await` no topo: `lugar.mjs` importa este módulo, e os dois esperariam um pelo outro */
  rodar(process.argv.slice(2)).then(({ codigo, texto }) => { (codigo === 0 ? console.log : console.error)(texto); process.exitCode = codigo; });
}
