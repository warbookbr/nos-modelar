# Cérebro, plano 6: o contrato das verificações

**Estado:** concluído

**Núcleo:** não

**Território:** `tools/mapa/indice-das-verificacoes.mjs` e `tools/mapa/indice-das-verificacoes.test.mjs` (novos), `tools/fixtures/indice-das-verificacoes/`, `tools/gates.mjs`, `tools/mapa/gates-saida-guardada.test.mjs`, `docs/modelar/gerado/verificacoes.json`, `docs/modelar/banco-de-provas/cerebro-verificacoes-2026-12-15/`, `package.json`, `.github/workflows/ci.yml` e `tools/gates/risco.mjs` (para pôr o gate novo entre as conferências rápidas). Os arquivos dos 45 gates registrados, que ganham o cabeçalho na fatia 2, entraram por edição deste plano em 2026-12-18, com a lista gerada pelo registro: `tools/arquitetura/fronteira-da-bancada.mjs`, `tools/arquitetura/independencia-catalogo.mjs`, `tools/arquitetura/mapear-motor-procedural.mjs`, `tools/arquitetura/nome-antigo.mjs`, `tools/bancadas/porteiro.mjs`, `tools/catalogo/gerar-catalogo-capacidades.mjs`, `tools/ci/juntar-a-main.sh`, `tools/gates.mjs`, `tools/gates/argumentos-essenciais.mjs`, `tools/gates/recusas-exercitadas.mjs`, `tools/mapa/citacoes.mjs`, `tools/mapa/decisoes.mjs`, `tools/mapa/estrutura-docs.mjs`, `tools/mapa/indice-do-cerebro.mjs`, `tools/mapa/instrucoes-curtas.mjs`, `tools/mapa/leitura-obrigatoria.mjs`, `tools/mapa/links.mjs`, `tools/mapa/mapa.mjs`, `tools/mapa/mecanismos.mjs`, `tools/mapa/planos.mjs`, `tools/mapa/reguas-nos-gates.mjs`, `tools/mapa/territorio-do-envio.mjs`, `tools/mapa/toc.mjs`, `tools/modelar/banco-de-provas.mjs`, `tools/modelar/calibracao-do-critico.mjs`, `tools/modelar/familia.mjs`, `tools/modelar/ferramentas-por-objeto.mjs`, `tools/modelar/guardas/guarda-acervo.mjs`, `tools/modelar/guardas/guarda-bancada-vazia.mjs`, `tools/modelar/guardas/guarda-camera-livre.mjs`, `tools/modelar/guardas/guarda-edicao-de-malha.mjs`, `tools/modelar/guardas/guarda-escolha-da-peca.mjs`, `tools/modelar/guardas/guarda-gesto.mjs`, `tools/modelar/guardas/guarda-inspecao-par.mjs`, `tools/modelar/guardas/guarda-junta-da-bancada.mjs`, `tools/modelar/guardas/guarda-portas-bancada.mjs`, `tools/modelar/guardas/guarda-referencia-da-peca.mjs`, `tools/modelar/guardas/guarda-referencial.mjs`, `tools/modelar/guardas/guarda-temas-e-visoes.mjs`, `tools/modelar/guardas/guarda-tempo-do-descrever.mjs`, `tools/modelar/guardas/rodar-guardas.mjs`, `tools/modelar/guardas/superficie-em-funcao.mjs`, `tools/modelar/origens-check.mjs`, `tools/reguas-de-texto/reguas-de-texto.mjs`, `tools/testes-lentos.mjs`.

**Responsável:** a IA da sessão conduz e mede. Ativado pela pessoa em 2026-12-18: "Congela o plano do robô pra ficar mais limpo o trabalho voltado e focado no cérebro e ativa o plano do cerebro" (por: brigsd, 2026-12-18).

**Repositório e base:** este repositório, depois do plano 1 do Cérebro, cujo formato de cabeçalho e índice ele reutiliza, e antes dos planos 3 e 5, que citam as verificações por identificador.

## Problema observado

