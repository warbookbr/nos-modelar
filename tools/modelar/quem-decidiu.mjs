/* quem-decidiu.mjs — quem decidiu, nas declarações da pessoa que os gates conferem (a receita sem rodada, `fluxo-do-objeto.mjs`, e a
 * superfície em código provisória, `guardas/superficie-em-funcao.mjs`).
 *
 * A ferramenta não prova quem escreveu o arquivo, mas recusa o `por` que nomeia um papel de agente (o modelador, o crítico, o
 * implementador e afins), um modelo de linguagem ou um produto dele (opus, sonnet, gpt, ChatGPT, Codex, Copilot, DeepSeek, Grok, o3 e afins),
 * quem os faz (Anthropic, OpenAI), um robô, ou a pessoa sem nome ("a pessoa", "o usuário"). A data segue a regra das decisões da pessoa
 * (`defeitoDoTextoDeQuem`), com a data que não pode ser futura. */
import { defeitoDoTextoDeQuem, FORMATO_DE_QUEM } from '../../src/autoria/laco-de-modelagem.js';

export { FORMATO_DE_QUEM };

export const PAPEL_DE_AGENTE = /(?<![\p{L}\p{N}])(modelador(?:a)?|cr[ií]tic[oa]|agentes?|subagentes?|agents?|implementador(?:a)?|desenhista|desenhador(?:a)?|orquestrador(?:a)?|revisor(?:a)?|assistente|assistant|claude|ia|ai|llm|modelo|model|sess[aã]o|bot|rob[oô]s?|opus|sonnet|haiku|fable|gpt[\p{L}\p{N}-]*|chatgpt|codex|copilot|deepseek|grok|o\d+(?:-[\p{L}\p{N}]+)?|gemini|llama|mistral|anthropic|openai)(?![\p{L}\p{N}])/iu;
export const PESSOA_SEM_NOME = /^(?:(?:a|o|um|uma)\s+)?(?:pessoa|usu[aá]rio|usu[aá]ria|humano|humana|dono|dona|respons[aá]vel)$/iu;

/** O nome de quem decidiu (o texto antes da vírgula) nomeia uma pessoa? Falso para papel de agente, modelo, robô ou a pessoa sem nome. */
export function nomeiaPessoa(quem) {
  const texto = String(quem ?? '').trim();
  return texto.length > 0 && !PAPEL_DE_AGENTE.test(texto) && !PESSOA_SEM_NOME.test(texto);
}

/**
 * O defeito do `por` de uma declaração da pessoa, ou null quando ele vale: o texto "quem, AAAA-MM-DD: as palavras", numa linha, com a data
 * que não pode ser futura em `agora` (o instante ISO de hoje, que quem chama dá), e quem tem de nomear uma pessoa.
 */
export function defeitoDoPor(por, { agora }) {
  const texto = typeof por === 'string' ? por.trim() : por;
  const defeito = typeof texto === 'string' ? defeitoDoTextoDeQuem(texto, { ate: agora }) : 'não é texto';
  if (defeito) return `${defeito}; esperado ${FORMATO_DE_QUEM}, com as palavras da pessoa`;
  const quem = texto.slice(0, texto.indexOf(','));
  if (!nomeiaPessoa(quem)) return `'${quem.trim()}' não nomeia quem decidiu (é papel de agente, modelo ou "a pessoa" sem nome); esperado o nome de quem decidiu (${FORMATO_DE_QUEM})`;
  return null;
}
