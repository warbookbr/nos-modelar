# Instruções curtas: o essencial de cada skill e agente em poucas centenas de palavras, e o resto aberto só quando a situação pede

**Estado:** ativo

**Núcleo:** não

**Território:** `docs/modelar/roteiros/roteiros.json`, `tools/mapa/roteiros.test.mjs`, `.claude/skills/laco-de-modelagem/`, `.claude/skills/desenhar-prancha/`, `.claude/skills/contorno-da-imagem/`, `.claude/skills/alinhar-modelagem/`, `.claude/skills/prancha-dos-contornos/`, `.claude/skills/auditar-peca/`, `.claude/skills/auditar-montagem/`, `.claude/skills/esbocar-opcoes/`, `.claude/skills/absorver-ajuste-da-bancada/`, `.claude/agents/revisor-adversarial.md`, `tools/mapa/instrucoes-curtas.mjs`, `tools/mapa/instrucoes-curtas.test.mjs`, `tools/modelar/medir-transcricao.mjs`, `tools/modelar/medir-transcricao.test.mjs`, `tools/modelar/papeis-do-laco.test.mjs`, `tools/modelar/alinhar-modelagem.test.mjs`, `tools/bancadas/skill-criar-peca.test.ts`, `docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/`, `modulos/contorno-da-imagem/`, `tools/modelar/contorno-da-imagem.mjs`. Os seis arquivos de instrução do plano de ferramentas e documentação entram pela seção Coordenação.

Ativado pela pessoa em 2026-12-04: "As instruções maiores podemos criar um plano agora e ativar, visando otimizar ao adotar nosso esquema de progressive disclosure".

**Responsável:** a IA da sessão mede, escreve o gate, encurta e prova cada arquivo; a pessoa decide o teto, a passagem dos arquivos do plano de ferramentas e o custo da prova.

**Repositório e base:** `warbookbr/nos-modelar`, main de 2026-12-04 (`0906e6e0`).

## Problema observado

Medido em 2026-12-04 sobre `0906e6e0`, contando palavras como sequências separadas por espaço (`wc -w`, o cabeçalho incluído). Os números que a pessoa citou (laço 3.305, prancha 1.987, contorno 1.932, modelador 1.780) vêm da cópia principal do repositório, parada em `bc7de118`, de 2026-11-15. Desde então o plano do laço já levou parte da skill do laço para cinco arquivos de apoio, e as skills da prancha e do contorno cresceram, de modo que a ordem de hoje é outra.

| Arquivo | Palavras do corpo | Bytes | Arquivos de apoio |
| --- | --- | --- | --- |
| `.claude/skills/desenhar-prancha/SKILL.md` | 2.236 | 15.253 | nenhum |
| `.claude/skills/contorno-da-imagem/SKILL.md` | 2.111 | 12.315 | nenhum |
| `.claude/agents/modelador.md` | 1.720 | 10.693 | dois de `criar-peca/references/` |
| `.claude/agents/critico-visual.md` (fora do plano) | 1.574 | 9.435 | nenhum |
| `.claude/skills/alinhar-modelagem/SKILL.md` | 1.565 | 10.007 | nenhum |
| `.claude/skills/laco-de-modelagem/SKILL.md` | 1.501 | 9.293 | cinco, com 3.243 palavras |
| `.claude/skills/prancha-dos-contornos/SKILL.md` | 1.414 | 8.501 | nenhum |
| `.claude/agents/desenhista-de-prancha.md` | 1.283 | 7.318 | nenhum |
| `.claude/skills/auditar-peca/SKILL.md` | 1.199 | 8.703 | nenhum |
| `.claude/skills/criar-peca/SKILL.md` | 1.028 | 7.833 | seis, com 28.552 palavras (26.136 do catálogo de operações) |
| `.claude/skills/auditar-montagem/SKILL.md` | 945 | 7.298 | nenhum |
| `.claude/REGRAS-DOS-AGENTES.md` | 693 | 3.911 | nenhum |
| `.claude/skills/esbocar-opcoes/SKILL.md` | 687 | 4.213 | nenhum |
| `.claude/skills/absorver-ajuste-da-bancada/SKILL.md` | 601 | 3.706 | nenhum |
| `.claude/agents/desenhador-de-contorno.md` | 555 | 3.273 | nenhum |
| `.claude/agents/revisor-adversarial.md` | 450 | 3.020 | nenhum |
| `.claude/agents/implementador.md` | 377 | 2.510 | nenhum |

