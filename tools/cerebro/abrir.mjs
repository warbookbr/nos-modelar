#!/usr/bin/env node
/* abrir.mjs — a porta única do Cérebro: o material que a ficha do lugar cita pelo nome em "O que existe e não veio".
 *
 * Cada nome aponta um arquivo do repositório, e a porta devolve o texto dele inteiro, sempre o mesmo, sem olhar peça nem etapa. Nome
 * que a tabela não tem é recusado, com a lista dos que existem.
 *
 * Uso: npm run abrir -- <nome> [--ajuda] */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerArgumentos } from '../modelar/argumentos.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));

/** Os nomes da porta e o arquivo de cada um. */
export const PORTA = Object.freeze({
  alinhar: 'docs/modelar/cerebro/etapas/alinhar.md',
  'exemplo-de-alinhamento': 'docs/modelar/usar/RODADA-DE-ALINHAMENTO-EXEMPLO.md',
  'familia-e-lataria': '.claude/skills/alinhar-modelagem/references/familia-e-lataria.md',
  'imagem-e-escala': '.claude/skills/alinhar-modelagem/references/imagem-e-escala.md',
  mapa: 'docs/modelar/cerebro/README.md',
  'opcoes-de-forma': '.claude/skills/esbocar-opcoes/SKILL.md',
  'pasta-e-plano': '.claude/skills/alinhar-modelagem/references/pasta-e-plano.md',
  'referencia-da-parte': '.claude/skills/criar-peca/references/referencia-e-rodadas.md',
});

const nomes = () => Object.keys(PORTA).join(', ');

/** O material de um nome: a linha que diz de onde veio e o texto inteiro. */
export function abrir(nome) {
  if (!Object.hasOwn(PORTA, nome)) throw new Error(`'${nome}' não é nome da porta; os que existem são ${nomes()}. Use npm run abrir -- <nome>.`);
  /* na ficha pedida pela porta as janelas não têm peça: quem as enche é o lugar */
  const texto = readFileSync(join(REPO, PORTA[nome]), 'utf8').replace(/\{\{[a-z-]+\}\}/g, 'Preenchido por `npm run lugar -- <peça>`.');
  return `${nome}, de ${PORTA[nome]}\n\n${texto.trimEnd()}`;
}

/** A linha de comando: devolve `{ codigo, texto }` sem sair do processo. */
export function rodar(argv) {
  const ajuda = `npm run abrir -- <nome>   (node tools/cerebro/abrir.mjs)
Devolve o material que a ficha do lugar cita em "O que existe e não veio".

  <nome>     um de: ${nomes()}
  --ajuda    este texto`;
  try {
    const lido = lerArgumentos(argv, { bandeiras: ['ajuda'], posicional: { nome: 'o nome', obrigatorio: false } });
    if (lido.bandeira('ajuda')) return { codigo: 0, texto: ajuda };
    if (!lido.posicional) return { codigo: 2, texto: `abrir: diga o nome.\n${ajuda}` };
    return { codigo: 0, texto: abrir(lido.posicional) };
  } catch (erro) { return { codigo: 2, texto: `abrir: ${erro.message}` }; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { codigo, texto } = rodar(process.argv.slice(2));
  (codigo === 0 ? console.log : console.error)(texto);
  process.exitCode = codigo;
}
