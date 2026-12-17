#!/usr/bin/env node
/* roteiros.mjs — os invariantes e os roteiros de leitura por intenção, como dado.
 *
 * A fonte é `docs/modelar/roteiros/roteiros.json`. Dela saem a página gerada
 * `ROTEIROS.md` (o que cada intenção lê antes, o que abre só quando a condição
 * aparece, a skill, os comandos e o que se confere no fim) e dois blocos do
 * `CLAUDE.md`, entre marcadores: as regras (os invariantes) e a linha de cada
 * roteiro. O `CLAUDE.md` entra no contexto sozinho, sem custar leitura, por isso
 * é o lugar dos invariantes. O gate `leitura:obrigatoria` usa as funções daqui
 * para conferir que todo arquivo e todo comando citado existe, que cada roteiro
 * cabe no orçamento e que as páginas estão em dia com o JSON.
 *
 *   npm run roteiros:gerar   regrava o ROTEIROS.md e os blocos do CLAUDE.md
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { semCamposDoIndice } from './instrucoes-curtas.mjs';

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const PASTA = 'docs/modelar/roteiros';
export const CAMINHO_JSON = `${PASTA}/roteiros.json`;
export const CAMINHO_ROTEIROS = `${PASTA}/ROTEIROS.md`;
export const CAMINHO_CLAUDE = 'CLAUDE.md';

/* As seções em que o `CLAUDE.md` agrupa os invariantes, na ordem em que aparecem, e o título de cada uma. */
export const SECOES_DOS_INVARIANTES = { regras: 'Regras', qualidade: 'Coordenação e qualidade' };

/* Os marcadores que delimitam, no `CLAUDE.md`, o que o gerador regrava. */
export const MARCADORES = {
  roteiros: ['<!-- roteiros:inicio -->', '<!-- roteiros:fim -->'],
  invariantes: ['<!-- invariantes:inicio -->', '<!-- invariantes:fim -->'],
};

/* A frase do `quando` é uma linha de índice: passa disso, vira parágrafo e o índice deixa de ser lido de relance. */
export const TETO_DA_FRASE = 140;

const AVISO_GERADO = '<!-- Gerado de roteiros.json por `npm run roteiros:gerar`. Não edite à mão. -->';

export function carregarRoteiros(raiz = RAIZ) {
  return JSON.parse(readFileSync(join(raiz, CAMINHO_JSON), 'utf8'));
}

function scriptsDoPacote(raiz) {
  return JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8')).scripts ?? {};
}

/* Um comando citado existe quando é `npm run <script>` de um script do package.json, ou `node <arquivo>` de um arquivo do
   repositório. O resto da linha (argumentos, marcadores como <arquivo>) não se confere. */
function problemaDoComando(comando, scripts, raiz) {
  const npm = /^npm run ([^\s]+)/.exec(comando);
  if (npm) return scripts[npm[1]] ? null : `o script "${npm[1]}" não existe no package.json`;
  const node = /^node ([^\s]+)/.exec(comando);
  if (node) return existsSync(join(raiz, node[1])) ? null : `o arquivo ${node[1]} não existe`;
  return 'o comando precisa começar por "npm run" ou "node"';
}

const textoCheio = (v) => typeof v === 'string' && v.trim() !== '';

/* A âncora de um título, como o GitHub a escreve: minúsculas, sem pontuação, espaço vira hífen, acento fica. */
export function ancoraDe(titulo) {
  return titulo.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
}

/* Um item de leitura é um arquivo inteiro ou uma seção dele, `arquivo#âncora`. */
export function partesDaLeitura(item) {
  const i = item.indexOf('#');
  return i < 0 ? { arquivo: item, ancora: null } : { arquivo: item.slice(0, i), ancora: item.slice(i + 1) };
}

/* A seção de um documento pela âncora do título: do título até o próximo título do mesmo nível ou acima, fora de bloco de
   código. Devolve o texto, ou null quando a âncora não existe. */
