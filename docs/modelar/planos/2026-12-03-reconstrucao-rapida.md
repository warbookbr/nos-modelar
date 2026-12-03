# Reconstrução rápida: uma ferramenta refaz só o que mudou, na ordem certa, e a execução do zero cai 90%

**Estado:** ativo

**Núcleo:** sim

**Território:** `tools/modelar/reconstruir.mjs`, `tools/modelar/reconstruir.test.mjs`, `procedural/nucleo/selecao-geometrica.js`, `procedural/nucleo/selecao-geometrica.test.mjs`, `procedural/nucleo/linha-de-base-do-nucleo.mjs`, `procedural/nucleo/linha-de-base-do-nucleo.test.mjs`, `procedural/nucleo/planejador/chave-do-prefixo.js`, `procedural/nucleo/planejador/armazem-em-pasta.mjs`, `procedural/nucleo/planejador/armazem-em-pasta.test.mjs`, `procedural/nucleo/planejador/impressao-do-neutro.js`, `procedural/nucleo/planejador/leitura-declarada.js`, `procedural/nucleo/planejador/leitura-declarada.test.mjs`, `docs/modelar/banco-de-provas/reconstrucao-rapida-2026-12-03/`., e, recebidos do plano do laço ao fechar em 2026-12-03, `src/autoria/executar-receita.js`, `src/autoria/executar-receita.test.mjs`, `tools/modelar/importar-receita.mjs`, `tools/modelar/importar-receita-passos-em-disco.test.mjs`, `tools/modelar/entrada-de-medida.mjs`, `tools/modelar/entrada-de-medida.test.mjs`, `tools/modelar/ativar-bancada.mjs`, `tools/modelar/ativar-bancada.test.mjs`, `tools/modelar/olhar-bancada.mjs`, `tools/modelar/olhar-bancada.test.mjs`, `tools/modelar/olhar-bancada-visoes.test.mjs`, `tools/modelar/olhar-bancada-capturas.test.mjs`, `tools/modelar/navegador.mjs`, `tools/modelar/guardas/guarda-acervo.mjs`, `tools/modelar/guardas/guarda-tempo-do-descrever.mjs`, `tools/modelar/guardas/guarda-tempo-do-descrever.test.mjs`, `tools/modelar/guardas/contar-leituras-dos-passos.mjs`, `procedural/nucleo/planejador/memoria-em-armazem.js`, `procedural/nucleo/planejador/memoria-em-armazem.test.mjs`, `procedural/nucleo/planejador/leitura-do-contexto.js`, `procedural/nucleo/planejador/leitura-do-contexto.test.mjs`, `procedural/nucleo/gaiola-captura.js`, `procedural/nucleo/nucleo.js`, `tools/arquitetura/mapear-motor-procedural.test.mjs`. O resto entra pela seção Coordenação.

**Responsável:** a IA da sessão mede, implementa e prova; a pessoa decide o que a seção Riscos e parada devolve a ela.

**Repositório e base:** `warbookbr/nos-modelar`, main de 2026-12-03 (`5ea25233`).

## Problema observado

Medido em 2026-12-03 sobre a lataria do carro do ramo `costura-do-vao` (381 passos, 182 mil faces, 28 partes), com perfil de CPU em Node e a máquina com outra carga, de modo que valem as porcentagens; os segundos são elas aplicadas aos números de máquina quieta do plano do laço (carga 21,7 s, execução 82,9 s). Refazer a peça do zero leva uns 105 s, e a geometria de verdade é a menor parte: a biblioteca de booleanas (Manifold, em WASM) gasta 2,3% da execução. O resto é contabilidade em JavaScript em volta dela.

