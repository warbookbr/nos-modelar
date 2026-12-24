#!/usr/bin/env node
/* alinhamento.mjs — grava o aceite da pessoa ao alinhamento, ou a delegação dela, na seção "Aceite" do ALINHAMENTO.md.
 *
 * A linha sai no molde que `lerAceites` lê, com a data, as palavras e o nome de quem decidiu. Recusa enquanto falta algo que a pessoa teria
 * de ver antes de aceitar (a regra 2 do lugar), quando já há aceite, quando a peça sai de gerador e o aceite é o da forma, e quando o texto não diz quem, quando e com que palavras. Se as
 * palavras aprovam ou pedem mudança, quem julga é quem conduz: a ferramenta não lê o sentido delas. Com o aceite saem da receita os
 * comentários `A PREENCHER` do esqueleto.
 *
 * Uso: npm run alinhamento -- <peça> (--aceite | --delegacao) "<quem>, <AAAA-MM-DD>: <palavras>" [--ajuda] */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { IDS_DECLARAVEIS } from '../../src/autoria/categorias-de-objeto.js';
import { lerAceites } from '../modelar/aceites-e-envio.mjs';
import { lerArgumentos } from '../modelar/argumentos.mjs';
import { defeitoDoPor, FORMATO_DE_QUEM } from '../modelar/quem-decidiu.mjs';
import { lerFatos, linhaDoLugar, lugarDosFatos, REGRAS, REPO } from './lugar.mjs';

const AJUDA = `npm run alinhamento -- <peça> (--aceite | --delegacao) "<quem>, <AAAA-MM-DD>: <palavras>"   (node tools/cerebro/alinhamento.mjs)
Grava no ALINHAMENTO.md da peça o aceite da pessoa ao alinhamento, com as palavras dela, e diz o lugar seguinte.

  <peça>         o nome da pasta em procedural/pecas/
  --aceite       a pessoa aprovou o que está escrito; o pedido de mudança não se grava aqui
  --delegacao    a pessoa deixou a escolha com quem conduz
  --ajuda        este texto

Recusa se falta algo no PLANO ou no ALINHAMENTO.md, ou se já há aceite gravado.`;