Os 45 gates estão no registro de ferramentas com uma frase do que conferem, mas os 782 arquivos de teste (contados em 2026-12-18) não têm registro. Todo arquivo precisa de comentário de cabeçalho (`mapa:check`), e o costume é abrir com "Medido em <data>" e o problema que motivou o teste, mas o texto é livre e nada o confere. O tempo de cada arquivo de teste já é medido e guardado, e o teto de 120 segundos por arquivo (`TETO_POR_ARQUIVO_DE_TESTE_MS`) só gera aviso. Nada obriga uma verificação nova a dizer o defeito que pega, o escopo, a camada em que roda, o teto de tempo, a origem e a prova de que reprova. A brecha foi notada pela pessoa, e nenhuma conferência a pegaria.

## Resultado

Toda verificação (gate ou arquivo de teste) tem um cabeçalho no formato do plano 1 com: o defeito que pega, o escopo (arquivos ou pastas), a camada (rápido, lento ou só no CI), o teto de tempo, a origem (o achado e a data) e a prova de defeito plantado (o teste ou o caso que mostra a reprovação). O tempo real não se declara à mão: vem da medida que a bateria e o CI já guardam, e o gate reprova a verificação cuja medida passa do teto declarado. Cada verificação ganha um identificador estável no índice, que os roteiros por eixos e a bateria citam.

## Filtro Agent-First

- Formato e índice: USAR DIRETO os do plano 1.
- Tempo medido: USAR DIRETO `duracaoGuardada` e os pesos dos testes lentos.
- Defeito plantado: ENVOLVER o padrão de `recusas-exercitadas`, que já confere recusa com teste.
- Registro dos gates: ENVOLVER `registro-de-ferramentas.json`, que já tem `faz` e `tipo: gate`.

## Incluído

- O cabeçalho completo nos 45 gates e em toda verificação nova a partir da ativação.
- Para os testes antigos, uma declaração gerada do que já se mede (camada, tempo, origem pelo histórico do Git), marcada como gerada, e a contagem dos pendentes, que só pode cair de um envio para o outro.
- O teto por arquivo passando de aviso a reprovação para as verificações com cabeçalho completo.

## Excluído

- Reescrever os testes antigos de uma vez.
- Mudar o que cada verificação confere.

## Gate de saída

1. `npx vitest run tools/mapa/indice-das-verificacoes.test.mjs` verde, com estes casos de defeito plantado: a verificação nova sem um dos seis campos do cabeçalho reprova dizendo o campo, a verificação cujo tempo guardado passa do teto declarado reprova dizendo o tempo e o teto, e a árvore em dia passa; o gate roda em menos de 3 s.
2. Os 45 gates com o cabeçalho completo (0 pendentes entre eles), e os 782 arquivos de teste antigos com a declaração gerada, marcada como gerada, em `docs/modelar/gerado/verificacoes.json`.
3. A contagem de pendentes gravada e conferida para só cair: um envio que a aumenta em 1 reprova, com teste.
4. `territorio:check`, `planos:check`, `cerebro:check` e `npm run gates` verdes, e o CI verde até a main.

## Fatias

1. Campos do cabeçalho e índice das verificações.
2. Os 45 gates e o teto como reprovação.
3. Declaração gerada dos antigos, a contagem que só cai e o fechamento.

## Riscos e parada

Parar se a declaração gerada dos testes antigos precisar de revisão à mão de mais de 50 arquivos, ou se o teto como reprovação derrubar o CI por variação de máquina; nesse caso o teto passa a valer sobre a mediana das últimas cinco medidas.

## Andamento

Ativado em 2026-12-18, com o plano do robô congelado no mesmo dia por decisão da pessoa.

Fatia 1 feita em 2026-12-18. O cabeçalho de verificação é um bloco entre `---` dentro do primeiro comentário do arquivo, lido pelo mesmo `cabecalho()` do índice do Cérebro, com os seis campos `defeito`, `escopo`, `camada` (rapido, lento ou ci), `teto` (segundos), `origem` e `prova`. `tools/mapa/indice-das-verificacoes.mjs` gera `docs/modelar/gerado/verificacoes.json` (`npm run verificacoes:gerar`) e o `verificacoes:check` reprova o índice velho e a verificação nova (ausente no commit de ativação `babca9fd`) sem um campo, dizendo qual, ou com o tempo de `duracaoGuardada` (histórico das baterias rapidos e lentos, depois os pesos) acima do teto, dizendo os dois. O gate entrou em `tools/gates.mjs`, nas conferências rápidas de `tools/gates/risco.mjs` e no CI, e roda em 0,15 s. Hoje: 829 verificações, 46 gates e 783 arquivos de teste (os 782 da base, 69 deles em `tools/fixtures/`, mais o teste novo), 2 completas (o gate novo e o teste dele) e 827 pendentes, 45 delas os gates antigos. O teste tem 7 casos verdes, entre eles cada um dos seis campos retirado e o tempo guardado de 4,0 s contra teto de 2 s.

