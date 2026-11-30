/* importar-receita.mjs — import dinâmico de receita SEM cache obsoleto.

   O loader ESM do Node guarda todo módulo já importado pela URL. Num processo
   de vida curta (as CLIs) isso é invisível: cada execução é um processo novo.
   No servidor MCP, que fica vivo entre chamadas, o cache faz `exportar_obj`,
   `descrever_peca` e `ativar_bancada` responderem com a versão da receita que
   existia na PRIMEIRA chamada — a receita muda no disco e a saída não muda.

   A correção é sufixar a URL com a assinatura do arquivo (mtime + tamanho):
   arquivo intocado mantém a mesma URL e reusa o cache; arquivo editado gera
   URL nova e força releitura. Determinístico e sem custo quando nada mudou. */
import { statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function assinaturaDoArquivo(caminhoAbsoluto) {
  const { mtimeMs, size } = statSync(caminhoAbsoluto);
  return `${Math.trunc(mtimeMs)}-${size}`;
}

export async function importarReceita(caminhoAbsoluto) {
  const url = pathToFileURL(caminhoAbsoluto);
  url.searchParams.set('v', assinaturaDoArquivo(caminhoAbsoluto));
  return import(url.href);
}

export default importarReceita;

/* OS PASSOS LIDOS UMA VEZ POR PROCESSO. A receita do acervo escreve `get PASSOS() { return gerarPassos(this.PARAMS); }`, para os passos
   seguirem a tabela de quem copia a receita com outros parâmetros, e cada leitura gera os passos de novo: na lataria do carro com 331
   passos, de 12 a 22 s por leitura. A guarda do acervo lia onze vezes por peça (a própria guarda cinco, o `descrever` quatro e a execução
   duas) e a abertura da bancada cinco, e o custo aparecia como a ferramenta lenta, sem a receita no recado (análise do custo das rodadas do
   carro, 2026-11-30). O conserto é aqui, na ferramenta, e não nas receitas.

   `receitaLida(receita)` devolve uma cópia da receita em que `PASSOS` e `CHAMADAS_COMPOSICOES` continuam getters, mas guardam o valor
   da última leitura de cada objeto enquanto o texto de `PARAMS` dele não muda: a cópia com outra tabela (`receitaComParams`, que copia os
   descritores) gera os passos dela, e a tabela mudada no lugar também. A mesma receita devolve a mesma cópia no processo inteiro, e
   quem importa pelo mesmo arquivo (`importarReceita`) paga uma leitura só. O resto da cópia é o do original, na mesma ordem: o texto
   JSON dela é o mesmo, e a impressão da receita gravada na sessão da bancada não muda. Quem precisa do descritor original (a cadeia da
   receita na guarda do acervo) lê o objeto do módulo. */
const LIDA = Symbol('receita-lida');
const LIDAS = new WeakMap();
const GERADOS = ['PASSOS', 'CHAMADAS_COMPOSICOES'];

function textoDosParams(dono) {
  try { return JSON.stringify(dono.PARAMS ?? null) ?? 'undefined'; } catch { return null; }
}

function getterLidoUmaVez(gerar) {
  const porDono = new WeakMap();
  return function lerUmaVez() {
    if (!this || typeof this !== 'object') return gerar.call(this);
    const chave = textoDosParams(this);
    const guardado = porDono.get(this);
    if (chave !== null && guardado?.chave === chave) return guardado.valor;
    const valor = gerar.call(this);
    if (chave !== null) porDono.set(this, { chave, valor });
    return valor;
  };
}

export function receitaLida(receita) {
  if (!receita || typeof receita !== 'object' || Array.isArray(receita) || receita[LIDA]) return receita;
  const ja = LIDAS.get(receita);
  if (ja) return ja;
  const descritores = Object.getOwnPropertyDescriptors(receita);
  const gerados = GERADOS.filter((campo) => typeof descritores[campo]?.get === 'function');
  if (!gerados.length) return receita;
  for (const campo of gerados) descritores[campo] = { ...descritores[campo], get: getterLidoUmaVez(descritores[campo].get) };
  const lida = Object.create(Object.getPrototypeOf(receita), descritores);
  Object.defineProperty(lida, LIDA, { value: true });
  if (Object.isFrozen(receita)) Object.freeze(lida);
  LIDAS.set(receita, lida);
  return lida;
}

/**
 * A receita dentro de um módulo importado, com os passos lidos uma vez (`receitaLida`).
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
  return receitaLida(receita);
}
