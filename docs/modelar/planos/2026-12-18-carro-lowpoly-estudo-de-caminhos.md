# Carro low poly de base, plano 3: caminhos comparados e a skill de carro low poly

**Estado:** concluído

**Núcleo:** não

**Território:** `.claude/skills/modelar-carro-low-poly/`, `docs/modelar/banco-de-provas/carro-lowpoly-caminhos-2026-12-18/`

**Responsável:** a IA da sessão conduz; a pessoa ativou: "sim, aprovo e pode ativar o terceiro plano do carro" (por: brigsd, 2026-12-22).

**Repositório e base:** este repositório, depois de `a8976f78c`, com o [motor e o padrão do gerador](../decisoes/PLANOS-ENCERRADOS.md) prontos.

## Problema observado

O carro low poly é objeto de estudo (skill `objeto-de-estudo`). Com a prancha e o motor prontos, falta saber qual caminho de trabalho é o mais prático e seguro para uma IA modelar um carro low poly novo, e quanto do roteiro dá para cortar. Um caminho curto, sem planejamento nem crítico, já foi tentado num trabalho anterior e deu resultado ruim, mas não se mediu em que condição ele funcionaria.

## Resultado

Três caminhos medidos no mesmo carro novo, com os mesmos números, e uma skill de carro low poly com o caminho que a medida apoiar, provada por uma IA que não participou do estudo.

## Filtro Agent-First

A skill: **ENVOLVER**. Ela diz quando usar o gerador, com que passos e quando parar, e não repete o que o contrato da família e o `npm run lugar` já entregam.

## O carro novo e o pedido

A pessoa escolheu o carro entre três opções por imagem: "O urbano" (por: brigsd, 2026-12-23). O pedido que os três caminhos recebem é um arquivo só, igual byte a byte: o tipo, o caráter em palavras, as medidas gerais (comprimento, largura, altura) e o visual do carro de base. As imagens das opções saíram do próprio gerador; por isso elas e os parâmetros delas ficam fora do pedido, para não entregar a resposta aos caminhos que usam o gerador, e nenhum agente recebe o caminho delas. O carro escolhido é um sedã, coberto pelo gerador.

## Os três caminhos

Cada um é feito por agente novo, em cópia própria do repositório, sem saber dos outros.

1. Roteiro inteiro: alinhamento, prancha, receita escrita sem a família `carro-lowpoly`, medida e crítico, até o crítico aprovar ou três rodadas.
2. Gerador com roteiro: o gerador no lugar da prancha e da receita, com alinhamento, medida e crítico, até o crítico aprovar ou três rodadas.
3. Caminho curto: o gerador uma vez, as conferências automáticas e uma olhada do próprio agente nas vistas, sem prancha e sem crítico.

As perguntas que o alinhamento faria à pessoa são respondidas só pelo pedido; a que ele não responde é anotada e o agente segue com a escolha dele. Assim a pessoa não é chamada três vezes.

## Incluído

- o pedido, os três carros, medidos, e a folha com os três lado a lado, sem dizer qual é qual;
- a escolha da pessoa e as correções que ela pedir;
- a skill, com o limite do que o gerador cobre, e a prova dela;
- a tabela de tentativas no banco de provas.

## Excluído

- carro que o gerador não cobre (dois volumes, perua, picape): pede forma nova, com aprovação própria;
- a tarefa na bateria de tarefas padrão, prevista no rascunho: a bateria foi cancelada em 2026-12-21; no lugar, o pedido e o carro escolhido ficam no banco de provas como a prova da skill;
- mudança no gerador ou no núcleo: defeito achado vai ao backlog ou a um plano próprio.

## Gate de saída

1. os três caminhos com o mesmo pedido (mesmo sha256) e, para cada um, sete números gravados: rodadas, defeitos por tipo, perguntas sem resposta, tempo de relógio, tokens, chamadas de ferramenta e triângulos;
2. cada carro com comprimento, largura e altura a até 5 mm do pedido, 0 malha aberta e até 2.000 triângulos, ou a falha registrada como resultado do caminho;
3. a escolha da pessoa gravada com as palavras dela, vista sem saber qual caminho fez cada carro, e o número de correções que ela pediu em cada um;
4. a skill com até 500 palavras, e as partes do roteiro que ela corta justificadas pelos números do item 1;
5. a skill provada por 2 agentes novos: 1 faz o carro escolhido só com ela e o pedido, com as medidas do item 2, e 1 recebe o pedido de uma picape e para, dizendo que o gerador não a cobre.

Um carro por caminho não separa o caminho do acaso: a skill só corta etapa quando a diferença for grande, e o texto dela diz que a medida é de uma execução.

## Fatias

1. O pedido, os três caminhos e a folha cega para a pessoa.
2. A skill, a prova e o fechamento.

## Riscos e parada

Parar se um caminho exigir modelagem nova além do carro escolhido, sem a aprovação da pessoa. O caminho que passar de três rodadas para e entra na folha como estiver.

## Andamento

Fatia 1, em 2026-12-23: os três carros feitos e medidos, e a pessoa escolheu o B, do gerador com roteiro, sem saber o caminho ([tentativas](../banco-de-provas/carro-lowpoly-caminhos-2026-12-18/TENTATIVAS.md)). Os dois caminhos com crítica pararam na segunda rodada, com a nota 8 repetida e sem defeito estrutural.

## Fechamento

Concluído em 2026-12-23. Os cinco itens do gate estão cumpridos, com os números nas [tentativas](../banco-de-provas/carro-lowpoly-caminhos-2026-12-18/TENTATIVAS.md). O gerador substitui a prancha e a receita à mão; o alinhamento e uma rodada de crítica ficam, porque o caminho curto deixou passar a linha da porta sobre o arco e a cabine para a frente. O estudo é de uma execução por caminho, num carro só. O que mudou no projeto por causa do objeto: a skill, e no backlog a restrição da porta contra o arco, o pedido em texto que não chega ao crítico e as formas que faltam no gerador.

Devolução ao Cérebro: `.claude/skills/modelar-carro-low-poly/SKILL.md`, `docs/modelar/banco-de-provas/carro-lowpoly-caminhos-2026-12-18/TENTATIVAS.md`.