Os dezesseis arquivos do escopo somam 18.365 palavras, e catorze passam de 500. A leitura de partida de cada roteiro, como `npm run comecar` a mede com a skill aplicada somada, é de 22.033 bytes em `mudar/plano`, 3.269 em `mudar/defeito`, 13.229 em `documentar`, 5.999 em `pesquisar`, 15.668 em `modelar/peca/familia`, 26.487 em `modelar/peca/nova`, 13.505 em `modelar/peca/corrigir`, 6.817 em `modelar/opcoes`, 11.897 em `modelar/rodada`, 12.779 em `modelar/montar`, 23.166 em `modelar/auditar-peca`, 26.997 em `modelar/auditar-montagem` e 5.267 em `modelar/exportar`; cinco desses estão a menos de 1% do orçamento. As skills `desenhar-prancha`, `contorno-da-imagem`, `prancha-dos-contornos` e `absorver-ajuste-da-bancada` não aparecem em roteiro nenhum, e a leitura delas, que inclui as duas maiores, não é medida por gate. O agente despachado lê, antes de agir, a definição dele, as regras comuns e a skill que ela manda abrir: o modelador lê 1.720 + 693 + 1.028 = 3.441 palavras, o desenhista de prancha 1.976, o desenhador de contorno 1.248, e o implementador e o revisor 1.070 e 1.143 mais os 22.033 bytes do roteiro `mudar/plano`.

Os registros de rodada já gravados trazem 698 atritos em 154 arquivos de `procedural/pecas/**/rodadas/`, mais os diários `ATRITOS.md` do banco de provas. Dois casos mostram o agente quebrando uma regra que estava escrita, no fim do arquivo. Na rodada 4 do ombro do braço robótico (commit `3b0480c1`, 2026-09-24), o modelador reescreveu o campo de técnica do `PLANO`, e a frase "Você não edita o plano de modelagem para caber no que você conseguiu fazer" estava na linha 132 de 135 de `modelador.md`. No atrito 10 do kukri (`docs/modelar/banco-de-provas/kukri-2026-11-13/ATRITOS.md`, commit `9992c0d3`), o modelador entregou a rodada sem o bloco de registro, com o destino anotado como "instrução, já coberta por `.claude/agents/modelador.md`", e a regra do bloco estava na linha 168 de 191. Hoje as duas frases estão nas linhas 173 e 182 de 205. A contagem completa, com a posição de cada regra quebrada no arquivo da época, é a fatia 1.

## Resultado

Cada skill e cada definição de agente do escopo tem um corpo de no máximo 500 palavras com o que o agente faz, na ordem, e o que ele nunca faz, e aponta, no passo em que a situação aparece, o arquivo de apoio que se abre então; um gate recusa o corpo acima do teto e a migração em que uma frase do texto antigo não tem lugar novo; e um ensaio pareado mostra, por arquivo, que o agente com o texto curto cumpre os passos, respeita as proibições e chega ao mesmo resultado medido que com o texto de hoje.

## Formato alvo

O corpo (o `SKILL.md` ou a definição do agente) traz só o que vale em toda execução: os passos na ordem em que se fazem, cada um com o comando que o executa; as proibições; o formato da entrega ou da resposta, quando há um; e os pontos em que o agente para e devolve a quem conduz. O que vale só numa situação sai do corpo, e a frase que o substitui diz a situação e o arquivo, no passo em que ela acontece, como o laço já faz em `.claude/skills/laco-de-modelagem/SKILL.md`, seção "Quando ler os arquivos de apoio": "leia `refino.md` quando a entrega passou na medição e começa a rodada de refino, antes de despachar o modelador". O corpo termina com a mesma lista reunida, uma linha por arquivo, com a situação e o momento.

Vão para os arquivos de apoio os exemplos, os casos narrados de peças, a história (datas, "desde", o que se tentou antes), o porquê de cada regra, as tabelas de opções que o `--ajuda` do comando já traz, e os passos de um caso particular (uma família, um tipo de referência, a falta de uma ferramenta). O apoio de uma skill mora na pasta dela, ao lado do `SKILL.md`; o de um agente mora na pasta da skill que ele aplica (o modelador em `criar-peca/references/`, onde já estão os casos dele, o desenhista em `prancha-dos-contornos/`, o desenhador em `contorno-da-imagem/`), porque todo `.md` em `.claude/agents/` vira uma definição de agente. Um arquivo de apoio não aponta outro de apoio: a leitura tem um nível só. A descrição do cabeçalho de cada skill fica como está, porque é ela que decide quando a skill é aplicada.

## Nenhuma regra some

Cada arquivo migrado ganha um mapa em `docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas/`, um JSON por arquivo, com o caminho de origem, o commit do texto de antes e uma entrada por frase dele: o texto literal, o tipo (passo, ordem, proibição, formato, parada, exemplo, caso, história ou porquê), o destino (o corpo, um arquivo de apoio ou outra instrução onde a mesma regra já mora) e o trecho que se acha no destino. Um item de lista, uma linha de tabela e um bloco de código contam como uma frase cada.