export function secaoPorAncora(texto, ancora) {
  const linhas = texto.split('\n');
  let nivel = 0; let inicio = -1; let cerca = false;
  for (let i = 0; i < linhas.length; i++) {
    if (/^```/.test(linhas[i])) cerca = !cerca;
    const m = !cerca && /^(#{1,6}) (.+)$/.exec(linhas[i]);
    if (!m) continue;
    if (inicio >= 0 && m[1].length <= nivel) return linhas.slice(inicio, i).join('\n').trimEnd();
    if (inicio < 0 && ancoraDe(m[2]) === ancora) { inicio = i; nivel = m[1].length; }
  }
  return inicio < 0 ? null : linhas.slice(inicio).join('\n').trimEnd();
}

/* O texto que um item de leitura entrega: o arquivo inteiro ou só a seção. null quando o arquivo ou a âncora não existem. */
export function textoDaLeitura(item, raiz = RAIZ) {
  const { arquivo, ancora } = partesDaLeitura(item);
  const caminho = join(raiz, arquivo);
  if (!existsSync(caminho)) return null;
  const texto = readFileSync(caminho, 'utf8');
  return ancora === null ? texto : secaoPorAncora(texto, ancora);
}

/* Os filhos diretos de um nó da árvore: os roteiros e os grupos um nível abaixo do prefixo, na ordem do JSON. Cada filho é
   { id, roteiro } (folha) ou { id, grupo: true }. */
export function filhosDoNo(roteiros, prefixo) {
  const base = prefixo ? `${prefixo}/` : '';
  const filhos = [];
  for (const r of roteiros) {
    if (!r.id.startsWith(base)) continue;
    const resto = r.id.slice(base.length).split('/');
    const id = base + resto[0];
    if (filhos.some((f) => f.id === id)) continue;
    filhos.push(resto.length === 1 ? { id, roteiro: r } : { id, grupo: true });
  }
  return filhos;
}

/* As skills que o roteiro manda aplicar e a lista `ler` não traz: a do campo `skill` e cada uma que o `passo` nomeia depois da
   palavra "skill" (`pela skill alinhar-modelagem`). Quem segue o roteiro lê o `SKILL.md` delas antes da primeira ação, e por
   isso elas somam na leitura. Até 2026-11-26 só a lista `ler` somava, e a peça nova media 16.487 bytes para 26.494 lidos. */
const NOME_DE_SKILL_NO_PASSO = /\bskill\s+`?([a-z][a-z0-9]*(?:-[a-z0-9]+)+)/g;
export const caminhoDaSkill = (nome) => `.claude/skills/${nome}/SKILL.md`;
export function skillsDoPasso(roteiro) {
  const nomes = [];
  if (textoCheio(roteiro?.skill)) nomes.push(roteiro.skill);
  for (const m of String(roteiro?.passo ?? '').matchAll(NOME_DE_SKILL_NO_PASSO)) if (!nomes.includes(m[1])) nomes.push(m[1]);
  return nomes;
}
export function skillsSomadas(roteiro) {
  const lidos = new Set((roteiro?.ler ?? []).map((item) => partesDaLeitura(item).arquivo));
  return skillsDoPasso(roteiro).map(caminhoDaSkill).filter((caminho) => !lidos.has(caminho));
}

/* Os documentos de uso que um nó precisa entregar: cada `.md` de `docs/modelar/usar/`, menos o README. */
const PASTA_USAR = 'docs/modelar/usar';

/* As listas que o `comecar` gera na hora para uma folha, do acervo e dos registros, nunca escritas à mão. */
export const LISTAS = ['familias', 'pecas', 'operacoes'];

/* Os problemas do JSON, um por linha, cada um dizendo o que corrigir. Lista vazia quando está tudo certo. */
export function validarRoteiros(dados, raiz = RAIZ) {
  const problemas = [];
  const scripts = scriptsDoPacote(raiz);
  if (dados?.versao !== 1) problemas.push(`${CAMINHO_JSON}: "versao" deve ser 1.`);

  const idsInv = new Set();
  const existe = (relativo) => existsSync(join(raiz, relativo));
  for (const [i, inv] of (dados?.invariantes ?? []).entries()) {
    const onde = `invariante ${inv?.id ?? `#${i + 1}`}`;
    if (!textoCheio(inv?.id)) problemas.push(`${onde}: falta o "id".`);
    else if (idsInv.has(inv.id)) problemas.push(`${onde}: "id" repetido.`);
    else idsInv.add(inv.id);
    if (!textoCheio(inv?.texto)) problemas.push(`${onde}: falta o "texto".`);
    if (!Object.hasOwn(SECOES_DOS_INVARIANTES, inv?.secao)) {
      problemas.push(`${onde}: "secao" deve ser uma de ${Object.keys(SECOES_DOS_INVARIANTES).join(', ')} (recebido ${JSON.stringify(inv?.secao)}).`);
    }
    if (inv?.gate !== null && !(typeof inv?.gate === 'string' && scripts[inv.gate])) {
      problemas.push(`${onde}: "gate" deve ser null ou um script do package.json (recebido ${JSON.stringify(inv?.gate)}).`);
    }
    if (inv?.gate === 'test') {
      if (!textoCheio(inv?.teste) || !existe(inv.teste)) problemas.push(`${onde}: o gate "test" precisa de "teste", o arquivo do teste do vitest que confere a regra (recebido ${JSON.stringify(inv?.teste)}).`);
    } else if (inv?.teste !== undefined) {
      problemas.push(`${onde}: "teste" só vale com o gate "test".`);
    }
  }
  if (idsInv.size === 0) problemas.push(`${CAMINHO_JSON}: a lista "invariantes" está vazia.`);

  const ids = new Set();
  for (const [i, r] of (dados?.roteiros ?? []).entries()) {
    const onde = `roteiro ${r?.id ?? `#${i + 1}`}`;
    if (!textoCheio(r?.id)) problemas.push(`${onde}: falta o "id".`);
    else if (ids.has(r.id)) problemas.push(`${onde}: "id" repetido.`);
    else ids.add(r.id);
    for (const campo of ['intencao', 'titulo', 'quando', 'passo', 'conferido']) {
      if (!textoCheio(r?.[campo])) problemas.push(`${onde}: falta "${campo}".`);
    }
    if (textoCheio(r?.quando) && r.quando.length > TETO_DA_FRASE) {
      problemas.push(`${onde}: o "quando" tem ${r.quando.length} caracteres, e a frase do índice cabe em ${TETO_DA_FRASE}.`);
    }
    const ler = Array.isArray(r?.ler) ? r.ler : [];
    if (ler.length === 0) problemas.push(`${onde}: a lista "ler" está vazia.`);
    if (!ler.includes(CAMINHO_CLAUDE)) problemas.push(`${onde}: "ler" precisa incluir ${CAMINHO_CLAUDE}, que traz os invariantes e toda intenção lê.`);
    for (const item of ler) {
      const { arquivo, ancora } = partesDaLeitura(item);
      if (!existe(arquivo)) problemas.push(`${onde}: ${arquivo} não existe (corrija o caminho em "ler" ou tire a linha).`);
      else if (ancora !== null && textoDaLeitura(item, raiz) === null) problemas.push(`${onde}: ${arquivo} não tem a seção #${ancora} (confira o título, ou tire a âncora para ler o arquivo inteiro).`);
    }
    for (const item of r?.sobDemanda ?? []) {
      if (!textoCheio(item?.arquivo) || !existe(item.arquivo)) problemas.push(`${onde}: ${item?.arquivo} de "sobDemanda" não existe.`);
      if (!textoCheio(item?.quando)) problemas.push(`${onde}: ${item?.arquivo} de "sobDemanda" não diz "quando" abrir.`);
      if (ler.includes(item?.arquivo)) problemas.push(`${onde}: ${item.arquivo} está em "ler" e em "sobDemanda".`);
      else if (textoCheio(item?.arquivo) && item.arquivo.includes('#') && textoDaLeitura(item.arquivo, raiz) === null) problemas.push(`${onde}: ${item.arquivo} de "sobDemanda" aponta seção que não existe.`);
    }
    if (r?.skill !== null && !(textoCheio(r?.skill) && existe(`.claude/skills/${r.skill}/SKILL.md`))) {
      problemas.push(`${onde}: a skill ${JSON.stringify(r?.skill)} não existe em .claude/skills/.`);
    }
    for (const nome of skillsDoPasso(r).filter((n) => n !== r?.skill)) {
      if (!existe(caminhoDaSkill(nome))) problemas.push(`${onde}: o "passo" manda aplicar a skill "${nome}", que não existe em .claude/skills/ (corrija o nome no passo; a skill do passo soma na leitura).`);
    }
    for (const comando of r?.comandos ?? []) {
      const p = problemaDoComando(comando, scripts, raiz);
      if (p) problemas.push(`${onde}: o comando "${comando}" não serve: ${p}.`);
    }
    if (r?.lista !== undefined && !LISTAS.includes(r.lista)) problemas.push(`${onde}: "lista" deve ser uma de ${LISTAS.join(', ')} (recebido ${JSON.stringify(r.lista)}).`);
    if (!Number.isInteger(r?.orcamentoBytes) || r.orcamentoBytes <= 0) problemas.push(`${onde}: "orcamentoBytes" deve ser um inteiro positivo.`);
    const base = r?.linhaDeBase;
    if (!(Number.isInteger(base?.bytes) && base.bytes > 0 && /^\d{4}-\d{2}-\d{2}$/.test(base?.data ?? ''))) {
      problemas.push(`${onde}: "linhaDeBase" deve ser { "bytes": inteiro, "data": "AAAA-MM-DD" }.`);
    }
  }
  if (ids.size === 0) problemas.push(`${CAMINHO_JSON}: a lista "roteiros" está vazia.`);

  /* A árvore: todo grupo com mais de um filho pergunta qual escolher, e toda pergunta é de um grupo que existe. */
  const roteiros = (dados?.roteiros ?? []).filter((r) => textoCheio(r?.id));
  const perguntas = dados?.perguntas ?? {};
  const grupos = new Set();
  for (const r of roteiros) { const p = r.id.split('/'); for (let k = 1; k < p.length; k++) grupos.add(p.slice(0, k).join('/')); }
  for (const g of grupos) {
    if (ids.has(g)) problemas.push(`roteiro ${g}: é folha e grupo ao mesmo tempo; dê outro nome à folha.`);
    if (filhosDoNo(roteiros, g).length > 1 && !textoCheio(perguntas[g])) problemas.push(`grupo ${g}: falta a pergunta em "perguntas", que diz como escolher entre os ${filhosDoNo(roteiros, g).length} ramos.`);
  }
  for (const g of Object.keys(perguntas)) if (!grupos.has(g)) problemas.push(`pergunta "${g}": não há grupo com esse nome.`);

  /* Cobertura: todo documento de uso é entregue por algum nó, inteiro ou por seção, em "ler" ou em "sobDemanda". */
  const pastaUsar = join(raiz, PASTA_USAR);
  if (existsSync(pastaUsar)) {
    const entregues = new Set(roteiros.flatMap((r) => [...(r.ler ?? []), ...(r.sobDemanda ?? []).map((x) => x?.arquivo ?? '')]).map((x) => partesDaLeitura(x).arquivo));
    for (const nome of readdirSync(pastaUsar).filter((n) => n.endsWith('.md') && n !== 'README.md').sort()) {
      const relativo = `${PASTA_USAR}/${nome}`;
      if (!entregues.has(relativo)) problemas.push(`${relativo}: nenhum nó da árvore o entrega; ponha-o em "ler" ou "sobDemanda" do roteiro em que ele serve.`);
    }
  }
  return problemas;
}

/* O tamanho de cada arquivo de "ler" e de cada skill que o roteiro manda aplicar sem listar em "ler", e o total, em bytes.
   Arquivo que não existe conta 0 (a validação já o aponta). A skill somada vem marcada com `skillDoPasso`. */
export function medirRoteiro(roteiro, raiz = RAIZ) {
  const medir = (relativo, mais = {}) => {
    const texto = textoDaLeitura(relativo, raiz);
    return { relativo, bytes: texto === null ? 0 : Buffer.byteLength(semCamposDoIndice(texto)), ...mais };
  };
  const arquivos = [...roteiro.ler.map((relativo) => medir(relativo)), ...skillsSomadas(roteiro).map((relativo) => medir(relativo, { skillDoPasso: true }))];
  return { arquivos, total: arquivos.reduce((soma, a) => soma + a.bytes, 0), condicional: custoCondicional(roteiro, raiz) };
}

/* Os arquivos de apoio das skills que o roteiro aplica (os `.md` da pasta da skill além do `SKILL.md`), cada um aberto só na
   situação que o corpo aponta. Entram como custo condicional à parte e não somam no orçamento. */
export function custoCondicional(roteiro, raiz = RAIZ) {
  const arquivos = [];
  const varrer = (pasta) => {
    if (!existsSync(join(raiz, pasta))) return;
    for (const n of readdirSync(join(raiz, pasta), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
      const rel = `${pasta}/${n.name}`;
      if (n.isDirectory()) varrer(rel);
      else if (n.name.endsWith('.md') && n.name !== 'SKILL.md') arquivos.push({ relativo: rel, bytes: Buffer.byteLength(readFileSync(join(raiz, rel))) });
    }
  };
  for (const nome of skillsDoPasso(roteiro)) varrer(dirname(caminhoDaSkill(nome)));
  return { arquivos, total: arquivos.reduce((soma, a) => soma + a.bytes, 0) };
}

const milhar = (n) => n.toLocaleString('pt-BR');
const codigo = (s) => `\`${s}\``;

/* O texto do invariante e, quando há gate, a frase que diz qual o confere. Um teste do vitest é conferido pelo gate `test`, e a
   frase cita o arquivo dele. */
function textoDoInvariante(inv) {
  if (!inv.gate) return inv.texto;
  if (inv.gate === 'test') return `${inv.texto} O teste ${codigo(inv.teste)}, do gate ${codigo('test')}, confere.`;
  return `${inv.texto} O gate ${codigo(inv.gate)} confere.`;
}

/* Quebra o texto em linhas de até `largura` colunas sem partir um trecho entre crases, para o `docs:citacoes` e o leitor
   verem cada comando inteiro numa linha. A primeira linha leva `marca`, as outras o recuo. */
function quebrar(texto, marca, largura = 80) {
  const palavras = texto.match(/(?:`[^`]*`|\S)+/g) ?? [];
  const linhas = [];
  let atual = '';
  for (const p of palavras) {
    if (atual !== '' && marca.length + atual.length + 1 + p.length > largura) { linhas.push(atual); atual = p; }
    else atual = atual === '' ? p : `${atual} ${p}`;
  }
  linhas.push(atual);
  return linhas.map((l, i) => (i === 0 ? marca : ' '.repeat(marca.length)) + l);
}

/* O bloco de regras do `CLAUDE.md`: uma seção por grupo de invariantes, com um item por invariante sem gate. O `CLAUDE.md` é
   o contrato mínimo, lido em todo contexto, e guarda só o que nenhuma ferramenta confere; a regra com gate chega como recusa
   do gate no momento do erro e fica listada no `ROTEIROS.md`. */
export function gerarBlocoInvariantes(dados) {
  const partes = [];
  for (const [chave, titulo] of Object.entries(SECOES_DOS_INVARIANTES)) {
    const itens = dados.invariantes.filter((inv) => inv.secao === chave && !inv.gate);
    if (itens.length === 0) continue;
    if (partes.length > 0) partes.push('');
    partes.push(`## ${titulo}`, '', ...itens.flatMap((inv) => quebrar(textoDoInvariante(inv), '- ')));
  }
  return partes.join('\n');
}

/* A lista do `CLAUDE.md`: o primeiro nível da árvore, cada folha com a frase dela e cada grupo com a pergunta que o
   `comecar` faz nele. */
export function gerarBlocoRoteiros(dados) {
  return filhosDoNo(dados.roteiros, '').map((f) => `- ${codigo(f.id)}: ${f.roteiro ? f.roteiro.quando : dados.perguntas?.[f.id] ?? ''}`).join('\n');
}

/* Troca o que está entre os marcadores de `nome` por `bloco`. Devolve null quando os marcadores faltam ou estão fora de ordem. */
function trocarEntreMarcadores(texto, nome, bloco) {
  const [inicio, fim] = MARCADORES[nome];
  const i = texto.indexOf(inicio);
  const f = texto.indexOf(fim);
  if (i < 0 || f < i) return null;
  return `${texto.slice(0, i + inicio.length)}\n${bloco}\n${texto.slice(f)}`;
}

/* O `CLAUDE.md` com os dois blocos regravados do JSON. Devolve null quando um marcador falta. */
export function gerarClaude(textoAtual, dados) {
  const comRoteiros = trocarEntreMarcadores(textoAtual, 'roteiros', gerarBlocoRoteiros(dados));
  return comRoteiros === null ? null : trocarEntreMarcadores(comRoteiros, 'invariantes', gerarBlocoInvariantes(dados));
}

export function gerarRoteirosMd(dados, raiz = RAIZ) {
  const partes = [
    '# Roteiros de leitura por intenção',
    '',
    AVISO_GERADO,
    '',
    'Cada roteiro diz o que ler antes de começar, o que abrir só quando a condição aparecer, a',
    'skill, os comandos e o que se confere no fim, e `npm run comecar -- <roteiro>` (ou a ferramenta',
    'MCP `comecar`) devolve o mesmo com o passo seguinte lido do estado. Todo roteiro começa pelo',
    '`CLAUDE.md`, que traz as regras que nenhuma ferramenta confere e a lista destes roteiros. `npm run leitura:obrigatoria` imprime',
    'o tamanho da leitura de cada roteiro contra o orçamento e a linha de base, e o gate recusa o',
    'roteiro que passa de um ou do outro. A leitura soma a lista de cada roteiro e a skill que o passo seguinte manda aplicar. O `AGENTS.md` faz para outros agentes o papel do',
    '`CLAUDE.md` e não entra na soma.',
    '',
    '| roteiro | intenção | quando |',
    '| --- | --- | --- |',
    ...dados.roteiros.map((r) => `| ${codigo(r.id)} | ${r.intencao} | ${r.quando} |`),
  ];
  const perguntas = Object.entries(dados.perguntas ?? {});
  if (perguntas.length > 0) {
    partes.push('', '## Perguntas da árvore', '', 'Sem roteiro, ou com o nome de um grupo, o `comecar` faz a pergunta do grupo e lista os ramos:', '');
    for (const [g, p] of perguntas) partes.push(`- ${codigo(g)}: ${p}`);
  }
  const cobradas = dados.invariantes.filter((inv) => inv.gate);
  if (cobradas.length > 0) {
    partes.push('', '## Regras cobradas por gate', '', 'Valem em toda intenção e saem do `CLAUDE.md` porque o gate as recusa no momento do erro:', '');
    for (const inv of cobradas) partes.push(...quebrar(textoDoInvariante(inv), '- ', 100));
  }
  for (const r of dados.roteiros) {
    partes.push('', `## ${r.id}: ${r.titulo}`, '', r.quando, '');
    partes.push(`Ler antes de começar, num orçamento de ${milhar(r.orcamentoBytes)} bytes (linha de base de ${milhar(r.linhaDeBase.bytes)} bytes em ${r.linhaDeBase.data}):`, '');
    for (const relativo of r.ler) partes.push(`- ${codigo(relativo)}`);
    for (const relativo of skillsSomadas(r)) partes.push(`- ${codigo(relativo)}, a skill que o passo seguinte manda aplicar`);
    const cond = custoCondicional(r, raiz);
    if (cond.arquivos.length > 0) partes.push('', `Custo condicional à parte do orçamento: ${milhar(cond.total)} bytes em ${cond.arquivos.length} arquivos de apoio das skills, cada um aberto só na situação que o corpo da skill aponta.`);
    if (r.lista) partes.push('', `Lista gerada na hora: ${r.lista}.`);
    if ((r.sobDemanda ?? []).length > 0) {
      partes.push('', 'Abrir só quando a condição aparecer:', '');
      for (const item of r.sobDemanda) partes.push(`- ${codigo(item.arquivo)}, quando ${item.quando}.`);
    }
    partes.push('');
    if (r.skill) partes.push(`Skill: ${codigo(r.skill)}.`, '');
    if ((r.comandos ?? []).length > 0) partes.push(`Comandos: ${r.comandos.map(codigo).join(', ')}.`, '');
    partes.push(`Passo seguinte, sem estado lido: ${r.passo}`, '', `Conferido no fim: ${r.conferido}`);
  }
  return `${partes.join('\n')}\n`;
}

/* As páginas geradas que diferem do que está no disco: [{ relativo, esperado }]. `esperado` é null quando o `CLAUDE.md`
   perdeu um marcador, e aí não há o que regravar. */
export function paginasDesatualizadas(dados, raiz = RAIZ) {
  const lido = (relativo) => (existsSync(join(raiz, relativo)) ? readFileSync(join(raiz, relativo), 'utf8') : null);
  const claude = lido(CAMINHO_CLAUDE);
  return [
    { relativo: CAMINHO_ROTEIROS, esperado: gerarRoteirosMd(dados, raiz), atual: lido(CAMINHO_ROTEIROS) },
    { relativo: CAMINHO_CLAUDE, esperado: claude === null ? null : gerarClaude(claude, dados), atual: claude },
  ].filter(({ esperado, atual }) => esperado === null || atual !== esperado).map(({ relativo, esperado }) => ({ relativo, esperado }));
}

function executar() {
  const dados = carregarRoteiros();
  if (process.argv.includes('--gerar')) {
    const claude = gerarClaude(readFileSync(join(RAIZ, CAMINHO_CLAUDE), 'utf8'), dados);
    if (claude === null) {
      console.error(`${CAMINHO_CLAUDE} perdeu um marcador (${Object.values(MARCADORES).flat().join(', ')}): ponha de volta onde o bloco deve ficar.`);
      process.exitCode = 1;
      return;
    }
    writeFileSync(join(RAIZ, CAMINHO_CLAUDE), claude);
    writeFileSync(join(RAIZ, CAMINHO_ROTEIROS), gerarRoteirosMd(dados));
    console.log(`gravados ${CAMINHO_CLAUDE} (blocos entre marcadores) e ${CAMINHO_ROTEIROS}`);
    return;
  }
  console.error('uso: npm run roteiros:gerar (a conferência é o gate leitura:obrigatoria)');
  process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) executar();
