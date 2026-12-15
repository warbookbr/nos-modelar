# Cérebro, plano 1: o Roteador servindo o Estado do objeto

**Estado:** rascunho

**Núcleo:** não

**Território:** a declarar ao ativar. Previsto: `tools/modelar/comecar.mjs` e o teste dele, `docs/modelar/roteiros/roteiros.json`, `tools/mcp/perfis/comecar.mjs`, um módulo novo de leitura do Estado em `tools/modelar/` e `docs/modelar/banco-de-provas/cerebro-estado-2026-12-15/`.

**Responsável:** a definir

**Repositório e base:** este repositório. Sucessor indicado na seção "Abertura do sucessor" de [instruções curtas](2026-12-04-instrucoes-curtas.md); só se ativa depois do fechamento dele.

## Problema observado

Nos ensaios pareados do plano das instruções curtas, cada execução leu de 108 mil a 209 mil bytes antes de escrever o primeiro passo, quase tudo código de ferramenta e pranchas de outros objetos achados por busca da própria IA. Encurtar a skill melhorou a obediência e não baixou esse custo. O roteador hoje entrega documentos por roteiro e ferramentas por tipo de objeto, mas não entrega os dados do objeto em trabalho nem sabe em que ponto a tarefa está.

## Resultado

O Cérebro é o sistema de informação da IA no Modelar, com cinco partes: Instruções, Memória, Estado, Trilhas e Roteador. Este plano dá ao Roteador a leitura do Estado: com a peça e o objeto como parâmetros, o `comecar` devolve o ponto em que a tarefa está (sem rodada, reprovada, aprovada), o passo seguinte, e os trechos que a tarefa usa (o PLANO da receita, a última rodada e o veredito, o dossiê, a ajuda do comando no lugar do código dele), em camadas: a primeira curta, as seguintes por pedido.

## Filtro Agent-First

- Leitura das rodadas, do dossiê e do aceite: USAR DIRETO `leitura-das-rodadas.mjs`, `aceites-e-envio.mjs` e o gerador do dossiê.
- Ponto da tarefa: ENVOLVER o que o `fluxo:objeto` já calcula.
- Camadas: REFATORAR a entrega por âncora e o "abrir só quando" do `comecar`.

## Incluído

- O módulo de leitura do Estado e os parâmetros de peça e objeto no `comecar` e no MCP.
- A entrega em camadas, com a medida em bytes de cada camada.
- O ensaio pareado com o número de execuções fixado antes pela variação já medida.

## Excluído

- O registro das Instruções, as Trilhas e a Memória, que têm planos próprios.
- O despacho de agentes.

## Gate de saída

1. A leitura até o primeiro passo cai mais que a variação entre execuções no ensaio pareado, com os mesmos passos cumpridos.
2. O teste do Estado nos dois sentidos, com objeto sem rodada, reprovado e aprovado.
3. CI verde até a main.

## Fatias

1. Leitura do Estado e o ponto da tarefa.
2. Entrega em camadas com medida.
3. Ensaio pareado e fechamento.

## Riscos e parada

Parar se o Estado precisar conhecer um domínio de objeto dentro do código, em vez de ler o que o objeto declara.

## Fechamento

A preencher.
