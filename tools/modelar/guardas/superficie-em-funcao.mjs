/* superficie-em-funcao.mjs — o gate da superfície em código nas receitas do acervo (plano da reconstrução rápida, decisão da pessoa de
 * 2026-12-06 sobre a superfície como dado).
 *
 * A superfície-guia de um retalho de `gaiolaPorRede` é declarada como dado (`procedural/nucleo/superficie-declarada.js`), com tipo nomeado e
 * parâmetros, e a rede assim declarada ganha chave de conteúdo e se guarda entre processos. A superfície escrita como função na receita fica
 * só como recurso provisório: a receita que a usa declara, ao lado dela, em `superficie-em-funcao.json`, os retalhos que a usam, o motivo e a
 * decisão da pessoa que a deixou seguir:
 *   { "provisorio": true, "retalhos": ["<nome do retalho>", ...], "por": "<quem decidiu>, <AAAA-MM-DD>: <as palavras>", "motivo": "<por que ainda não é dado>" }
 * O gate importa cada receita do acervo cuja árvore de importação chega a `gaiola-por-rede.js` ou a `faixa-de-contorno-na-rede.js`, gera os
 * passos e o TOPO com o registro do núcleo aberto (`abrirRegistroDeSuperficiesEmFuncao`), e reprova a receita com retalho em função que a
 * declaração não lista (a receita nova sem declaração, ou o uso novo na receita declarada), e a declaração que não vale (sem `provisorio`,
 * sem motivo, com `por` fora do molde, de papel de agente ou de data futura). A declaração que lista retalho que não usa mais função sai
 * com aviso, para ser enxugada. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { abrirRegistroDeSuperficiesEmFuncao } from '../../../procedural/nucleo/superficie-declarada.js';
import { defeitoDoTextoDeQuem, FORMATO_DE_QUEM } from '../../../src/autoria/laco-de-modelagem.js';

/* Quem decidiu tem de ter nome, como na declaração sem rodada (`lerDeclaracaoSemRodada`, em `fluxo-do-objeto.mjs`, de onde vêm as duas
   expressões): o `por` não pode nomear papel de agente, modelo de linguagem nem a pessoa sem nome. */
const PAPEL_DE_AGENTE = /(?<![\p{L}\p{N}])(modelador(?:a)?|cr[ií]tic[oa]|agentes?|subagentes?|implementador(?:a)?|desenhista|desenhador(?:a)?|orquestrador(?:a)?|revisor(?:a)?|assistente|claude|ia|llm|modelo|sess[aã]o|bot|opus|sonnet|haiku|fable|gpt\d*|gemini|llama|mistral)(?![\p{L}\p{N}])/iu;
const PESSOA_SEM_NOME = /^(?:(?:a|o|um|uma)\s+)?(?:pessoa|usu[aá]rio|usu[aá]ria|humano|humana|dono|dona|respons[aá]vel)$/iu;
function defeitoDoPor(por, { agora }) {
  const texto = typeof por === 'string' ? por.trim() : por;
  const defeito = typeof texto === 'string' ? defeitoDoTextoDeQuem(texto, { ate: agora }) : 'não é texto';
  if (defeito) return `${defeito}; esperado ${FORMATO_DE_QUEM}, com as palavras da pessoa`;
  const quem = texto.slice(0, texto.indexOf(','));
  if (PAPEL_DE_AGENTE.test(quem) || PESSOA_SEM_NOME.test(quem.trim())) return `'${quem.trim()}' não nomeia quem decidiu (é papel de agente, modelo ou "a pessoa" sem nome); esperado o nome de quem decidiu (${FORMATO_DE_QUEM})`;
  return null;
}

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
export const ACERVO = join(REPO, 'procedural', 'pecas');
export const ARQUIVO_DA_DECLARACAO = 'superficie-em-funcao.json';
/* os módulos do núcleo que montam a rede de retalhos */
export const MODULOS_DA_REDE = Object.freeze(['procedural/nucleo/gaiola-por-rede.js', 'procedural/nucleo/faixa-de-contorno-na-rede.js'].map((r) => join(REPO, r)));

