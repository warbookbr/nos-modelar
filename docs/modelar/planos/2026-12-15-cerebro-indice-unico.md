# Cérebro, plano 1: o índice único das Instruções e do Conhecimento

**Estado:** rascunho

**Núcleo:** não

**Território:** a declarar ao ativar. Previsto: um gerador de índice e um gate em `tools/mapa/`, com testes, o cabeçalho das skills e dos agentes em `.claude/` (depois do fechamento das instruções curtas), `docs/modelar/roteiros/roteiros.json` só para as citações, e `docs/modelar/banco-de-provas/cerebro-indice-2026-12-15/`.

**Responsável:** a definir

**Repositório e base:** este repositório, depois do fechamento de [instruções curtas](2026-12-04-instrucoes-curtas.md), que detém as skills, os agentes, `roteiros.json` e `roteiros.test.mjs`.

## Problema observado

O Cérebro é o sistema de informação da IA no Modelar, com quatro partes: Instruções (o que diz à IA como trabalhar e o harness carrega ou um roteiro manda ler), Conhecimento (o resto dos documentos, em nós), Situação do objeto (derivada dos arquivos do objeto em trabalho) e Roteador (recebe a tarefa, resolve o roteiro pelos eixos e entrega em camadas). Cérebro é nome de conversa, não de arquivo, campo ou comando.

Hoje as Instruções têm dois índices que divergem, o `roteiros.json` e o cabeçalho das skills e dos agentes. Pela busca do nome em `roteiros.json` em 2026-12-15, quatro skills (absorver-ajuste-da-bancada, contorno-da-imagem, desenhar-prancha, prancha-dos-contornos) e cinco dos seis agentes não aparecem em roteiro nenhum; a contagem se refaz na ativação. A instrução do servidor MCP e o `REGRAS-DOS-AGENTES.md` também ficam fora de qualquer índice. Nenhuma conferência pega isso.

## Resultado

Um formato de cabeçalho só (YAML no topo, que as skills já usam e o Obsidian lê como propriedades) e um índice só, gerado, como o MAPA. Cada nó declara tipo, assuntos de uma lista fechada, `vigencia` (vigente ou encerrado), o que substitui, em que se apoia e a condição de abertura. As Instruções são o subconjunto que o harness carrega ou que um roteiro cita; o Conhecimento é o resto. O plano 4 reutiliza este formato, sem índice próprio.

## Filtro Agent-First

- Índice: GERAR do cabeçalho que cada skill e agente já tem, como o registro de ferramentas é conferido, sem lista mantida à mão.
- Gate: USAR DIRETO o padrão do registro de ferramentas, nos dois sentidos.

## Incluído

- O formato do cabeçalho, o índice gerado e o gate: toda skill e todo agente é citado por um roteiro ou declara que se abre só pela descrição, e todo apoio tem condição de abertura.
- O orçamento: o corpo da skill soma no orçamento do roteiro, e cada apoio entra como custo condicional à parte.
- `REGRAS-DOS-AGENTES.md` e a instrução do servidor MCP no índice.
- A conferência dos planos (`planos.mjs`) recusando gate de saída de ensaio ou medida sem número.
- A devolução ao Cérebro: o Fechamento de todo plano concluído declara o que entrou no Cérebro (nó novo, nó atualizado, roteiro, verificação, ou nada com o motivo), com o caminho de cada um, e `planos.mjs` e `encerrarPlano` recusam o fechamento sem essa declaração ou com caminho inexistente.

## Excluído

- Reescrever o texto das skills e agentes.
- Os documentos de Conhecimento, que são do plano 4.

## Gate de saída

1. O gate reprova a skill, o agente e o apoio fora do índice, com defeito plantado, e passa a árvore em dia.
2. Toda skill e todo agente citado ou declarado, contados na ativação.
3. `planos.mjs` reprova o gate de saída sem número e o fechamento sem a devolução ao Cérebro, com teste.
4. CI verde até a main.

## Fatias

1. Formato do cabeçalho e índice gerado.
2. Gate e orçamento condicional.
3. Recusa de gate sem número e fechamento.

## Riscos e parada

Parar se o índice passar a repetir o texto das instruções em vez de apontar para elas, ou se os orçamentos recém baixados estourarem.

## Fechamento

A preencher.