Fatia 2 feita em 2026-12-18. Os 45 gates antigos ganharam o cabeçalho completo, escrito do código e da primeira entrada de cada arquivo no Git, e o índice passou a 47 verificações completas e 782 pendentes, com 0 pendentes entre os 46 gates. O teto de cada gate é o dobro do tempo medido, com piso de 3 s: os de `tmp/gates/duracoes-dos-gates.json` (a última bateria da cópia principal) e, medidos nesta fatia, as guardas de navegador (bancada:guardas 128,9 s; temas 103,0; edição 67,5; câmera 47,0; porteiro 35,7; portas 25,4; par 20,5; junta 19,2; referência 17,4; escolha 17,3; gesto 7,6; bancada vazia 4,9), guarda:tempo 346,8 s, guarda:referencial 350,6 s e familias:check 109,8 s; `gates.mjs` usa a soma das durações guardadas (433 s) e `juntar-a-main.sh`, sem medida local, ficou com 30 s. Dezenove gates não têm teste de defeito plantado e o campo `prova` diz isso: fronteira-da-bancada, mapear-motor-procedural, gerar-catalogo-capacidades, links, mapa, toc, origens-check, guarda-referencial, porteiro e as dez guardas de navegador (bancada vazia, câmera, edição, escolha, gesto, par, junta, portas, referência, temas). O cabeçalho de shell (`#` depois do `#!`) passou a ser lido, porque um gate é shell, com caso no teste do índice. Em `tools/gates.mjs`, `estourosDoTeto` reprova a bateria quando um arquivo de teste com cabeçalho completo passa do teto declarado, e o aviso de 120 s fica para os sem cabeçalho; o defeito plantado está em `tools/mapa/gates-saida-guardada.test.mjs` (4,0 s contra teto de 2 s).

Fatia 3 feita em 2026-12-18, sem editar os testes. Cada uma das 782 verificações antigas pendentes ganhou no índice uma `declaracao` com `gerada: true`, montada só do que é versionado: a camada pela lista `TESTES_LENTOS` (126 lentas, 656 rápidas), o tempo em segundos pelos pesos de `tools/testes-lentos-pesos.json` (114 com peso; as demais sem tempo, porque o histórico de `tmp/` é local e o CI não o tem) e a origem pelo sha e a data do primeiro commit do arquivo no Git (782 de 782, numa só passada do `git log`). Nenhuma precisou de revisão à mão. O `verificacoes:check` passou a comparar a contagem de pendentes com a gravada no índice no ponto em que o ramo saiu da main ou da master (a menor delas) e reprova o aumento; o teste ganhou o caso de 782 para 783 (10 casos verdes) e, na árvore, tirar o campo `prova` de `tools/mapa/toc.mjs` fez o check reprovar com "subiu de 782 para 783". O check roda em 0,44 s.

## Fechamento

Concluído em 2026-12-18. O item 1 fechou com `verificacoes:check` em 0,44 s, que reprova a verificação nova sem um dos seis campos, dizendo o campo, e a que passa do teto, dizendo o tempo e o teto, com defeito plantado nos dois casos. O item 2 fechou com os 45 gates com o cabeçalho completo, 0 pendentes entre eles, e os 782 testes antigos com a declaração gerada (126 lentos e 656 rápidos, 782 origens pelo Git). O item 3 fechou com a contagem de 782 pendentes gravada, e um envio que a leva a 783 reprova, provado no teste e na árvore real. O item 4 fecha com as conferências e a bateria inteira verdes e o CI até a main. Ficaram 19 gates sem teste de defeito plantado, listados no campo `prova` de cada um e no backlog.

Devolução ao Cérebro: `docs/modelar/gerado/verificacoes.json`, o índice das verificações, e `tools/mapa/indice-das-verificacoes.mjs`, que cobra o cabeçalho de toda verificação nova.
