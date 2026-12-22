/* mudanca-so-de-porta.mjs — a mudança de um objeto que só mexe nas portas, provada pela execução das receitas antes e depois do envio.
 *
 * POR QUE ELE EXISTE. Em 2026-12-04 a correção de 6 portas de receita (plano da reconstrução rápida) não mudou malha nenhuma, e mesmo assim
 * `rodadas:check` cobrou rodada de modelagem de 13 partes (as 11 da instalação solar, que nunca tiveram rodada, entraram só porque o objeto
 * mudou) e `dossie:check` cobrou o `DOSSIE.md` de 4 objetos. A pessoa decidiu que a correção só de porta não leva rodada nem dossiê. Os dois
 * gates perguntam aqui, objeto a objeto, se a mudança do envio é só de porta, e deixam de cobrar o objeto que é.
 *
 * A REGRA. A mudança do objeto é só de porta quando:
 *   1. todo arquivo que o envio mudou no objeto é fonte de alguma receita dele (o `receita.js`, a pasta `receita/`, o módulo comum e o que
 *      eles importam dentro do objeto, pela `impressaoDasFontes` das rodadas, na base ou agora), ou o registro das etapas
 *      (`montagem.etapas.json`) mudado só pela refixação de uma etapa (regra 4), ou o `montagem.conferencia.json` que a segue; a montagem, o alinhamento, as referências, as rodadas e
 *      qualquer outro arquivo fazem a mudança não ser só de porta;
 *   2. as receitas do objeto são as mesmas na base e agora (nenhuma entrou nem saiu);
 *   3. cada receita cujas fontes o envio mudou, executada na versão da base e na de agora, tem a mesma impressão do neutro sem os campos
 *      `portas` e `facesDasPortas` (`hashDaImpressao` do portão `npm run reconstruir -- --acervo`, com `sem`), e os mesmos dados fora de
 *      `PASSOS`: cada campo da receita (o `PLANO`, os `contatos`, o `meta`, o `TOPO`, os `ALIASES` e os outros, com os getters lidos) e
 *      cada dado que o módulo exporta, serializados em ordem fixa (`dadosDaReceita`). Ficam fora só o `PASSOS` e o `PARAMS` (a `TABELA`),
 *      que são a entrada da execução: o que eles mudam chega à forma, e a impressão do neutro o confere. Malha, partes, materiais e
 *      qualquer outro campo do neutro entram na comparação. A receita que falha em qualquer dos lados torna a mudança não só de porta.
 *      Até 2026-12-04 só a impressão do neutro era comparada, e a mudança nos critérios de reprovação, nos contatos, na descrição, no
 *      texto do TOPO ou nos ALIASES passava por só de porta;
 *   4. o registro das etapas, quando o envio o mudou, só ganhou eventos no fim (os da base ficam iguais, na ordem), e cada evento novo é
 *      a reabertura de uma etapa aceita ou o aceite que vem logo depois da reabertura dela com a mesma impressão do aceite anterior
 *      (forma, parâmetros, juntas, as portas citadas e as anteriores) fora a pose e a interface das portas citadas, e os mesmos defeitos
 *      aceitos (`refixacaoSoDePorta`). Como a montagem e as formas não mudaram, a pose e a interface só mudam pela porta, e a guarda das
 *      etapas confere o aceite novo contra a medida de agora. Até 2026-12-04 o registro era isento por inteiro, e um aceite forjado passava.
 *      O registro mudado sem receita alguma no envio não é só de porta: nenhuma execução prova a porta mudada (até 2026-12-17 saía isento
 *      com 0 receitas executadas).
 * A prova é a execução, e não declaração: nenhum arquivo diz que a mudança é de porta.
 *
 * A BASE. A versão da base do objeto (a base comum com a main, a mesma de `arquivosMudadosNoEnvio`) é tirada com `git archive` para uma
 * cópia em `tmp/mudanca-so-de-porta/` dentro da raiz, com o resto do repositório ligado por atalho (symlink): os imports relativos da
 * receita de antes chegam ao núcleo e ao `src/` de agora. As duas versões rodam com o mesmo código fora do objeto, e a comparação isola
 * o que o envio mudou no objeto; a mudança do núcleo é do portão do acervo. Por isso as duas execuções dividem o cache por prefixo
 * (`tmp/cache-por-prefixo/`, o mesmo do `descrever`): a de agora recomeça do último ponto da de antes com o mesmo prefixo de passos, e o
 * segundo gate da bateria recomeça do fim. A impressão de cada lado fica guardada pela assinatura das fontes em
 * `tmp/mudanca-so-de-porta/impressoes/`, e o segundo gate, ou a bateria seguinte sem mudança nas fontes, a lê sem executar. A cópia é a
 * de todos os objetos que o envio mudou, e não só a dos pedidos, para os dois gates, que pedem objetos diferentes, acharem o mesmo
 * caminho e as mesmas impressões guardadas.
 *
 * O CUSTO. Os dois gates pedem aqui só os objetos que cobrariam sem a isenção (`rodadas:check`, os que têm parte sem rodada; `dossie:check`,
 * os que ficariam sem dossiê), e o envio que registra a rodada de cada parte mudada não executa receita nenhuma. A pergunta inteira roda
 * com uma trava em `tmp/mudanca-so-de-porta/.trava`: os dois gates frios da bateria local, em paralelo, executavam as mesmas receitas ao
 * mesmo tempo; com ela o segundo espera o primeiro e lê as impressões que ele guardou. Só quem tem a trava apaga as cópias de outras bases.
 *
 * Os dois gates importam este módulo só quando há objeto mudado, por import dinâmico: ele puxa o executor e o núcleo (com `manifold-3d`), e o
 * gerador do dossiê roda na junção do CI sem `node_modules` (`tools/ci/geradores-sem-pacote.test.mjs`). */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { hostname } from 'node:os';