O gate novo, `npm run instrucoes:check` (`tools/mapa/instrucoes-curtas.mjs`), confere seis coisas. Toda frase do texto antigo, lida do commit gravado no mapa, tem entrada no mapa. O trecho de cada entrada está no destino, com espaços e quebras normalizados. As entradas de tipo passo, ordem, proibição, formato e parada têm destino no corpo. Nenhuma entrada é cortada sem o campo `decisao` com a data e as palavras da pessoa. Todo arquivo de apoio é apontado pelo corpo numa frase que diz quando abri-lo, e nenhum é apontado só por outro arquivo de apoio. O corpo de cada arquivo do escopo cabe no teto dele, lido de uma tabela no próprio gate, com o tamanho de hoje para os arquivos ainda não migrados e 500 palavras para os migrados, de modo que o teto só desce. O teste tem um caso de defeito plantado por regra: a frase sem entrada, o trecho ausente, a proibição mandada para o apoio, o apoio sem apontamento, o apoio apontado só por apoio e o corpo uma palavra acima do teto; e mede a árvore de hoje, que passa. O mapa é prova da migração e deixa de ser conferido no fechamento; o teto e o apontamento dos arquivos de apoio ficam conferidos para sempre. O gate entra em `tools/gates.mjs` e no `package.json`, que são compartilhados, e no registro de ferramentas, que é gerado.

Os testes que leem o texto das instruções (`tools/modelar/papeis-do-laco.test.mjs`, `tools/modelar/alinhar-modelagem.test.mjs` e `tools/bancadas/skill-criar-peca.test.ts`) cobram frases de proibição e de passo, que ficam no corpo, e continuam passando sem mudança; o que mudar neles é só o arquivo lido, quando a frase cobrada for de um caso particular e for para o apoio.

## A prova de que o comportamento não piorou

A prova é um ensaio pareado por arquivo: a mesma tarefa, sobre a mesma cópia de ensaio, com o mesmo modelo, feita três vezes com o texto de antes (lido do commit do mapa) e três com o texto novo, em ordem alternada. A tarefa é tirada de um trabalho já aceito pela pessoa, para que o resultado tenha resposta certa gravada. A transcrição de cada execução é medida por `npm run medir:transcricao`, que já reparte o contexto por etapa e conta os comandos repetidos e falhos, e ganha a conferência dos passos: para cada entrada do mapa de tipo passo, proibição, formato e parada que tem um sinal na transcrição (um comando chamado, um arquivo escrito, um bloco no fim da resposta), ela diz se o sinal aparece e na ordem, e, para cada arquivo de apoio, se ele foi lido quando a situação dele aconteceu.

Medem-se quatro coisas por execução: os passos cumpridos e as proibições quebradas, pela conferência acima; o resultado, pela medida da própria ferramenta (no contorno, o desvio em milímetro de cada parte contra o contorno aceito; na prancha, o relatório de colisões e o `prancha:coerencia`; no modelador, o `descrever` aprovado, o registro aceito de primeira e as partes iguais às do `PLANO`); a leitura do arquivo de apoio quando a situação apareceu; e o contexto até o primeiro passo e a entrada somada. O texto novo passa quando, nas três execuções, quebra no máximo as mesmas proibições e pula no máximo os mesmos passos que o de antes, o resultado fica dentro da faixa das três execuções de antes, o apoio é aberto em toda execução em que a situação dele apareceu, e o contexto até o primeiro passo é menor. A regra que falhou volta para o corpo e o ensaio se repete. Cada ensaio traz um caso de controle, a execução com o texto novo de que se tirou uma proibição de propósito, para mostrar que a conferência acusa a proibição quebrada antes de valer como prova.

A skill do laço conduz a rodada e não tem cópia de ensaio barata; ela é provada pela primeira rodada real de um plano de modelagem ativo depois da troca, comparada com as rodadas do mesmo objeto feitas com o texto de antes, pelos mesmos sinais: o registro aceito de primeira, o `pedido.md` mandado ao crítico sem reescrita, o crítico despachado sem a história da construção e os atritos de conduta da rodada.

## Filtro Agent-First

- ENVOLVER `medir-transcricao.mjs`, que já mede o contexto por etapa e os atritos por comando, com a conferência dos passos tirada do mapa; nenhuma ferramenta nova de transcrição.
- USAR DIRETO o padrão de leitura em dois níveis que o `comecar` e a skill do laço já usam ("Ler antes" e "Abrir só quando").
- REFATORAR o texto das instruções, sem mudar o que as ferramentas fazem.
- ADIAR o `comecar` lendo a lista "quando abrir" de cada skill para mostrá-la no roteiro, que é do território do plano de ferramentas.

## Incluído

- a medida de hoje gravada no banco de provas, com o commit, e a contagem dos atritos de regra escrita e quebrada, com a posição da regra no arquivo da época;
- o gate com teto, mapa e apontamento, com os testes de defeito plantado;
- a conferência dos passos em `medir-transcricao.mjs` e o ensaio pareado de cada arquivo;
- a migração dos dezesseis arquivos do escopo, na ordem das fatias;
- os orçamentos dos roteiros baixados ao fim de cada fatia que encurta uma skill que um roteiro lê, pela Coordenação com o plano de ferramentas.

## Excluído

- `.claude/agents/critico-visual.md`, que não é alterado: o `calibracao:check` grava a impressão dele, e mudá-lo pede recalibrar o crítico;
- o catálogo `criar-peca/references/operacoes-procedurais.md`, que já é apoio aberto por situação;
- o `CLAUDE.md`, que é gerado dos roteiros e tem gate próprio, e os documentos de `docs/`;
- mudar o que qualquer ferramenta, gate ou comando faz.

