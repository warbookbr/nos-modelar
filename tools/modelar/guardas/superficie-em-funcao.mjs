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
 * sem motivo, com `por` fora do molde, de papel de agente ou de data futura), e a declaração que lista retalho que não usa mais função.
 * Cada receita é importada num processo novo (a árvore inteira de módulos nova: o ajudante comum que guarda a rede não a esconde), com
 * todo getter da receita lido, e com cada variante que ela declara em `VARIANTES` (`modulos/esboco-nucleo/src/variantes.js`).
 * O LIMITE: a superfície em função que só aparece com uma tabela de PARAMS que a receita não declara em `VARIANTES` não é vista; o gate
 * lê a receita como ela está e as variantes que ela declara.
 *
 * ---
 * defeito: receita com superfície de retalho em código sem a declaração da pessoa
 * escopo: [procedural/pecas, procedural/familias]
 * camada: lento
 * teto: 32
 * origem: decisão da pessoa sobre a superfície como dado, 2026-12-06
 * prova: tools/modelar/guardas/superficie-em-funcao.test.mjs, caso "defeito plantado: a receita nova com superfície em função reprova sem a declaração da pessoa"
 * --- */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { abrirRegistroDeSuperficiesEmFuncao } from '../../../procedural/nucleo/superficie-declarada.js';
import { defeitoDoPor } from '../quem-decidiu.mjs';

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

/* as importações por caminho de um arquivo de código (estáticas e dinâmicas com texto fixo): relativas, absolutas e por `file:` */
const IMPORTACAO = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])((?:\.{1,2}\/|\/|file:)[^'"]+)\1/g;
const caminhoDaImportacao = (arquivo, especificador) => (especificador.startsWith('file:') ? fileURLToPath(especificador) : especificador.startsWith('/') ? especificador : resolve(dirname(arquivo), especificador));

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
    for (const m of texto.matchAll(IMPORTACAO)) { try { pilha.push(caminhoDaImportacao(arquivo, m[2].split('?')[0])); } catch { /* especificador que não é caminho */ } }
  }
  return false;
}

/* todo getter da receita (e do protótipo dela) lido, um a um: a rede montada só num getter que ninguém lê (`vaos`, por exemplo) aparece */
function lerGetters(receita) {
  const vistos = new Set();
  for (let o = receita; o && o !== Object.prototype; o = Object.getPrototypeOf(o)) {
    for (const [nome, d] of Object.entries(Object.getOwnPropertyDescriptors(o))) {
      if (vistos.has(nome) || typeof d.get !== 'function') continue;
      vistos.add(nome);
      void receita[nome];
    }
  }
}

/** Dentro do processo novo: os retalhos com superfície em função da receita, das variantes e de todo getter, na ordem. */
export async function retalhosNesteProcesso(receita) {
  const encerrar = abrirRegistroDeSuperficiesEmFuncao();
  let falha = null;
  try {
    const modulo = await import(pathToFileURL(receita).href);
    const r = modulo.default ?? modulo.receita ?? modulo;
    lerGetters(r);
    if (Array.isArray(modulo.VARIANTES ?? r.VARIANTES)) {
      /* as cópias por descritores com a tabela de cada variante, sem executar a receita */
      const { aplicarTrocas, lerVariantes, receitaComTabela, receitaETabela } = await import('../../../modulos/esboco-nucleo/src/variantes.js');
      const { receita: base, tabela } = receitaETabela(modulo);
      for (const v of lerVariantes(modulo)) lerGetters(receitaComTabela(base, aplicarTrocas(tabela, v.tabela, `variante "${v.nome}"`)));
    }
  } catch (erro) { falha = erro; }
  const retalhos = [...new Set(encerrar())];
  if (falha) throw falha;
  return retalhos;
}

/** Os retalhos com superfície em função que a receita monta ao ser importada, num processo novo, com os getters e as variantes lidos. */
export async function retalhosEmFuncao(receita) {
  let saida;
  try {
    saida = execFileSync(process.execPath, [fileURLToPath(import.meta.url), `--retalhos-de=${receita}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
  } catch (erro) {
    throw new Error((erro.stderr || erro.message || String(erro)).trim().split('\n').slice(-3).join(' '));
  }
  const linha = saida.trim().split('\n').pop();
  const dado = JSON.parse(linha);
  if (dado.erro) throw new Error(dado.erro);
  return dado.retalhos;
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
    if (sobrando.length) reprovadas.push(`${rel(receita)}: a declaração lista ${sobrando.length} retalho(s) que não usam superfície em função (${sobrando.slice(0, 6).join(', ')}); a declaração vale só para o uso de hoje: tire-os de ${rel(join(dirname(receita), ARQUIVO_DA_DECLARACAO))}`);
  }
  return { receitas: lista, reprovadas, avisos };
}

async function principal(argv) {
  const uma = argv.find((a) => a.startsWith('--retalhos-de='));
  if (uma) {
    try { console.log(JSON.stringify({ retalhos: await retalhosNesteProcesso(uma.slice('--retalhos-de='.length)) })); } catch (erro) { console.log(JSON.stringify({ erro: erro?.message ?? String(erro) })); }
    return 0;
  }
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
