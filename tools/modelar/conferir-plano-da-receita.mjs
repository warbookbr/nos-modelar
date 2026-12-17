/**
 * Confere as `medidas` declaradas no PLANO contra a TABELA da receita: cada medida diz os milímetros, o caminho na TABELA e o
 * fator que leva o número da TABELA à medida (2 para uma meia largura). Reprova quando os dois diferem em mais de 0,5 mm.
 * Os PONTOS saem da própria TABELA e não pegam a TABELA errada; esta conferência pega. Plano sem `medidas` não é conferido.
 */
import { normalizarPlanoDeModelagem } from '../../src/autoria/plano-de-modelagem.js';

export const TOLERANCIA_DA_MEDIDA_MM = 0.5;

function valorNaTabela(tabela, caminho) {
  let atual = tabela;
  for (const chave of caminho.split('.')) {
    if (!atual || typeof atual !== 'object' || !Object.hasOwn(atual, chave)) return undefined;
    atual = atual[chave];
  }
  return atual;
}

/** Devolve a lista de divergências, cada uma com `mensagem` de recebido, esperado e conserto; vazia quando confere. */
export function conferirPlanoDaReceita(plano, tabela, { peca = '<peça>' } = {}) {
  const normal = plano?.formato ? plano : normalizarPlanoDeModelagem(plano);
  if (!normal?.medidas) return [];
  const achados = [];
  for (const m of normal.medidas) {
    const bruto = valorNaTabela(tabela, m.tabela);
    if (typeof bruto !== 'number' || !Number.isFinite(bruto)) {
      achados.push({ nome: m.nome, mensagem: `'${m.nome}': o PLANO cita TABELA.${m.tabela}, que não é número na TABELA (recebido ${JSON.stringify(bruto)}); esperado o caminho de um número. Conserte o caminho em PLANO.medidas e confira com \`npm run guarda:acervo -- ${peca}\`.` });
      continue;
    }
    const daTabela = bruto * m.fator;
    const diferenca = Math.abs(daTabela - m.milimetros);
    if (diferenca > TOLERANCIA_DA_MEDIDA_MM) {
      achados.push({ nome: m.nome, recebido: daTabela, esperado: m.milimetros, mensagem: `'${m.nome}': TABELA.${m.tabela} × ${m.fator} dá ${+daTabela.toFixed(3)} mm (recebido), e o PLANO diz ${m.milimetros} mm (esperado); diferença de ${+diferenca.toFixed(3)} mm, acima de ${TOLERANCIA_DA_MEDIDA_MM} mm. Conserte a TABELA ou a medida do PLANO, a que estiver errada, e confira com \`npm run guarda:acervo -- ${peca}\`.` });
    }
  }
  return achados;
}

/** O motivo de reprovação da guarda, ou `null`. */
export function motivoDoPlanoDaReceita(plano, tabela, opcoes = {}) {
  const achados = conferirPlanoDaReceita(plano, tabela, opcoes);
  return achados.length ? `${achados.length} MEDIDA(S) DO PLANO FORA DA TABELA\n${achados.map((a) => `  ${a.mensagem}`).join('\n')}` : null;
}
