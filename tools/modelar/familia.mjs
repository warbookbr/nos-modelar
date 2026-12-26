#!/usr/bin/env node
/* familia.mjs — a aprovação mecânica das famílias e o gate que a confere.
 *
 *   npm run familia -- ver [<id>] [--perfil=<nome>] [--estilo=<nome>]
 *   npm run familia -- aprovar <id> [--sem-gravar] [--json] [--familias=<módulo>]
 *   npm run familias:check                      (node tools/modelar/familia.mjs conferir)
 *
 * `ver` lista as famílias com os perfis de cada uma ou, com o id, diz o que uma aceita: cada parâmetro com a unidade, o valor que vale sem
 * escrevê-lo (o do perfil, com `--perfil`, e o do estilo sobre ele, com `--estilo`) e a faixa, as restrições e as partes que saem, lidas
 * da peça executada: o parâmetro em zero deixa passo `parte` sem face. `aprovar` roda a camada mecânica de `aprovacao-da-familia.mjs` sobre a família registrada em
 * `procedural/familias/index.js` e, aprovada, grava `aprovacao.json` na pasta `procedural/familias/<id>/`. `conferir` é
 * o gate: para cada família registrada confere o contrato, o nome da pasta e o hash da geometria dos três pontos contra o
 * `aprovacao.json`; uma pasta de `procedural/familias` com `familia.json` que não está registrada também reprova. Sem
 * família registrada, passa dizendo isso.
 *
 * `--familias=<módulo>` troca o registro por uma lista exportada por um módulo do repositório (`default`, `FAMILIAS` ou
 * `familias`, uma lista de famílias de `definirFamilia`); a pasta de cada família é a do módulo. Serve para as famílias
 * de prova que moram em `tools/fixtures`.
 *
 * ---
 * defeito: família registrada sem aprovação mecânica ou com geometria aprovada alterada
 * escopo: [procedural/familias]
 * camada: ci
 * teto: 220
 * origem: aprovação mecânica das famílias, 2026-10-11
 * prova: tools/modelar/familia.test.mjs, caso "reprova a família sem aprovação, a de geometria alterada (dizendo o ponto) e a pasta não registrada"
 * --- */
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ErroChamadaDeFamilia, chamar, criarRegistroDeFamilias } from '../../procedural/familias/index.js';
import { expandirChamadasDeComposicao } from '../../procedural/nucleo/composicoes.js';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { contratoDoEstilo } from '../../src/autoria/familia.js';
import { ARQUIVO_CONTRATO, aprovarFamilia, conferirAprovacao } from './aprovacao-da-familia.mjs';
import { importarReceita } from './importar-receita.mjs';
import { REPO, resolverCaminhoReceita } from './resolver-caminho-receita.mjs';

export const PASTA_DAS_FAMILIAS = join(REPO, 'procedural', 'familias');

const USO = [
  'uso:',
  '  npm run familia -- ver [<id>] [--perfil=<nome>] [--estilo=<nome>]',
  '  npm run familia -- aprovar <id> [--sem-gravar] [--json] [--familias=<módulo>]',
  '  npm run familias:check [-- --familias=<módulo>]',
].join('\n');

export class ErroDeUso extends Error {}

function lerArgumentos(argv) {
  const posicionais = [];
  const opcoes = {};
  for (const arg of argv) {
    if (!arg.startsWith('--')) { posicionais.push(arg); continue; }
    const [nome, ...resto] = arg.slice(2).split('=');
    opcoes[nome] = resto.length ? resto.join('=') : true;
  }
  return { comando: posicionais[0] ?? null, id: posicionais[1] ?? null, opcoes };
}

/** As famílias com a pasta de cada uma: as do registro do produto, ou as de um módulo apontado por `--familias`. */
export async function carregarFamilias(alvo = null) {
  if (alvo === null || alvo === undefined) {
    const { FAMILIAS } = await import(pathToFileURL(join(REPO, 'procedural/familias/index.js')).href);
    return { exigirNomeDaPasta: true, entradas: FAMILIAS.map((familia) => ({ familia, pasta: join(PASTA_DAS_FAMILIAS, familia.contrato.id) })) };
  }
  if (typeof alvo !== 'string' || !alvo.trim()) throw new ErroDeUso('--familias veio vazio; aponte o módulo que exporta a lista de famílias.');
  const caminho = resolverCaminhoReceita(alvo, { raiz: REPO });
  const modulo = await importarReceita(caminho);
  const lista = modulo.default ?? modulo.FAMILIAS ?? modulo.familias;
  if (!Array.isArray(lista)) throw new ErroDeUso(`o módulo '${alvo}' não exporta a lista de famílias (default, FAMILIAS ou familias).`);
  const pasta = join(caminho, '..');
  return { exigirNomeDaPasta: false, entradas: lista.map((familia) => ({ familia, pasta })) };
}