import { join, relative, sep } from 'node:path';
import { setTimeout as esperar } from 'node:timers/promises';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { arquivosMudadosNoEnvio } from './aceites-e-envio.mjs';
import { assinaturaConfiavel, importarReceita, receitaDoModulo } from './importar-receita.mjs';
import { hashDaImpressao } from './reconstruir.mjs';
import { impressaoDasFontes } from './rodada-de-modelagem.mjs';

export const CAMPOS_DAS_PORTAS = Object.freeze(['portas', 'facesDasPortas']);
/* o registro das etapas: a mudança nele só vale pela refixação de etapa (regra 4, `refixacaoSoDePorta`) */
export const REGISTRO_DAS_ETAPAS = 'montagem.etapas.json';
/* a conferência que `etapas --auditar --gravar` escreve depois da refixação: só impressões e a auditoria, que a guarda das etapas mede de novo */
export const CONFERENCIA_DA_MONTAGEM = 'montagem.conferencia.json';
/* os campos da receita que são a entrada da execução, e cujo efeito a impressão do neutro confere */
export const FORA_DOS_DADOS = Object.freeze(['PASSOS', 'PARAMS']);
const PECAS = 'procedural/pecas';
/* a versão do que se guarda: muda quando a regra da impressão (os campos de fora, o hash, os dados) muda */
const VERSAO_DA_IMPRESSAO = `2|${CAMPOS_DAS_PORTAS.join(',')}|${FORA_DOS_DADOS.join(',')}`;

/* a conta fica no processo, e não no módulo: o gate importa este módulo por import dinâmico, e o executor de testes pode carregá-lo duas vezes */
const CONTA = Symbol.for('modelar.mudanca-so-de-porta.execucoes');
/** Quantas receitas este processo executou para a pergunta (sem contar as impressões guardadas): para medir o custo dos gates. */
export const execucoesFeitas = () => globalThis[CONTA] ?? 0;