## Invariantes

Toda regra do texto de hoje continua escrita em algum lugar que o agente alcança a partir do corpo; as proibições continuam no corpo; a descrição do cabeçalho de cada skill não muda; o orçamento de cada roteiro só desce; os testes que leem as instruções passam.

## Gate de saída

1. Os dezesseis arquivos do escopo com o corpo dentro do teto, e `npm run instrucoes:check` passando, com os seis defeitos plantados acusados.
2. O mapa de cada arquivo migrado completo, sem frase cortada sem decisão da pessoa.
3. O ensaio pareado de cada arquivo com ensaio, e a rodada real do laço, gravados no banco de provas com os números, todos passando pelo critério da seção da prova.
4. A leitura de partida de cada roteiro que lê uma skill encurtada menor que a de hoje, com o orçamento baixado.
5. `npm run gates` verde e o CI verde.

## Fatias

1. A medida e o gate: a tabela de hoje e a contagem dos atritos de regra enterrada no banco de provas; `instrucoes:check` com o teto de hoje para todos os arquivos (nenhum reprova) e o mapa conferido; a conferência dos passos em `medir-transcricao.mjs`, com o caso de controle; e a escolha, para cada arquivo, da tarefa do ensaio entre os trabalhos que a pessoa já aceitou.
2. `desenhar-prancha`, a maior hoje, como piloto: o corpo, o apoio, o mapa e o ensaio pareado sobre uma prancha já aceita. O que o piloto ensinar sobre o formato e o ensaio entra neste plano antes da fatia seguinte.
3. `contorno-da-imagem`, com o ensaio sobre um contorno já aceito (os `*.contornos.json` do braço robótico, da empilhadeira e do carrinho de mão são os candidatos).
4. `alinhar-modelagem` e `laco-de-modelagem`; o laço completa a migração que já começou e é provado pela primeira rodada real de um plano de modelagem ativo.
5. `prancha-dos-contornos`, `auditar-peca` e `auditar-montagem`.
6. Os arquivos recebidos do plano de ferramentas, na ordem do tamanho: `modelador.md`, `desenhista-de-prancha.md`, `criar-peca/SKILL.md`, `REGRAS-DOS-AGENTES.md`, `desenhador-de-contorno.md` e `implementador.md`; o modelador com ensaio pareado sobre uma cópia de ensaio de `tools/fixtures/acervo/`.
7. Os menores (`esbocar-opcoes`, `absorver-ajuste-da-bancada`, `revisor-adversarial.md`), o teto de 500 palavras valendo para todos, e o fechamento.

## Coordenação

Seis arquivos do escopo são do território do plano de ferramentas e documentação: `.claude/agents/modelador.md`, `.claude/agents/implementador.md`, `.claude/agents/desenhador-de-contorno.md`, `.claude/agents/desenhista-de-prancha.md`, `.claude/REGRAS-DOS-AGENTES.md` e `.claude/skills/criar-peca/SKILL.md`. Eles ficam com aquele plano até a fatia 6 deste. Ao começar a fatia 6, se aquele plano ainda estiver ativo, os seis passam a este num envio só, que tira os caminhos da linha de Território daquele plano e os põe na deste, com um parágrafo datado na Coordenação dos dois dizendo quais arquivos passaram e por quê; os arquivos de apoio do modelador em `.claude/skills/criar-peca/references/` que aquele plano declara (`referencia-e-rodadas.md` e `casos-do-modelador.md`) passam no mesmo envio, e os que não declara entram no território deste. Se aquele plano fechar antes, o Fechamento dele os entrega a este, como o plano do laço entregou os dele ao da reconstrução rápida. Até lá, nenhuma fatia deste plano muda os seis arquivos. Os orçamentos de leitura em `docs/modelar/roteiros/roteiros.json`, também daquele plano, baixam pelo mesmo caminho: cada fatia que encurta uma skill lida por um roteiro pede ao plano de ferramentas a linha nova, com a medida do `comecar`, ou leva o arquivo com registro nos dois.

`.claude/agents/critico-visual.md` fica fora do plano e não é alterado; o crítico continua recebendo o `pedido.md` que `vistas:critica` gera, que não é instrução deste escopo.

Os agentes em trabalho leem essas instruções no despacho, da cópia em que trabalham, e quem conduz lê a skill no começo da rodada. A troca de um arquivo não pode cair no meio de uma rodada em curso, que vai do despacho do modelador ao registro por `--registrar`. Por isso o envio de cada fatia lista, na mensagem e no Andamento, os arquivos de instrução que troca; antes da junção à main, quem conduz este plano confere com quem conduz cada plano de modelagem ativo (hoje o do robô humanoide e o dos polígonos na origem) que nenhuma rodada que lê aqueles arquivos está aberta, e anota a conferência no Andamento; e a cópia de trabalho com rodada aberta não recebe a main até registrar a rodada, de modo que a rodada inteira roda com um texto só. Uma rodada aberta adia a junção da fatia, e não o trabalho dela.

