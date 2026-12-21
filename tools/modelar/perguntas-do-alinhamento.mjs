#!/usr/bin/env node
/* perguntas-do-alinhamento.mjs — as perguntas do alinhamento da família declarada, filtradas pelas partes.
 *
 * Uso:
 *   node tools/modelar/perguntas-do-alinhamento.mjs <peça>                       a família e as partes vêm do PLANO da receita
 *   node tools/modelar/perguntas-do-alinhamento.mjs --familia veiculo            todas as regras da família (ainda sem partes)
 *   node tools/modelar/perguntas-do-alinhamento.mjs --familia veiculo --partes a,b   só as regras cuja parte existe
 *   node tools/modelar/perguntas-do-alinhamento.mjs --familia veiculo --alinhamento <arquivo.md>   as partes são as palavras do texto
 *   node tools/modelar/perguntas-do-alinhamento.mjs                              sem família: o conjunto geral
 *   --json imprime a lista em JSON, e --ajuda imprime o uso.
 *
 * O `PLANO` é lido cru, sem passar pelo normalizador: as perguntas servem para preenchê-lo, e a família e os nomes das partes bastam. O
 * nome de um objeto de várias peças (`partes/<peça>/receita.js`) junta as partes de todas.
 *
 * A skill `alinhar-modelagem` chama este comando no passo das regras da família. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { palavrasDoTexto, perguntasDoAlinhamento, textoDoAlinhamento } from '../../src/autoria/alinhamento-por-familia.js';
import { criteriosDe, FAMILIAS_DE_OBJETO } from '../../procedural/criterios/index.js';
import { importarReceita, receitaDoModulo } from './importar-receita.mjs';
import { REPO, resolverCaminhoReceita } from './resolver-caminho-receita.mjs';

const COM_VALOR = ['--familia', '--partes', '--alinhamento'];
const SEM_VALOR = ['--json', '--ajuda'];
const AJUDA = `node tools/modelar/perguntas-do-alinhamento.mjs [<peça>] [--familia <família>] [--partes a,b] [--alinhamento <arquivo.md>] [--json]
Imprime as perguntas do alinhamento: as da família, filtradas pelas partes, ou as gerais quando não há família.

  <peça>          a peça ou o objeto de várias peças: a família e as partes vêm do PLANO, mesmo incompleto
  --familia       uma de: ${FAMILIAS_DE_OBJETO.join(', ')}
  --partes        os nomes das partes, separados por vírgula
  --alinhamento   um texto cujas palavras valem como partes
  --json          a lista em JSON
  --ajuda         este texto`;

export function lerArgumentos(argv) {
  argv = argv.flatMap((a) => { const i = a.indexOf('='); return COM_VALOR.includes(a.slice(0, i)) ? [a.slice(0, i), a.slice(i + 1)] : [a]; });
  const opcoes = {};
  let peca;
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (!a.startsWith('--')) { peca ??= a; continue; }
    if (!COM_VALOR.includes(a) && !SEM_VALOR.includes(a)) throw new Error(`não conheço '${a}'; esperado ${[...COM_VALOR, ...SEM_VALOR].join(', ')}.`);
    if (!COM_VALOR.includes(a)) { opcoes[a.slice(2)] = true; continue; }
    const v = argv[i + 1];
    if (v === undefined || v.startsWith('--')) throw new Error(`${a} pede um valor.`);
    opcoes[a.slice(2)] = v;
    i += 1;
  }
  return { peca, opcoes };
}

/* As receitas de um nome: a da peça ou, no objeto de várias peças, a de cada pasta de `partes/`. */
function receitasDe(peca, raiz) {
  const partes = join(raiz, 'procedural/pecas', peca, 'partes');
  const doObjeto = existsSync(partes) ? readdirSync(partes).sort().map((n) => join(partes, n, 'receita.js')).filter((a) => existsSync(a)) : [];
  return doObjeto.length ? doObjeto : [resolverCaminhoReceita(peca, { raiz })];
}

export async function perguntasDoAlinhamentoDe({ peca, familia, partes, alinhamento, raiz = REPO } = {}) {
  let id = familia ?? null;
  let nomes = partes ?? null;
  let fonte = null;
  if (peca) {
    const planos = [];
    for (const arquivo of receitasDe(peca, raiz)) { const modulo = await importarReceita(arquivo); planos.push(modulo.PLANO ?? receitaDoModulo(modulo)?.PLANO); }
    if (!planos.some(Boolean)) throw new Error(`'${peca}' não declara PLANO; sem ele não há família nem partes. Use --familia.`);
    const familias = [...new Set(planos.map((p) => p?.familia).filter(Boolean))];
    if (id === null && familias.length > 1) throw new Error(`as peças de '${peca}' declaram famílias diferentes (${familias.join(', ')}); esperado uma por vez. Rode com ${peca}/<peça>.`);
    id ??= familias[0] ?? null;
    const declaradas = [...new Set(planos.flatMap((p) => (Array.isArray(p?.partes) ? p.partes : []).map((x) => x?.nome)).filter((n) => typeof n === 'string' && n))];
    if (declaradas.length) nomes ??= declaradas;
    fonte = `a peça '${peca}'`;
  }
  if (alinhamento !== undefined) {
    nomes = [...(nomes ?? []), ...palavrasDoTexto(readFileSync(alinhamento, 'utf8'))];
    fonte ??= 'o alinhamento escrito';
  }
  let criterios = null;
  if (id !== null) {
    criterios = criteriosDe(id);
    if (!criterios) throw new Error(`a família '${id}' não tem critérios; as que existem são ${FAMILIAS_DE_OBJETO.join(', ')}.`);
  }
  const resultado = perguntasDoAlinhamento(criterios, nomes === null ? null : { componentes: nomes, formas: nomes });
  return { ...resultado, fonte };
}

export async function comoCLI(argv) {
  const { peca, opcoes } = lerArgumentos(argv);
  if (opcoes.ajuda) return { codigo: 0, texto: AJUDA };
  const r = await perguntasDoAlinhamentoDe({
    peca,
    familia: typeof opcoes.familia === 'string' ? opcoes.familia : undefined,
    partes: typeof opcoes.partes === 'string' ? opcoes.partes.split(',').map((p) => p.trim()).filter(Boolean) : undefined,
    alinhamento: typeof opcoes.alinhamento === 'string' ? opcoes.alinhamento : undefined,
  });
  return { codigo: 0, texto: opcoes.json ? JSON.stringify(r, null, 2) : textoDoAlinhamento(r, { fonte: r.fonte }) };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const { codigo, texto } = await comoCLI(process.argv.slice(2));
    console.log(texto);
    process.exit(codigo);
  } catch (erro) {
    console.error(`perguntas-do-alinhamento: ${erro.message}`);
    process.exit(1);
  }
}
