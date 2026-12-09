/* memoria-da-geracao.js — o resultado das ajudantes caras da geração dos passos guardado entre processos, pela chave do conteúdo da entrada
 * (plano da reconstrução rápida, a superfície como dado).
 *
 * A geração dos passos de uma receita roda de novo a cada processo que a lê, e na receita mais pesada do acervo a rede da chapa
 * (`gaiolaPorRede`) levava 6 s de 15, com a entrada igual entre uma troca e outra de passo que não a toca. Quem gera os passos com o cache
 * ligado (o host em Node, `planejador/geracao-em-pasta.mjs`) abre aqui a memória durante a geração (`comMemoriaDaGeracao`), e a ajudante que
 * a consulta (`naMemoriaDaGeracao`) devolve o que outro processo guardou para a mesma entrada, ou calcula e guarda. O núcleo não toca em
 * disco: a memória é do host, `{ ler(nome, chave) -> valor | null, gravar(nome, chave, valor) }`.
 *
 * A CHAVE É O CONTEÚDO EXATO DA ENTRADA (`chaveExata`, de `memoria-de-pura.js`): a entrada com função, classe, Map ou Set não tem chave, e a
 * ajudante calcula como sempre. Sem memória aberta, ou com a rede em contexto (a captura das gaiolas, as divisões fixadas, a alteração de
 * teste, de `gaiola-captura.js`), também calcula: o resultado ali depende de mais que a entrada. O valor guardado é só o dado do resultado;
 * as ajudantes que o resultado leva como função (`chaves` diz a ordem das chaves, `refazer` as monta) são refeitas a partir da entrada, sob
 * demanda, pela própria conta. Guardar nunca muda o resultado: o valor lido é o dado que a conta deu, copiado pela serialização. */

import { foraDeContexto, redeEmContexto } from './gaiola-captura.js';
import { chaveExata } from './memoria-de-pura.js';

let aberta = null;

/** Roda `fn` com a memória da geração `memoria` aberta (null fecha), e devolve o que ela devolve. */
export function comMemoriaDaGeracao(memoria, fn) {
  const anterior = aberta;
  aberta = memoria;
  try { return fn(); } finally { aberta = anterior; }
}

/* o registro lido vale só com as três partes e cada chave no lugar dela; o que não vale é tratado como ausente, e a conta é feita */
function registroValido(guardado) {
  if (!guardado || typeof guardado !== 'object' || !Array.isArray(guardado.chaves) || !Array.isArray(guardado.funcoes)) return false;
  if (!guardado.dados || typeof guardado.dados !== 'object' || Array.isArray(guardado.dados)) return false;
  return guardado.chaves.every((k) => typeof k === 'string' && (guardado.funcoes.includes(k) || Object.hasOwn(guardado.dados, k)))
    && guardado.funcoes.every((k) => guardado.chaves.includes(k));
}

/**
 * O resultado de `calcular(entrada)` para `entrada`, da memória aberta quando há uma e a entrada tem chave. As chaves do resultado que são
 * função saem, no resultado lido da memória, como funções que refazem a conta sob demanda, uma vez, fora de qualquer contexto de rede e
 * com a cópia da entrada tirada nesta chamada (a entrada mudada depois, ou o contexto de quem chama a função, não mudam o que ela devolve).
 */
export function naMemoriaDaGeracao(nome, entrada, calcular) {
  const memoria = aberta;
  if (!memoria || redeEmContexto()) return calcular(entrada);
  const chave = chaveExata([entrada]);
  if (chave === null) return calcular(entrada);
  let guardado = null;
  try { guardado = memoria.ler(nome, chave); } catch { guardado = null; }
  if (registroValido(guardado)) {
    const copia = structuredClone(entrada);
    let refeito = null;
    const refazer = () => { refeito ??= foraDeContexto(() => comMemoriaDaGeracao(null, () => calcular(copia))); return refeito; };
    const saida = {};
    for (const k of guardado.chaves) {
      if (guardado.funcoes.includes(k)) saida[k] = (...argumentos) => refazer()[k](...argumentos);
      else saida[k] = guardado.dados[k];
    }
    return saida;
  }
  const resultado = calcular(entrada);
  if (resultado && typeof resultado === 'object' && !Array.isArray(resultado)) {
    const chaves = Object.keys(resultado);
    const funcoes = chaves.filter((k) => typeof resultado[k] === 'function');
    const dados = {};
    for (const k of chaves) if (!funcoes.includes(k)) dados[k] = resultado[k];
    try { memoria.gravar(nome, chave, { chaves, funcoes, dados }); } catch { /* o que não se serializa não é guardado */ }
  }
  return resultado;
}
