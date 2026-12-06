/* produto-guardado.mjs — o produto de uma peça (a descrição do `descrever`, o veredito da guarda) guardado pelo conteúdo do que o define
 * (plano da reconstrução rápida, fatia 4).
 *
 * O comando sem mudança refazia as medidas inteiras: 45 s na lataria pesada do carro, para a mesma saída. Aqui a saída de um produto fica
 * em `tmp/cache-de-medida/`, sob uma chave que leva tudo o que ele lê:
 *   - a assinatura das fontes da receita, tirada na importação (`assinaturaDaReceita`): o arquivo, o que ele importa, o núcleo, as
 *     versões das bibliotecas e as variáveis de ambiente que a receita lê;
 *   - o conteúdo de cada arquivo da pasta do objeto (`procedural/pecas/<objeto>/`, inteira: as referências do plano, os contornos, a
 *     montagem que a guarda lê), ou da pasta da receita, fora do acervo;
 *   - a versão do código das ferramentas (`versaoDasFerramentas`: o `descrever`, a guarda, este módulo e tudo o que eles importam);
 *   - o produto e as opções do pedido.
 * A receita que declara `REFINA` lê o esboço e o alvo de fora da pasta, e não tem o produto guardado. Falha do disco nunca falha o
 * comando: sem o arquivo, o produto é refeito. */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deserialize } from 'node:v8';
import { assinaturaDaEntrada, assinaturaDaReceita, VERSAO_DO_CACHE } from './importar-receita.mjs';
import { gravarNoCache, PASTA_DO_CACHE } from './entrada-de-medida.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const ACERVO = join(RAIZ, 'procedural', 'pecas');
/* quantos estados de uma receita o arquivo de um produto guarda: a troca desfeita acha o de antes */
export const ESTADOS_POR_PRODUTO = 8;

/** A assinatura do código das ferramentas que fazem os produtos. */
export function versaoDasFerramentas() {
  return assinaturaDaEntrada(join(RAIZ, 'tools/modelar/descrever-peca.mjs'), ['tools/modelar/guardas/guarda-acervo.mjs', 'tools/modelar/produto-guardado.mjs', 'tools/modelar/obter-peca.mjs'], {}).chave;
}

const LIDOS = new Map();
function shaDoArquivo(f) {
  let st;
  try { st = statSync(f); } catch { return null; }
  const marca = `${st.mtimeMs}-${st.size}`;
  const ja = LIDOS.get(f);
  if (ja?.marca === marca) return ja.sha;
  const sha = createHash('sha256').update(readFileSync(f)).digest('hex');
  LIDOS.set(f, { marca, sha });
  return sha;
}

/** A pasta cujo conteúdo entra na chave: a do objeto no acervo, ou a da receita fora dele. */
export function pastaDoObjeto(abs) {
  const rel = relative(ACERVO, abs);
  if (!rel.startsWith('..') && !rel.startsWith(sep) && rel.includes(sep)) return join(ACERVO, rel.split(sep)[0]);
  return dirname(abs);
}

export function conteudoDaPasta(pasta) {
  const h = createHash('sha256');
  const visitar = (p) => {
    let itens = [];
    try { itens = readdirSync(p, { withFileTypes: true }); } catch { return; }
    for (const d of itens.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
      const abs = join(p, d.name);
      if (d.isDirectory()) { if (d.name !== 'node_modules') visitar(abs); } else if (d.isFile()) h.update(`${relative(pasta, abs)}\n${shaDoArquivo(abs)}\n`);
    }
  };
  visitar(pasta);
  return h.digest('hex');
}

/* AS REFERÊNCIAS DO PLANO FORA DA PASTA DO OBJETO (revisão adversarial das fatias 4 e 7). O `descrever` confere que cada caminho de
   `PLANO.referencias` existe, a partir da raiz do repositório ou da pasta da receita (`referenciasDoPlano`), e o caminho pode sair da
   pasta do objeto. Cada candidato fora dela entra na chave com o conteúdo, ou com a falta dele. */
export function referenciasDeFora(receita, abs, pasta = pastaDoObjeto(abs)) {
  const citadas = Array.isArray(receita?.PLANO?.referencias) ? receita.PLANO.referencias : [];
  const saida = [];
  for (const citada of citadas) {
    if (typeof citada !== 'string') continue;
    const candidatos = isAbsolute(citada) ? [citada] : [resolve(RAIZ, citada), resolve(dirname(abs), citada)];
    for (const c of candidatos) {
      const rel = relative(pasta, c);
      if (!rel.startsWith('..') && !isAbsolute(rel)) continue;
      let conteudo = 'ausente';
      try { const st = statSync(c); conteudo = st.isFile() ? shaDoArquivo(c) : st.isDirectory() ? 'pasta' : 'outro'; } catch { conteudo = 'ausente'; }
      saida.push([relative(RAIZ, c), conteudo]);
    }
  }
  return saida;
}

/**
 * A chave do produto, ou `null` quando ele não pode ser guardado (a receita sem a assinatura da importação, ou que declara `REFINA`).
 * `versao` pode vir de quem chama (os testes).
 */
export function chaveDoProduto({ abs, receita, produto, opcoes = {}, versao = undefined }) {
  const fontes = assinaturaDaReceita(receita);
  if (typeof fontes !== 'string' || !fontes) return null;
  if (receita?.REFINA !== undefined) return null;
  const v = versao ?? versaoDasFerramentas();
  const pasta = pastaDoObjeto(abs);
  return createHash('sha256').update(JSON.stringify([v, fontes, conteudoDaPasta(pasta), referenciasDeFora(receita, abs, pasta), produto, opcoes])).digest('hex').slice(0, 40);
}

const rotuloDe = (abs, produto) => `produto-${produto}-${basename(dirname(abs)).replace(/[^A-Za-z0-9._-]/g, '_')}.${createHash('sha256').update(resolve(abs)).digest('hex').slice(0, 8)}`;
const ARQUIVO = 'v1';

function lerEntradas(abs, produto, pasta) {
  try {
    const lido = deserialize(readFileSync(join(pasta, `${rotuloDe(abs, produto)}-${ARQUIVO}.v8`)));
    if (lido?.versao === VERSAO_DO_CACHE && lido.dado?.entradas instanceof Map) return lido.dado.entradas;
  } catch { /* sem arquivo */ }
  return new Map();
}

/** O produto guardado sob `chave`, ou `undefined`. */
export function lerProduto(abs, produto, chave, { pasta = PASTA_DO_CACHE } = {}) {
  if (!chave) return undefined;
  return lerEntradas(abs, produto, pasta).get(chave);
}

/** Guarda o produto sob `chave`, com os `ESTADOS_POR_PRODUTO` mais novos da receita. */
export function gravarProduto(abs, produto, chave, valor, { pasta = PASTA_DO_CACHE } = {}) {
  if (!chave) return false;
  const entradas = lerEntradas(abs, produto, pasta);
  entradas.delete(chave);
  entradas.set(chave, valor);
  while (entradas.size > ESTADOS_POR_PRODUTO) entradas.delete(entradas.keys().next().value);
  return gravarNoCache(pasta, ARQUIVO, rotuloDe(abs, produto), { entradas });
}
