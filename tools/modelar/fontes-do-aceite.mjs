/* fontes-do-aceite.mjs — de que arquivos saiu o que a pessoa aceitou numa montagem, e a conferência gravada do conjunto.
 *
 * O aceite de uma etapa guarda a impressão da forma, que só se compara medindo. Quem lê a pasta sem medir (`npm run lugar`) não via que a
 * receita mudou depois do aceite, e a rodada nova herdava o aceite velho. `--fixar` grava também as fontes: a da receita da instância e a do
 * encaixe dela, que junta as receitas e as entradas do `montagem.json` de que o lugar dela depende. O aceite de antes não as tem e continua
 * valendo como está.
 *
 * A mudança que não mexe na forma (um comentário, a vizinha refeita igual) não pede outro aceite: `--auditar --gravar` mede, e escreve em
 * `montagem.conferencia.json`, ao lado, as fontes de hoje das etapas que se leem fixas. O mesmo arquivo guarda a auditoria do conjunto,
 * com o curso das juntas de `articulacoes.json`, e as fontes de que ela é. Nada aqui mede. */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';
import { impressaoDasFontes } from './rodada-de-modelagem.mjs';

export const FORMATO_DA_CONFERENCIA = 'mecanifica.conferencia-da-montagem';
export const arquivoDaConferencia = (arquivoMontagem) => arquivoMontagem.replace(/\.json$/, '.conferencia.json');
export const arquivoDasArticulacoes = (arquivoMontagem) => join(dirname(arquivoMontagem), 'articulacoes.json');

const impressao = (dado) => `sha256:${createHash('sha256').update(JSON.stringify(dado)).digest('hex')}`;

/** As juntas que se movem, de `articulacoes.json` ao lado da montagem: a lista, ou `{ nota, articulacoes: [...] }`. Sem o arquivo, vazia. */
export function lerArticulacoes(arquivoMontagem) {
  const arquivo = arquivoDasArticulacoes(arquivoMontagem);
  if (!existsSync(arquivo)) return [];
  let dado;
  try { dado = JSON.parse(readFileSync(arquivo, 'utf8')); } catch (erro) { throw new Error(`${arquivo}: recebido um texto que não é JSON (${erro.message}); esperado { "articulacoes": [...] }.`); }
  const lista = Array.isArray(dado) ? dado : dado?.articulacoes;
  if (!Array.isArray(lista)) throw new Error(`${arquivo}: esperado { "articulacoes": [...] } ou a lista das juntas; o formato de cada uma sai de npm run abrir -- curso-das-juntas.`);
  return lista;
}

/** A impressão da receita de cada `ref`, ou null quando ela não está em disco (a receita injetada de um teste). */
export function impressoesDasReceitas(dado, { raiz } = {}) {
  const refs = new Set((dado.instancias ?? []).filter((i) => i?.alvo?.tipo === 'peca').map((i) => i.alvo.ref));
  return new Map([...refs].map((ref) => { try { return [ref, impressaoDasFontes(resolverCaminhoReceita(ref, raiz ? { raiz } : {})).sha256]; } catch { return [ref, null]; } }));
}

/* As instâncias de que o lugar de `instancia` depende, direto ou por outra, na ordem das etapas. */
function dependenciasDe(dado, instancia) {
  const ordem = dado.etapas ?? [];
  const antes = (a, b) => ordem.indexOf(a) < ordem.indexOf(b);
  const diretas = (id) => [
    ...(dado.posicoes ?? []).filter((p) => p.instancia === id).map((p) => p.em?.instancia),
    ...(dado.vinculos ?? []).filter((v) => v.alvo?.instancia === id).map((v) => v.de?.instancia),
    ...(dado.relacoes ?? []).map((r) => [r.referencia?.caminho?.[0], r.movel?.caminho?.[0]]).filter((par) => par.includes(id)).map(([a, b]) => (a === id ? b : a)).filter((o) => antes(o, id)),
  ].filter((o) => o && o !== id);
  const vistas = new Set();
  const fila = diretas(instancia);
  while (fila.length) { const id = fila.pop(); if (!vistas.has(id)) { vistas.add(id); fila.push(...diretas(id)); } }
  return ordem.filter((id) => vistas.has(id));
}