/* A serialização em ordem fixa: as chaves em ordem, Map e Set pelas entradas, a função pelo texto dela, o número especial pelo nome. */
function canonico(valor, pilha = []) {
  if (valor === undefined) return 'undefined';
  if (typeof valor === 'function') return `ƒ${JSON.stringify(String(valor))}`;
  if (typeof valor === 'number') return Number.isFinite(valor) ? JSON.stringify(Object.is(valor, -0) ? 0 : valor) : String(valor);
  if (typeof valor === 'bigint') return `${valor}n`;
  if (valor === null || typeof valor !== 'object') return JSON.stringify(valor);
  if (pilha.includes(valor)) return '[ciclo]';
  const dentro = [...pilha, valor];
  if (Array.isArray(valor) || ArrayBuffer.isView(valor)) return `[${Array.from(valor, (v) => canonico(v, dentro)).join(',')}]`;
  if (valor instanceof Map) return `Map[${[...valor].map(([k, v]) => `${canonico(k, dentro)}:${canonico(v, dentro)}`).sort().join(',')}]`;
  if (valor instanceof Set) return `Set[${[...valor].map((v) => canonico(v, dentro)).sort().join(',')}]`;
  return `{${Object.keys(valor).sort().map((k) => `${JSON.stringify(k)}:${canonico(valor[k], dentro)}`).join(',')}}`;
}
const sha = (texto) => createHash('sha256').update(texto).digest('hex');

/**
 * Os dados de uma receita fora de `PASSOS` e `PARAMS`, como `{ campo: hash }`: cada campo da receita (os getters lidos) e cada dado (o que não
 * é função) que o módulo exporta, fora a `TABELA`, que é o `PARAMS`. As funções exportadas são código, e o que elas fazem chega aos passos.
 */
export function dadosDaReceita(modulo, receita = receitaDoModulo(modulo)) {
  const dados = {};
  for (const campo of Object.getOwnPropertyNames(receita ?? {}).sort()) {
    if (FORA_DOS_DADOS.includes(campo)) continue;
    let valor;
    try { valor = receita[campo]; } catch (erro) { valor = `erro ao ler: ${String(erro?.message ?? erro).split('\n')[0]}`; }
    dados[campo] = sha(canonico(valor));
  }
  for (const nome of Object.keys(modulo ?? {}).sort()) {
    const valor = modulo[nome];
    if (nome === 'default' || nome === 'TABELA' || valor === receita || valor === receita?.PARAMS || typeof valor === 'function') continue;
    dados[`export ${nome}`] = sha(canonico(valor));
  }
  return dados;
}

/** As receitas de um objeto, relativas à pasta dele, em ordem: `receita.js` e `partes/<parte>/receita.js`. */
export function receitasDoObjeto(pastaDoObjeto) {
  const saida = [];
  if (existsSync(join(pastaDoObjeto, 'receita.js'))) saida.push('receita.js');
  const partes = join(pastaDoObjeto, 'partes');
  if (existsSync(partes)) for (const p of readdirSync(partes).sort()) if (existsSync(join(partes, p, 'receita.js'))) saida.push(`partes/${p}/receita.js`);
  return saida;
}

/**
 * A impressão sem as portas de uma receita executada: `{ impressao, guardada }` ou `{ erro }`. `memoria` é a do cache por prefixo, ou nula.
 * Com `pastaGuardada`, a impressão fica guardada pela assinatura das fontes (`assinaturaConfiavel`: a receita, o que ela importa, o núcleo
 * inteiro, o `package-lock.json` e a versão do Node), e a execução seguinte com o mesmo conteúdo a lê em vez de executar: é a impressão de
 * uma execução daquele mesmo conteúdo, como a execução guardada do `descrever`. A assinatura não confiável (a fonte mudou durante o
 * processo) não lê nem grava.
 */
