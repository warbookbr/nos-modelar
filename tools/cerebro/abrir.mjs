#!/usr/bin/env node
/* abrir.mjs — a porta única do Cérebro: o material que a ficha do lugar cita pelo nome em "O que existe e não veio".
 *
 * Cada nome aponta um arquivo do repositório, inteiro ou só as seções que servem ao lugar, e a porta devolve sempre o mesmo texto, sem olhar
 * peça nem etapa. O caminho citado no texto que também é nome da porta sai como o comando que o abre. Nome que a tabela não tem é recusado,
 * com a lista dos que existem.
 *
 * Uso: npm run abrir -- <nome> [--ajuda] */
import { readFileSync } from 'node:fs';
import { join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerArgumentos } from '../modelar/argumentos.mjs';
import { FOLHAS } from './tecnicas.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));

const GOTCHAS = 'docs/modelar/usar/GOTCHAS-POR-OPERACAO.md';
const QUANDO_SERVE = 'docs/modelar/cerebro/alinhar-quando-serve.md';
const LATARIA = 'docs/modelar/guias/modelar-carroceria.md';

/** Os nomes da porta: o arquivo de cada um ou, quando só parte dele serve, `{ arquivo, secoes }`. As folhas de técnica entram pelo nome delas. */
export const PORTA = Object.freeze({
  alinhar: 'docs/modelar/cerebro/etapas/alinhar.md',
  'ajuste-da-bancada': { arquivo: 'docs/modelar/usar/AJUSTE-DA-BANCADA.md', secoes: ['Ler o gesto antes de reescrever', 'Forma igual, topologia diferente', 'O que a rodada consegue absorver', '`ORIGENS`: de onde veio cada número'] },
  'armadilhas-do-loft': { arquivo: GOTCHAS, secoes: ['`loft` ou `inflate`: a escolha que nenhuma medida denuncia', 'Armadilhas de `loft`, medidas nas armas do acervo'] },
  'chapa-continua': { arquivo: LATARIA, secoes: ['Rede de curvas e retalhos'] },
  'chapa-por-estacoes': { arquivo: LATARIA, secoes: ['Gaiola por estações e colunas nomeadas'] },
  'comparar-com-a-referencia': '.claude/skills/criar-peca/references/comparar-com-a-referencia.md',
  'borda-do-contorno': '.claude/skills/contorno-da-imagem/references/borda.md',
  'campos-da-prancha': '.claude/skills/prancha-dos-contornos/references/desenhista.md',
  'cotas-da-chapa': { arquivo: LATARIA, secoes: ['Medidas nos pontos de cota', 'Espessura e seus limites'] },
  'cotas-da-prancha': '.claude/skills/prancha-dos-contornos/references/cotas.md',
  'encaixe-entre-pecas': 'docs/modelar/cerebro/encaixe-entre-pecas.md',
  'curso-das-juntas': { arquivo: 'docs/modelar/cerebro/encaixe-entre-pecas.md', secoes: ['O curso das juntas que se movem'] },
  esboco: '.claude/skills/esbocar-opcoes/references/esboco-2.md',
  'exemplo-de-alinhamento': 'docs/modelar/cerebro/exemplo-de-alinhamento.md',
  exportacao: 'docs/modelar/usar/EXPORTACAO.md',
  'familia-e-lataria': '.claude/skills/alinhar-modelagem/references/familia-e-lataria.md',
  'forma-declarada': '.claude/skills/contorno-da-imagem/references/forma-declarada.md',
  'gesto-e-receita': '.claude/skills/absorver-ajuste-da-bancada/references/gesto-e-receita.md',
  'imagem-e-escala': '.claude/skills/alinhar-modelagem/references/imagem-e-escala.md',
  'leitura-combinada': 'docs/modelar/usar/CONFERIR-CONTRA-REFERENCIA.md',
  'limite-do-laco': { arquivo: '.claude/skills/laco-de-modelagem/references/limite.md', secoes: ['O limite'] },
  mapa: 'docs/modelar/cerebro/README.md',
  'ondulacao-da-chapa': { arquivo: LATARIA, secoes: ['Ondulação da superfície'] },
  mecanismo: { arquivo: QUANDO_SERVE, secoes: ['O mecanismo'] },
  'opcoes-de-forma': '.claude/skills/esbocar-opcoes/SKILL.md',
  'pacote-e-referencia': '.claude/skills/laco-de-modelagem/pacote-e-referencia.md',
  'papel-das-imagens': '.claude/skills/contorno-da-imagem/references/varias-imagens.md',
  'pasta-e-plano': { arquivo: '.claude/skills/alinhar-modelagem/references/pasta-e-plano.md', secoes: ['As partes e a ordem de montagem', 'Medidas ligadas à TABELA'] },
  'prancha-por-medida': '.claude/skills/desenhar-prancha/SKILL.md',
  'referencia-da-parte': { arquivo: '.claude/skills/criar-peca/references/referencia-e-rodadas.md', secoes: ['Antes de modelar uma parte'] },
  'registro-da-rodada': '.claude/skills/laco-de-modelagem/references/registro.md',
  'sem-a-pessoa': { arquivo: QUANDO_SERVE, secoes: ['Sem a pessoa na rodada'] },
  'selecao-e-orientacao': '.claude/skills/criar-peca/references/selecao-e-orientacao.md',
  'sentido-das-operacoes': { arquivo: GOTCHAS, secoes: ['`lathe`, extrusão, `moveV`, `unir` e `loft`: cinco pontos que não dão erro'] },
  'vaos-da-chapa': { arquivo: LATARIA, secoes: ['Anéis em volta de um vão ou de um arco', 'Aba na borda do vão'] },
  'varias-pecas': { arquivo: QUANDO_SERVE, secoes: ['O objeto de várias peças'] },
  variantes: '.claude/skills/esbocar-opcoes/references/variantes.md',
  'ver-e-medir': '.claude/skills/criar-peca/references/ver-e-medir.md',
  'vincos-da-chapa': { arquivo: LATARIA, secoes: ['Vincos nomeados e raio de borda'] },
  'vidro-rente': { arquivo: 'docs/modelar/guias/modelar-pecas-low-poly.md', secoes: ['Carroceria low poly pela interseção das vistas'] },
  ...FOLHAS,
});