Na execução, `aberturaPorContorno` (10 passos) leva 63% do tempo, o `subtrair` direto na chapa (15 passos) 20% e `espelha` (40 passos) 11%; os outros 316 passos somam 6%. Por função, a limpeza da costura (`limparCostura`) leva 23,5%, porque a cada vértice fundido refaz a lista de todas as arestas da costura, recalcula a maior aresta de cada face, ordena e recomeça; a coleta de lixo leva 18,5%, pelos vetores alocados em laço; a booleana fora da Manifold (`nucleoBooleano`) uns 25%, pela conversão da malha em objetos e mapas de texto e por filtros, buscas e ordenações dentro de laço; o retrato da malha a cada passo uns 12%, porque `espelha` não declara o que escreve e cada um dos 40 compara as 360 mil entradas da peça; e o resto de `cortar` uns 10%, por varreduras com `includes` por vértice fundido. Na geração dos passos, que todo processo paga mesmo com a execução guardada (uns 22 s), 64% vão numa função de raio (`prepararRaios`) que testa cada raio contra todos os triângulos da pele, sem índice espacial.

O cache por passo de hoje não serve a uma troca pequena na lataria: a chave do prefixo começa pelo dicionário inteiro (`nucleo.js`, perto da linha 3774), e na lataria o dicionário é a `TABELA` toda, de modo que trocar um número do pisca ou uma propriedade de material invalida todos os pontos guardados. Cada ponto guarda o estado inteiro, uns 88 MB, e o cache da worktree do carro já ocupa 2,3 GB com 3,5 GB livres no disco. A guarda executa a peça mais de uma vez (pelo descrever, pelo núcleo só com os passos e na conferência da casca aberta). Nas duas rodadas do farol e do pisca de 2026-12-03, o agente modelador levou umas 3 h 30, com capturas da bancada de 4,5 a 6,7 min cada mesmo isolando duas peças, e guardas de uns 3,5 min.

## Resultado

Uma ferramenta, `npm run reconstruir`, recebe uma ou mais peças, partes ou montagens e devolve o que se pediu delas (forma, material, medidas, contatos, guarda, vistas), refazendo só o que mudou desde a última vez, na ordem das dependências, e reaproveitando o resto entre comandos, agentes e worktrees; e a execução da peça inteira do zero fica ao menos 85% mais rápida, com 90% como alvo, com o resultado idêntico bit a bit ao de hoje em todas as peças do acervo.

## Filtro Agent-First

- **REFATORAR** as execuções próprias de `descrever-peca.mjs`, `guarda-acervo.mjs`, `ativar-bancada.mjs`, `olhar-bancada.mjs`, da comparação de lado, da rodada, das vistas para crítica e do servidor MCP: todas passam a pedir a peça a uma função única, `obterPeca(alvo, produtos)`, para que um agente não pague duas vezes a mesma execução nem precise saber qual ferramenta guarda o quê.
- **ENVOLVER** o cache por passo, a memória em armazém (`memoria-em-armazem.js`, `armazem-em-pasta.mjs`), a leitura única dos passos (`receitaLida`), a impressão das fontes (`impressaoDasFontes`) e a captura compartilhada da bancada (`abrirCapturaCompartilhada`), que já existem e viram as camadas da ferramenta.
- **USAR DIRETO** a Manifold, que já é o cálculo rápido.
- **ADIAR** o WASM próprio: só entra na subdivisão grande, e só se o perfil depois da fatia 6 o pedir.

## Incluído