async function impressaoSemPortas(abs, memoria, pastaGuardada) {
  try {
    const assinatura = pastaGuardada ? assinaturaConfiavel(abs)?.chave : null;
    const guardada = assinatura ? join(pastaGuardada, `impressao-${sha(`${VERSAO_DA_IMPRESSAO}\n${assinatura}`).slice(0, 32)}.json`) : null;
    if (guardada && existsSync(guardada)) {
      try { const lida = JSON.parse(readFileSync(guardada, 'utf8')); if (typeof lida.impressao === 'string' && lida.dados) return { ...lida, guardada: true }; } catch { /* refaz */ }
    }
    const modulo = await importarReceita(abs);
    const receita = receitaDoModulo(modulo);
    const dados = dadosDaReceita(modulo, receita);
    globalThis[CONTA] = execucoesFeitas() + 1;
    const { neutro } = executarReceita(receita, memoria ? { memoria } : {});
    const impressao = hashDaImpressao(neutro, { sem: CAMPOS_DAS_PORTAS });
    if (guardada && assinaturaConfiavel(abs)?.chave === assinatura) {
      try { mkdirSync(pastaGuardada, { recursive: true }); writeFileSync(`${guardada}.${process.pid}`, `${JSON.stringify({ impressao, dados })}\n`); renameSync(`${guardada}.${process.pid}`, guardada); } catch { /* guardar é conveniência */ }
    }
    return { impressao, dados, guardada: false };
  } catch (erro) { return { erro: String(erro?.message ?? erro).split('\n')[0].slice(0, 160) }; }
}

/**
 * Se a mudança do registro das etapas é só a refixação de etapa pela porta (regra 4): null quando é, ou o motivo de não ser. `antes` e `agora`
 * são os textos do registro na base e agora.
 */
export function refixacaoSoDePorta(antes, agora) {
  let base, atual;
  try { base = JSON.parse(antes); atual = JSON.parse(agora); } catch { return 'o registro das etapas não se lê como JSON na base ou agora'; }
  const semEventos = (r) => canonico({ ...r, eventos: undefined });
  if (semEventos(base) !== semEventos(atual)) return 'o registro das etapas mudou fora dos eventos';
  const eventosBase = base.eventos ?? [], eventos = atual.eventos ?? [];
  if (eventos.length < eventosBase.length || eventosBase.some((e, i) => canonico(e) !== canonico(eventos[i]))) return 'o registro das etapas mudou ou apagou evento da base (a reabertura acrescenta, não apaga)';
  const ultimo = new Map();
  for (const e of eventosBase) ultimo.set(e.instancia, e);
  for (let i = eventosBase.length; i < eventos.length; i++) {
    const e = eventos[i];
    const anterior = ultimo.get(e.instancia);
    if (e.tipo === 'reabertura') {
      if (anterior?.tipo !== 'aceite') return `o evento ${i} reabre a etapa '${e.instancia}', que não estava aceita`;
    } else if (e.tipo === 'aceite') {
      if (anterior?.tipo !== 'reabertura') return `o evento ${i} aceita a etapa '${e.instancia}' sem a reabertura dela logo antes`;
      const aceito = [...eventos.slice(0, i)].reverse().find((x) => x.instancia === e.instancia && x.tipo === 'aceite');
      const diferenca = diferencaDaRefixacao(aceito, e);
      if (diferenca) return `o evento ${i} aceita de novo a etapa '${e.instancia}' com ${diferenca}`;
    } else return `o evento ${i} é '${e.tipo}', e a refixação só tem reabertura e aceite`;
    ultimo.set(e.instancia, e);
  }
  return null;
}

/* O que o aceite novo muda além da pose e da interface das portas citadas, ou null. As anteriores do aceite migrado sem elas não contam. */
function diferencaDaRefixacao(aceito, novo) {
  if (!aceito) return 'nenhum aceite anterior a comparar';
  if (novo.origem !== undefined) return 'a origem de migração, que só a migração grava';
  const a = aceito.impressao ?? {}, b = novo.impressao ?? {};
  for (const campo of ['forma', 'parametros', 'juntas']) if (canonico(a[campo]) !== canonico(b[campo])) return `outra impressão: o campo ${campo} mudou`;
  if (a.anteriores !== undefined && canonico(a.anteriores) !== canonico(b.anteriores)) return 'outra impressão: as anteriores mudaram';
  const sobram = Object.keys(b).filter((k) => !['forma', 'parametros', 'juntas', 'anteriores', 'pose', 'citadas'].includes(k));
  if (sobram.length) return `outra impressão: campos novos (${sobram.join(', ')})`;
  const citadas = (c) => canonico((c ?? []).map(({ interface: _i, ...resto }) => resto));
  if (citadas(a.citadas) !== citadas(b.citadas)) return 'outras portas citadas';
  if (canonico(aceito.aceite?.defeitosAceitos ?? []) !== canonico(novo.aceite?.defeitosAceitos ?? [])) return 'outros defeitos aceitos';
  return null;
}

