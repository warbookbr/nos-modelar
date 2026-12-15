# Cérebro, plano 6: o contrato das verificações

**Estado:** rascunho

**Núcleo:** não

**Território:** a declarar ao ativar. Previsto: um gerador do índice das verificações e um gate em `tools/mapa/` ou `tools/gates/`, com testes, `tools/gates.mjs` (o teto por arquivo deixando de ser só aviso), o cabeçalho dos 44 gates registrados e `docs/modelar/banco-de-provas/cerebro-verificacoes-2026-12-15/`.

**Responsável:** a definir

**Repositório e base:** este repositório, depois do plano 1 do Cérebro, cujo formato de cabeçalho e índice ele reutiliza, e antes dos planos 3 e 5, que citam as verificações por identificador.

## Problema observado

Os 44 gates estão no registro de ferramentas com uma frase do que conferem, mas os 766 arquivos de teste não têm registro. Todo arquivo precisa de comentário de cabeçalho (`mapa:check`), e o costume é abrir com "Medido em <data>" e o problema que motivou o teste, mas o texto é livre e nada o confere. O tempo de cada arquivo de teste já é medido e guardado, e o teto de 120 segundos por arquivo (`TETO_POR_ARQUIVO_DE_TESTE_MS`) só gera aviso. Nada obriga uma verificação nova a dizer o defeito que pega, o escopo, a camada em que roda, o teto de tempo, a origem e a prova de que reprova. A brecha foi notada pela pessoa, e nenhuma conferência a pegaria.

## Resultado

Toda verificação (gate ou arquivo de teste) tem um cabeçalho no formato do plano 1 com: o defeito que pega, o escopo (arquivos ou pastas), a camada (rápido, lento ou só no CI), o teto de tempo, a origem (o achado e a data) e a prova de defeito plantado (o teste ou o caso que mostra a reprovação). O tempo real não se declara à mão: vem da medida que a bateria e o CI já guardam, e o gate reprova a verificação cuja medida passa do teto declarado. Cada verificação ganha um identificador estável no índice, que os roteiros por eixos e a bateria citam.

## Filtro Agent-First

- Formato e índice: USAR DIRETO os do plano 1.
- Tempo medido: USAR DIRETO `duracaoGuardada` e os pesos dos testes lentos.
- Defeito plantado: ENVOLVER o padrão de `recusas-exercitadas`, que já confere recusa com teste.
- Registro dos gates: ENVOLVER `registro-de-ferramentas.json`, que já tem `faz` e `tipo: gate`.

## Incluído

- O cabeçalho completo nos 44 gates e em toda verificação nova a partir da ativação.
- Para os testes antigos, uma declaração gerada do que já se mede (camada, tempo, origem pelo histórico do Git), marcada como gerada, e a contagem dos pendentes, que só pode cair de um envio para o outro.
- O teto por arquivo passando de aviso a reprovação para as verificações com cabeçalho completo.

## Excluído

- Reescrever os testes antigos de uma vez.
- Mudar o que cada verificação confere.

## Gate de saída

1. O gate reprova a verificação nova sem cabeçalho completo e a que passa do teto, com defeito plantado nos dois casos, e passa a árvore em dia.
2. Os 44 gates com cabeçalho completo, e os testes antigos com declaração gerada.
3. A contagem de pendentes gravada e conferida para só cair.
4. CI verde até a main.

## Fatias

1. Campos do cabeçalho e índice das verificações.
2. Os 44 gates e o teto como reprovação.
3. Declaração gerada dos antigos, a contagem que só cai e o fechamento.

## Riscos e parada

Parar se a declaração gerada dos testes antigos precisar de revisão à mão de mais de 50 arquivos, ou se o teto como reprovação derrubar o CI por variação de máquina; nesse caso o teto passa a valer sobre a mediana das últimas cinco medidas.

## Fechamento

A preencher.
