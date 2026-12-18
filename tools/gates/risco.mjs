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
  /* a receita inteira num arquivo, e a repartida em pasta (`partes/<parte>/receita/*.js`) */
  { nome: 'receita', re: /^procedural\/(pecas|familias)\/.+\/(receita[^/]*\.js|receita\/.+)$/ },
  /* a montagem persistida da peça (JSON) e a montagem de família (`procedural/familias/<família>/montagem.js`) */
  { nome: 'montagem', re: /^procedural\/(pecas|familias)\/.+\/montagem[^/]*\.(json|js)$/ },
  /* o código compartilhado da família (geometria, derivação, familia.json), que muda todas as peças dela: formato salvo pela
     decisão da pessoa em 2026-12-17 ("Sim, pode incluir o código das famílias") */
  { nome: 'código de família', re: /^procedural\/familias\// },
  /* o código das extensões, que muda tudo o que as usa ("Sim, pode incluir as extensões também", 2026-12-17) */
  { nome: 'código de extensão', re: /^procedural\/extensoes\// },
  { nome: 'schema de pacote', re: /(\.schema\.json$|^modulos\/[^/]+\/esquemas\/)/ },
  { nome: 'contrato gerado', re: /^docs\/modelar\/gerado\// },
]);

/* Medidas em tmp/gates/duracoes-dos-gates.json em 2026-12-17, todas abaixo de 2,5 s. */
export const CONFERENCIAS_RAPIDAS = Object.freeze([
  'typecheck', 'arquitetura:check', 'arquitetura:motor:check', 'bancada:fronteira:check', 'nome:check', 'essenciais:check',
  'mapa:check', 'reguas:check',
  'docs:toc:check', 'docs:links:check', 'planos:check', 'territorio:check', 'reguas:texto:check', 'decisoes:check', 'docs:estrutura:check',
  'docs:citacoes:check', 'mecanismos:check', 'leitura:obrigatoria', 'catalogo:check', 'ferramentas:check', 'ferramentas:registro:check',
  'rodadas:check', 'instrucoes:check', 'cerebro:check', 'verificacoes:check', 'banco-de-provas:check', 'calibracao:check',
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

/* O que o envio mudou desde `base`, commitado ou não, com os dois lados de cada renomeação (a receita renomeada para fora do
   formato salvo também o toca) e os caminhos acentuados crus (-z, sem as aspas e escapes do core.quotePath). `git(args)` devolve
   { status, stdout }. Sem base, ou com o git recusando, devolve null. */
export function listarAlterados(git, base) {
  if (!base) return null;
  const commitados = git(['diff', '--name-only', '--no-renames', '-z', `${base}...HEAD`]);
  const soltos = git(['status', '--porcelain', '--untracked-files=all', '--no-renames', '-z']);
  if (commitados.status !== 0 || soltos.status !== 0) return null;
  const lista = commitados.stdout.split('\0');
  const partes = soltos.stdout.split('\0');
  for (let i = 0; i < partes.length; i++) {
    const entrada = partes[i];
    if (entrada.length < 4) continue;
    lista.push(entrada.slice(3));
    /* com -z, a renomeação ou cópia traz o nome antigo como o campo seguinte */
    if (/[RC]/.test(entrada.slice(0, 2))) lista.push(partes[++i]);
  }
  return [...new Set(lista.filter(Boolean))];
}