const rel = (p) => relative(REPO, p).split(sep).join('/');

/** As receitas do acervo (`receita.js`), fora das cópias de `rodadas/`, em ordem. */
export function receitasDoAcervo(acervo = ACERVO) {
  const saida = [];
  const andar = (pasta) => {
    for (const nome of readdirSync(pasta).sort()) {
      const p = join(pasta, nome);
      if (statSync(p).isDirectory()) { if (nome !== 'rodadas' && nome !== 'referencias' && nome !== 'node_modules') andar(p); } else if (nome === 'receita.js') saida.push(p);
    }
  };
  andar(acervo);
  return saida;
}

/* as importações relativas de um arquivo de código (estáticas e dinâmicas com texto fixo) */
const IMPORTACAO = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}\/[^'"]+)\1/g;

/** A receita chega, pela árvore de importação relativa, a um módulo da rede? */
export function chegaARede(receita, alvos = MODULOS_DA_REDE) {
  const vistos = new Set();
  const pilha = [receita];
  const alvo = new Set(alvos);
  while (pilha.length) {
    const arquivo = pilha.pop();
    if (vistos.has(arquivo)) continue;
    vistos.add(arquivo);
    if (alvo.has(arquivo)) return true;
    let texto = '';
    try { texto = readFileSync(arquivo, 'utf8'); } catch { continue; }
    for (const m of texto.matchAll(IMPORTACAO)) pilha.push(resolve(dirname(arquivo), m[2]));
  }
  return false;
}

/** Os retalhos com superfície em função que a receita monta ao ser importada e ao gerar os passos e o TOPO (sem repetição, em ordem). */
export async function retalhosEmFuncao(receita) {
  const encerrar = abrirRegistroDeSuperficiesEmFuncao();
  let falha = null;
  try {
    const modulo = await import(`${pathToFileURL(receita).href}?superficie-em-funcao`);
    const r = modulo.default ?? modulo.receita ?? modulo;
    void r.PASSOS; void r.TOPO;
  } catch (erro) { falha = erro; }
  const retalhos = [...new Set(encerrar())];
  if (falha) throw falha;
  return retalhos;
}

/** A declaração ao lado da receita: `{ valida, retalhos, problema? }`, ou null sem o arquivo. `agora` é o instante ISO de hoje, de quem chama. */
export function lerDeclaracao(pastaDaReceita, { agora }) {
  const arquivo = join(pastaDaReceita, ARQUIVO_DA_DECLARACAO);
  if (!existsSync(arquivo)) return null;
  const molde = '{ "provisorio": true, "retalhos": ["<nome>", ...], "por": "<quem decidiu>, <AAAA-MM-DD>: <as palavras>", "motivo": "<por que ainda não é dado>" }';
  let dado;
  try { dado = JSON.parse(readFileSync(arquivo, 'utf8')); } catch (erro) { return { valida: false, retalhos: [], problema: `${rel(arquivo)} não é JSON (${erro.message}); esperado ${molde}` }; }
  if (!dado || typeof dado !== 'object' || Array.isArray(dado)) return { valida: false, retalhos: [], problema: `${rel(arquivo)} não é um objeto; esperado ${molde}` };
  const retalhos = Array.isArray(dado.retalhos) ? dado.retalhos.filter((x) => typeof x === 'string') : [];
  if (dado.provisorio !== true) return { valida: false, retalhos, problema: `${rel(arquivo)}: 'provisorio' recebido ${JSON.stringify(dado.provisorio)}; esperado true (a superfície em função é recurso provisório), em ${molde}` };
  if (!Array.isArray(dado.retalhos) || !retalhos.length || retalhos.length !== dado.retalhos.length) return { valida: false, retalhos, problema: `${rel(arquivo)}: 'retalhos' recebido ${JSON.stringify(dado.retalhos)}; esperado a lista dos nomes dos retalhos com superfície em função, em ${molde}` };
  if (typeof dado.motivo !== 'string' || dado.motivo.trim().length < 3) return { valida: false, retalhos, problema: `${rel(arquivo)}: falta o 'motivo' (por que a superfície ainda não é dado); esperado ${molde}` };
  const defeito = defeitoDoPor(dado.por, { agora });
  if (defeito) return { valida: false, retalhos, problema: `${rel(arquivo)}: 'por' recebido ${JSON.stringify(dado.por)}: ${defeito}` };
  return { valida: true, retalhos };
}

/**
 * Confere as receitas: `{ receitas: [{ receita, retalhos, declarados }], reprovadas: [texto], avisos: [texto] }`. `receitas` são as do acervo
 * por padrão, e só as que chegam à rede são importadas.
 */
export async function conferirSuperficiesEmFuncao({ receitas = receitasDoAcervo(), agora = new Date().toISOString() } = {}) {
  const lista = []; const reprovadas = []; const avisos = [];
  for (const receita of receitas) {
    if (!chegaARede(receita)) continue;
    let retalhos;
    try { retalhos = await retalhosEmFuncao(receita); } catch (erro) { reprovadas.push(`${rel(receita)}: a receita não gerou os passos (${erro?.message ?? erro}); o gate precisa gerá-los para saber se ela usa superfície em função`); continue; }
    const declaracao = lerDeclaracao(dirname(receita), { agora });
    lista.push({ receita: rel(receita), retalhos, declarados: declaracao?.retalhos ?? [] });
    if (declaracao && !declaracao.valida) { reprovadas.push(declaracao.problema); continue; }
    const novos = retalhos.filter((r) => !(declaracao?.retalhos ?? []).includes(r));
    if (novos.length) {
      reprovadas.push(`${rel(receita)}: ${novos.length} retalho(s) com a superfície em função sem decisão da pessoa registrada (${novos.slice(0, 6).join(', ')}${novos.length > 6 ? ', …' : ''}). Declare a superfície como dado (tipos em procedural/nucleo/superficie-declarada.js; a forma que não couber neles vira tipo novo no motor) ou, com a decisão da pessoa, liste os retalhos em ${rel(join(dirname(receita), ARQUIVO_DA_DECLARACAO))}: { "provisorio": true, "retalhos": [...], "por": "<quem decidiu>, <AAAA-MM-DD>: <as palavras>", "motivo": "<por que ainda não é dado>" }`);
    }
    const sobrando = (declaracao?.retalhos ?? []).filter((r) => !retalhos.includes(r));
    if (sobrando.length) avisos.push(`${rel(receita)}: a declaração lista ${sobrando.length} retalho(s) que não usam mais superfície em função (${sobrando.slice(0, 6).join(', ')}); tire-os de ${ARQUIVO_DA_DECLARACAO}`);
  }
  return { receitas: lista, reprovadas, avisos };
}

async function principal(argv) {
  if (argv.includes('--ajuda')) {
    console.log('npm run superficie:check   lista as receitas do acervo com superfície de retalho em função e reprova o uso sem a declaração da pessoa');
    return 0;
  }
  const r = await conferirSuperficiesEmFuncao();
  for (const x of r.receitas) console.log(`  ${x.receita}: ${x.retalhos.length ? `${x.retalhos.length} retalho(s) com superfície em função (provisório${x.declarados.length ? ', declarado' : ''})` : 'superfícies como dado'}`);
  for (const a of r.avisos) console.log(`  aviso: ${a}`);
  if (r.reprovadas.length) {
    console.error(`superficie:check FALHOU — ${r.reprovadas.length} problema(s):`);
    for (const p of r.reprovadas) console.error(`  - ${p}`);
    return 1;
  }
  console.log(`superficie:check ok — ${r.receitas.length} receita(s) com rede de retalhos, ${r.receitas.filter((x) => x.retalhos.length).length} com superfície em função declarada como provisória.`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) principal(process.argv.slice(2)).then((c) => { process.exitCode = c; });
