# Cérebro, plano 2: o registro único das Instruções

**Estado:** rascunho

**Núcleo:** não

**Território:** a declarar ao ativar. Previsto: `docs/modelar/roteiros/roteiros.json`, `tools/mapa/roteiros.mjs` e o teste dele, um gate novo em `tools/mapa/` e `docs/modelar/banco-de-provas/cerebro-instrucoes-2026-12-15/`.

**Responsável:** a definir

**Repositório e base:** este repositório, depois do fechamento de [instruções curtas](2026-12-04-instrucoes-curtas.md), que ocupa as skills e os agentes.

## Problema observado

As Instruções da IA têm dois índices que divergem: o roteiro do `comecar` e a lista de skills e agentes que o harness carrega. Cinco skills, entre elas as duas maiores, não aparecem em roteiro nenhum, e a leitura delas não é medida por gate. Nenhuma conferência pegaria isso.

## Resultado

Toda regra, skill, agente e arquivo de apoio está registrado no dado do Roteador com a situação em que se abre. Skills e agentes continuam como a parte que o harness executa (disparo pela descrição, ferramentas, modelo, contexto isolado, passos e proibições), e o resto é servido pelo Roteador.

## Filtro Agent-First

- Registro: REFATORAR `roteiros.json` para listar também skills, agentes e apoios.
- Gate: USAR DIRETO o padrão do registro de ferramentas, que recusa entrada sem arquivo e arquivo sem entrada.

## Incluído

- O registro completo e o gate que recusa instrução fora dele, com defeito plantado.
- O orçamento de leitura somando cada apoio registrado.

## Excluído

- Reescrever o texto das skills e agentes.

## Gate de saída

1. O gate novo reprova a skill fora do registro e passa a árvore em dia.
2. As cinco skills hoje fora dos roteiros registradas ou removidas por decisão da pessoa.
3. CI verde até a main.

## Fatias

1. Formato do registro e migração.
2. Gate e fechamento.

## Riscos e parada

Parar se o registro passar a repetir o texto das skills em vez de apontar para elas.

## Fechamento

A preencher.
