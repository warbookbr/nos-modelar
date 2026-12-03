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
import { mkdirSync, readdirSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { deserialize, serialize } from 'node:v8';
import { redeEmContexto } from '../../procedural/nucleo/gaiola-captura.js';
import { chaveExata } from '../../procedural/nucleo/memoria-de-pura.js';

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
  const { assinaturaConfiavel } = await import('./entrada-de-medida.mjs');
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
    writeFileSync(parcial, bytes);
    renameSync(parcial, join(pasta, nome));
    /* cada receita e campo guardam só os passos do último estado: os outros desta receita saem */
    const indice = join(pasta, `${prefixoDaReceita}.indice`);
    let anterior = null;
    try { anterior = readFileSync(indice, 'utf8').trim(); } catch { anterior = null; }
    if (anterior && anterior !== nome && readdirSync(pasta).includes(anterior)) { try { unlinkSync(join(pasta, anterior)); } catch { /* outro processo pode tê-lo apagado */ } }
    writeFileSync(indice, nome);
  } catch { /* o disco é conveniência: sem ele, os passos ficam só na memória do processo */ }
}

const LIDA = Symbol('receita-lida');
const LIDAS = new WeakMap();
const GERADOS = ['PASSOS', 'CHAMADAS_COMPOSICOES'];

function textoDosParams(dono) {
  try { return JSON.stringify(dono.PARAMS ?? null) ?? 'undefined'; } catch { return null; }
}

function getterLidoUmaVez(gerar, campo, disco) {
  const porDono = new WeakMap();
  return function lerUmaVez() {
    if (!this || typeof this !== 'object' || redeEmContexto()) return gerar.call(this);
    const chave = textoDosParams(this);
    const guardado = porDono.get(this);
    if (chave !== null && guardado?.chave === chave) return guardado.valor;
    const nome = disco && chave !== null ? nomeDosPassos(disco.chaveDasFontes, campo, chave) : null;
    const doDisco = nome ? lerPassosDoDisco(nome, disco.pasta) : null;
    const valor = doDisco ? doDisco.valor : gerar.call(this);
    /* a assinatura conferida de novo antes de gravar: a fonte salva depois da importação não recebe os passos do módulo velho */
    const aindaVale = () => typeof assinaturaAgora === 'function' && assinaturaAgora(disco.chaveDaReceita)?.chave === disco.chaveDasFontes;
    if (nome && !doDisco && aindaVale()) gravarPassosNoDisco(nome, valor, disco.pasta, `passos-${createHash('sha256').update(`${disco.chaveDaReceita}\n${campo}`).digest('hex').slice(0, 16)}`);
    if (chave !== null) porDono.set(this, { chave, valor });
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
  const gerados = GERADOS.filter((campo) => typeof descritores[campo]?.get === 'function');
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
