/* rodadas.js — a conversa entre quem produz e o crítico, com limite. Vale
   para o mapa de partes e para a prancha.
 *
 * O desenhador põe as sementes e gera o pacote; o crítico, sem saber como as
 * sementes foram postas, compara o pacote com a imagem e dá nota de 0 a 10.
 * Nota 9 ou mais fecha. Abaixo disso os defeitos voltam ao desenhador, até
 * três rodadas; depois da terceira sem nota 9 a decisão é da pessoa. Cada
 * rodada guarda as sementes que foram julgadas, para a seguinte não repetir
 * tentativa. */
export const NOTA_MINIMA = 9;
export const LIMITE_DE_RODADAS = 3;

/** Quantas rodadas passaram desde o último fechamento por nota: o desenho que muda depois de fechado começa outra contagem. */
export const rodadasSemNota = (rodadas) => rodadas.length - 1 - rodadas.findLastIndex((r) => r.veredito.nota >= NOTA_MINIMA);

export function validarRodada(rodada) {
  if (!rodada || typeof rodada !== 'object') throw new Error('a rodada é um objeto.');
  if (!Number.isInteger(rodada.numero) || rodada.numero < 1) throw new Error("'numero' é inteiro a partir de 1.");
  /* O que foi julgado fica guardado: as sementes no mapa de partes (`regioes`), as
     escolhas do agente na prancha (`julgado`). */
  const julgado = rodada.regioes ?? rodada.julgado;
  if (!julgado || typeof julgado !== 'object') throw new Error("'regioes' ou 'julgado' guarda o que foi julgado.");
  const { veredito } = rodada;
  if (!veredito || typeof veredito.nota !== 'number' || veredito.nota < 0 || veredito.nota > 10) throw new Error("'veredito.nota' é número de 0 a 10.");
  if (!Array.isArray(veredito.defeitos)) throw new Error("'veredito.defeitos' é lista, vazia quando não há defeito.");
  if (veredito.nota < NOTA_MINIMA && !veredito.defeitos.length) throw new Error(`nota abaixo de ${NOTA_MINIMA} sem defeito apontado não diz ao desenhador o que corrigir.`);
  return rodada;
}

/* O aceite humano fecha a série seja qual for a nota: só a pessoa o dá, com
   quem, quando, os defeitos que ficaram abertos e as pendências escritas.
   Nenhum agente o usa por conta própria. */
export function proximaAcao(rodadas, aceite = null) {
  if (aceite) return { acao: 'fechou', motivo: `aceite humano (${aceite.por}).`, aceite: true, por: aceite.por, pendencias: aceite.pendencias ?? '', defeitos: aceite.defeitos ?? [] };
  if (!rodadas.length) return { acao: 'desenhar', motivo: 'nenhuma rodada ainda.' };
  const ultima = rodadas.at(-1);
  /* a rodada de antes de `por` existir não diz quem julgou, e fica como está */
  const por = ultima.por ?? ultima.veredito.por ?? null;
  if (ultima.veredito.nota >= NOTA_MINIMA) return { acao: 'fechou', motivo: `nota ${ultima.veredito.nota} na rodada ${ultima.numero}${por ? `, por ${por}` : ''}.`, por };
  const sem = rodadasSemNota(rodadas);
  if (sem >= LIMITE_DE_RODADAS) return { acao: 'humano', motivo: `${sem} rodadas sem nota ${NOTA_MINIMA}; a decisão é da pessoa.` };
  return { acao: 'desenhar', motivo: `nota ${ultima.veredito.nota} na rodada ${ultima.numero}.`, defeitos: ultima.veredito.defeitos };
}
