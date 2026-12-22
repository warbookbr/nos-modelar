#!/usr/bin/env node
/* folha-da-decisao.mjs — a imagem que a pessoa vê para decidir: a referência ao lado das vistas da peça, numa folha só.
 *
 * As vistas são as do pacote que o `vistas:critica` já gravou para a receita da última rodada, sem abrir a bancada de novo; a referência é a
 * de papel `principal` em `papeis.json` ou, sem ela, as imagens que o `PLANO` cita. A folha fica na pasta do pacote, que o git ignora, porque
 * pode levar foto de terceiro.
 *
 * Uso: npm run folha:decisao -- <peça> [--referencia=<imagem>] [--ajuda] */
import { avisoDoLugar } from './fora-do-lugar.mjs';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { lerArgumentos } from '../modelar/argumentos.mjs';
import { importarReceita, receitaDoModulo } from '../modelar/importar-receita.mjs';
import { lerRodadas } from '../modelar/leitura-das-rodadas.mjs';
import { papeisDasReferencias, pastaDasReferencias } from '../modelar/objeto.mjs';
import { resolverCaminhoReceita } from '../modelar/resolver-caminho-receita.mjs';
import { MANIFESTO_DO_PACOTE, pastaDaRodada, SAIDA_PADRAO } from '../modelar/vistas-de-superficie.mjs';
import { pacotesDaPeca } from '../modelar/vistas-para-critica.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
export const NOME_DA_FOLHA = 'folha-da-decisao.png';
const VISTAS = ['isometrica', 'frontal', 'direita', 'superior', 'traseira', 'esquerda'];
const IMAGEM = /\.(png|jpe?g|webp)$/i;
const CELULA = { largura: 560, altura: 420, rotulo: 34, margem: 12, colunas: 3 };

const AJUDA = `npm run folha:decisao -- <peça> [--referencia=<imagem>]   (node tools/cerebro/folha-da-decisao.mjs)
Monta numa imagem só a referência e as vistas da peça que a pessoa vai julgar, com as vistas do pacote da última rodada.

  <peça>         o nome da pasta em procedural/pecas/, ou <objeto>/<peça>
  --referencia   o caminho de uma imagem de fora do repositório, no lugar da referência da pasta
  --ajuda        este texto`;

/** O pacote da receita que a última rodada julgou, o mais novo deles: `{ pasta, imagens }`. O pacote de outra receita é recusado, porque a pessoa decidiria sobre outra forma. */
export function pacoteDaRodada(peca, rodada, { base = SAIDA_PADRAO } = {}) {
  const pastaDaPeca = pastaDaRodada(peca, base);
  for (const { pasta } of pacotesDaPeca(pastaDaPeca).reverse()) {
    const arquivo = join(pasta, MANIFESTO_DO_PACOTE);
    if (!existsSync(arquivo)) continue;
    const dado = JSON.parse(readFileSync(arquivo, 'utf8'));
    if (dado.receita === rodada.receita?.sha256) return { pasta, imagens: dado.imagens ?? [] };
  }
  throw new Error(`não há em ${relative(REPO, pastaDaPeca)}/ o pacote da receita da rodada ${rodada.numero}, a última; gere-o com \`npm run vistas:critica -- ${peca}\` e peça a folha de novo`);
}

/** As imagens de referência da peça: as de papel `principal` na pasta do objeto ou, sem nenhuma, as que o PLANO cita. A que não está no disco volta em `faltam`. */
export function referenciasDaFolha(receita, plano) {
  const pasta = dirname(receita);
  const doObjeto = basename(dirname(pasta)) === 'partes' ? dirname(dirname(pasta)) : pasta;
  const refs = pastaDasReferencias(doObjeto);
  const papeis = papeisDasReferencias(refs);
  const principais = Object.keys(papeis).filter((i) => papeis[i].papel === 'principal');
  const daPasta = principais.map((i) => ['png', 'jpg', 'jpeg', 'webp'].map((e) => join(refs, `${i}.${e}`)).find(existsSync) ?? join(refs, i));
  const citadas = (plano?.referencias ?? []).filter((r) => IMAGEM.test(r))
    .map((r) => [resolve(pasta, r), resolve(REPO, r)].find(existsSync) ?? resolve(pasta, r));
  const todas = daPasta.length ? daPasta : citadas;
  return { imagens: todas.filter((c) => IMAGEM.test(c) && existsSync(c)), faltam: todas.filter((c) => !IMAGEM.test(c) || !existsSync(c)) };
}

const escapar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rotulo = (texto) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${CELULA.largura}" height="${CELULA.rotulo}"><text x="4" y="24" font-family="DejaVu Sans, Arial, sans-serif" font-size="20" fill="#222">${escapar(texto)}</text></svg>`);