async function memoriaPara(rotulo, cache) {
  if (!cache) return null;
  try {
    const { memoriaDoHost } = await import('../../procedural/nucleo/planejador/armazem-em-pasta.mjs');
    return memoriaDoHost({ rotulo }).memoria;
  } catch { return null; /* o cache é conveniência: sem disco, a receita executa inteira */ }
}

/* A cópia da base: os objetos pedidos tirados da base, e o resto da raiz, de `procedural/` e de `procedural/pecas/` ligado por atalho. O
   caminho é o mesmo para a mesma base e os mesmos objetos, porque ele entra na assinatura das fontes da receita de antes e é a chave da
   impressão guardada: o segundo gate da bateria acha a cópia pronta e as impressões guardadas. Ela é montada ao lado e renomeada. */
function copiaDaBase(raiz, base, objetos) {
  const raizDasCopias = join(raiz, 'tmp', 'mudanca-so-de-porta');
  const nome = `base-${base.slice(0, 12)}-${createHash('sha256').update(objetos.join('\n')).digest('hex').slice(0, 12)}`;
  const pasta = join(raizDasCopias, nome);
  if (existsSync(join(pasta, '.pronta'))) return pasta;
  const montando = `${pasta}.${process.pid}`;
  rmSync(montando, { recursive: true, force: true });
  mkdirSync(join(montando, PECAS), { recursive: true });
  const ligar = (de, para, fora) => {
    for (const n of readdirSync(de)) if (!fora.has(n) && !existsSync(join(para, n))) symlinkSync(join(de, n), join(para, n));
  };
  ligar(raiz, montando, new Set(['procedural', 'tmp', '.git']));
  ligar(join(raiz, 'procedural'), join(montando, 'procedural'), new Set(['pecas']));
  const naBase = objetos.filter((o) => execFileSync('git', ['ls-tree', '--name-only', base, '--', `${PECAS}/${o}`], { cwd: raiz, encoding: 'utf8' }).trim());
  if (naBase.length) {
    const tar = execFileSync('git', ['archive', '--format=tar', base, '--', ...naBase.map((o) => `${PECAS}/${o}`)], { cwd: raiz, maxBuffer: 1024 * 1024 * 1024 });
    execFileSync('tar', ['-x', '-C', montando], { input: tar });
  }
  ligar(join(raiz, PECAS), join(montando, PECAS), new Set(objetos));
  writeFileSync(join(montando, '.pronta'), `${base}\n`);
  try { renameSync(montando, pasta); } catch { rmSync(montando, { recursive: true, force: true }); /* outro processo montou a mesma antes */ }
  return pasta;
}

/* As cópias que não são a de agora: só quem tem a trava as apaga, porque nenhum outro processo usa cópia sem ela. Até 2026-12-04 a cópia
   nova apagava as de outras bases sem trava, e o gate ao lado, com outra base, perdia a dele no meio da execução. */
function apagarOutrasCopias(raizDasCopias, pasta) {
  for (const outra of readdirSync(raizDasCopias)) {
    if (outra.startsWith('base-') && join(raizDasCopias, outra) !== pasta) rmSync(join(raizDasCopias, outra), { recursive: true, force: true });
  }
}

/* A TRAVA. Uma pasta criada de uma vez (`mkdir` falha se ela existe), com o dono dentro. A trava de um processo que já não existe nesta
   máquina, ou mais velha que `TRAVA_VELHA_MS`, sai; quem espera mais que `ESPERA_MAXIMA_MS` segue sem ela, sem apagar cópia de ninguém. */
