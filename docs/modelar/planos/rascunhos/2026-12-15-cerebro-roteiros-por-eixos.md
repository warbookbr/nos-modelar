# Cérebro, plano 3: roteiros por eixos da demanda, com lacuna declarada e despacho

**Estado:** cancelado

**Núcleo:** não

**Território:** a declarar ao ativar. Previsto: `docs/modelar/roteiros/`, `tools/modelar/comecar.mjs`, `tools/mapa/pedido-ao-agente.mjs` e os testes deles, uma cobertura gerada e `docs/modelar/banco-de-provas/cerebro-eixos-2026-12-15/`.

**Responsável:** a definir

**Repositório e base:** este repositório, depois dos planos 2 e 6 do Cérebro. Antes de ativar, a pessoa escreve de cinco a dez demandas alvo, que são o conjunto de aceite.

## Problema observado

As demandas do Modelar se combinam por eixos: tipo de objeto (28 classes em `ferramentas-por-objeto.json`), rigor (o caminho leve das peças do jogo, sem rodada nem crítico, e o completo de homologação), destino (GLB de jogo, STEP, OBJ, simulação), origem da referência (medida declarada, foto, prancha, imagem gerada, nenhuma) e unidade (peça, família, montagem). Só o tipo é parâmetro do Roteador, o caminho leve mora num guia que nenhum roteiro cita, e o produto dos eixos dá 3.360 combinações, quase todas sem caso. Um fluxo otimizado por caso não fecha.

## Resultado

O roteiro, que hoje é a intenção declarada, ganha eixos. Os blocos (o que ler, quais agentes e em que ordem, quais conferências cobram, quem julga) são dado, e a resposta do Roteador é o roteiro resolvido para aquela combinação. Os agentes são citados pelo nome; o modelo e as ferramentas ficam no cabeçalho de cada agente. As conferências moram em `tools/` e no CI e são citadas por identificador, que um gate recusa se não existir. A cobertura é contada por valor de eixo e por bloco, mais as demandas alvo, cada uma como provada com evidência, existente sem prova ou em falta: é o roadmap do que estudar. Na combinação sem caso, o Roteador declara a lacuna e o roteiro mais próximo, por uma ordem de eixos declarada no dado; no rigor completo, a lacuna para e pergunta à pessoa. A sessão que conduz executa o despacho.

## Filtro Agent-First

- Pedido ao agente: REFATORAR `npm run pedido` para montar o despacho do roteiro resolvido.
- Eixos: ENVOLVER `ferramentas-por-objeto.json` e os roteiros atuais.
- Cobertura: gerar do dado e do banco de provas, como o MAPA.

## Incluído

- Fatia A: eixos, blocos, resolução, lacuna e cobertura.
- Fatia B: o despacho na resposta do Roteador.
- A triagem de entrada: toda resposta do Roteador a uma demanda nova a classifica como reuso direto, lacuna de roteiro, ferramenta nova, documentação, melhoria do núcleo (que pede plano com `**Núcleo:** sim`) ou fora de escopo, pelo índice e pela cobertura, e a lacuna entra na fila do que estudar.

## Excluído

- Orquestrador próprio fora do Claude Code; workflows para o laço ficam para depois deste plano.
- Provar cada combinação, porque a prova de forma depende de objeto real e da pessoa.

## Gate de saída

1. A cobertura reproduz, com evidência citada, o caso do jogo e um caso de homologação como dois roteiros resolvidos.
2. O Roteador declara a lacuna numa combinação vazia, com teste, e para no rigor completo.
3. Cada demanda alvo tem roteiro resolvido ou lacuna declarada.
4. Obediência: em uma execução real por demanda de controle, a transcrição mostra os agentes na ordem que o roteiro deu, contra um caso de controle sem o despacho.
5. O gate de identificador de conferência reprova o inexistente, com defeito plantado, usando o índice do contrato das verificações (plano 6).
6. A triagem dá a classe certa para as demandas alvo e para um caso plantado de cada classe, com teste.
7. CI verde até a main.

## Fatias

1. Eixos e blocos.
2. Resolução, lacuna e cobertura.
3. Despacho.
4. Prova de obediência e fechamento.

## Riscos e parada

Parar se os roteiros virarem um fluxo por objeto, ou se o despacho exigir que o Roteador crie agentes.

## Fechamento

Cancelado em 21 de dezembro de 2026 por decisão da pessoa, que aprovou outro rumo para o Cérebro: "Sim, aprovo" (por: brigsd, 2026-12-21), sobre o documento "Cérebro por revelação progressiva". O rumo novo é o plano [Cérebro por etapa e técnica](2026-12-21-cerebro-por-etapa-e-tecnica.md), sem medição contínua nem bateria agendada.
