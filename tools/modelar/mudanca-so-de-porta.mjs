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
 *      (`montagem.etapas.json`), cujo aceite a guarda das etapas confere contra a pose; a montagem, o alinhamento, as referências, as
 *      rodadas e qualquer outro arquivo fazem a mudança não ser só de porta;
 *   2. as receitas do objeto são as mesmas na base e agora (nenhuma entrou nem saiu);
 *   3. cada receita cujas fontes o envio mudou, executada na versão da base e na de agora, tem a mesma impressão do neutro sem os campos
 *      `portas` e `facesDasPortas` (`hashDaImpressao` do portão `npm run reconstruir -- --acervo`, com `sem`). Malha, partes, materiais e
 *      qualquer outro campo do neutro entram na comparação. A receita que falha em qualquer dos lados torna a mudança não só de porta.
 * A prova é a execução, e não declaração: nenhum arquivo diz que a mudança é de porta.
 *
 * A BASE. A versão da base do objeto (a base comum com a main, a mesma de `arquivosMudadosNoEnvio`) é tirada com `git archive` para uma
 * cópia em `tmp/mudanca-so-de-porta/` dentro da raiz, com o resto do repositório ligado por atalho (symlink): os imports relativos da
 * receita de antes chegam ao núcleo e ao `src/` de agora. As duas versões rodam com o mesmo código fora do objeto, e a comparação isola
 * o que o envio mudou no objeto; a mudança do núcleo é do portão do acervo. Por isso as duas execuções dividem o cache por prefixo
 * (`tmp/cache-por-prefixo/`, o mesmo do `descrever`): a de agora recomeça do último ponto da de antes com o mesmo prefixo de passos, e o
 * segundo gate da bateria recomeça do fim. A impressão de cada lado fica guardada pela assinatura das fontes em
 * `tmp/mudanca-so-de-porta/impressoes/`, e o segundo gate, ou a bateria seguinte sem mudança nas fontes, a lê sem executar.
 *
 * Os dois gates importam este módulo só quando há objeto mudado, por import dinâmico: ele puxa o executor e o núcleo (com `manifold-3d`), e o
 * gerador do dossiê roda na junção do CI sem `node_modules` (`tools/ci/geradores-sem-pacote.test.mjs`). */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { arquivosMudadosNoEnvio } from './aceites-e-envio.mjs';
import { assinaturaConfiavel, importarReceita, receitaDoModulo } from './importar-receita.mjs';
import { hashDaImpressao } from './reconstruir.mjs';
import { impressaoDasFontes } from './rodada-de-modelagem.mjs';

export const CAMPOS_DAS_PORTAS = Object.freeze(['portas', 'facesDasPortas']);
/* o registro das etapas guarda o aceite da pessoa e a pose citada, que `etapas-do-acervo.test.mjs` confere; não é geometria de parte */
export const ARQUIVOS_DE_ACEITE = Object.freeze(['montagem.etapas.json']);
const PECAS = 'procedural/pecas';
/* a versão do que se guarda: muda quando a regra da impressão (os campos de fora, o hash) muda */
const VERSAO_DA_IMPRESSAO = `1|${CAMPOS_DAS_PORTAS.join(',')}`;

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
    const guardada = assinatura ? join(pastaGuardada, `impressao-${createHash('sha256').update(`${VERSAO_DA_IMPRESSAO}\n${assinatura}`).digest('hex').slice(0, 32)}.txt`) : null;
    if (guardada && existsSync(guardada)) return { impressao: readFileSync(guardada, 'utf8').trim(), guardada: true };
    const receita = receitaDoModulo(await importarReceita(abs));
    const { neutro } = executarReceita(receita, memoria ? { memoria } : {});
    const impressao = hashDaImpressao(neutro, { sem: CAMPOS_DAS_PORTAS });
    if (guardada && assinaturaConfiavel(abs)?.chave === assinatura) {
      try { mkdirSync(pastaGuardada, { recursive: true }); writeFileSync(`${guardada}.${process.pid}`, `${impressao}\n`); renameSync(`${guardada}.${process.pid}`, guardada); } catch { /* guardar é conveniência */ }
    }
    return { impressao, guardada: false };
  } catch (erro) { return { erro: String(erro?.message ?? erro).split('\n')[0].slice(0, 160) }; }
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
   impressão guardada: o segundo gate da bateria acha a cópia pronta e as impressões guardadas. Ela é montada ao lado e renomeada, e a
   cópia de outra base sai quando uma nova é montada. */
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
  for (const outra of readdirSync(raizDasCopias)) {
    if (outra.startsWith('base-') && !outra.startsWith(`base-${base.slice(0, 12)}-`) && !outra.includes('.')) rmSync(join(raizDasCopias, outra), { recursive: true, force: true });
  }
  try { renameSync(montando, pasta); } catch { rmSync(montando, { recursive: true, force: true }); /* outro processo montou a mesma antes */ }
  return pasta;
}

