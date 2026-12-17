# Cérebro, plano 1: o índice único das Instruções e do Conhecimento

**Estado:** concluído

**Decisão:** "Esse plano esta bem detalhado? Pode ativar ele sim" (por: brigsd, 2026-12-17).

**Núcleo:** não

**Território:** `tools/mapa/indice-do-cerebro.mjs`, `tools/mapa/indice-do-cerebro.test.mjs`, `tools/mapa/roteiros.mjs`, `tools/mapa/roteiros.test.mjs`, `tools/mapa/instrucoes-curtas.mjs`, `tools/mapa/instrucoes-curtas.test.mjs`, `docs/modelar/roteiros/`, a página gerada indice-do-cerebro.md em `docs/modelar/gerado/`, `.claude/skills/`, `.claude/agents/`, `.claude/REGRAS-DOS-AGENTES.md`, `docs/modelar/banco-de-provas/cerebro-indice-2026-12-15/`, `package.json`, `tools/gates.mjs`, `tools/gates/risco.mjs`, `.github/workflows/ci.yml`, `tools/registro-de-ferramentas.json`, `tools/README.md`, `tools/mapa/planos.mjs`, `tools/mapa/planos.test.mjs`, `tools/mapa/tentativas-dos-planos.test.mjs`

**Responsável:** sessão que conduz o Cérebro

**Repositório e base:** este repositório, sobre a main de 2026-12-17 (9ec4a3137), depois do fechamento do plano das instruções curtas e do plano dos consertos de ferramenta, que liberaram as skills, os agentes e os roteiros.

## Problema observado

O Cérebro é o sistema de informação da IA no Modelar, com quatro partes: Instruções (o que diz à IA como trabalhar e o harness carrega ou um roteiro manda ler), Conhecimento (o resto dos documentos, em nós), Situação do objeto (derivada dos arquivos do objeto em trabalho) e Roteador (recebe a tarefa, resolve o roteiro pelos eixos e entrega em camadas). Cérebro é nome de conversa, não de arquivo, campo ou comando.

Hoje as Instruções têm dois índices que divergem, o `roteiros.json` e o cabeçalho das skills e dos agentes. Pela busca do nome em `roteiros.json` refeita na ativação, em 2026-12-17, quatro das dez skills (absorver-ajuste-da-bancada, contorno-da-imagem, desenhar-prancha, prancha-dos-contornos) e cinco dos seis agentes (critico-visual, desenhador-de-contorno, desenhista-de-prancha, implementador, revisor-adversarial) não aparecem em roteiro nenhum, os mesmos números de 2026-12-15. Há 46 arquivos de apoio das skills e agentes, contados pelo `instrucoes:check`, que o `instrucoes:check` já obriga a ter frase de abertura no corpo; este plano reutiliza essa conferência e não a duplica. A instrução do servidor MCP e o `REGRAS-DOS-AGENTES.md` também ficam fora de qualquer índice. Nenhuma conferência pega isso.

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

1. O gate novo (`npm run cerebro:check`, em `tools/mapa/indice-do-cerebro.mjs`) reprova, com um teste de defeito plantado para cada caso, a skill sem citação nem declaração, o agente sem citação nem declaração, o nó com assunto fora da lista fechada, o índice gerado fora de dia e a `REGRAS-DOS-AGENTES.md` ou a instrução do MCP fora do índice, e passa a árvore em dia.
2. Medida: as 10 skills e os 6 agentes de 2026-12-17 ficam citados por um roteiro ou declarados, com 0 de 16 fora contra 9 de 16 hoje, e o índice gerado lista também os 46 apoios e as duas instruções avulsas.
3. Os orçamentos de `roteiros.json` continuam passando depois de o corpo das skills citadas entrar na conta, sem subir nenhum orçamento; se subir for necessário, para (ver Riscos).
4. `planos.mjs` reprova o gate de saída sem número e o fechamento sem a devolução ao Cérebro, com teste de defeito plantado para cada um.
5. CI verde até a main.

## Fatias

1. Formato do cabeçalho e índice gerado: os campos novos no YAML das 10 skills e 6 agentes (sem tocar o corpo), o gerador e a página gerada indice-do-cerebro.md em `docs/modelar/gerado/`; prova pelo gate 2.
2. Gate e orçamento condicional: o `cerebro:check` ligado em `tools/gates.mjs`, no `package.json` e no CI, e a conta do corpo da skill no orçamento em `tools/mapa/roteiros.mjs`; prova pelos gates 1 e 3.
3. Recusa de gate sem número e do fechamento sem devolução, em `tools/mapa/planos.mjs` e `encerrarPlano`. Esses arquivos estão no território do plano ativo de processo e CI, que tem prioridade; a fatia espera ele fechar ou a pessoa ceder o arquivo, e então este plano acrescenta `tools/mapa/planos.mjs` e `tools/mapa/planos.test.mjs` ao território. Prova pelo gate 4.