1. A ferramenta `reconstruir`. Entrada: alvos (peça, `objeto/parte`, montagem inteira ou `--mudadas`, tudo cuja impressão mudou desde a última reconstrução), produtos (`--forma`, `--material`, `--medidas`, `--contatos`, `--guarda`, `--vistas=...`, `--comparar`) e modos (`--do-zero`, `--conferido`, `--paralelo=N` e `--explicar`, que diz o que seria refeito e por quê sem executar). Saída em JSON: por alvo, o que foi refeito e o que foi reaproveitado, o tempo de cada nó e a impressão do resultado. A mesma função é chamável dentro de um processo.
2. O grafo de dependências em quatro níveis, cada nó com chave de conteúdo. As fontes: a receita, o que ela importa, as variáveis de ambiente lidas e a versão do código. Os passos gerados: chave das fontes mais o texto exato de `PARAMS`, guardados em disco (uns 2 MB na lataria). O passo: chave do texto do passo, do índice, das chaves dos passos que ele lê e só dos nomes do dicionário e dos materiais que ele cita, com as dependências vindas da leitura declarada e conferidas pela leitura registrada; o resultado guardado é a diferença que o passo fez, e não o estado inteiro. Os produtos: neutro final, medidas, contatos, vereditos da guarda e imagens, chaveados pela impressão do neutro e pelas opções. Com isso, trocar material não reexecuta a forma, trocar um parâmetro do pisca refaz só os passos do pisca e mexer numa parte de uma montagem refaz só ela e os contatos dos pares que ela toca.
3. A otimização bruta do núcleo, em três fases: os pontos quentes (raio com índice em grade, limpeza da costura incremental, escrita declarada de `espelha` e das operações sem declaração, índice vértice-faces em `cortar`, trechos quadráticos da booleana com mapas); as estruturas (posições em arrays tipados e arestas com chave numérica na booleana, na limpeza e na subdivisão, e os `subtrair` diretos na chapa pelo recorte da vizinhança que a abertura já usa, só se nenhuma impressão do acervo mudar); e o paralelo em workers para os geradores de passos independentes e para as partes de uma montagem.
4. O processo residente: quando há um vivo, `obterPeca` fala com ele por soquete local, e ele mantém receitas importadas, estados e o navegador da bancada abertos e manda à página só as partes cuja impressão mudou, em binário; troca de material vira atualização de material na página. Quando não há residente, roda no próprio processo.
5. A guarda e os contatos incrementais: conferem só as partes e os pares cuja impressão mudou.
6. O armazém por conteúdo, numa pasta comum às worktrees, com a versão do código no nome, gravação atômica, compressão, teto de tamanho com descarte do menos usado e conferência do disco livre antes de gravar.
7. O remapeamento dos ids quando um passo é inserido ou removido, para esse caso deixar de cair no prefixo.
8. O banco de provas `docs/modelar/banco-de-provas/reconstrucao-rapida-2026-12-03/`, com o perfil por função antes e depois de cada fatia.

## Excluído

- mudar o que uma receita gera: nenhuma peça do acervo muda de forma, de malha ou de impressão;
- mudar o que o crítico julga, o brief dele ou `.claude/agents/critico-visual.md`;
- material novo, PBR ou a transparência de um vidro atrás de outro na bancada, que são do plano de material;
- WASM próprio fora da subdivisão, e a subdivisão em WASM se o perfil depois da fatia 6 não a pedir.

## Invariantes

A impressão do neutro executado de cada peça do acervo sai igual, bit a bit, antes e depois de cada fatia, por `linha-de-base-do-nucleo.mjs` e pelo teste do acervo inteiro; a reconstrução pelo armazém sai igual à execução direta, conferida por `--conferido` por amostragem no uso e no acervo inteiro no CI; a imagem da bancada pela ferramenta sai igual byte a byte à da bancada fria na mesma câmera; qualquer falha do armazém ou do residente cai na execução direta, com aviso; nenhuma rodada registrada muda. Na otimização, a ordem de desempate de hoje se mantém (a ordem de índice no raio, a ordem total comprimento, a, b na costura), e `Math.hypot` não se troca por raiz, porque o último bit muda e uma comparação pode virar.

## Gate de saída

1. A execução do zero da lataria do carro, da lataria da main, do furgão realista, da bicicleta e do quarto traseiro do fastback com o tempo antes e depois, e a lataria do carro ao menos 85% mais rápida; o alvo de 90% fica registrado com o número medido.
2. Uma troca de material e uma troca de forma tardia na lataria do carro, cada uma do comando ao resultado, abaixo de 5 s de cálculo; a imagem da bancada depois de uma troca pequena abaixo de 10 s.
3. A guarda da lataria depois de uma troca pequena abaixo de 15 s, com o mesmo veredito da guarda completa.
4. A impressão do neutro de todas as peças do acervo igual antes e depois, e o `--conferido` passando no acervo inteiro.
5. Uma rodada real de um agente modelador numa correção pequena, com o tempo, as chamadas e as execuções antes e depois.
6. O armazém sob o teto de disco, com o descarte provado por teste.
7. Revisão adversarial sem bloqueio em cada fatia que toca o núcleo; `npm run gates` e o CI verdes.

## Fatias

