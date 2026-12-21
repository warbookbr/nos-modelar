# Cérebro, plano 2: o Roteador servindo a Situação do objeto, nos pontos do harness

**Estado:** cancelado

**Núcleo:** não

**Território:** a declarar ao ativar. Previsto: `tools/modelar/comecar.mjs` e o teste dele, `tools/mcp/perfis/comecar.mjs`, `tools/mapa/pedido-ao-agente.mjs` e o teste dele, um módulo novo de leitura da Situação em `tools/modelar/`, `.claude/settings.json` e o script dos ganchos, e `docs/modelar/banco-de-provas/cerebro-situacao-2026-12-15/`.

**Responsável:** a definir

**Repositório e base:** este repositório, depois dos planos 1 e 5 do Cérebro, medido pela bateria. Sucessor indicado na seção "Abertura do sucessor" de [instruções curtas](../../decisoes/PLANOS-ENCERRADOS.md).

## Problema observado

Nos ensaios pareados das instruções curtas, os agentes despachados leram de 108 mil a 209 mil bytes antes de escrever o primeiro passo, quase tudo código de ferramenta e pranchas de outros objetos achados por busca. Esses agentes recebem um pedido e não passam pelo `comecar`. Encurtar a skill melhorou a obediência e não baixou o custo; em outubro, dar o dado pronto baixou a leitura de 158.796 para 80.565 bytes. A entrega hoje depende de a IA lembrar de chamar o Roteador, e o registro de uso (`.diario/uso.jsonl`) fica fora do Git, só vê as chamadas ao `comecar` e se perde na sessão de nuvem. A ferramenta MCP `comecar` só aceita `roteiro`, sem o `--objeto` da linha de comando.

## Resultado

O Roteador lê a Situação do objeto, sempre derivada dos arquivos dele (sem rodada, reprovado, aprovado, o PLANO da receita, a última rodada e o veredito, o dossiê, a ajuda do comando no lugar do código), e a entrega em camadas nos pontos que o harness controla: o `npm run pedido` monta o pedido do agente com os trechos da Situação, um gancho de início de sessão injeta a primeira camada sem pedido, e um gancho depois de cada leitura grava o que a sessão abriu, num resumo versionado. A linha de comando e o MCP aceitam os mesmos parâmetros.

## Filtro Agent-First

- Leitura das rodadas, do dossiê e do aceite: USAR DIRETO `leitura-das-rodadas.mjs`, `aceites-e-envio.mjs` e o gerador do dossiê.
- Ponto da tarefa: ENVOLVER o que o `fluxo:objeto` já calcula.
- Pedido: REFATORAR `montarPedido`, que hoje só aceita plano e fatia, para aceitar objeto.
- Ganchos: finos, só chamam o Roteador, com tempo limite e falha silenciosa como o `uso.mjs`; a outra IA de `comunicacao.md` não recebe ganchos, então nenhuma lógica mora neles.

## Incluído

- Fatia de diagnóstico antes de tudo: pelas sete transcrições, com `medir:transcricao`, os arquivos mais lidos antes do primeiro passo, e só então a escolha dos trechos.
- O módulo da Situação, o pedido com objeto, a paridade MCP e os dois ganchos.
- O resumo versionado do registro de leitura, que vira a medida corrente e a fila do que falta.
- O teto em bytes da primeira camada, cobrado pelo `leitura:obrigatoria`.

## Excluído

- Os roteiros por eixos e o despacho, do plano 3.
- Orquestrador fora do Claude Code.

## Gate de saída

1. Em duas tarefas diferentes, com cinco execuções por lado fixadas antes, os bytes lidos até a primeira escrita caem ao menos 30% na mediana e mais que a maior variação medida no próprio lado, com os mesmos passos cumpridos. O número de execuções e o limiar se confirmam na ativação pela variação já medida.
2. A Situação testada nos dois sentidos, com objeto sem rodada, reprovado e aprovado.
3. A primeira camada abaixo do teto, e a mesma resposta pela linha de comando e pelo MCP.
4. Os ganchos com tempo limite testado, e a sessão segue igual quando eles falham.
5. CI verde até a main.

## Fatias

1. Diagnóstico pelas transcrições.
2. Situação e pedido com objeto.
3. Ganchos e registro de leitura.
4. Ensaio e fechamento.

## Riscos e parada

Parar se a Situação precisar conhecer um domínio de objeto dentro do código, se a primeira camada passar do teto, ou se um gancho atrasar o início da sessão além do tempo limite.

## Ideias da pessoa para depois da bateria

Registradas em 2026-12-18, a pedido da pessoa ("Sim, pode registrar as duas ideias no rascunho do Roteador", por: brigsd, 2026-12-18). Nenhuma entra antes da bateria de tarefas, que mede se o que o Roteador serve ajuda ou atrapalha.

O Roteador que aprende com o histórico (a pessoa o chamou de Garçom). Cada tarefa grava o que foi servido, como terminou (conferências, aprovação da pessoa) e quanto custou. Em três passos: primeiro o registro e a bateria; depois o Roteador lê o histórico e propõe mudanças no que serve, e a pessoa aprova cada uma; por último, com algumas centenas de tarefas registradas, um teste de escolha automática (bandido contextual) dentro de limites e conferido pela bateria. O aprendizado por reforço do próprio modelo fica fora, porque os pesos não são acessíveis e as tentativas são poucas e caras. A preocupação da pessoa que guia isto: o sistema que serve a coisa errada deixa a IA cega e entrega menos do que o projeto consegue.

As perguntas que pedem prova, servidas em momentos fixos. Para o crítico, uma vez por imagem, como as perguntas do brief e as das famílias. Para o modelador, ao terminar cada parte e antes de declarar a peça pronta, com perguntas que pedem número ou comparação e não opinião, como "qual a altura que você fez, e qual a da prancha?" e "que medida desta parte você não tirou de lugar nenhum?". A medida antes de modelar continua sendo a base: a pergunta confere que a medida foi usada.

A [revisão de 2026-12-18](../../banco-de-provas/cerebro-revisao-2026-12-18/README.md) trocou o bandido contextual por um Roteador de propostas sobre o sinal de leitura, com limites escritos. Por recomendação de quem conduz, a medir na ativação, cada tarefa registra o caminho seguido (roteiro completo ou atalho) e como terminou; acrescentar ao que se serve pode vir de qualquer tarefa, e cortar só vem de tarefa com roteiro completo e aprovada, com a bateria mostrando que o resultado não piora. A pessoa não valida o mecanismo: ela vê o resultado medido de cada proposta.

## Fechamento

Cancelado em 21 de dezembro de 2026 por decisão da pessoa, que aprovou outro rumo para o Cérebro: "Sim, aprovo" (por: brigsd, 2026-12-21), sobre o documento "Cérebro por revelação progressiva". O rumo novo é o plano [Cérebro por etapa e técnica](2026-12-21-cerebro-por-etapa-e-tecnica.md), sem medição contínua nem bateria agendada.