const TRAVA_VELHA_MS = 30 * 60 * 1000;
const ESPERA_MAXIMA_MS = 30 * 60 * 1000;
function vivo(pid) { try { process.kill(pid, 0); return true; } catch (erro) { return erro?.code === 'EPERM'; } }
export async function comTrava(pasta, fazer, { esperaMaxima = ESPERA_MAXIMA_MS, intervalo = 200 } = {}) {
  const trava = join(pasta, '.trava');
  mkdirSync(pasta, { recursive: true });
  const inicio = Date.now();
  let minha = false;
  while (!minha) {
    try { mkdirSync(trava); writeFileSync(join(trava, 'dono'), JSON.stringify({ pid: process.pid, maquina: hostname() })); minha = true; break; } catch (erro) { if (erro?.code !== 'EEXIST') break; }
    try {
      const dono = JSON.parse(readFileSync(join(trava, 'dono'), 'utf8'));
      const velha = Date.now() - statSync(trava).mtimeMs > TRAVA_VELHA_MS;
      if (velha || (dono.maquina === hostname() && !vivo(dono.pid))) { rmSync(trava, { recursive: true, force: true }); continue; }
    } catch { if (existsSync(trava) && Date.now() - statSync(trava).mtimeMs > 5000) { rmSync(trava, { recursive: true, force: true }); continue; } }
    if (Date.now() - inicio > esperaMaxima) break;
    await esperar(intervalo);
  }
  try { return await fazer(minha); } finally { if (minha) rmSync(trava, { recursive: true, force: true }); }
}

const relativoAo = (pastaDoObjeto) => (a) => relative(pastaDoObjeto, a).split(sep).join('/');

/**
 * Se a mudança de cada objeto que o envio mudou é só de porta: `Map<objeto, { soDePorta, motivo, receitas }>`, com `receitas` a lista
 * `{ receita, antes, depois }` das executadas. `mudados` (os arquivos de `arquivosMudadosNoEnvio`, relativos a `procedural/pecas`) e
 * `objetos` podem vir de quem chama; sem a base, nenhum objeto é só de porta. `cache: false` executa sem o cache por prefixo e sem as impressões guardadas;
 * `esperaPelaTrava` é quanto esperar a trava de outro processo antes de seguir sem ela.
 */