const relativoAo = (pastaDoObjeto) => (a) => relative(pastaDoObjeto, a).split(sep).join('/');

/**
 * Se a mudança de cada objeto que o envio mudou é só de porta: `Map<objeto, { soDePorta, motivo, receitas }>`, com `receitas` a lista
 * `{ receita, antes, depois }` das executadas. `mudados` (os arquivos de `arquivosMudadosNoEnvio`, relativos a `procedural/pecas`) e
 * `objetos` podem vir de quem chama; sem a base, nenhum objeto é só de porta. `cache: false` executa sem o cache por prefixo e sem as impressões guardadas.
 */
export async function objetosSoDePorta(raiz, { ref = 'origin/main', mudados = arquivosMudadosNoEnvio(raiz, { ref }), objetos = null, cache = true } = {}) {
  const resultado = new Map();
  const lista = objetos ?? [...new Set(mudados.map((c) => c.split('/')[0]))].filter((o) => existsSync(join(raiz, PECAS, o)));
  if (!lista.length) return resultado;
  let base;
  try { base = execFileSync('git', ['merge-base', `${ref}^{commit}`, 'HEAD'], { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { base = ''; }
  if (!base) { for (const o of lista) resultado.set(o, { soDePorta: false, motivo: `sem a base comum com ${ref}`, receitas: [] }); return resultado; }
  const copia = copiaDaBase(raiz, base, lista);
  const pastaGuardada = cache ? join(raiz, 'tmp', 'mudanca-so-de-porta', 'impressoes') : null;
  for (const objeto of lista) resultado.set(objeto, await umObjeto(raiz, copia, objeto, mudados, cache, pastaGuardada));
  return resultado;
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
  const semReceita = doObjeto.filter((c) => !ARQUIVOS_DE_ACEITE.includes(c) && ![...fontes.values()].some((f) => f.has(c)));
  if (semReceita.length) return nao(`o envio mudou arquivo que não é fonte de receita (${semReceita.join(', ')})`);
  const tocadas = receitasAgora.filter((r) => doObjeto.some((c) => fontes.get(r).has(c)));
  const receitas = [];
  for (const r of tocadas) {
    const memoria = await memoriaPara(join(agora, r), cache);
    const a = await impressaoSemPortas(join(antes, r), memoria, pastaGuardada);
    const d = await impressaoSemPortas(join(agora, r), memoria, pastaGuardada);
    receitas.push({ receita: r, antes: a.impressao ?? `erro: ${a.erro}`, depois: d.impressao ?? `erro: ${d.erro}`, guardadas: [a.guardada, d.guardada].filter(Boolean).length });
    if (a.erro || d.erro) return nao(`${r} não executa ${a.erro ? 'na base' : 'agora'} (${a.erro ?? d.erro})`, receitas);
    if (a.impressao !== d.impressao) return nao(`${r}: a impressão sem as portas mudou (${a.impressao.slice(0, 12)} -> ${d.impressao.slice(0, 12)})`, receitas);
  }
  return { soDePorta: true, motivo: `${tocadas.length} receita(s) executada(s) na base e agora, com a mesma impressão sem ${CAMPOS_DAS_PORTAS.join(' e ')}`, receitas };
}

/** O que os dois gates importam: os objetos cuja mudança é só de porta, como `Map<objeto, motivo>`. */
export async function isentosSoDePorta(raiz, opcoes = {}) {
  const isentos = new Map();
  for (const [o, r] of await objetosSoDePorta(raiz, opcoes)) if (r.soDePorta) isentos.set(o, r.motivo);
  return isentos;
}