/** O texto do ALINHAMENTO.md com a linha no fim da seção "Aceite", que nasce no fim do arquivo quando falta. */
export function comALinha(texto, linha) {
  const linhas = texto.trimEnd().split(/\r?\n/);
  const inicio = linhas.findIndex((l) => /^#+\s*aceite/i.test(l));
  if (inicio < 0) return `${[...linhas, '', '## Aceite', '', linha].join('\n')}\n`;
  const seguinte = linhas.findIndex((l, i) => i > inicio && /^#+\s/.test(l));
  const fim = seguinte < 0 ? linhas.length : seguinte;
  const secao = linhas.slice(inicio + 1, fim).join('\n').trim();
  return `${[...linhas.slice(0, inicio + 1), '', ...(secao ? [secao] : []), linha, ...(seguinte < 0 ? [] : ['', ...linhas.slice(fim)])].join('\n')}\n`;
}

/** A receita sem os comentários `A PREENCHER` do esqueleto, que depois do aceite mandam fazer o que já está feito. A que já tem rodada não se toca, porque o hash dela mudaria. */
export const semOQuePreencher = (texto) => texto.replace(/^[ \t]*\/\* A PREENCHER(?:(?!\*\/)[\s\S])*\*\/\n/gm, '');

/** Grava o aceite ou a delegação (`tipo`). `agora` é o instante ISO de hoje, que a linha de comando dá. Devolve o lugar seguinte. */
export async function gravarAceite(peca, { tipo, por, agora, raiz = REPO }) {
  const defeito = defeitoDoPor(por, { agora });
  if (defeito) throw new Error(`--${tipo} recebeu ${JSON.stringify(por)}: ${defeito}.`);
  const fatos = await lerFatos(peca, { raiz });
  if (fatos.alinhamento?.aceite) throw new Error(`o alinhamento de ${peca} já tem aceite gravado: ${fatos.alinhamento.aceite.texto}\n${linhaDoLugar(lugarDosFatos(fatos))}`);
  if (fatos.gerador) throw new Error(`a peça ${peca} sai do gerador ${fatos.gerador.id}, e o aceite dela é o da forma, com a pessoa vendo a imagem, em \`decidir\`.\n${linhaDoLugar(lugarDosFatos(fatos))}`);
  const incompleto = REGRAS[1](fatos);
  if (incompleto) throw new Error(`antes do aceite falta ${incompleto.falta}. A pessoa só aceita o que está escrito; npm run lugar -- ${peca} traz a ficha.\n${linhaDoLugar(lugarDosFatos(fatos))}`);
  /* sem a categoria a janela Abrir não acha o objeto, e o teste do acervo só a cobra no envio */
  if (fatos.montagem && !IDS_DECLARAVEIS.includes(fatos.montagem.categoria)) throw new Error(`antes do aceite falta "categoria" no montagem.json, com um de: ${IDS_DECLARAVEIS.join(', ')}.`);
  const [, quem, data, palavras] = /^\s*([^,]+),\s*(\d{4}-\d{2}-\d{2})\s*:\s*(.*?)\s*$/.exec(por);
  const semAspas = /^(["'])(.*)\1$/.exec(palavras)?.[2] ?? palavras;
  const linha = `- ${tipo === 'aceite' ? 'alinhamento: aceito pela' : 'delegação: pela'} pessoa em ${data}, "${semAspas}" (por: ${quem.trim()})`;
  const arquivo = join(fatos.pasta, 'ALINHAMENTO.md');
  const texto = comALinha(readFileSync(arquivo, 'utf8'), linha);
  if (lerAceites(texto).alinhamento?.origem !== 'registrado') throw new Error(`a linha ${linha} não se lê como aceite; nada foi gravado.`);
  writeFileSync(arquivo, texto);
  for (const u of fatos.unidades.filter((x) => !x.rodadas.length)) {
    const cru = readFileSync(u.receita, 'utf8');
    const limpo = semOQuePreencher(cru);
    if (limpo !== cru) writeFileSync(u.receita, limpo);
  }
  return { linha, lugar: lugarDosFatos(await lerFatos(peca, { raiz })) };
}

/** A linha de comando: devolve `{ codigo, texto }` sem sair do processo. */
export async function rodar(argv, { raiz = REPO, agora = new Date().toISOString() } = {}) {
  try {
    /* as palavras vêm com espaço no meio, e quem digita separa a opção do texto por espaço: aqui os dois jeitos valem */
    const juntos = [];
    for (let i = 0; i < argv.length; i += 1) {
      if (['--aceite', '--delegacao'].includes(argv[i]) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) { juntos.push(`${argv[i]}=${argv[i + 1]}`); i += 1; } else juntos.push(argv[i]);
    }
    const lido = lerArgumentos(juntos, { opcoes: ['aceite', 'delegacao'], bandeiras: ['ajuda'], posicional: { nome: 'a peça', obrigatorio: false } });
    if (lido.bandeira('ajuda')) return { codigo: 0, texto: AJUDA };
    if (!lido.posicional) return { codigo: 2, texto: `alinhamento: diga a peça.\n${AJUDA}` };
    const dados = ['aceite', 'delegacao'].filter((t) => lido.opcao(t) !== null);
    if (dados.length !== 1) throw new Error(`esperado --aceite ou --delegacao, um dos dois, com ${FORMATO_DE_QUEM}.`);
    if (!existsSync(join(raiz, 'procedural/pecas', lido.posicional))) throw new Error(`não há peça \`${lido.posicional}\` em procedural/pecas/.`);
    const { linha, lugar } = await gravarAceite(lido.posicional, { tipo: dados[0], por: lido.opcao(dados[0]), agora, raiz });
    return { codigo: 0, texto: `gravado em procedural/pecas/${lido.posicional}/ALINHAMENTO.md: ${linha}\n${linhaDoLugar(lugar)}` };
  } catch (erro) { return { codigo: 2, texto: `alinhamento: ${erro.message}` }; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { codigo, texto } = await rodar(process.argv.slice(2));
  (codigo === 0 ? console.log : console.error)(texto);
  process.exitCode = codigo;
}