## Riscos e parada

Parar se o índice passar a repetir o texto das instruções em vez de apontar para elas, ou se os orçamentos recém baixados estourarem.

## Andamento

Em 2026-12-17 a fatia 1 ganhou os campos tipo, assuntos, vigencia, substitui, apoia-se e abertura no cabeçalho YAML de 10 skills e de 5 agentes, sem tocar o corpo, o gerador `tools/mapa/indice-do-cerebro.mjs` com teste de defeito plantado e a página gerada indice-do-cerebro.md em `docs/modelar/gerado/`, que lista os 16 nós, os 46 apoios com o corpo que aponta cada um e as duas instruções avulsas. A medida do gate 2 dá 1 de 16 fora contra 9 de 16 antes, e o que fica fora é o agente crítico visual, cujo arquivo a pessoa não deixou tocar nesta fatia. A fatia parou num conflito com dois gates: o `instrucoes:check` contava o cabeçalho no teto de 500 palavras e reprovava 8 corpos rentes ao teto, e o orçamento do roteiro modelar/rodada passava de 6000 para 6030 bytes. A pessoa decidiu "Sim, pode fazer as duas coisas" (por: brigsd, 2026-12-17), e com isso os campos do índice saíram da conta das duas réguas por `semCamposDoIndice` em `tools/mapa/instrucoes-curtas.mjs`, que entrou no território com o teste dele, sem subir nenhum orçamento, e o crítico visual recebeu os campos só no cabeçalho. A medida do gate 2 fecha em 0 de 16 fora, contra 9 de 16 antes.

Na fatia 2 o índice virou o gate `cerebro:check`, ligado no `package.json`, em `tools/gates.mjs`, na lista das conferências rápidas (mede 0,12 s) e no CI, e saiu da lista sem chamador do registro de ferramentas. O gate passou a reprovar também a instrução do servidor MCP que deixa de estar em `INSTRUCOES_AGENTE`, com teste de defeito plantado nos dois sentidos, além dos casos que a fatia 1 já testava. Em `tools/mapa/roteiros.mjs` o corpo da skill que o roteiro aplica já somava no orçamento, e os arquivos de apoio dessas skills passaram a ser medidos à parte como custo condicional, que a página dos roteiros mostra e que não soma no orçamento. Nenhum orçamento subiu e a `leitura:obrigatoria` continua passando, o que fecha a prova dos gates 1 e 3. Entraram no território `package.json`, `tools/gates.mjs`, `tools/gates/risco.mjs`, o CI, o registro de ferramentas e o `tools/README.md` que ele gera, sem dono depois do fechamento do plano de processo e CI. A geração da página dos roteiros recebe a raiz como parâmetro, para o teste em repositório temporário medir os apoios dele. Na fatia 3, a medida da regra sem corte recusaria o plano ativo do robô, o rascunho de acabamento hard-surface e os dois concluídos que seguem na raiz, e a pessoa decidiu "A segunda vamos seguir suas recomendações" (por: brigsd, 2026-12-17), que valem só para frente. Em `tools/mapa/planos.mjs`, o `planos:check` passou a recusar o item do Gate de saída que fala em medida ou ensaio sem número no plano ativado depois de 2026-12-17, pela data da linha Decisão, e o Fechamento sem a linha "Devolução ao Cérebro:" no plano concluído depois dessa data, com caminho entre crases que existe ou "nada" com o motivo. O `encerrarPlano` recusa o fechamento sem devolução em todo encerramento daqui em diante. Os testes reprovam e passam cada caso, e confirmam que nenhum plano de hoje é recusado, inclusive os quatro medidos, sem reescrever nenhum deles.

## Fechamento

Concluído em 2026-12-17. As três fatias entraram: o cabeçalho YAML com os seis campos do índice nas 10 skills e nos 6 agentes (no crítico visual, só o cabeçalho, pela decisão da pessoa), fora da conta das réguas de tamanho e da impressão da calibração; o gerador `tools/mapa/indice-do-cerebro.mjs` e a página gerada, ligados como `npm run cerebro:check` na bateria local e no CI; e as recusas do gate sem número e do fechamento sem devolução em `tools/mapa/planos.mjs`, só para os planos ativados ou concluídos depois de 2026-12-17, pela decisão da pessoa. O gate 1 está nos testes de defeito plantado; o gate 2 mediu 0 de 16 nós fora, contra 9 de 16 antes, com 46 apoios e as duas instruções avulsas no índice; no gate 3 nenhum orçamento subiu; o gate 4 tem teste nos dois sentidos e na data de corte; e o CI ficou verde até a main. Os quatro planos que as regras novas recusariam ficaram como estavam.

Devolução ao Cérebro: `docs/modelar/planos/MODELO.md`, `tools/CLAUDE.md`