/** As fontes do aceite de uma instância hoje: `{ receita, encaixe }`, ou null quando a receita dela não está em disco. */
export function fontesDoAceite(dado, instancia, impressoes) {
  const de = (id) => dado.instancias.find((i) => i.id === id);
  const receita = impressoes.get(de(instancia)?.alvo?.ref) ?? null;
  if (!receita) return null;
  const vizinhas = dependenciasDe(dado, instancia);
  const entradas = (id) => ({ instancia: de(id), posicoes: (dado.posicoes ?? []).filter((p) => p.instancia === id), vinculos: (dado.vinculos ?? []).filter((v) => v.alvo?.instancia === id) });
  const relacoes = (dado.relacoes ?? []).filter((r) => { const par = [r.referencia?.caminho?.[0], r.movel?.caminho?.[0]]; return par.includes(instancia) && par.every((id) => id === instancia || vizinhas.includes(id)); });
  return { receita, encaixe: impressao({ dela: entradas(instancia), relacoes, vizinhas: vizinhas.map((id) => ({ ...entradas(id), receita: impressoes.get(de(id)?.alvo?.ref) ?? null })) }) };
}

/** As fontes do conjunto: o `montagem.json`, as juntas que se movem e todas as receitas. É o que a auditoria e a exportação do objeto olharam. */
export const fontesDaMontagem = (dado, articulacoes, impressoes) => impressao({ dado, articulacoes, receitas: [...impressoes] });

/** Quais aceites vigentes ainda são dos arquivos de hoje: `{ mudou: Map(instância -> 'receita' | 'encaixe'), comFontes }`. O aceite sem fontes não muda. */
export function aceitesQueMudaram(dado, registro, vigentes, impressoes, conferencia = null) {
  const mudou = new Map();
  let comFontes = false;
  for (const [instancia, aceite] of vigentes) {
    if (!aceite?.fontes) continue;
    comFontes = true;
    const hoje = fontesDoAceite(dado, instancia, impressoes);
    if (!hoje) continue;
    const evento = registro.eventos.findIndex((e) => e.aceite === aceite);
    const conferida = conferencia?.aceites?.[instancia]?.evento === evento ? conferencia.aceites[instancia] : null;
    const vale = (campo) => [aceite.fontes[campo], conferida?.[campo]].includes(hoje[campo]);
    if (!vale('receita')) mudou.set(instancia, 'receita'); else if (!vale('encaixe')) mudou.set(instancia, 'encaixe');
  }
  return { mudou, comFontes };
}

export function lerConferencia(arquivoMontagem) {
  const arquivo = arquivoDaConferencia(arquivoMontagem);
  return existsSync(arquivo) ? JSON.parse(readFileSync(arquivo, 'utf8')) : null;
}

/** Grava a conferência; devolve o caminho. */
export function gravarConferencia(arquivoMontagem, { montagem, aceites, auditoria = null }) {
  const arquivo = arquivoDaConferencia(arquivoMontagem);
  writeFileSync(arquivo, `${JSON.stringify({ formato: FORMATO_DA_CONFERENCIA, versao: 1, montagem, aceites, ...(auditoria ? { auditoria } : {}) }, null, 2)}\n`, 'utf8');
  return arquivo;
}

const igualavel = (texto) => String(texto).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

/** As juntas da tabela `## Juntas` do ALINHAMENTO.md com curso diferente de zero que nenhuma articulação declara, pelo nome. A linha que não se move diz `fixa` no curso. */
export function juntasSemDeclaracao(textoDoAlinhamento, articulacoes) {
  const secao = (textoDoAlinhamento ?? '').split(/^(?=## )/m).find((s) => /^## Juntas\s*$/m.test(s.split('\n')[0])) ?? '';
  const linhas = secao.split('\n').filter((l) => l.trim().startsWith('|')).map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
  if (linhas.length < 3) return [];
  const coluna = (nome) => linhas[0].findIndex((c) => igualavel(c) === nome);
  const [junta, curso] = [coluna('junta'), coluna('curso')];
  if (junta < 0 || curso < 0) return [];
  const declaradas = new Set(articulacoes.map((a) => igualavel(a?.id)));
  return linhas.slice(2).filter((l) => /[1-9]/.test(l[curso] ?? '') && !/^(fix|sem )/i.test(l[curso])).map((l) => l[junta].replace(/`/g, '')).filter((nome) => !declaradas.has(igualavel(nome)));
}