/** Pastas de `procedural/familias` que têm `familia.json` e não estão no registro. */
export function pastasNaoRegistradas(ids, raiz = PASTA_DAS_FAMILIAS) {
  if (!existsSync(raiz)) return [];
  return readdirSync(raiz)
    .filter((nome) => statSync(join(raiz, nome)).isDirectory() && existsSync(join(raiz, nome, ARQUIVO_CONTRATO)) && !ids.includes(nome))
    .sort();
}

function linhasDosProblemas(problemas) {
  return problemas.map((p) => `    - ${p.ponto ? `[${p.ponto}] ` : ''}${p.codigo}: ${p.mensagem}`);
}

function acharFamilia(entradas, id) {
  const entrada = entradas.find(({ familia }) => familia.contrato.id === id);
  if (!entrada) throw new ErroDeUso(`a família '${id}' não está registrada. Registradas: ${entradas.map(({ familia }) => familia.contrato.id).sort().join(', ') || '(nenhuma)'}.`);
  return entrada;
}

export async function aprovar(id, opcoes, saida = console) {
  if (!id) throw new ErroDeUso('falta o id da família.');
  const { entradas } = await carregarFamilias(opcoes.familias ?? null);
  const entrada = acharFamilia(entradas, id);
  const resultado = aprovarFamilia(entrada.familia, { pasta: entrada.pasta, gravar: !opcoes['sem-gravar'] });
  if (opcoes.json) {
    saida.log(JSON.stringify(resultado, null, 2));
  } else if (resultado.aprovada) {
    const estados = resultado.varredura.map((p) => p.estado);
    const perfis = Object.entries(resultado.perfis ?? {});
    saida.log(`familia ${id}: aprovada na camada mecânica — 3 pontos${perfis.length ? `, ${perfis.length} perfis` : ''}, ${resultado.varredura.length} sondas da varredura (${estados.filter((e) => e === 'recusa-declarada').length} recusadas por restrição declarada)${perfis.length ? ` e ${resultado.escalas.length} sondas de escala dos perfis (${resultado.escalas.filter((p) => p.estado === 'recusa-declarada').length} recusadas)` : ''}.`);
    for (const [nome, ponto] of Object.entries(resultado.pontos)) saida.log(`  ${nome}: ${ponto.hash}`);
    for (const [nome, ponto] of perfis) saida.log(`  perfil ${nome}: ${ponto.hash}`);
    for (const [nome] of Object.entries(entrada.familia.contrato.estilos ?? {})) saida.log(`  estilo ${nome}: ${resultado.estilos.filter(({ estilo }) => estilo === nome).length} perfis`);
    saida.log(resultado.gravada ? `  gravada em ${join(entrada.pasta, 'aprovacao.json')}${resultado.esvaziou ? ` (a geometria mudou: ${resultado.esvaziadas.map((camada) => ({ critico: 'a camada do crítico foi esvaziada', pessoa: 'a camada da pessoa foi esvaziada' }[camada])).join(' e ')})` : ''}.` : '  nada gravado (--sem-gravar).');
    if (resultado.assinarDeNovo?.length) saida.log(`  a assinatura da pessoa foi conservada, e estes perfis mudaram e pedem assinatura nova: ${resultado.assinarDeNovo.join(', ')}. Mostre a forma com npm run antes-e-depois -- --familia=${id} --perfis=${resultado.assinarDeNovo.join(',')} --antes=<commit>; o familias:check reprova até ela assinar.`);
    if (resultado.assinaturasSemPerfil?.length) saida.log(`  a pessoa assinou perfis que o contrato não tem mais: ${resultado.assinaturasSemPerfil.join(', ')}. Apague a entrada de cada um em pessoa.perfis do aprovacao.json; o familias:check reprova até lá.`);
  } else {
    saida.error(`familia ${id}: REPROVADA na camada mecânica — ${resultado.problemas.length} problema(s):`);
    for (const linha of linhasDosProblemas(resultado.problemas)) saida.error(linha);
  }
  return resultado.aprovada ? 0 : 1;
}

const linhaDoParametro = (nome, p, valor) => `  ${nome}: ${p.tipo === 'escolha' ? `${valor}, uma de ${p.opcoes.join(', ')}`
  : `${valor}${['contagem', undefined].includes(p.unidade) ? '' : ` ${p.unidade}`}, de ${p.minimo} a ${p.maximo}${p.tipo === 'inteiro' ? ', inteiro' : ''}`}`;