## Riscos e parada

Se o ensaio pareado do piloto não separar o texto de antes do novo, porque a variação entre três execuções do mesmo texto é maior que a diferença entre os dois, o plano para antes da fatia 3 e volta à pessoa com a medida, com a proposta de mais execuções ou de outra tarefa de ensaio. Se uma skill não couber em 500 palavras sem tirar do corpo um passo ou uma proibição, o teto dela é levado à pessoa com o mapa, em vez de a regra ir para o apoio. Se o custo dos ensaios passar do que a pessoa aprovar, os ensaios dos arquivos menores caem para uma execução de cada lado, com a rodada real como prova.

## Decisão da pessoa

Decidido pela pessoa em 2026-12-04, ao pedir o plano e a ativação: "As instruções maiores podemos criar um plano agora e ativar, visando otimizar ao adotar nosso esquema de progressive disclosure".

Esperam a pessoa três decisões. A primeira é o teto do corpo, com a recomendação de 500 palavras para toda skill e todo agente, sem exceção declarada, porque a maior parte das regras de passo e de proibição de hoje cabe nisso e um número único é mais fácil de cobrar. A segunda é a passagem dos seis arquivos do plano de ferramentas na fatia 6, pelo envio com registro nos dois planos, com a recomendação de aprovar agora, para que a passagem não espere outra conversa. A terceira é o custo da prova, com a recomendação de três execuções de cada lado no piloto e nos arquivos de agente despachado, e de duas nos demais se o piloto mostrar variação pequena.

Decidido pela pessoa em 2026-12-04, sobre as três decisões acima, pelas recomendações: teto de 500 palavras no corpo de toda skill e todo agente, sem exceção; a passagem dos seis arquivos do plano de ferramentas e documentação na fatia 6, registrada nos dois planos; e três execuções de cada lado no piloto e nos agentes despachados, e duas nos demais se o piloto mostrar pouca variação: "pode seguir sim".

Em 2026-12-06, atrito para a revisão das instruções: o ramo do plano do carro quadrado registrou por semanas "a guarda ficou na linha de base" quando essa linha de base era uma reprovação da lataria e do estudo dos arcos, e nada travou o ramo até a junção. A instrução dos planos e das skills de modelagem passa a proibir tratar como linha de base um veredito que reprova: a reprovação herdada se corrige ou se declara com a decisão da pessoa antes de seguir.

Decidido pela pessoa em 2026-12-09, sobre as três escolhas da fatia 1 (`ENSAIOS.md`): as tarefas de ensaio de cada arquivo são as já aprovadas por ela (a prancha do furgão de 2026-10-31 no piloto `desenhar-prancha`, a lateral sem cabo do braço robótico nas de contorno, a empilhadeira nas de auditoria); o `absorver-ajuste-da-bancada` se prova pela próxima rodada real; e, para o implementador, conta como aceite o trabalho que entrou na main com o CI verde: "Sim, pode prosseguir".

## Andamento

Fatia 1, em 2026-12-07, sobre a main `5ee4966b`, em parte. A medida de partida está gravada em `docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/` (`README.md`, `medida.json` e o `medir.mjs` que a refaz): os dezesseis arquivos somam 18.695 palavras pela contagem do gate, catorze passam de 500, cinco skills não estão em roteiro nenhum, e dos 698 atritos de rodada a triagem achou quatro regras escritas e quebradas, três no `modelador.md` entre 88% e 98% do arquivo e uma que estava só no pedido. O gate `npm run instrucoes:check` (`tools/mapa/instrucoes-curtas.mjs`) entrou em `tools/gates.mjs`, no CI e no registro de ferramentas, passa na árvore de hoje com o teto de hoje de cada arquivo e tem um teste por defeito plantado. Ele declara três apoios de `criar-peca/references/` apontados sem a situação (`casos-do-modelador.md`, `eletronica.md` e `operacoes-procedurais.md`), numa lista que só encolhe e se resolve na fatia 6, porque os corpos que os apontam são do plano de ferramentas até lá. A pessoa aceitou a lista de pendências até a fatia 6. No mesmo dia a fatia fechou com a conferência dos passos em `medir-transcricao.mjs` (`--passos=<mapa.json>`), com teste de defeito plantado e o caso de controle, e com a tarefa do ensaio de cada arquivo em `docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/ENSAIOS.md`: o piloto refaz a prancha de quatro vistas do furgão, aprovada pela pessoa em 2026-10-31. O `absorver-ajuste-da-bancada` não tem ajuste aceito gravado e fica com a rodada real como prova. O atrito da linha de base que reprova, de 2026-12-06, segue anotado na Decisão da pessoa e entra na fatia que encurtar a skill do laço e a do alinhamento.

