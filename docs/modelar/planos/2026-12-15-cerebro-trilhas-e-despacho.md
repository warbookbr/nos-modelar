# Cérebro, plano 3: Trilhas pelos eixos da demanda, com despacho de agentes

**Estado:** rascunho

**Núcleo:** não

**Território:** a declarar ao ativar. Previsto: um dado novo de Trilhas em `docs/modelar/roteiros/`, `tools/modelar/comecar.mjs`, `tools/mapa/pedido-ao-agente.mjs` e os testes deles, uma matriz de cobertura gerada e `docs/modelar/banco-de-provas/cerebro-trilhas-2026-12-15/`.

**Responsável:** a definir

**Repositório e base:** este repositório, depois dos planos 1 e 2 do Cérebro.

## Problema observado

As demandas do Modelar se combinam por eixos: tipo de objeto (28 classes em `ferramentas-por-objeto.json`), rigor (o caminho leve das peças do jogo, sem rodada nem crítico, e o caminho completo de homologação), destino (GLB de jogo, STEP, OBJ, simulação), origem da referência (medida declarada, foto, prancha, imagem gerada, nenhuma) e unidade (peça, família, montagem). Só o tipo de objeto é parâmetro do Roteador. O caminho leve mora num guia que nenhum roteiro cita, e não há como saber que combinações já foram provadas. Um fluxo otimizado por caso não fecha.

## Resultado

Os eixos são dado. Uma Trilha é a regra que, para uma combinação de eixos, diz o que ler, quais agentes despachar, com qual modelo e pedido, em que ordem, e quais conferências cobram o resultado. O Roteador recebe os eixos e devolve a Trilha montada; a sessão que conduz executa o despacho. Uma matriz de cobertura gerada mostra cada combinação como provada com evidência, existente sem prova ou em falta, e é o roadmap do que estudar. Na combinação em falta, o Roteador declara a lacuna e a Trilha mais próxima.

## Filtro Agent-First

- Pedido ao agente: USAR DIRETO `npm run pedido`, que já monta o pedido pelo plano.
- Eixos e Trilhas: ENVOLVER `ferramentas-por-objeto.json` e os roteiros num dado declarativo.
- Matriz: gerar do dado e do banco de provas, como o MAPA é gerado.

## Incluído

- Os eixos e as Trilhas como dado, com a composição por blocos.
- O despacho como resposta do Roteador (agente, modelo, pedido, ordem, conferência, quem julga).
- A matriz de cobertura gerada e a declaração de lacuna.
- O registro de uso lido como fila do que falta, com o que a IA procurou por fora.
- A lista de cinco a dez demandas alvo escrita pela pessoa como conjunto de aceite.

## Excluído

- Orquestrador próprio que chama modelos fora do Claude Code.
- Provar cada combinação: a prova de forma depende de objeto real e da pessoa.

## Gate de saída

1. A matriz reproduz, com evidência citada, o caso do jogo e um caso de homologação como duas Trilhas.
2. O Roteador declara a lacuna numa combinação vazia, com teste.
3. As demandas alvo da pessoa têm cada uma uma Trilha ou uma lacuna declarada.
4. CI verde até a main.

## Fatias

1. Eixos e formato das Trilhas.
2. Despacho na resposta do Roteador.
3. Matriz de cobertura e lacuna.
4. Fila de uso e fechamento.

## Riscos e parada

Parar se as Trilhas virarem um fluxo por objeto, ou se o despacho exigir que o Roteador crie agentes por conta própria.

## Fechamento

A preencher.