/** O que uma família aceita, para quem vai chamá-la; sem id, as famílias e os perfis de cada uma. */
export async function ver(id, opcoes, saida = console) {
  const { entradas } = await carregarFamilias(opcoes.familias ?? null);
  if (!id) {
    for (const { familia: { contrato } } of entradas) saida.log(`${contrato.id}: ${Object.keys(contrato.perfis ?? {}).join(', ') || 'sem perfis'}`);
    return 0;
  }
  const desconhecidas = Object.keys(opcoes).filter((nome) => !['perfil', 'estilo', 'familias'].includes(nome));
  if (desconhecidas.length) throw new ErroDeUso(`opção desconhecida em ver: ${desconhecidas.map((nome) => `--${nome}`).join(', ')}; ela aceita --perfil e --estilo.`);
  const { familia } = acharFamilia(entradas, id);
  const chamada = { ...(opcoes.perfil ? { perfil: opcoes.perfil } : {}), ...(opcoes.estilo ? { estilo: opcoes.estilo } : {}) };
  const { registroComposicoes } = criarRegistroDeFamilias({ familias: [familia] });
  let partes;
  try {
    const { neutro } = executarReceita({ meta: { nome: id }, PASSOS: expandirChamadasDeComposicao(registroComposicoes, [chamar(familia, 'ver', chamada)]).passos });
    partes = [...new Set([...neutro.F.values()].filter((f) => f.parte).map((f) => f.parte.replace(/-(\w)/g, (_, c) => c.toUpperCase())))];
  } catch (erro) {
    if ((opcoes.perfil || opcoes.estilo) && erro instanceof ErroChamadaDeFamilia) throw new ErroDeUso(erro.message);
    throw erro;
  }
  /* com estilo, as faixas, as restrições e os valores são os dele */
  const contrato = contratoDoEstilo(familia.contrato, opcoes.estilo);
  const doPerfil = contrato.perfis?.[opcoes.perfil]?.parametros ?? {};
  saida.log([
    `${id}, com os valores ${opcoes.perfil ? `do perfil ${opcoes.perfil}` : 'padrão'}${opcoes.estilo ? ` no estilo ${opcoes.estilo}` : ''}`,
    `perfis: ${Object.keys(contrato.perfis ?? {}).join(', ') || 'nenhum'}`,
    ...Object.entries(contrato.estilos ?? {}).map(([nome, { descricao }]) => `estilo ${nome}: ${descricao}`),
    'parâmetros:', ...Object.entries(contrato.parametros).map(([nome, p]) => linhaDoParametro(nome, p, doPerfil[nome] ?? p.padrao)),
    'restrições:', ...contrato.restricoes.map((r) => `  ${r.motivo}`),
    `partes, com o nome que o PLANO aceita, sem o hífen da família: ${partes.join(', ')}`,
  ].join('\n'));
  return 0;
}

/** O gate sobre uma lista de `{ familia, pasta }`; `naoRegistradas` são pastas com `familia.json` fora do registro. */
export function conferirEntradas(entradas, { exigirNomeDaPasta = true, naoRegistradas = [] } = {}, saida = console) {
  if (!entradas.length && !naoRegistradas.length) {
    saida.log('familias:check ok — nenhuma família registrada em procedural/familias (FAMILIAS está vazia); nada a conferir.');
    return 0;
  }
  const falhas = [];
  const avisosDeTodas = [];
  for (const { familia, pasta } of entradas) {
    const { ok, problemas, avisos = [] } = conferirAprovacao(familia, { pasta, exigirNomeDaPasta });
    for (const linha of linhasDosProblemas(avisos)) avisosDeTodas.push(`familias:check aviso — ${familia.contrato.id}: ${linha.trim().slice(2)}`);
    if (!ok) falhas.push({ id: familia.contrato.id, problemas });
  }
  for (const nome of naoRegistradas) {
    falhas.push({ id: nome, problemas: [{ codigo: 'pasta-nao-registrada', mensagem: `procedural/familias/${nome} tem ${ARQUIVO_CONTRATO} e a família não está em FAMILIAS (procedural/familias/index.js)` }] });
  }
  if (falhas.length) {
    saida.error(`familias:check FALHOU — ${falhas.length} família(s):`);
    for (const { id, problemas } of falhas) {
      saida.error(`  ${id}`);
      for (const linha of linhasDosProblemas(problemas)) saida.error(linha);
    }
    for (const aviso of avisosDeTodas) saida.log(aviso);
    return 1;
  }
  saida.log(`familias:check ok — ${entradas.length} família(s) com contrato válido e os três pontos batendo com a aprovação.`);
  for (const aviso of avisosDeTodas) saida.log(aviso);
  return 0;
}

export async function conferir(opcoes, saida = console) {
  const { entradas, exigirNomeDaPasta } = await carregarFamilias(opcoes.familias ?? null);
  const naoRegistradas = opcoes.familias ? [] : pastasNaoRegistradas(entradas.map(({ familia }) => familia.contrato.id));
  return conferirEntradas(entradas, { exigirNomeDaPasta, naoRegistradas }, saida);
}

export async function principal(argv, saida = console) {
  const { comando, id, opcoes } = lerArgumentos(argv);
  try {
    if (comando === 'ver') return await ver(id, opcoes, saida);
    if (comando === 'aprovar') return await aprovar(id, opcoes, saida);
    if (comando === 'conferir') return await conferir(opcoes, saida);
    throw new ErroDeUso(comando ? `comando '${comando}' desconhecido.` : 'falta o comando.');
  } catch (erro) {
    if (!(erro instanceof ErroDeUso)) throw erro;
    saida.error(`familia: ${erro.message}\n${USO}`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await principal(process.argv.slice(2));
}