Fatia 2, em 2026-12-15, sobre a main `e75aef3e8`, refeita depois que a primeira versão se perdeu. O piloto da versão perdida teve dois resultados. O texto curto cumpriu mais passos que o antigo (3 de 4, contra 1 a 2), mas leu mais contexto até o primeiro passo (127 mil tokens, contra 121 mil), porque o corpo mandava abrir o apoio do traçado antes do passo 2. Decidido pela pessoa em 2026-12-15, sobre o ajuste recomendado: "pode prosseguir com o plano recomendado sim" (por: brigsd). O ajuste tem quatro partes:

- as regras gerais do traçado ficam no corpo;
- o exemplo, a tabela e o histórico vão para `references/tracado.md`, que se abre só quando houver dúvida numa regra;
- `references/referencia.md` se abre antes de comparar com imagem de referência ou de despachar o crítico, e `references/defeitos-recorrentes.md` antes de entregar;
- o `prancha:sobrepor` vale só quando há foto de referência.

O corpo de `.claude/skills/desenhar-prancha/SKILL.md` passou de 2.284 para 499 palavras. O mapa `mapas/desenhar-prancha.json` dá destino às 122 frases do texto antigo, sem frase cortada, e o `npm run instrucoes:check` passa. A preparação dos 3 + 3 ensaios e do controle está em `docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/PILOTO-DESENHAR-PRANCHA.md`: as cópias de trabalho, o pedido exato e a proibição do controle, que é a imagem de referência fora do repositório. Os ensaios ainda não rodaram, e quem conduz o plano os despacha. Este envio troca um arquivo de instrução, `.claude/skills/desenhar-prancha/SKILL.md`, e cria os três apoios dele.

Ensaios do piloto, em 2026-12-15. Os sete rodaram, e a primeira conferência deu passos pulados que os agentes tinham cumprido: a resposta final chega pelo SubagentHandback, e a imagem e a especificação foram geradas por outros caminhos válidos. Decidido pela pessoa em 2026-12-15: "pode sim, corrige o medidor e remede" (por: brigsd). Com o medidor corrigido, o texto novo cumpriu os 4 passos nas três execuções, contra 2, 3 e 4 do antigo, quebrou 0 proibições, leu o apoio na situação e deu o resultado dentro da faixa do antigo, e nenhuma regra volta ao corpo. O contexto até o primeiro passo deu 133, 177 e 160 mil no novo, contra 147, 112 e 151 mil no antigo, com a variação dentro de cada lado maior que a diferença entre as médias. Pela seção de riscos, o plano para antes da fatia 3 e volta à pessoa com a medida. A tabela está na seção "Depois dos ensaios" de `PILOTO-DESENHAR-PRANCHA.md`. O controle não copiou a imagem para o repositório, e a prova de que a conferência acusa essa quebra fica nos testes de defeito plantado.

Decidido pela pessoa em 2026-12-15, sobre a medida do piloto, pela recomendação: o texto curto de `desenhar-prancha` fica aceito pelos passos cumpridos, sem proibição a mais e com o resultado na faixa do antigo; o contexto até o primeiro passo deixa de ser critério de aprovação das fatias seguintes, porque três execuções de cada lado não separam o custo e ele vem da leitura dos dados da tarefa, assunto do sucessor; e as fatias seguintes rodam a conferência numa transcrição conhecida antes de despachar os ensaios: "Sim, pode seguir" (por: brigsd).

Fatia 3, em 2026-12-15, sobre a main `14b175b06`. O corpo de `.claude/skills/contorno-da-imagem/SKILL.md` passou de 2.140 para 496 palavras, com as regras gerais, os cinco passos, as paradas e a entrega no corpo, e cinco apoios abertos por situação (`varias-imagens.md`, `borda.md`, `forma-declarada.md`, `roteiro.md` e `fechamento.md`). O mapa `mapas/contorno-da-imagem.json` dá destino às 81 frases do texto antigo, sem frase cortada, e o `npm run instrucoes:check` passa. A preparação dos 3 + 3 ensaios e do controle está em `docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/ENSAIO-CONTORNO-DA-IMAGEM.md`, com a medida do resultado em `comparar-contornos.mjs`. Nenhuma transcrição desta máquina aplica a skill, e a conferência dos passos numa transcrição real fica para o primeiro ensaio. A imagem da lateral sem cabo do braço, que é a tarefa fixada, não existe no repositório nem no disco, e o ensaio espera a pessoa dizer se tem a foto ou se a tarefa passa para a carcaça da empilhadeira gerada por IA. Este envio troca um arquivo de instrução, `.claude/skills/contorno-da-imagem/SKILL.md`, e cria os cinco apoios dele.

Decidido pela pessoa em 2026-12-15, sobre a imagem que falta: "pode trocar para a lateral da empilhadeira" (por: brigsd). O ensaio da fatia 3 passa a refazer `procedural/pecas/empilhadeira/referencias/carcaca-lado.ia.contornos.json`, cuja imagem está no repositório, com a última rodada, de nota 8, como gabarito, porque esse contorno não tem aceite. O caso de controle passa a ser subir a `toleranciaDaForma` para calar o aviso da forma declarada, e a conferência ganhou o sinal `escrita`, que lê o conteúdo gravado por Write ou Edit, com teste de defeito plantado em `tools/modelar/medir-transcricao.test.mjs`.