1. A linha de base e o portão de regressão: o perfil por função da lataria do carro, do furgão, da bicicleta e do fastback registrado no banco de provas, e a impressão do acervo inteiro como portão de cada fatia.
2. Os pontos quentes do núcleo (fase 1). Estimado: do zero, de 105 s para uns 40 s.
3. A chave do passo sem o dicionário inteiro e os passos gerados em disco. Estimado: troca pequena de 105 s para 10 a 25 s; comando sem mudança, de 22 s para 1 s.
4. `obterPeca` única e a migração do descrever, da guarda, da bancada, da comparação, da rodada, das vistas e do MCP. Estimado: guarda de 56 s para 10 a 15 s, e fim das execuções duplicadas.
5. A diferença por passo no lugar do estado inteiro e a dependência fina entre passos. Estimado: troca de forma tardia em 2 a 5 s; troca de material em menos de 1 s de cálculo.
6. As estruturas do núcleo (fase 2). Estimado: do zero, de 40 s para uns 17 s.
7. O residente com o navegador vivo e a malha por diferença. Estimado: imagem de uns 64 s para 3 a 6 s.
8. O paralelo em workers e as montagens. Estimado: do zero, de 17 s para uns 12 s; montagem no tempo da parte mais lenta.
9. A guarda e os contatos incrementais e o armazém comum às worktrees. Estimado: guarda depois de troca pequena em 2 a 5 s.
10. O remapeamento de ids para passo inserido ou removido; a subdivisão em WASM se a medida pedir; e o fechamento.

As estimativas são da análise de 2026-12-03, e só a linha de hoje é medida. A fase 1 tem confiança alta, por serem laços quadráticos claros; as fases 2 e 3 dependem de a contabilidade da booleana chegar perto do custo linear, o que só o perfil depois da fatia 6 confirma.

## Coordenação

O plano do laço de modelagem mais rápido está na fatia 5, com um agente fazendo agora a execução única por estado da receita, o cache por prefixo e várias capturas numa abertura da bancada, e com os dois achados desta análise sobre a chave do prefixo e os passos gerados em disco. Essa entrega é a base das fatias 3 e 4 daqui. A recomendação é: o laço entrega esse pedaço e fecha, levando para cá, pela decisão da pessoa, os itens da fatia 5 dele que são de reconstrução, junto com o território; os demais itens (o comando de antes e depois, a sonda de malha, a visão por peças com a medida das frestas, a folga entre recortes, a conferência das coordenadas à mão e o prazo da comparação de lado) ficam no laço ou passam ao backlog. `nucleo.js`, `booleanas.js` e `descrever-peca.mjs` são do plano de menos polígonos na origem, de prioridade maior; as fatias que os pedem esperam a etapa em andamento dele ou pedem à pessoa que mude o território. `procedural/nucleo/operacoes/abertura-por-contorno.js`, onde está a limpeza da costura (23,5% da execução), é mudado no ramo do carro (`costura-do-vao`), cujo plano a declara no território e ainda não chegou à main; a parte da fatia 2 nesse arquivo espera o carro chegar à main, ou a pessoa passar o arquivo para cá, e começa pelo raio com índice em grade, que é 64% da geração dos passos. Com este plano ativo, os planos de núcleo ativos passam a ser três, dentro do limite. A ferramenta `reconstruir` entra no registro de ferramentas (`tools/registro-de-ferramentas.json` e o `tools/README.md` gerado dele, do plano das ferramentas e da documentação) e ganha o comando em `package.json`, porque toda linha de comando de `tools/` é registrada e o registro é a única fonte do índice.

## Riscos e parada

Se uma otimização mudar a impressão de qualquer peça do acervo e a causa não for achada em duas tentativas, ela sai da fatia e volta à pessoa como pergunta. Se a reconstrução pelo armazém divergir da execução direta numa peça, o armazém é desligado para aquela operação até a causa ser achada. Se a imagem da bancada pelo residente sair diferente da bancada fria na mesma câmera, para e volta à pessoa com as duas imagens. Se o ganho medido de uma fatia ficar abaixo de metade do estimado, a fatia seguinte é reavaliada antes de começar.

## Decisão da pessoa

