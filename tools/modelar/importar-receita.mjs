/* importar-receita.mjs — import dinâmico de receita SEM cache obsoleto.

   O loader ESM do Node guarda todo módulo já importado pela URL. Num processo
   de vida curta (as CLIs) isso é invisível: cada execução é um processo novo.
   No servidor MCP, que fica vivo entre chamadas, o cache faz `exportar_obj`,
   `descrever_peca` e `ativar_bancada` responderem com a versão da receita que
   existia na PRIMEIRA chamada — a receita muda no disco e a saída não muda.

   A correção é sufixar a URL com a assinatura do arquivo (mtime + tamanho):
   arquivo intocado mantém a mesma URL e reusa o cache; arquivo editado gera
   URL nova e força releitura. Determinístico e sem custo quando nada mudou. */
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { deserialize, serialize } from 'node:v8';
import { redeEmContexto } from '../../procedural/nucleo/gaiola-captura.js';
import { chaveExata } from '../../procedural/nucleo/memoria-de-pura.js';
import { comMemoriaDaGeracao } from '../../procedural/nucleo/memoria-da-geracao.js';
import { memoriaDaGeracaoEmPasta } from '../../procedural/nucleo/planejador/geracao-em-pasta.mjs';

/* A ASSINATURA DAS FONTES (vinda de `entrada-de-medida.mjs`, que a reexporta). Fica aqui, e não lá, porque `importarReceita` a tira
   antes e depois de importar, e `entrada-de-medida.mjs` puxa o executor, o esboço e a bancada (pngjs, playwright, vite): o gerador do
   dossiê, que roda na junção do CI sem `node_modules`, importa a receita por aqui. */
