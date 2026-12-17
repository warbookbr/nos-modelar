# Processo e CI: a série dos dez envios sem vermelho falso

Pasta do plano [processo e CI](../../planos/2026-11-26-processo-e-ci.md), gate de saída 2. Cada linha é um envio da sessão ao ramo dela, com o resultado do CI conferido por `gh api repos/warbookbr/nos-modelar/actions/runs?head_sha=<commit>`. Conta como vermelho falso o que reprova por infraestrutura, por teto de tempo ou por junção perdida; o vermelho por defeito do envio não conta nem zera a série, porque é o que o CI existe para pegar.

| Envio | Data | CI | Na série |
| --- | --- | --- | --- |
| d242b681 | 2026-11-26 | verde | 1 |
| 44eab990 | 2026-11-26 | verde | 2 |
| e7716db5 | 2026-11-26 | vermelho, testes lentos parte 2/10: o apt recusou a fonte da Microsoft da imagem do GitHub (403, "no longer signed") nas três tentativas do `install-deps` | zera |
| b342a5c6 | 2026-11-26 | verde, a main andou e o Pages publicou | 1 |
| 18c4c5d3 | 2026-11-26 | verde e a main andou; a publicação falhou no GitHub, que não achou o pacote da página ("Fetching artifact metadata failed"), e a nova tentativa falhou por achar dois, o da primeira e o novo; a publicação seguinte leva a página | 2 |
| dc1db442 | 2026-11-27 | verde, a main andou e o Pages publicou | 3 |
| ec7dd931 | 2026-11-27 | verde, a main andou e o Pages publicou | 4 |

O vermelho de e7716db5 é de infraestrutura e o processo o pegou sozinho, pela reprovação do CI. A correção tira a fonte da Microsoft antes de instalar as bibliotecas do navegador (`.github/actions/preparar/action.yml`), e a série recomeça no envio dela.

## Envios desde 2026-12-10

Levantamento de 2026-12-17 pela API do GitHub (`actions/runs?created=>=2026-12-10`), com os envios dos ramos de sessão em ordem de horário. O envio refeito conta pela primeira tentativa, lida em `actions/runs/<id>/attempts/1/jobs`, porque a tentativa seguinte esconde o vermelho que a série mede. A regra da série é a de cima: o vermelho de infraestrutura, de teto de tempo ou de junção perdida zera; o vermelho por defeito do envio não conta nem zera; a execução cancelada pelo envio seguinte do mesmo ramo não conta, salvo quando uma tarefa dela já tinha reprovado. Pela decisão da pessoa de 2026-12-17, a falha da publicação do Pages por infraestrutura do GitHub não conta e só se registra aqui. Os envios cancelados de 2026-12-10, 2026-12-15 e 2026-12-17 que nenhuma tarefa reprovou ficam fora da tabela.