Pedido pela pessoa em 2026-12-03, depois das rodadas do farol e do pisca do carro: "quero um Fable analisando como reduzir ao menos em 90% o tempo disso 'Cada ferramenta refaz a peça inteira do zero'", "reduzir em 90% o tempo que leva para refazer uma peça inteira por exemplo", "eu quero uma ferramenta que o agente possa passar parametros, como por exemplo peça ou peças a serem reconstruidas e essa ferramenta faz os calculos mais rapidos possiveis, na ordem correta, repetindo oque precisa e oque não precisa ser repetido. Mas ela também trazendo otimzação bruta no tempo de reconstruir coisas inteiras sabe? Valeria para qualquer coisa basicamente" e "não espero receber uma entrega minima, eu quero a entrega mais potente e sofisticada possivel". Escrito em rascunho pela decisão "pode escrever o plano da ferramenta de reconstrução", e ativado pela pessoa em 2026-12-03 com "pode ativar e seguir suas recomendações": o plano do laço de modelagem mais rápido fecha quando o agente da fatia 5 dele entregar a execução única por estado da receita, o cache por prefixo e as várias capturas numa abertura da bancada, e os itens de reconstrução que sobrarem nele passam para cá junto com o território; os outros itens da fatia 5 dele vão ao backlog.

## Andamento

Em 2026-12-03 entrou a fatia 1 e a primeira parte da fatia 2. A ferramenta `npm run reconstruir` refaz peças do zero, sem cache, separando a carga do módulo, a geração dos passos e a execução, imprime a impressão do neutro e grava ou compara a do acervo inteiro, que é o portão de regressão de cada fatia: a impressão das 147 receitas de `procedural/pecas`, gravada antes de qualquer mudança no núcleo, está no banco de provas, com o comando que a confere. A linha de base, medida em processos separados e repetida quando coincidiu com outra carga, deu na lataria do carro do ramo `costura-do-vao` 33,5 s de geração e 94 s de execução, no furgão realista 1,9 s e 35 s, na bicicleta 0,02 s e 14 s e no quarto traseiro do fastback 0,4 s e 56 s, com o perfil por passo e por função de cada uma no banco de provas; a execução da mesma peça com o mesmo código variou de 94 a 118 s ao longo da tarde, e por isso a comparação foi feita em pares alternados. O raio com índice em grade em `selecao-geometrica.js` levou a geração da lataria do carro de 36,5 s para 16,5 s e de 42,6 s para 20,8 s nos pares, uns 53% a menos, com `primeiro` de 18,0 s para 2,6 s no perfil, e a impressão das 147 receitas e a da lataria do carro saíram iguais bit a bit. As outras três peças não lançam raio e não mudam. O raio sem eixo nulo na direção continua na varredura inteira, porque o descarte dele sem mudar o último bit pede uma margem sobre as coordenadas baricêntricas que esta entrega não provou; ele e a limpeza da costura ficam para a continuação da fatia 2. A revisão adversarial aprovou a grade, igual bit a bit em 132 mil raios de fuzz, e mostrou que o acervo passa por ela em só 197 consultas, 194 na lataria do carro e 3 nos acessórios do sedan, de modo que o portão do acervo, com a margem sabotada até -1e-7, não acusa nada: a prova da grade é o teste unitário, que passou a rodar o fuzz da revisão e acusa a margem plantada em 0, -1e-7 e -1e-5. Fica como limite que o portão do acervo roda à mão, fora do CI, em uns 7 minutos, como prova de cada fatia.

Em 2026-12-03, o envio dos itens recebidos da fatia 5 do laço ficou vermelho no CI em dois jobs, e os dois foram corrigidos: a assinatura das fontes passou de `entrada-de-medida.mjs` para `importar-receita.mjs`, porque a importação dela puxava a bancada (pngjs, playwright, vite) para o gerador do dossiê, que roda na junção sem `node_modules`; e a guarda de tempo apaga os passos da lataria guardados em disco antes da guarda do acervo e da abertura medidas (`esquecerPassosEmDisco`), que geram os passos uma vez cada, como antes do disco, com a guarda local em 1 e 1 leitura, a guarda do acervo em 11,4 s e a imagem com cache em 18,4 s.

## Fechamento

Preencher ao concluir ou cancelar.