const nomes = () => Object.keys(PORTA).join(', ');
const arquivoDe = (nome) => PORTA[nome].arquivo ?? PORTA[nome];

function secoesDe(texto, nome) {
  const { arquivo, secoes } = PORTA[nome];
  if (!secoes) return texto;
  return secoes.map((titulo) => {
    const secao = texto.split(/^(?=## )/m).find((s) => s.startsWith(`## ${titulo}\n`));
    if (!secao) throw new Error(`${arquivo} não tem a seção "${titulo}", que '${nome}' entrega; acerte a tabela da porta.`);
    return secao.trimEnd();
  }).join('\n\n');
}

/* O caminho de um arquivo da porta, em ligação relativa ao texto ou entre crases a partir da raiz, vira o comando que o abre. */
function comComandosDaPorta(texto, arquivo) {
  const comando = (caminho) => { const nome = Object.keys(PORTA).find((n) => arquivoDe(n) === caminho); return nome ? `\`npm run abrir -- ${nome}\`` : null; };
  return texto
    .replace(/\[[^\]]*\]\(([^)#\s]+)[^)]*\)/g, (inteiro, alvo) => comando(posix.join(posix.dirname(arquivo), alvo)) ?? inteiro)
    .replace(/`([\w./-]+)`/g, (inteiro, alvo) => comando(alvo) ?? inteiro);
}

/** O material de um nome: a linha que diz de onde veio e o texto. */
export function abrir(nome) {
  if (!Object.hasOwn(PORTA, nome)) throw new Error(`'${nome}' não é nome da porta; os que existem são ${nomes()}. Use npm run abrir -- <nome>.`);
  const arquivo = arquivoDe(nome);
  /* o cabeçalho da skill é para o catálogo delas; e na ficha pedida pela porta as janelas não têm peça: quem as enche é o lugar */
  const texto = secoesDe(readFileSync(join(REPO, arquivo), 'utf8').replace(/^---\n[\s\S]*?\n---\n+/, ''), nome)
    .replaceAll('{{peca}}', '<peça>').replaceAll('{{foco}}', '<peça em foco>').replaceAll('{{instancia}}', '<instância>').replace(/\{\{[a-z-]+\}\}/g, 'Preenchido por `npm run lugar -- <peça>`.');
  return `${nome}, de ${arquivo}\n\n${comComandosDaPorta(texto, arquivo).trimEnd()}`;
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