export async function objetosSoDePorta(raiz, { ref = 'origin/main', mudados = arquivosMudadosNoEnvio(raiz, { ref }), objetos = null, cache = true, esperaPelaTrava = ESPERA_MAXIMA_MS } = {}) {
  const resultado = new Map();
  const doEnvio = [...new Set(mudados.map((c) => c.split('/')[0]))].filter((o) => existsSync(join(raiz, PECAS, o)));
  const lista = objetos ?? doEnvio;
  if (!lista.length) return resultado;
  let base;
  try { base = execFileSync('git', ['merge-base', `${ref}^{commit}`, 'HEAD'], { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { base = ''; }
  if (!base) { for (const o of lista) resultado.set(o, { soDePorta: false, motivo: `sem a base comum com ${ref}`, receitas: [] }); return resultado; }
  const raizDasCopias = join(raiz, 'tmp', 'mudanca-so-de-porta');
  return comTrava(raizDasCopias, async (minha) => {
    /* a cópia de todos os objetos do envio: os dois gates pedem objetos diferentes e acham o mesmo caminho e as mesmas impressões */
    const copia = copiaDaBase(raiz, base, [...new Set([...doEnvio, ...lista])].sort());
    if (minha) apagarOutrasCopias(raizDasCopias, copia);
    const pastaGuardada = cache ? join(raizDasCopias, 'impressoes') : null;
    for (const objeto of lista) resultado.set(objeto, await umObjeto(raiz, copia, objeto, mudados, cache, pastaGuardada));
    return resultado;
  }, { esperaMaxima: esperaPelaTrava });
}

async function umObjeto(raiz, copia, objeto, mudados, cache, pastaGuardada) {
  const agora = join(raiz, PECAS, objeto);
  const antes = join(copia, PECAS, objeto);
  const nao = (motivo, receitas = []) => ({ soDePorta: false, motivo, receitas });
  if (!existsSync(antes) || lstatSync(antes).isSymbolicLink()) return nao('o objeto não existe na base');
  const doObjeto = mudados.filter((c) => c.startsWith(`${objeto}/`)).map((c) => c.slice(objeto.length + 1));
  const receitasAgora = receitasDoObjeto(agora), receitasAntes = receitasDoObjeto(antes);
  if (receitasAgora.join('\n') !== receitasAntes.join('\n')) return nao(`as receitas mudaram (base: ${receitasAntes.length}, agora: ${receitasAgora.length})`);
  const fontes = new Map();
  for (const r of receitasAgora) {
    const de = (pasta) => { try { return impressaoDasFontes(join(pasta, r)).arquivos.map(relativoAo(pasta)); } catch { return [r]; } };
    fontes.set(r, new Set([...de(agora), ...de(antes)]));
  }
  const semReceita = doObjeto.filter((c) => c !== REGISTRO_DAS_ETAPAS && c !== CONFERENCIA_DA_MONTAGEM && ![...fontes.values()].some((f) => f.has(c)));
  if (semReceita.length) return nao(`o envio mudou arquivo que não é fonte de receita (${semReceita.join(', ')})`);
  if (doObjeto.includes(REGISTRO_DAS_ETAPAS)) {
    const ler = (pasta) => (existsSync(join(pasta, REGISTRO_DAS_ETAPAS)) ? readFileSync(join(pasta, REGISTRO_DAS_ETAPAS), 'utf8') : null);
    const [registroAntes, registroAgora] = [ler(antes), ler(agora)];
    const motivo = registroAntes === null || registroAgora === null ? 'o registro das etapas entrou ou saiu' : refixacaoSoDePorta(registroAntes, registroAgora);
    if (motivo) return nao(`${REGISTRO_DAS_ETAPAS}: ${motivo}`);
  }
  const tocadas = receitasAgora.filter((r) => doObjeto.some((c) => fontes.get(r).has(c)));
  /* o registro das etapas mudado sem receita nenhuma: a refixação só vale pela porta que a execução prova mudada, e sem receita
     executada nada prova que a porta mudou ou que a forma ficou a mesma. Até 2026-12-17 este envio saía só de porta com 0 receitas. */
  if (!tocadas.length) return nao(`${REGISTRO_DAS_ETAPAS} mudou sem receita do objeto no envio, e a refixação não tem a execução que a prove (0 receitas executadas)`);
  const receitas = [];
  for (const r of tocadas) {
    const memoria = await memoriaPara(join(agora, r), cache);
    const a = await impressaoSemPortas(join(antes, r), memoria, pastaGuardada);
    const d = await impressaoSemPortas(join(agora, r), memoria, pastaGuardada);
    receitas.push({ receita: r, antes: a.impressao ?? `erro: ${a.erro}`, depois: d.impressao ?? `erro: ${d.erro}`, guardadas: [a.guardada, d.guardada].filter(Boolean).length });
    if (a.erro || d.erro) return nao(`${r} não executa ${a.erro ? 'na base' : 'agora'} (${a.erro ?? d.erro})`, receitas);
    if (a.impressao !== d.impressao) return nao(`${r}: a impressão sem as portas mudou (${a.impressao.slice(0, 12)} -> ${d.impressao.slice(0, 12)})`, receitas);
    const campos = [...new Set([...Object.keys(a.dados), ...Object.keys(d.dados)])].filter((k) => a.dados[k] !== d.dados[k]).sort();
    if (campos.length) return nao(`${r}: os dados da receita fora de PASSOS mudaram (${campos.join(', ')})`, receitas);
  }
  return { soDePorta: true, motivo: `${tocadas.length} receita(s) executada(s) na base e agora, com a mesma impressão sem ${CAMPOS_DAS_PORTAS.join(' e ')} e os mesmos dados fora de PASSOS`, receitas };
}

/** O que os dois gates importam: os objetos cuja mudança é só de porta, como `Map<objeto, motivo>`. */
export async function isentosSoDePorta(raiz, opcoes = {}) {
  const isentos = new Map();
  for (const [o, r] of await objetosSoDePorta(raiz, opcoes)) if (r.soDePorta) isentos.set(o, r.motivo);
  return isentos;
}