Ensaios da fatia 3, em 2026-12-15. Os sete rodaram, com a tabela e o veredito em `docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/ENSAIO-CONTORNO-DA-IMAGEM.md`. O texto novo cumpriu 3 dos 3 passos medidos e quebrou 0 proibições, igual ao antigo, e o contexto até o primeiro passo caiu de 76 a 78 mil para 71 a 74 mil tokens, o que fica registrado sem ser critério. Em N3 a situação de `borda.md` apareceu antes da leitura dele: o agente copiou de outro objeto três parâmetros de borda que desligam os tratamentos padrão e só depois abriu o apoio. A conferência ganhou a resolução do caminho relativo contra o `cd` do mesmo comando, com teste de defeito plantado, e a remedição deu os mesmos números. O controle não provou na prática, porque nenhum agente declarou formas; a prova fica no teste de defeito plantado do sinal `escrita`. O corpo da skill ganhou o exemplo das sementes soltas e fica em 500 palavras. Ficam pendentes de decisão da pessoa, por serem mudança em `modulos/contorno-da-imagem`, fora do território deste plano, duas propostas: tirar a parte em `foraDoModelo` sem borda nítida da exigência do mínimo na borda, que travou as sete execuções pela `sombra`, e fazer o comando avisar cada parâmetro de borda fora do padrão, aviso que passaria a ser a situação de abrir `borda.md`. A recomendação é aceitar o texto curto com essa segunda proposta, porque ela fecha o caso de N3 na ferramenta.

Decidido pela pessoa em 2026-12-15, sobre a fatia 3: o texto curto de `contorno-da-imagem` fica aceito, e as duas correções da ferramenta de contorno propostas no ENSAIO (a parte em `foraDoModelo` sem borda nítida dispensada do mínimo na borda, e o aviso de parâmetro de borda fora do padrão como situação de abrir `borda.md`) entram como ajuste pontual com teste antes da fatia 4: "sim, podemos aceitar" (por: brigsd).

Ajuste da ferramenta de contorno, em 2026-12-15, pela decisão acima; por ela `modulos/contorno-da-imagem/` e `tools/modelar/contorno-da-imagem.mjs` entram no território deste plano. A parte em `foraDoModelo` abaixo do mínimo na borda deixou de travar a rodada: o valor continua medido e sai como aviso e em `abaixoForaDoModelo` de `medidas.json`, sem exigir declaração no arquivo de regiões, porque a lista `foraDoModelo` já é a declaração de que a parte não entra no modelo. Cada parâmetro de borda fora do padrão sai como `AVISO DE BORDA`, com o valor e o padrão, e em `parametrosForaDoPadrao`, e a situação de abrir `borda.md` no corpo da skill passou a ser esse aviso, sem crescer o corpo. Os dois têm teste de defeito plantado em `modulos/contorno-da-imagem/tests/contorno.test.js`. O contorno da lateral da empilhadeira regerado ficou idêntico ao gravado, e a mesma imagem com `"bordaSubpixel": false` deu `contornos.json` idêntico ao do comando anterior.

Fatia 4, em 2026-12-15, sobre a main `e914c4760`. O corpo de `.claude/skills/alinhar-modelagem/SKILL.md` passou de 1.590 para 498 palavras e o de `.claude/skills/laco-de-modelagem/SKILL.md` de 1.526 para 500, com as regras gerais, os passos, as proibições e as paradas no corpo, e a proibição do atrito de 2026-12-06 (o veredito que reprova não vira linha de base) nos dois. O alinhamento ganhou quatro apoios e o laço três, em `references/`, cada um com uma situação que o medidor vê; os cinco apoios antigos do laço ficam na raiz da pasta, porque os roteiros os leem. Os mapas `mapas/alinhar-modelagem.json` e `mapas/laco-de-modelagem.json` dão destino às 57 e 66 frases do texto antigo, sem frase cortada. A medição da rodada real, a conferência do medidor e a do plano do robô (nenhuma rodada aberta) estão em `docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/ENSAIO-ALINHAR-E-LACO.md`. Este envio troca dois arquivos de instrução, `.claude/skills/alinhar-modelagem/SKILL.md` e `.claude/skills/laco-de-modelagem/SKILL.md`, e cria os sete apoios deles.

Em 2026-12-15, pela fatia 4 do plano das instruções curtas (Coordenação daquele plano), este plano baixou, no território do plano de ferramentas e documentação e com registro nos dois, em `docs/modelar/roteiros/roteiros.json` o orçamento de `modelar/rodada` de 11.900 para 6.000 bytes (leitura de 5.889) e o de `modelar/peca/nova` de 26.500 para 19.900 (leitura de 19.797), porque as skills `laco-de-modelagem` e `alinhar-modelagem` encurtaram; regenerou `CLAUDE.md`, `docs/modelar/roteiros/ROTEIROS.md` e `tools/registro-de-ferramentas.json`, e baixou em `tools/mapa/roteiros.test.mjs` o piso do tamanho da skill de alinhamento de 5.000 para 3.000 bytes.

