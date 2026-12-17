/* risco.mjs — a separação por risco da bateria local (fatia 6 do plano de processo e CI, 2026-11-26).
 *
 * Decidido pela pessoa em 2026-12-04: a bateria local antes de enviar fica para a mudança que toca o núcleo ou o formato salvo;
 * documento, ferramenta auxiliar e peça isolada vão direto, com o CI como conferência, já que ele só junta à main com tudo verde.
 * A bateria de um envio só de documento passava de 15 minutos sem terminar. Em 2026-12-17 a pessoa fixou o que é formato salvo:
 * as receitas, as montagens, os schemas de pacote e o contrato gerado. O núcleo é `procedural/nucleo/`.
 *
 * Quando o envio não toca nenhum dos dois, a bateria roda só CONFERENCIAS_RAPIDAS (as que levam menos de alguns segundos e pegam
 * o erro de texto, de mapa e de território que o CI reprovaria depois de 15 minutos) e diz que o resto fica para o CI. Sem saber o
 * que mudou, conta como tocando, e a bateria roda como antes. */

export const CAMINHOS_DE_RISCO = Object.freeze([
  { nome: 'núcleo', re: /^procedural\/nucleo\// },
  { nome: 'receita', re: /^procedural\/(pecas|familias)\/.+\/receita[^/]*\.js$/ },
  { nome: 'montagem', re: /^procedural\/pecas\/.+\/montagem[^/]*\.json$/ },
  { nome: 'schema de pacote', re: /(\.schema\.json$|^modulos\/[^/]+\/esquemas\/)/ },
  { nome: 'contrato gerado', re: /^docs\/modelar\/gerado\// },
]);

/* Medidas em tmp/gates/duracoes-dos-gates.json em 2026-12-17, todas abaixo de 2,5 s. */
export const CONFERENCIAS_RAPIDAS = Object.freeze([
  'typecheck', 'arquitetura:check', 'arquitetura:motor:check', 'bancada:fronteira:check', 'nome:check', 'essenciais:check',
  'mapa:check', 'reguas:check',
  'docs:toc:check', 'docs:links:check', 'planos:check', 'territorio:check', 'reguas:texto:check', 'decisoes:check', 'docs:estrutura:check',
  'docs:citacoes:check', 'mecanismos:check', 'leitura:obrigatoria', 'catalogo:check', 'ferramentas:check', 'ferramentas:registro:check',
  'rodadas:check', 'instrucoes:check', 'banco-de-provas:check', 'calibracao:check',
]);

/* `alterados`: o que o envio mudou, ou null se não deu para saber. Devolve se toca e, quando toca, cada arquivo com o motivo. */
export function classificarRisco(alterados) {
  if (!alterados) return { toca: true, arquivos: [], motivo: 'não deu para saber o que mudou' };
  const arquivos = [];
  for (const f of alterados) {
    const caminho = CAMINHOS_DE_RISCO.find((c) => c.re.test(f));
    if (caminho) arquivos.push({ arquivo: f, tipo: caminho.nome });
  }
  return { toca: arquivos.length > 0, arquivos };
}

/* Aplica a separação a uma bateria já escolhida: sem risco, só as conferências rápidas dela; o resto vai ao CI. */
export function separarPorRisco(bateria, risco) {
  if (risco.toca) return { bateria, paraOCi: [] };
  return { bateria: bateria.filter((g) => CONFERENCIAS_RAPIDAS.includes(g)), paraOCi: bateria.filter((g) => !CONFERENCIAS_RAPIDAS.includes(g)) };
}

export function relatarRisco(risco) {
  if (risco.motivo) return `o envio conta como tocando o núcleo ou o formato salvo (${risco.motivo}); roda a bateria inteira.`;
  if (!risco.toca) return 'o envio não toca o núcleo nem o formato salvo; rodam só as conferências rápidas, e o resto fica para o CI, que só junta à main com tudo verde (--bateria-inteira roda tudo aqui).';
  const lista = risco.arquivos.map((a) => `${a.arquivo} (${a.tipo})`);
  const mostrados = lista.slice(0, 10).join(', ') + (lista.length > 10 ? ` e mais ${lista.length - 10}` : '');
  return `o envio toca o núcleo ou o formato salvo em ${risco.arquivos.length} arquivo(s): ${mostrados}; roda a bateria, com os lentos ligados ao que mudou.`;
}