| Envio | Data | CI | Na série |
| --- | --- | --- | --- |
| e1bd864fb | 2026-12-10 | vermelho por defeito: `acervo-receitas.test.js` (categoria outros acima de um décimo) e `termos-proibidos.test.mjs` (malha no índice) | não conta |
| fbe0b59e2 | 2026-12-10 | vermelho por defeito: os mesmos dois e o registro de ferramentas | não conta |
| d821b6ecd | 2026-12-10 | verde | 1 |
| c7016b72b | 2026-12-10 | verde e a main andou; a publicação do Pages falhou no GitHub ("Fetching artifact metadata failed"), anotada e não contada | 2 |
| ad8c8d9f5 | 2026-12-10 | vermelho por defeito: mapa desatualizado | não conta |
| 9b2f339e7 | 2026-12-14 | vermelho por defeito: mapa desatualizado | não conta |
| e75aef3e8 | 2026-12-15 | verde | 3 |
| 2ba5ab6d8 | 2026-12-15 | vermelho por defeito: negrito novo no meio do texto em três referências da skill desenhar-prancha | não conta |
| 14b175b06 | 2026-12-15 | verde e a main andou; a publicação do Pages falhou no GitHub pelo mesmo erro, anotada e não contada | 4 |
| e914c4760 | 2026-12-15 | primeira tentativa vermelha por teto de tempo: a lataria do carro quadrado levou 36,6 s em `custo-de-importar-receita.test.mjs` contra 36 s; a segunda passou, e a publicação do Pages falhou de novo no GitHub, anotada | zera |
| 4f0b4658b | 2026-12-15 | verde pelo disparo manual; a execução do pedido de junção falhou sem nenhuma tarefa iniciada, sem causa na API, e não conta | 1 |
| d3f34175f | 2026-12-15 | vermelho por defeito: dois arquivos fora do território (`territorio:check`) | não conta |
| fd0108c35 | 2026-12-15 | verde | 2 |
| 0e01bcda1 | 2026-12-15 | verde | 3 |
| a183cb3ee | 2026-12-15 | verde | 4 |
| edf5d1eac | 2026-12-15 | vermelho por defeito: mapa desatualizado | não conta |
| bf979c9c9 | 2026-12-16 | verde | 5 |
| 82a017ef5 | 2026-12-17 | primeira tentativa vermelha por teto de tempo: a mesma receita a 36,1 s contra 36 s; a segunda passou | zera |
| bf04b5cfc | 2026-12-17 | vermelho por defeito: registro de ferramentas | não conta |
| 18398a653 | 2026-12-17 | verde | 1 |
| b16524101 | 2026-12-17 | verde | 2 |
| 245ce3124 | 2026-12-17 | vermelho por teto de tempo: a mesma receita a 36,8 s contra 36 s, antes de o envio seguinte cancelar a execução | zera |
| cc33e4b33 | 2026-12-17 | verde | 1 |
| 947b7935a | 2026-12-17 | verde | 2 |
| 9ec4a3137 | 2026-12-17 | verde | 3 |
| 2ac53b453 | 2026-12-17 | vermelho por defeito: duas referências a um arquivo gerado que não resolviam (`docs:links`) | não conta |
| 7fa722a55 | 2026-12-17 | verde | 4 |
| e906b82cc | 2026-12-17 | vermelho por defeito: a lista de planos com os três ativados passou 269 bytes do orçamento de leitura do roteiro `mudar/plano` (`roteiros.test`, `comecar.test`); 78624a420, 7e44bec21 e f6510a4df foram no mesmo envio | não conta |
| f5f7ae03b | 2026-12-17 | verde; a publicação do Pages falhou por infraestrutura do GitHub e não conta | 5 |
| 1baa4d2b0 | 2026-12-17 | verde | 6 |
| 22867c44f | 2026-12-17 | vermelho por defeito: os campos do índice no cabeçalho do crítico visual mudaram a impressão que a calibração grava (`calibracao:check`, `comecar.test`) | não conta |
| ff8b95700 | 2026-12-17 | verde, a primeira junção sob a regra de proteção da main | 7 |
| 0fc0edf51 | 2026-12-17 | vermelho por defeito: `tools/oficina/oficina.test.ts` esperava a opacidade padrão antiga, 1, num lento que o teto de `lentos-ligados.mjs` deixou ao CI | não conta |
| d8e91ec60 | 2026-12-17 | verde | 8 |
| 45b9d4781 | 2026-12-17 | verde | 9 |
| d563de2aa | 2026-12-17 | vermelho por defeito: a captura compartilhada lia o arquivo de sessão que a ativação falsa de `olhar-bancada.test.mjs` não grava, num lento que o teto de `lentos-ligados.mjs` deixou ao CI; bd795e503 foi cancelado por ele | não conta |
| 30bc2a934 | 2026-12-17 | verde; a publicação do Pages falhou por infraestrutura do GitHub e não conta | 10 |

A série atual está em 10, e o gate de saída 2 está cumprido. Os três zeramentos do período foram o mesmo teto, o de `tools/modelar/custo-de-importar-receita.test.mjs`, que no CI reprovava a 36 s; o processo os pegou sozinho, pela reprovação do CI, e a fatia 2 de 2026-12-17 passou esse teto a aviso no CI com o número, como os outros tetos de tempo do plano. Os envios dos ramos `rascunho/jogo` e `rascunho/jogo-carro` (17 vermelhos entre 2026-12-10 e 2026-12-12, todos com os testes rápidos, o acervo e o referencial reprovados juntos) são ensaios fora de plano e ficam fora da série.

## Tempo da bateria local na separação por risco

Medido em 2026-12-17 sobre o commit 07df38778 da fatia 6, nesta máquina, com `--sem-seletor` para nenhum gate sair guardado, a base do envio fixada por `GATES_BASE` e o antes pela opção `--bateria-inteira`, que roda o caminho anterior à separação.

| Envio | Base simulada | Antes | Depois |
| --- | --- | --- | --- |
| só de documento (uma linha a mais neste README) | HEAD | mais de 600 s sem terminar, parado pelo limite da execução | 3 s, 20 conferências rápidas verdes e 7 gates deixados ao CI |
| que toca o núcleo e o contrato gerado (34 arquivos desde c99f06a53~1) | c99f06a53~1 | igual ao depois, pelo mesmo caminho | 1947 s, 33 de 38 gates verdes e 5 para o CI, com 8 lentos ligados e o acervo inteiro rodados aqui |

O envio que toca o núcleo leva o mesmo tempo antes e depois, porque a separação só muda a bateria de quem não o toca; por isso foi medido uma vez. O envio de ferramenta auxiliar, medido com a base no commit anterior ao da fatia, levou 4 s e deixou 10 gates ao CI.