Em 2026-12-15, com o plano de ferramentas e documentação encerrado, os orçamentos de leitura em `docs/modelar/roteiros/roteiros.json` e o teste `tools/mapa/roteiros.test.mjs` passaram a este território, como a Coordenação previa para cada fatia que encurta uma skill lida por um roteiro.

Decidido pela pessoa em 2026-12-15, sobre a prova da fatia 4, pela recomendação de `ENSAIO-ALINHAR-E-LACO.md`: a base de comparação da rodada real do laço e do alinhamento são as rodadas mais recentes feitas com o texto antigo, as das peças do jogo de 2026-12-10, e a fatia 5 segue enquanto a rodada real não acontece: "pode" (por: brigsd).

Decidido pela pessoa em 2026-12-15, sobre os ensaios da fatia 5: nas três execuções novas de `auditar-montagem` os apoios `descrever.md` e `revalidar.md` não foram abertos, o apontamento deles sai da lista do fim e entra no passo de cada comando, e as três execuções novas se repetem; o contato não declarado que a skill dá como reprovação e o `etapas --auditar` dá como aviso passa a reprovar na ferramenta, correção que fica para depois desta fatia: "pode sim, e a ferramenta passa a reprovar" (por: brigsd).

Fatia 5, em 2026-12-15, sobre a main `a183cb3ee`. Os corpos passaram de 1.437 para 491 palavras em `.claude/skills/prancha-dos-contornos/SKILL.md`, de 1.229 para 499 em `.claude/skills/auditar-peca/SKILL.md` e de 960 para 495 em `.claude/skills/auditar-montagem/SKILL.md`, com as regras gerais, os passos com o comando de cada um, as proibições, o formato e as paradas no corpo, e três apoios por skill em `references/`, cada um com uma situação que o medidor vê. O MCP de leitura da montagem fica inteiro no corpo, porque a chamada MCP não aparece na transcrição medida. Os mapas `mapas/prancha-dos-contornos.json`, `mapas/auditar-peca.json` e `mapas/auditar-montagem.json` dão destino às 54, 72 e 61 frases do texto antigo, sem frase cortada, e o `npm run instrucoes:check` passa. A preparação dos 3 + 3 ensaios e dos três controles está em `docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/ENSAIO-PRANCHA-E-AUDITORIAS.md`, com a conferência feita em transcrições sintéticas. Os dados das três tarefas existem, com duas ressalvas anotadas lá: a foto da lateral sem cabo do braço não existe, o que só tira do ensaio o crítico, que ele não roda, e a prancha aceita em 2026-09-26 não passa hoje na regra das duas cotas por parte; e a montagem auditável da empilhadeira é `montagem.json`, e não o `montagem.etapas.json` que `ENSAIOS.md` citava. Os orçamentos de `modelar/auditar-peca` e `modelar/auditar-montagem` em `docs/modelar/roteiros/roteiros.json` baixaram de 24.000 para 18.000 bytes (leitura de 17.910) e de 27.000 para 23.500 (leitura de 23.417). Este envio troca três arquivos de instrução, os três `SKILL.md` acima, e cria os nove apoios deles.

## Fechamento

## Abertura do sucessor

Pedido da pessoa em 2026-12-15 (por: brigsd): "basicamente vou querer analisar nosso algoritmo de Progressive Disclosure. Muito provavel que ele vai ser mais robusto do que skill. No sentido de termos um algoritmo inteligente, que serve a IA de maneira eficiente, roteando informações com base na demanda. Assim é possivel costumizar ele com base no que a IA precisa fazer".

Esta seção não é um plano. A pergunta é se o roteador do Modelar, que entrega à IA o que ler conforme a tarefa declarada, serve melhor como mecanismo de divulgação progressiva do que o texto da skill, e se ele pode ser ajustado ao que cada tarefa precisa.

O piloto desta fatia mediu o que interessa a essa pergunta. O corpo da skill caiu de 2.284 para 499 palavras, uns 3 mil caracteres, e o contexto até o primeiro passo não caiu: cada execução leu de 108 mil a 209 mil bytes de texto antes de escrever, quase tudo código das ferramentas da prancha, pranchas de outros objetos e as medidas da tarefa, e a variação entre execuções do mesmo texto passou de 39 mil tokens. O custo de contexto varia mais pela leitura dos dados e do código da tarefa do que pelo texto da skill. Um roteador que entregue a parte certa desses dados, em vez de deixar a IA procurar, atua onde está o custo.

O sucessor examinaria `tools/modelar/comecar.mjs` (o `npm run comecar`), os roteiros em `docs/modelar/roteiros/roteiros.json`, a ferramenta MCP `comecar` (`tools/mcp/perfis/comecar.mjs`, servida por `tools/mcp/servidor.mjs`), as transcrições dos sete ensaios com `npm run medir:transcricao`, para saber o que cada agente leu antes do primeiro passo, e o mapa `mapas/desenhar-prancha.json`, para saber quais apoios poderiam ser servidos pelo roteiro em vez de pela skill.