/** A folha em PNG: `itens` são `{ arquivo, texto }`, três por linha, cada imagem inteira na célula dela. */
export async function montarFolha(itens) {
  const { largura, altura, margem, colunas } = CELULA;
  const passo = [largura + margem, altura + CELULA.rotulo + margem];
  const camadas = (await Promise.all(itens.map(async ({ arquivo, texto }, i) => {
    const [x, y] = [margem + (i % colunas) * passo[0], margem + Math.floor(i / colunas) * passo[1]];
    const imagem = await sharp(arquivo).resize(largura, altura, { fit: 'contain', background: '#ffffff' }).flatten({ background: '#ffffff' }).png().toBuffer();
    return [{ input: rotulo(texto), left: x, top: y }, { input: imagem, left: x, top: y + CELULA.rotulo }];
  }))).flat();
  const cabe = [Math.min(itens.length, colunas), Math.ceil(itens.length / colunas)];
  return sharp({ create: { width: margem + cabe[0] * passo[0], height: margem + cabe[1] * passo[1], channels: 3, background: '#ffffff' } }).composite(camadas).png().toBuffer();
}

/** Monta e grava a folha da última rodada: `{ arquivo, rodada, referencias, faltam, vistas }`. */
export async function folhaDaDecisao(peca, { base = SAIDA_PADRAO, referencia = null } = {}) {
  const receita = resolverCaminhoReceita(peca);
  const rodada = lerRodadas(peca).at(-1);
  if (!rodada) throw new Error(`a peça \`${peca}\` não tem rodada, e a pessoa decide sobre uma; o lugar dela sai de \`npm run lugar -- ${peca.split('/')[0]}\``);
  const { pasta, imagens } = pacoteDaRodada(peca, rodada, { base });
  const conjunto = VISTAS.map((v) => imagens.find((i) => i.tipo === 'conjunto' && i.vista === v)).filter(Boolean);
  if (!conjunto.length) throw new Error(`o pacote ${relative(REPO, pasta)} não tem as vistas da peça inteira; gere-o de novo com \`npm run vistas:critica -- ${peca}\``);
  if (referencia && !(IMAGEM.test(referencia) && existsSync(referencia))) throw new Error(`--referencia recebeu '${referencia}'; esperado o caminho de uma imagem png, jpg ou webp que existe`);
  const { imagens: refs, faltam } = referencia ? { imagens: [referencia], faltam: [] } : referenciasDaFolha(receita, receitaDoModulo(await importarReceita(receita))?.PLANO);
  const itens = [...refs.map((arquivo) => ({ arquivo, texto: 'referência' })), ...conjunto.map(({ arquivo, vista }) => ({ arquivo: join(pasta, arquivo), texto: `peça, vista ${vista}` }))];
  const arquivo = join(pasta, NOME_DA_FOLHA);
  writeFileSync(arquivo, await montarFolha(itens));
  return { arquivo, rodada: rodada.numero, referencias: refs, faltam, vistas: conjunto.map((i) => i.vista) };
}

/** A linha de comando: devolve `{ codigo, texto }` sem sair do processo. */
export async function rodar(argv, opcoes = {}) {
  let aviso = '';
  try {
    const lido = lerArgumentos(argv, { opcoes: ['referencia'], bandeiras: ['ajuda'], posicional: { nome: 'a peça', obrigatorio: false } });
    if (lido.bandeira('ajuda')) return { codigo: 0, texto: AJUDA };
    if (!lido.posicional) return { codigo: 2, texto: `folha:decisao: diga a peça.\n${AJUDA}` };
    aviso = await avisoDoLugar(lido.posicional, { comando: 'a folha da decisão', lugares: ['decidir'] });
    const f = await folhaDaDecisao(lido.posicional, { ...opcoes, referencia: lido.opcao('referencia') });
    return { codigo: 0, texto: [...(aviso ? [aviso.trimEnd()] : []), `folha da rodada ${f.rodada}: ${f.arquivo}`,
      `traz ${f.referencias.length ? `${f.referencias.length} referência(s) e ` : ''}as vistas ${f.vistas.join(', ')}`,
      ...(f.referencias.length ? [] : ['sem referência: a pasta não tem imagem; se a pessoa mandou uma, passe-a em --referencia=<caminho>']),
      ...f.faltam.map((c) => `a referência ${relative(REPO, c)} não está nesta máquina; passe-a em --referencia=<caminho>`)].join('\n') };
  } catch (erro) { return { codigo: 1, texto: `${aviso}folha:decisao: ${erro.message}` }; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { codigo, texto } = await rodar(process.argv.slice(2));
  (codigo === 0 ? console.log : console.error)(texto);
  process.exitCode = codigo;
}