const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
/* `v8.serialize` troca de formato com a versão do motor, e o cache velho de outra versão não deve ser lido */
export const VERSAO_DO_CACHE = `1|${process.version}`;
const CODIGO = /\.(mjs|js|cjs|ts|json)$/;
const ESPECIFICADOR = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}\/[^'"\n]+)\1/g;

function arquivosDe(pasta, { recursivo, filtro }) {
  const saida = [];
  let itens = [];
  try { itens = readdirSync(pasta, { withFileTypes: true }); } catch { return saida; }
  for (const d of itens.sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const abs = join(pasta, d.name);
    if (d.isDirectory()) { if (recursivo && d.name !== 'node_modules') saida.push(...arquivosDe(abs, { recursivo, filtro })); } else if (filtro(d.name)) saida.push(abs);
  }
  return saida;
}

function resolverImportacao(de, especificador) {
  const base = resolve(dirname(de), especificador);
  for (const c of [base, `${base}.js`, `${base}.mjs`, `${base}.ts`, join(base, 'index.js'), join(base, 'index.mjs')]) {
    try { if (statSync(c).isFile()) return c; } catch { /* tenta o próximo */ }
  }
  return null;
}

/**
 * A assinatura do que define uma montagem: o conteúdo (sha256) do arquivo da entrada e de tudo o que ele importa, transitivamente, dentro do
 * repositório; do núcleo inteiro (`procedural/nucleo/`, sem os testes) e do que o resolvedor, o montador de esboço e o executor de receita importam;
 * dos arquivos de dados (json, csv, tsv, txt, obj) da pasta da entrada, que o módulo pode ler sem importar; do `package-lock.json`, que fixa
 * as versões das bibliotecas que o núcleo usa (a `manifold-3d` das booleanas e o `earcut` das tampas); do valor de cada variável de ambiente
 * que a entrada e o que ela importa dentro do repositório leem (`process.env.X`, ou `process.env['X']`; a variável não definida também entra),
 * porque o esboço que muda de forma por variável monta outra coisa com ela; mais a versão do cache e do Node.
 * Importação com expressão no lugar do texto não é seguida, e o arquivo lido por `readFileSync` fora da pasta da entrada também não:
 * quem usa isso desliga o cache com `--sem-cache`.
 * O conteúdo de cada arquivo é lido uma vez por processo enquanto a marca dele (a data e o tamanho) não muda, e `marcas` devolve a marca
 * de cada arquivo que entrou, para `assinaturaConfiavel` conferir se o processo já carregou uma versão diferente dele.
 * @returns {{ chave: string, arquivos: number, variaveis: string[], marcas: Map<string, string> }}
 */
const RAIZES_DA_MONTAGEM = ['tools/modelar/entrada-de-medida.mjs', 'tools/modelar/esboco-nucleo.mjs', 'tools/modelar/importar-receita.mjs', 'src/autoria/executar-receita.js'];
const ARQUIVO_DAS_VERSOES = join(RAIZ, 'package-lock.json');

/* as variáveis de ambiente que o texto lê: `process.env.X` e `process.env['X']` */
const VARIAVEL_DE_AMBIENTE = /\bprocess\.env(?:\.([A-Za-z_][A-Za-z0-9_]*)|\[\s*(['"])([A-Za-z_][A-Za-z0-9_]*)\2\s*\])/g;
export function variaveisDeAmbienteDoTexto(texto) {
  const nomes = new Set();
  for (const m of texto.matchAll(VARIAVEL_DE_AMBIENTE)) nomes.add(m[1] ?? m[3]);
  return nomes;
}

/* o conteúdo lido de cada arquivo, pela marca: `{ marca, sha, importa, variaveis }` */
const LIDOS = new Map();
function lerArquivo(f) {
  let st;
  try { st = statSync(f); } catch { return null; }
  if (!st.isFile()) return null;
  const marca = `${st.mtimeMs}-${st.size}`;
  const ja = LIDOS.get(f);
  if (ja?.marca === marca) return ja;
  const bytes = readFileSync(f);
  const codigo = /\.(mjs|js|cjs|ts)$/.test(f);
  const texto = codigo ? bytes.toString('utf8') : '';
  const lido = {
    marca,
    sha: createHash('sha256').update(bytes).digest('hex'),
    importa: codigo && f.startsWith(RAIZ) ? [...texto.matchAll(ESPECIFICADOR)].map((m) => resolverImportacao(f, m[2])).filter((r) => r?.startsWith(RAIZ)) : [],
    variaveis: codigo ? [...variaveisDeAmbienteDoTexto(texto)] : [],
  };
  LIDOS.set(f, lido);
  return lido;
}

export function assinaturaDaEntrada(abs, extras = RAIZES_DA_MONTAGEM, ambiente = process.env) {
  const vistos = new Map();
  const doEsboco = new Set();
  const seguir = (inicio, conjunto) => {
    const pilha = [...inicio];
    while (pilha.length) {
      const f = pilha.pop();
      if (conjunto.has(f)) continue;
      const lido = lerArquivo(f);
      if (!lido) continue;
      conjunto.add(f); vistos.set(f, lido);
      pilha.push(...lido.importa);
    }
  };
  /* o arquivo da entrada e o que ele importa, dentro do repositório: é onde o esboço lê as variáveis de ambiente que mudam a montagem */
  seguir([abs], doEsboco);
  seguir([...extras.map((e) => resolve(RAIZ, e)), ...arquivosDe(join(RAIZ, 'procedural/nucleo'), { recursivo: true, filtro: (n) => CODIGO.test(n) && !/\.test\.[a-z]+$/.test(n) }), ARQUIVO_DAS_VERSOES], new Set(vistos.keys()));
  const daEntrada = new Set(doEsboco);
  for (const f of arquivosDe(dirname(abs), { recursivo: false, filtro: (n) => /\.(csv|txt|tsv|obj|json)$/.test(n) })) { const lido = lerArquivo(f); if (lido) { vistos.set(f, lido); daEntrada.add(f); } }
  const variaveis = new Set();
  for (const f of doEsboco) if (f === abs || f.startsWith(RAIZ)) for (const nome of vistos.get(f)?.variaveis ?? []) variaveis.add(nome);
  const h = createHash('sha256').update(VERSAO_DO_CACHE);
  for (const f of [...vistos.keys()].sort()) h.update(`\n${relative(RAIZ, f)}\n${vistos.get(f).sha}`);
  /* o valor de cada variável lida (ou a falta dela): a cabine montada com HD_CABINE=so não é a montada sem ela */
  for (const nome of [...variaveis].sort()) h.update(`\nambiente ${nome}=${ambiente[nome] === undefined ? '\u0000indefinida' : JSON.stringify(String(ambiente[nome]))}`);
  return { chave: h.digest('hex').slice(0, 32), arquivos: vistos.size, variaveis: [...variaveis].sort(), marcas: new Map([...vistos].map(([f, l]) => [f, l.marca])), conteudos: new Map([...vistos].map(([f, l]) => [f, l.sha])), daEntrada };
}

/* O conteúdo de cada arquivo na primeira vez que este processo o assinou. O carregador de módulos do Node guarda o módulo importado pelo
   endereço, e um arquivo que a receita importa e que mudou depois não é lido de novo no mesmo processo (o servidor MCP, a captura que fica
   aberta): a assinatura do disco já não descreve o módulo carregado. */
const PRIMEIRA_MARCA = new Map();
/* O começo do processo. O núcleo, `src/autoria` e o que a ferramenta importa no topo carregam antes da primeira assinatura, e o arquivo
   deles salvo nesse intervalo seria registrado como a primeira marca, com o código velho já carregado (revisão da fatia 5, B1). O arquivo
   do executor na assinatura (o núcleo, as raízes e o que elas importam) com data depois do começo do processo não é confiável, qualquer
   que seja a primeira marca. Os da entrada (a receita, o que ela importa e os dados da pasta) são conferidos pela importação, que tira a
   assinatura antes e depois de importar, e pela primeira marca. */
const COMECO_DO_PROCESSO_MS = performance.timeOrigin;
const dataDaMarca = (marca) => Number.parseFloat(String(marca).split('-')[0]);

/**
 * A assinatura da entrada, ou null quando ela pode não descrever o que este processo carregou: algum arquivo dela, além do da própria
 * entrada (que muda o endereço da importação e é conferida pela importação), sendo do executor, foi gravado depois do começo do processo, ou tem hoje outra
 * marca que a da primeira vez que o processo o assinou. Registra a marca dos que ainda não tinha visto. Limite conhecido: o arquivo
 * regravado com a mesma data e o mesmo tamanho (a data preservada de propósito) passa por igual.
 */
export function assinaturaConfiavel(abs, extras = RAIZES_DA_MONTAGEM, ambiente = process.env) {
  let sig;
  try { sig = assinaturaDaEntrada(abs, extras, ambiente); } catch { return null; }
  let confiavel = true;
  for (const [f, marca] of sig.marcas) {
    /* a primeira versão é a do conteúdo: o arquivo regravado igual continua a versão que o processo carregou */
    const conteudo = sig.conteudos.get(f);
    const primeira = PRIMEIRA_MARCA.get(f);
    if (primeira === undefined) PRIMEIRA_MARCA.set(f, conteudo);
    if (f === abs) continue;
    if (primeira !== undefined && primeira !== conteudo) confiavel = false;
    /* o código do executor (o núcleo, as raízes e o que elas importam) carrega com a ferramenta; o da entrada, na importação conferida */
    if (!sig.daEntrada.has(f) && dataDaMarca(marca) > COMECO_DO_PROCESSO_MS) confiavel = false;
  }
  return confiavel ? sig : null;
}

export function assinaturaDoArquivo(caminhoAbsoluto) {
  const { mtimeMs, size } = statSync(caminhoAbsoluto);
  return `${Math.trunc(mtimeMs)}-${size}`;
}

/** O endereço com que `importarReceita` importa o arquivo: o mesmo arquivo intocado dá o mesmo módulo no processo inteiro. */
export function urlDaReceita(caminhoAbsoluto) {
  const url = pathToFileURL(caminhoAbsoluto);
  url.searchParams.set('v', assinaturaDoArquivo(caminhoAbsoluto));
  return url.href;
}

/* A ASSINATURA DAS FONTES TIRADA NA IMPORTAÇÃO (revisão da fatia 5 do plano do laço mais rápido). Os passos e a execução guardados em
   disco ficam sob a assinatura do conteúdo das fontes, e ela era tirada depois de importar: a receita salva enquanto a ferramenta rodava
   deixava o resultado do módulo velho sob a chave do conteúdo novo, e o processo seguinte o servia. Agora a assinatura é tirada antes e
   depois da importação (`assinaturaConfiavel`, que também recusa o processo que já carregou outra versão de um arquivo dela), vale só
   quando as duas são iguais, e fica presa ao módulo e aos objetos que ele exporta (`assinaturaDaReceita`). Quem grava em disco usa esta, e
   confere de novo antes de gravar. A mesma URL importada de novo devolve o mesmo módulo, com a assinatura da primeira importação. */
const ASSINATURA_DO_ENDERECO = new Map();
/* `assinaturaConfiavel`, guardada na primeira importação, para a gravação dos passos conferir a assinatura de novo sem esperar */
let assinaturaAgora = null;
const ASSINATURA_DO_OBJETO = new WeakMap();

function prenderAssinatura(modulo, chave) {
  const prender = (o) => { if (o && (typeof o === 'object' || typeof o === 'function') && !ASSINATURA_DO_OBJETO.has(o)) ASSINATURA_DO_OBJETO.set(o, chave); };
  prender(modulo);
  for (const valor of Object.values(modulo ?? {})) prender(valor);
}

export async function importarReceita(caminhoAbsoluto) {
  const url = urlDaReceita(caminhoAbsoluto);
  if (ASSINATURA_DO_ENDERECO.has(url)) return import(url);
  assinaturaAgora = assinaturaConfiavel;
  const antes = assinaturaConfiavel(caminhoAbsoluto);
  const modulo = await import(url);
  if (!ASSINATURA_DO_ENDERECO.has(url)) {
    const depois = assinaturaConfiavel(caminhoAbsoluto);
    const chave = antes && depois && antes.chave === depois.chave && urlDaReceita(caminhoAbsoluto) === url ? antes.chave : null;
    ASSINATURA_DO_ENDERECO.set(url, chave);
    prenderAssinatura(modulo, chave);
  }
  return modulo;
}

/**
 * A assinatura das fontes com que a receita (ou o módulo, ou a cópia lida dela) foi importada por `importarReceita`: o texto, `null` quando
 * as fontes mudaram durante a importação ou o processo carregou outra versão de uma delas, e `undefined` quando o objeto não veio de lá
 * (a receita importada direto, a cópia com outros parâmetros).
 */
export function assinaturaDaReceita(objeto) {
  return objeto && (typeof objeto === 'object' || typeof objeto === 'function') ? ASSINATURA_DO_OBJETO.get(objeto) : undefined;
}

export default importarReceita;

/* OS PASSOS LIDOS UMA VEZ POR PROCESSO, ONDE A LEITURA REPETIDA FOI MEDIDA. A receita do acervo escreve `get PASSOS() { return
   gerarPassos(this.PARAMS); }`, para os passos seguirem a tabela de quem copia a receita com outros parâmetros, e cada leitura gera os
   passos de novo: na lataria do carro com 331 passos, de 12 a 22 s por leitura. A guarda do acervo lia onze vezes por peça (a própria
   guarda cinco, o `descrever` quatro e a execução duas) e a abertura da bancada cinco (análise do custo das rodadas do carro, 2026-11-30).

   `receitaLida(receita)` devolve uma cópia da receita em que `PASSOS` e `CHAMADAS_COMPOSICOES` continuam getters, mas guardam o valor
   da última leitura de cada objeto enquanto o texto de `PARAMS` dele não muda: a cópia com outra tabela (`receitaComParams`, que copia os
   descritores) gera os passos dela, e a tabela mudada no lugar também. A mesma receita devolve a mesma cópia no processo inteiro, com
   o resto igual ao original, na mesma ordem, e o mesmo texto JSON. Só quem pede a leitura única a recebe: a guarda do acervo e a
   abertura da bancada chamam `receitaLida`, e daí em diante `receitaDoModulo` devolve a cópia lida daquela receita, que é como o
   `descrever` chamado pela guarda a recebe. As outras ferramentas, que releem os passos de propósito (os vincos e o alisamento), recebem
   a receita do módulo.

   A CHAVE É SÓ O TEXTO DE `PARAMS`, e o que mais o getter lê fica de fora dela. O estado da rede em `procedural/nucleo/gaiola-captura.js`
   (a captura das gaiolas, a fixação das divisões e as alterações de teste dos vincos) é conferido: enquanto ele vale (`redeEmContexto()`),
   o getter gera os passos de novo e não guarda nada, e a captura registra a gaiola. Limite conhecido, sem conserto aqui: a receita que
   lê variável de ambiente (o carro inteiro lê `process.env.CARRO_SEM_FECHAR`), outra receita ou uma tabela de módulo fora de
   `this.PARAMS` sai com o valor da primeira leitura se isso mudar no mesmo processo. */
/* OS PASSOS GERADOS GUARDADOS EM DISCO, ENTRE PROCESSOS (plano do laço mais rápido, fatia 5). Cada comando é um processo novo e gerava
   os passos de novo, de 12 a 22 s na lataria pesada do carro, mesmo com a execução lida do cache. Quem passa `chaveDasFontes: true`
   (a assinatura do conteúdo do arquivo da receita, do que ele importa e das variáveis de ambiente que ele lê, tirada por `importarReceita`
   antes e depois de importar, e conferida de novo antes de gravar) ganha os passos guardados em `tmp/cache-de-medida/`, sob a chave das fontes, do campo e do texto exato de
   `PARAMS`. O valor só é gravado quando volta do disco com a mesma serialização exata (`chaveExata`, a da chave do prefixo: o zero
   negativo, o NaN, o indefinido e o buraco distintos); passo que não é dado simples não é gravado. Fora do contexto da rede, como o
   guardado em memória. */
const PASTA_DOS_PASSOS = join(resolve(dirname(fileURLToPath(import.meta.url)), '../..'), 'tmp', 'cache-de-medida');
const VERSAO_DOS_PASSOS = `passos-1|${process.version}`;
const nomeDosPassos = (chaveDasFontes, campo, texto) => `passos-${createHash('sha256').update(`${VERSAO_DOS_PASSOS}\n${chaveDasFontes}\n${campo}\n${texto}`).digest('hex').slice(0, 32)}.v8`;
function lerPassosDoDisco(nome, pasta) {
  try { const v = deserialize(readFileSync(join(pasta, nome))); return v?.versao === VERSAO_DOS_PASSOS ? { valor: v.valor } : null; } catch { return null; }
}
function gravarPassosNoDisco(nome, valor, pasta, prefixoDaReceita) {
  try {
    const bytes = serialize({ versao: VERSAO_DOS_PASSOS, valor });
    const texto = chaveExata(valor);
    if (texto === null || texto === undefined || chaveExata(deserialize(bytes).valor) !== texto) return;
    mkdirSync(pasta, { recursive: true });
    const parcial = join(pasta, `${nome}.${process.pid}.parcial`);
    try { writeFileSync(parcial, bytes); renameSync(parcial, join(pasta, nome)); } catch (erro) { rmSync(parcial, { force: true }); throw erro; }
    /* cada receita e campo guardam só os passos do último estado: os outros desta receita saem */
    const indice = join(pasta, `${prefixoDaReceita}.indice`);
    let anterior = null;
    try { anterior = readFileSync(indice, 'utf8').trim(); } catch { anterior = null; }
    if (anterior && anterior !== nome && readdirSync(pasta).includes(anterior)) { try { unlinkSync(join(pasta, anterior)); } catch { /* outro processo pode tê-lo apagado */ } }
    writeFileSync(indice, nome);
  } catch { /* o disco é conveniência: sem ele, os passos ficam só na memória do processo */ }
}

/* o prefixo do índice de uma receita e um campo: o índice guarda o nome do arquivo com os passos do último estado */
const prefixoDosCampos = (chaveDaReceita) => `passos-${createHash('sha256').update(`${chaveDaReceita}\ncampos`).digest('hex').slice(0, 16)}`;
const prefixoDosPassos = (chaveDaReceita, campo) => `passos-${createHash('sha256').update(`${chaveDaReceita}\n${campo}`).digest('hex').slice(0, 16)}`;

/**
 * Apaga os passos que `receitaLida` guardou em disco para a receita `arquivo` (o mesmo caminho passado a ela), de cada campo gerado, e
 * devolve quantos arquivos saíram. Quem usa: a guarda de tempo, que mede a guarda do acervo e a abertura da bancada gerando os passos
 * uma vez, como sem o disco, para o orçamento medir a geração e o teto de uma leitura pegar a leitura repetida.
 */
export function esquecerPassosEmDisco(arquivo, { pasta = PASTA_DOS_PASSOS } = {}) {
  let apagados = 0;
  /* a lista `.campos` de antes (a anotação por getter, sem trava, que a revisão tirou) sai junto */
  try { unlinkSync(join(pasta, `${prefixoDosCampos(arquivo)}.campos`)); } catch { /* sem lista */ }
  for (const campo of GUARDADOS) {
    const indice = join(pasta, `${prefixoDosPassos(arquivo, campo)}.indice`);
    let nome = null;
    try { nome = readFileSync(indice, 'utf8').trim(); } catch { continue; }
    for (const f of [nome && join(pasta, nome), indice]) { if (f) try { unlinkSync(f); apagados += 1; } catch { /* já saiu */ } }
  }
  return apagados;
}

const LIDA = Symbol('receita-lida');
const LIDAS = new WeakMap();
/* O `TOPO` ENTRA COMO OS PASSOS (plano da reconstrução rápida, decisão de 2026-12-04): o getter da lataria pesada do carro deriva a
   chapa de novo a cada leitura, e a primeira leitura com os passos vindos do disco levava 8,4 s na ativação da bancada. Como os passos,
   ele é guardado pelo texto de `PARAMS` e, com a assinatura das fontes, em disco; o `TOPO` que não é dado simples não vai ao disco. */
const GERADOS = ['PASSOS', 'CHAMADAS_COMPOSICOES', 'TOPO'];
/* OS GETTERS GUARDADOS SÃO UMA LISTA DECLARADA (revisão da captura depois do `descrever`): a guarda vale pelo texto de `PARAMS`, e o
   getter que lê outra coisa (`this.PLANO`, uma variável do módulo) seria servido velho. Entram os gerados e os dois que a impressão da
   receita lê e que derivam só de `PARAMS`: `vaos` e `PONTOS`. Fora dos gerados, cada leitura recebe uma cópia (`structuredClone`), para
   que quem muda o valor (um `PONTOS.push`) não o mude para a leitura seguinte; o valor que não se copia não é guardado. A lista fixa
   também dispensa a anotação dos campos em disco. */
const GUARDADOS = [...GERADOS, 'vaos', 'PONTOS'];
const copiar = (valor) => { try { return { valor: structuredClone(valor) }; } catch { return null; } };

function textoDosParams(dono) {
  try { return JSON.stringify(dono.PARAMS ?? null) ?? 'undefined'; } catch { return null; }
}

function getterLidoUmaVez(gerar, campo, disco) {
  const porDono = new WeakMap();
  return function lerUmaVez() {
    if (!this || typeof this !== 'object' || redeEmContexto()) return gerar.call(this);
    const chave = textoDosParams(this);
    const guardado = porDono.get(this);
    const copia = !GERADOS.includes(campo);
    if (chave !== null && guardado?.chave === chave) return copia ? structuredClone(guardado.valor) : guardado.valor;
    const nome = disco && chave !== null ? nomeDosPassos(disco.chaveDasFontes, campo, chave) : null;
    const doDisco = nome ? lerPassosDoDisco(nome, disco.pasta) : null;
    /* A GERAÇÃO COM A MEMÓRIA DA GERAÇÃO (plano da reconstrução rápida, a superfície como dado): com os passos guardados em disco, as
       ajudantes caras do núcleo que a geração chama com entrada só de dados (a rede da chapa) saem de `tmp/cache-da-geracao/` */
    const valor = doDisco ? doDisco.valor : disco ? comMemoriaDaGeracao(memoriaDaGeracaoEmPasta(), () => gerar.call(this)) : gerar.call(this);
    /* a assinatura conferida de novo antes de gravar: a fonte salva depois da importação não recebe os passos do módulo velho */
    const aindaVale = () => typeof assinaturaAgora === 'function' && assinaturaAgora(disco.chaveDaReceita)?.chave === disco.chaveDasFontes;
    if (nome && !doDisco && aindaVale()) gravarPassosNoDisco(nome, valor, disco.pasta, prefixoDosPassos(disco.chaveDaReceita, campo));
    if (!copia) { if (chave !== null) porDono.set(this, { chave, valor }); return valor; }
    const guardavel = copiar(valor);
    if (chave !== null && guardavel) porDono.set(this, { chave, valor: guardavel.valor });
    return valor;
  };
}

/**
 * A cópia da receita com os passos lidos uma vez por processo (ver acima). `chaveDasFontes: true` (a assinatura das fontes tirada na
 * importação por `importarReceita`) e
 * `arquivo` (o caminho dela, que separa o que cada receita guarda) ligam também os passos guardados em disco entre processos; só a
 * primeira chamada de uma receita no processo decide, porque a cópia é a mesma dali em diante.
 */
export function receitaLida(receita, { chaveDasFontes = undefined, arquivo = null, pasta = PASTA_DOS_PASSOS } = {}) {
  if (!receita || typeof receita !== 'object' || Array.isArray(receita) || receita[LIDA]) return receita;
  const ja = LIDAS.get(receita);
  if (ja) return ja;
  const descritores = Object.getOwnPropertyDescriptors(receita);
  /* OS GETTERS DA LISTA DECLARADA, E NÃO SÓ OS PASSOS (plano da reconstrução rápida, a captura depois do `descrever`): a impressão da receita
     (`impressaoDaReceita`, o JSON dela) lê cada getter, e o `vaos` da lataria pesada do carro derivava a chapa inteira de novo na ativação
     da bancada (4,8 s de 9,4). Cada getter é lido uma vez por tabela de PARAMS e, com a assinatura das fontes, guardado em disco, com a
     memória da geração aberta enquanto ele gera; o valor que não é dado simples fica só na memória do processo. */
  const gerados = Object.keys(descritores).filter((campo) => GUARDADOS.includes(campo) && typeof descritores[campo]?.get === 'function');
  if (!gerados.length) return receita;
  /* `chaveDasFontes: true` pede a assinatura tirada na importação, a única aceita: uma assinatura tirada por quem chama, depois de
     importar, pode ser a do conteúdo novo com o módulo velho */
  const chave = chaveDasFontes === true ? assinaturaDaReceita(receita) : null;
  const disco = typeof chave === 'string' && chave && typeof arquivo === 'string' && arquivo ? { chaveDasFontes: chave, chaveDaReceita: arquivo, pasta } : null;
  for (const campo of gerados) descritores[campo] = { ...descritores[campo], get: getterLidoUmaVez(descritores[campo].get, campo, disco) };
  const lida = Object.create(Object.getPrototypeOf(receita), descritores);
  Object.defineProperty(lida, LIDA, { value: true });
  if (Object.isFrozen(receita)) Object.freeze(lida);
  LIDAS.set(receita, lida);
  if (ASSINATURA_DO_OBJETO.has(receita)) ASSINATURA_DO_OBJETO.set(lida, ASSINATURA_DO_OBJETO.get(receita));
  return lida;
}

/**
 * A receita dentro de um módulo importado; a cópia lida (`receitaLida`) só quando alguém do processo já a pediu para esta receita.
 *
 * A mesma expressão estava copiada em `descrever-peca.mjs` e
 * `conferir-juntas.mjs`, e uma terceira variante menor vive em
 * `conferir-malha.mjs` — que aceita só `PASSOS`. Regra de identidade repetida
 * envelhece em lugares diferentes; esta é a versão que as duas primeiras já
 * usavam, agora num lugar só. A de `conferir-malha.mjs` fica como está: ampliá-la
 * mudaria o que aquele gate aceita, e isso é decisão do dono do gate. A busca
 * entre as exportações só roda sem `default`, porque ela lê `PASSOS` de cada uma.
 */
export function receitaDoModulo(modulo) {
  const receita = modulo?.default ?? Object.values(modulo ?? {}).find(
    (v) => v && typeof v === 'object'
      && (Array.isArray(v.PASSOS) || Array.isArray(v.CHAMADAS_COMPOSICOES)),
  ) ?? modulo;
  return (receita && typeof receita === 'object' && LIDAS.get(receita)) || receita;
}
