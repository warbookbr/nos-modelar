/* resposta.mjs — `modelar.resposta-do-lote@1`: o gostei e não gostei por assunto que a pessoa dá na página do lote, lido do arquivo baixado ou do texto copiado. */
export const FORMATO_DA_RESPOSTA = 'modelar.resposta-do-lote@1';
export const ASSUNTOS = Object.freeze(['rosto', 'corpo', 'cabelo', 'roupa', 'movimento']);
export const NOTAS = Object.freeze(['gostei', 'nao-gostei']);
const nao = (m) => { throw new Error(`resposta: ${m}`); };
const ehObjeto = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

/* o JSON.parse fica calado com a chave repetida e guarda só a última: aqui ela é recusada */
function chaveRepetida(json) {
  const abertos = [];
  for (const m of json.matchAll(/("(?:[^"\\]|\\.)*")(\s*:)?|[{}[\]]/g)) {
    if (m[0] === '{' || m[0] === '[') abertos.push(new Set());
    else if (m[0] === '}' || m[0] === ']') abertos.pop();
    else if (m[2]) { const k = JSON.parse(m[1]); if (abertos.at(-1).has(k)) return k; abertos.at(-1).add(k); }
  }
  return null;
}
const sobra = (onde, dado, campos) => { const k = Object.keys(dado).find((x) => !campos.includes(x)); if (k !== undefined) nao(`${onde}: o campo '${k}' não existe; existem: ${campos.join(', ')}`); };

/**
 * Lê o texto, que pode vir com conversa em volta, e confere contra `lote`, os dados da página julgada: recusa pessoa que não está nela, pessoa repetida, versão
 * que já é outra e movimento que mudou.
 */
export function lerResposta(texto, lote) {
  if (!ehObjeto(lote)) nao('falta a página julgada; sem ela a resposta não se confere');
  const de = texto.indexOf('{'), ate = texto.lastIndexOf('}'); if (de < 0 || ate < de) nao('o texto não tem uma resposta');
  let r; try { r = JSON.parse(texto.slice(de, ate + 1)); } catch (e) { nao(`o texto não é a resposta inteira (${e.message})`); }
  const repetida = chaveRepetida(texto.slice(de, ate + 1)); if (repetida !== null) nao(`'${repetida}' aparece duas vezes`);
  if (r.formato !== FORMATO_DA_RESPOSTA) nao(`formato é ${JSON.stringify(r.formato)}; use ${FORMATO_DA_RESPOSTA}`);
  sobra('a resposta', r, ['formato', 'lote', 'movimento', 'pessoas', 'observacao']);
  if (typeof r.lote !== 'string' || !r.lote) nao('falta o lote');
  if (r.movimento !== lote.movimento) nao(`a resposta julgou o movimento ${r.movimento}, e o da página é ${lote.movimento}`);
  if (!ehObjeto(r.pessoas)) nao('falta a lista de pessoas');
  if (typeof r.observacao !== 'string') nao('falta a observação geral');
  for (const [id, p] of Object.entries(r.pessoas)) {
    if (!ehObjeto(p) || typeof p.versao !== 'string' || !ehObjeto(p.assuntos) || typeof p.observacao !== 'string') nao(`pessoa '${id}': são versao, assuntos e observacao`);
    sobra(`pessoa '${id}'`, p, ['versao', 'assuntos', 'observacao']);
    for (const [a, nota] of Object.entries(p.assuntos)) {
      if (!ASSUNTOS.includes(a)) nao(`pessoa '${id}': o assunto '${a}' não existe; existem: ${ASSUNTOS.join(', ')}`);
      if (!NOTAS.includes(nota)) nao(`pessoa '${id}', ${a}: a nota '${nota}' não existe; existem: ${NOTAS.join(', ')}`);
    }
    const dela = lote.pessoas.find((x) => x.id === id); if (!dela) nao(`a pessoa '${id}' não está no lote ${lote.lote}`);
    if (dela.versao !== p.versao) nao(`pessoa '${id}': a resposta é da versão ${p.versao}, e a do lote é ${dela.versao}`);
  }
  if (r.lote !== lote.lote) nao(`a resposta é do lote ${r.lote}, e a página é do ${lote.lote}`);
  return r;
}

export function resumoDaResposta(r) {
  const linhas = [`lote ${r.lote}: ${Object.keys(r.pessoas).length} pessoas com resposta`];
  for (const a of ASSUNTOS) {
    const com = Object.entries(r.pessoas).filter(([, p]) => p.assuntos[a]); if (!com.length) continue;
    const de = (n) => com.filter(([, p]) => p.assuntos[a] === n).map(([id]) => id);
    linhas.push(`  ${a}: gostei ${de('gostei').length} (${de('gostei').join(', ') || '-'}); não gostei ${de('nao-gostei').length} (${de('nao-gostei').join(', ') || '-'})`);
  }
  for (const [id, p] of Object.entries(r.pessoas)) if (p.observacao.trim()) linhas.push(`  ${id}: ${p.observacao.trim()}`);
  if (r.observacao.trim()) linhas.push(`  geral: ${r.observacao.trim()}`);
  return linhas.join('\n');
}
