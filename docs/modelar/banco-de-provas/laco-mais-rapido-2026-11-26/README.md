# Laço mais rápido: fatia 1, a dobra e o vinco pela execução guardada e a decisão da pessoa ao lado das rodadas

Registro da fatia 1 do plano [laço de modelagem mais rápido](../../planos/2026-11-26-laco-de-modelagem-mais-rapido.md), medida em 2026-11-26 sobre a lataria do carro (`carro-fastback/lataria`, receita de sha256 `70bf7edb`, 10 passos, 66913 vértices na pele da chapa), numa máquina de 4 núcleos e 16 GB, com Node 22.23.4, uma medida por vez, a partir do commit `e568e04a`.

## O que a medida de antes mostrou

O plano parte de 105 s na ação da rodada com o cache quente, 76 deles nas réguas de dobra e vinco, número medido em 2026-11-18. Hoje, antes de qualquer mudança desta fatia, a ação da rodada da lataria leva 29,9 s com o cache quente, e as duas réguas juntas respondem por cerca de 3 s deles (de 12 s a 15 s no registro das etapas do `descrever`). O problema que o plano descreve já não tem o tamanho que ele dá. Entre as duas medidas a receita mudou (era `bda6950a`) e o ajuste das medidas da gaiola, que as réguas refaziam, ficou esparso em 2026-11-22; a causa da queda não foi medida aqui, só o estado de hoje.

O que seguia verdadeiro é que as duas linhas de comando executavam a receita inteira a cada chamada, fora do cache: 67,7 s a da dobra e 64,3 s a do vinco na lataria.

## O que entrou

`superficiesDaReceita`, em `tools/modelar/dobra-da-superficie.mjs`, lê a superfície de cada passo `subdivisao` do que o passo deixa em `neutro.chapas` (a gaiola já ajustada às medidas, os nomes dos pontos, os níveis, as faces e a contagem de vértices da pele), que o estado guardado em `tmp/cache-por-prefixo/` também traz. O ajuste das medidas deixa de ser refeito, e o refino roda sem o ponto limite, porque dele só se usam as faces e as arestas que descendem de vinco, e as posições vêm do estado da receita. A execução que não traz a chapa do passo cai na conta de antes, e `{ guardada: false }` força essa conta para a prova de igualdade. As duas linhas de comando passaram a executar por `executarComCachePorPasso`, com `--sem-cache` para executar inteira e a linha de sempre na saída de erro dizendo de onde a execução recomeçou. O `descrever` já passava às réguas a execução dele e não mudou.

## Os tempos

| medida | antes | depois |
| --- | --- | --- |
| `node tools/modelar/rodada-de-modelagem.mjs carro-fastback/lataria --acao`, cache quente | 29,9 s e 29,9 s | 27,3 s e 29,1 s |
| `node tools/modelar/dobra-da-superficie.mjs procedural/pecas/carro-fastback/partes/lataria/receita.js` | 67,7 s | 2,7 s com o cache quente |
| `node tools/modelar/vinco-oculto.mjs procedural/pecas/carro-fastback/partes/lataria/receita.js` | 64,3 s | 2,8 s com o cache quente |
| a régua de dobra sobre a execução lida do cache, no mesmo processo | 1,88 s | 0,91 s |
| a régua de vinco em seguida, no mesmo processo | 0,51 s | 0,50 s |
| a régua de dobra sobre a execução direta, no mesmo processo | 0,60 s | 0,92 s |

A ação da rodada ganhou cerca de 1 s em 30, dentro da variação entre duas execuções. A última linha piora 0,3 s porque, com a receita executada no mesmo processo, a conta de antes achava o refino na memória do núcleo e a nova pede um refino sem ponto limite, que é outra chamada; esse caminho só acontece com a execução de um minuto na frente.

A ação da rodada de hoje gasta o tempo em outro lugar. Pelo registro das etapas do `descrever` dentro dela: 2 s para ler o estado guardado, 10 s medindo as partes, 3 s nas réguas de dobra e vinco (antes), 5 s nas formas prometidas e o resto na referência, na guarda do acervo e na cópia da rodada.

## A igualdade

Cada linha abaixo foi comparada byte a byte com `cmp` entre o código de antes e o de depois, e entre a execução direta e a lida do cache. O JSON comparado traz a saída inteira da régua de dobra, a da régua de vinco e os segmentos que o desenho do vinco pinta.

| peça | direta e pelo cache, antes e depois |
| --- | --- |
| `carro-fastback/partes/lataria` | sha256 `ce2d10f6` nas quatro |
| `kukri` | `78d5b463` nas quatro |
| `carenagem-de-prova` | `fa326586` nas quatro |
| `braco-robotico/partes/ombro` | `47cfff05` nas quatro |
| `carrinho-de-mao/partes/cacamba` | `a2c76f99` nas quatro |
| `empilhadeira/partes/banco` | `f55fd1e6` nas quatro |

A saída das linhas de comando também é a mesma antes e depois: `ec11bf3e` a da dobra e `1389928c` a do vinco na lataria, `69c20fa8` e `93099d06` no kukri (a do vinco com `--sem-cache`). A saída de `--acao` da lataria é a mesma nas quatro execuções (`e711b24b`).

O teste `tools/modelar/dobra-da-superficie.test.mjs` prende a igualdade na carenagem de prova (medidas, simetria e espessura), no ombro do braço e, desde a revisão, na alça da empilhadeira (duas chapas): a superfície lida da execução guardada contra a refeita, e a dobra e o vinco pela execução direta, pelo cache frio, pelo cache quente e por uma execução sem as chapas.

## A decisão da pessoa, num arquivo ao lado das rodadas

A primeira versão desta fatia gravava a decisão num campo opcional da própria rodada, e a rodada gravada não é reescrita, de modo que a decisão dada depois de a pessoa ver a peça não tinha onde entrar. A pessoa decidiu em 2026-11-26 que a decisão fica num arquivo ao lado das rodadas, gravado depois da rodada.

A decisão mora em `rodadas/decisoes-da-pessoa.json`, na pasta de rodadas da peça, com uma entrada por rodada: o número da rodada, o texto `"<quem decidiu>, <AAAA-MM-DD>: <as palavras dela>"` e a data da gravação. O formato do texto é o que a ferramenta já cobra do `por` de `rodadas/limite.json` e de `--motivo-dos-pontos`; a expressão e o texto do formato passaram a morar em `src/autoria/laco-de-modelagem.js`, com `normalizarDecisaoDaPessoa`, e a ferramenta os importa. O comando é:

```
node tools/modelar/rodada-de-modelagem.mjs <peça> --decisao-da-pessoa "<quem decidiu>, <AAAA-MM-DD>: <as palavras ou o porquê>" --rodada <n> [--substituir]
```

Ele recusa, com o recebido, o esperado e o comando que conserta: o texto fora do formato, a rodada que não está registrada (a mensagem lista as registradas), a falta de `--rodada`, a segunda decisão para a mesma rodada sem `--substituir`, o uso junto de `--registrar` e o arquivo mexido à mão que não se lê. Com `--substituir` a decisão anterior não se perde: fica em `anteriores` na entrada, com a data em que tinha sido gravada. O arquivo da rodada não é tocado em nenhum caso, e a pasta segue contando as mesmas rodadas. `--acao` lista a decisão de cada rodada depois da próxima ação, e a ação não é decidida por ela.

Depois da revisão o comando recusa mais do que isso, e a lista completa está na seção da revisão, adiante.

O campo `decisaoDaPessoa` dentro da rodada saiu. Nenhuma rodada do acervo chegou a tê-lo, então não há registro antigo a ler, e com duas fontes a ferramenta precisaria de uma regra para dizer qual vale quando as duas existem. A decisão dada na hora do registro se grava com o segundo comando logo depois de `--registrar`, que não mede nada e responde na hora.

A ferramenta ganhou `--ajuda`, com o uso de cada comando, e a chamada sem a peça passou a dizer o recebido e o esperado seguidos da ajuda (antes respondia só "diga a peça"). A opção que pede valor aceita `--rodada 3` e `--rodada=3`.

Os testes cobrem os dois sentidos em `src/autoria/laco-de-modelagem.test.js` e em `tools/modelar/rodada-de-modelagem.test.mjs`: grava e relê, não toca as rodadas, recusa a rodada inexistente, o formato errado, a segunda decisão sem substituir e o arquivo inválido, guarda a anterior ao substituir, lista na ação e recusa o uso errado na linha de comando.

## O que a revisão adversarial mudou

A revisão dos commits `42935cb5` e `23b926ba` bloqueou por dois defeitos e pediu sete correções, todas feitas em 2026-11-26 com teste e com o mutante de cada uma conferido.

A recusa do texto fora do formato entregava um comando pronto, com data fixa e palavras que a pessoa não disse, e um agente que o copiasse gravaria uma aprovação inventada. A recusa agora traz o molde `"<quem decidiu>, <AAAA-MM-DD>: <as palavras ou o porquê>"`, e a recusa do `--motivo-dos-pontos`, que tinha o mesmo defeito com outro texto, também. Um teste lê a ajuda, o código da ferramenta e do núcleo e nove recusas e reprova qualquer texto no formato com data de verdade entre aspas. Este documento trazia o mesmo comando pronto e foi corrigido.

O teste da linha de comando rodava contra a pasta de rodadas da lataria do carro, e numa regressão gravaria decisão fabricada no acervo. A linha de comando passou a ler a variável de ambiente `MODELAR_RODADAS_EM_PASTA_DE_TESTE`: com ela as rodadas e as decisões são as de `<pasta>/<peça>`, a pasta tem de ficar fora do repositório (dentro dele é recusada) e a saída diz na primeira linha que a pasta de teste foi usada. Os testes da decisão rodam todos na pasta temporária, e nenhum cita a pasta de uma peça do acervo.

O texto da decisão, o `por` de `limite.json` e o `--motivo-dos-pontos` passam pela mesma conferência, `defeitoDoTextoDeQuem`: uma linha só (quebra de linha, tabulação e os demais caracteres de controle e separadores de linha são recusados) e data que existe no calendário. A decisão tem ainda dois limites: a data não pode ser futura no instante da gravação e não pode ser anterior ao registro da rodada. O dia da pessoa é o do fuso dela e os instantes gravados são UTC, então a conta usa o dia mais adiantado que existe no instante da gravação (14 h à frente) e o mais atrasado no instante do registro (12 h atrás); a rodada antiga, sem `registradaEm`, só tem o limite de cima. Os três `limite.json` do acervo (ombro e ombro-tambor do braço, lataria do carro) passam na conferência nova sem mudança, e o teste que os lê continua no arquivo. O resumo do `--acao` imprime cada decisão entre aspas de JSON, de modo que um texto com quebra de linha, vindo de quem chama a função sem passar pela leitura, ocupa uma linha só.

`lerDecisoesDaPessoa` confere o arquivo inteiro, e a gravação passa o conteúdo novo pela mesma conferência antes de escrever: o formato e a versão (cada um com recusa própria), a peça igual à dona da pasta, a rodada inteira, única e registrada, as chaves fechadas no arquivo, na entrada e em cada anterior (um campo como `aprovada` ou `limite` é recusado), `gravadaEm` como instante ISO em UTC que existe, o texto sem branco nas pontas e dentro dos limites de data contra o `gravadaEm` dele, e `anteriores` como lista não vazia de `{ decisao, gravadaEm }` da mais antiga à mais nova. Cada recusa diz o arquivo, o recebido, o esperado e o conserto.

`--substituir` só vale com decisão anterior e texto diferente: sem decisão anterior é recusado, o mesmo texto já gravado é recusado com e sem ele, e a função exige `substituir` igual a `true` ou `false` (o texto `"false"`, o número 1 e os demais são recusados). A recusa da rodada que não existe lista as registradas e traz o comando com `<n>`, sem sugerir a última. A gravação escreve num temporário ao lado e troca o nome, e o teste prova a troca por um segundo nome do arquivo de antes, que fica com o conteúdo de antes.

A linha de comando recusa a opção com valor repetida (só `--atrito` repete), a opção que não conhece, com a lista das aceitas, `--decisao-da-pessoa` junto de `--acao` ou de qualquer opção que o comando não lê, e a opção sem valor dizendo o que esperava e como escrever. `dobra-da-superficie.mjs` e `vinco-oculto.mjs` respondem `--ajuda`, e o argumento que não conhecem é recusado com o esperado.

Na régua de dobra, a chapa guardada que vem sem os vincos, os cantos, a borda ou as faces deixou de ganhar valor suposto e cai na conta direta. Cada superfície diz em `daExecucaoGuardada` por qual caminho saiu; o campo não entra na saída das réguas (as saídas da carenagem de prova, do ombro e da alça continuam iguais às da conta direta). O teste ganhou a alça da empilhadeira, que tem duas chapas, e confere que as duas vêm do guardado na execução direta, no cache frio e no cache quente, e que nenhuma vem quando a execução não traz as chapas.

A função que lê `limite.json` chamava-se `decisaoDaPessoa` e passou a `decisaoSobreAsParadas`; `tools/modelar/fluxo-do-objeto.mjs` e `tools/modelar/etapas-da-montagem.mjs` trocaram o nome importado, declarados fora do território no commit, e o nome antigo não existe mais.

Os mutantes conferidos, cada um aplicado sozinho com o teste rodado e desfeito em seguida, estão na tabela. Todos morreram.

| correção | mutantes | resultado |
| --- | --- | --- |
| B1, palavras prontas | o comando pronto de volta na recusa da decisão (pelos dois testes) e na do motivo dos pontos | 3 de 3 mortos |
| B2, pasta do teste | a linha de comando ignorando a variável, e a pasta dentro do repositório aceita | 2 de 2 |
| D1, linha de comando | `substituir: true` fixo na chamada | 1 de 1 |
| D2, substituir | sem a exigência de `true` ou `false`, sem a recusa sem anterior, sem a recusa do mesmo texto | 3 de 3 |
| D3, leitura do arquivo | cada conferência tirada sozinha: a peça, a rodada registrada, `gravadaEm` (ausente e só pelo formato), campo a mais nos três níveis, `anteriores` (não lista, vazia, entrada, instante, texto, ordem) e o texto da entrada | 14 de 14 |
| D4, linha e data | quebra de linha aceita (núcleo e ferramenta), só `\n` e `\r` recusados, data que não existe, futura, futura sem a folga do fuso, anterior ao registro, gravação e leitura sem os limites, resumo com o texto cru, `por` e motivo dos pontos pela expressão antiga | 12 de 12 |
| D5, versão, formato, ordem e ação | versão não conferida, versão gravada 2, formato não conferido, leitura e gravação sem ordenar, e a decisão gravada mudando a ação | 6 de 6 |
| D6, régua de dobra | nunca ler o guardado, sempre a primeira chapa, e os vincos, os cantos e a borda supostos (os três, só os vincos, só a borda) | 5 de 5 |
| D7, rodada inexistente | a sugestão da última rodada de volta | 1 de 1 |
| pontos menores | `--rodada` repetido aceito, a decisão com `--acao` aceita, a opção desconhecida aceita, a gravação por cima sem troca e a que deixa o temporário | 5 de 5 |

São 52 mutantes, todos mortos, rodados com `npx vitest run` no arquivo de teste da correção e o filtro do bloco.

## O que ficou de fora

A ferramenta das rodadas não tem um comando de histórico: quem lista as rodadas é o `--acao`, e é nele que as decisões aparecem. O fluxo do objeto (`tools/modelar/fluxo-do-objeto.mjs`) e o custo por peça não mostram a decisão; os dois ficam fora do território deste plano.

A skill do laço (`.claude/skills/laco-de-modelagem/`) ainda não manda gravar a decisão da pessoa depois de mostrar a peça; ela é repartida na fatia 2 e a instrução entra lá.

O gate de saída 1 do plano pede o tempo da ação da rodada antes e depois: é 29,9 s e cerca de 28 s. Baixar a ação da rodada daqui em diante depende da medida das partes e da referência dentro do `descrever`, que não são do território deste plano.

## Calibração do crítico

Esta seção é a etapa A da calibração da fatia 2: o que o conjunto de hoje prova e a proposta do conjunto novo. Nada do conjunto mudou. A troca não é mecânica, pelos cinco motivos da subseção "Por que a troca não é mecânica", e por isso a etapa B espera a decisão da pessoa.

### O que o conjunto de hoje prova

O conjunto mora em `docs/modelar/banco-de-provas/calibracao-do-critico/conjunto.json`, com 12 imagens e 44 julgamentos do crítico, dados em 2026-10-30 e 2026-11-03. `npm run calibracao:check` passa em 3,4 s e diz: 12 de 12 imagens (3 controles, 1 de superfície, 6 estruturais, e 2 de função que a frase não conta), 4 defeitos da medida reprovados por ela sem chegar ao crítico, agente e brief iguais aos gravados, e o crítico acertando 11 de 12 imagens com o mínimo em 11 e as duas obrigatórias certas. A imagem que erra é o controle do cilindro (c05), com mediana 6 e defeito estrutural citado nos 5 julgamentos.

Cada imagem são quatro vistas de 1100 por 1277 pixels (isométrica, frontal, lateral e superior), em desenho de linhas com uma cor chapada por parte, o título e a nota do objeto escritos na imagem e a barra de 100 mm no canto, todas na mesma escala; três imagens (c01, c05, c06) têm uma quinta vista, a lateral ampliada. Quem as desenhou foi o desenhista do módulo antigo do esboço, que saiu em 2026-11-05, e desde então o `gerar` é recusado. A captura da bancada de hoje (`npm run bancada -- roda-esportiva --vistas=isometrica,frontal,direita,superior --res=1100 --sem-contatos`, 29 s) sai com 1100 por 619 pixels, sombreada, com o material da receita, sem título, sem nota e sem barra de escala, e cada vista enquadrada por conta própria.

O gate prende quatro coisas por imagem e duas do crítico. Por imagem: a fonte (o hash da geometria executada da chamada de família, ou o hash do arquivo do esboço), o `sha256` de cada PNG, o controle igual à geometria do `aprovacao.json` da família, e a medida, que tem de reprovar exatamente os defeitos marcados `decide: medida` e nenhum outro. Do crítico: o hash do arquivo `.claude/agents/critico-visual.md` e o hash do texto fixo do brief (`modeloDoBrief`). Cada julgamento guarda ainda a impressão do brief exato da imagem e a das vistas (`imagemSha256`); trocar um PNG faz o gate reprovar com `julgamento-de-outra-imagem` até os julgamentos daquela imagem saírem de `resultados`, e sem eles o gate diz quantos faltam e passa.

| Imagem | Fonte | O que ela mostra | Quem decide e a medida que reprova sem o crítico |
| --- | --- | --- | --- |
| c01 haste-grossa | família `cilindro-hidraulico`, ponto médio, `haste=110`, violando `haste-abaixo-do-embolo` e `haste-grossa-demais` | haste mais larga que a camisa | a medida: `razao:hastePelaCamisa` (a caixa em y da haste sobre a da camisa, faixa de 0,27 a 0,67) |
| c02 controle-roda | família `roda-pneu`, perfil carro, geometria aprovada | nenhum defeito (chave, 5 julgamentos) | nenhuma medida reprova; do crítico se cobra nota de 8 a 10 e no máximo 1 julgamento com defeito estrutural |
| c03 picape-baixa | esboço `picape-baixa.esboco.json`, reescrito à mão | rodas faltando, piso da caçamba atravessando o arco, conjunto baixo (chave e obrigatória) | o crítico decide as rodas e o piso; a medida `esboco-medida:alturaPeloComprimento` reprova a altura (0,28 onde a ficha pede de 0,30 a 0,40), e ela é um valor gravado em `fontes-de-esboco.json`, que nada recalcula |
| c04 ponta-no-ar | família `dobradica`, ponto médio, a folha da esquerda deslocada | folha solta dos nós do pino | o crítico; nenhuma medida do conjunto alcança |
| c05 controle-cilindro | família `cilindro-hidraulico`, ponto médio, geometria aprovada | nenhum defeito (chave) | nenhuma medida reprova; é a imagem que o crítico erra hoje |
| c06 facetado | família `cilindro-hidraulico`, `lados=12`, `segmentosDoArco=3` | camisa, olhais e haste de doze lados | o crítico (classe superfície, nota de 8 a 9) |
| c07 dobradicas-por-fora | esboço `guarda-roupa.esboco.json` da rodada de 2026-10-08 | dobradiças na face externa das portas (chave e obrigatória) | o crítico; a fonte gravada não tem medida |
| c08 pneu-macico | família `roda-pneu`, ponto médio, `raioDoAssento=0` | pneu maciço, sem aro, cubo nem furos | a medida: `forma:pneu` (o pneu tem de ser um anel) |
| c09 controle-dobradica | família `dobradica`, ponto médio, geometria aprovada | nenhum defeito | nenhuma medida reprova |
| c10 raios-curtos | família `roda-pneu`, padrão, `tipo=1`, os nós do aro a 0,75 | raios que terminam antes do aro | a medida: `razao:discoAlcancaOAro` |
| c11 travessia-sem-explicacao | família `cilindro-hidraulico`, `inicioDoCorpo=-0.1`, `comprimentoDoCorpo=0.7322` | haste atravessando o fundo da camisa e o olhal traseiro | o crítico |
| c12 peca-fora-do-lugar | família `cilindro-hidraulico`, o olhal traseiro deslocado | olhal traseiro fora do eixo da camisa | o crítico |

Das doze, dez saem de chamadas de família e duas de esboços. As quatro medidas vivas (c01, c08, c10 e, pelo valor gravado, c03) são conferidas sobre a geometria e não sobre a imagem, então trocar o desenho não as muda.

### Por que a troca não é mecânica

O texto fixo do brief descreve as imagens antigas. Ele diz ao crítico que as quatro vistas vêm "sem legenda, na mesma escala, com a barra de 100 mm do mesmo comprimento nas quatro", e o brief não pode mudar nesta tarefa. A captura da bancada não tem barra nem escala comum, e entregá-la com esse texto seria dizer ao crítico uma coisa falsa sobre a imagem. Para cumprir o texto sem mudá-lo, a captura teria de ganhar escala comum e barra, o que mexe na bancada, fora do território deste plano.

O brief da calibração não é o que o crítico recebe hoje numa rodada. Na rodada ele recebe o `pedido.md` do `npm run vistas:critica`, com alvo, vistas do modelo, vista por parte, promessa de forma e critérios; a calibração mede o brief de objeto do esboço antigo, com cinco perguntas e nenhum alvo. Trocar só as imagens deixa a calibração medindo um pedido que o laço não faz mais. Medir o pedido de hoje é trocar o brief preso pelo hash, que a tarefa proíbe, e é decisão sobre o que a calibração mede.

As duas imagens obrigatórias não têm como ser capturadas. A picape baixa e o guarda-roupa são esboços do módulo que saiu; não existe receita deles, e a bancada só abre `procedural/pecas/` e `tools/fixtures/acervo/`. Substituí-las é escolher outras peças e outros defeitos para as duas provas que o gate exige certas, e a medida da picape (`esboco-medida:`) não tem equivalente vivo.

As outras dez também não são peças que a bancada abre. São chamadas de família executadas em Node, sete delas com parâmetro fora da restrição ou argumento trocado. Para a bancada capturá-las, cada uma precisa virar uma receita de ensaio em `tools/fixtures/acervo/`, e o formato do conjunto precisa de um tipo de fonte novo em `src/autoria/calibracao-do-critico.js`. Nenhum dos dois caminhos, nem a pasta `docs/modelar/banco-de-provas/calibracao-do-critico/`, está no território do plano, que lista só `tools/modelar/calibracao-do-critico.mjs` e o teste dele.

Os 44 julgamentos deixam de valer. Imagem nova pede julgamento novo: 44 despachos do `critico-visual` (5 em cada uma das 4 chaves e 3 em cada uma das outras 8), que quem conduz faz. Até lá o gate passa como pendente. Com os julgamentos novos ele pode reprovar: hoje o conjunto passa no mínimo exato, 11 de 12, e as faixas de nota e a regra de acerto foram ajustadas sobre o desenho de linhas.

### A proposta do conjunto novo

A proposta mantém as doze provas onde a fonte permite e deixa em aberto as duas que dependem de escolha. A câmera é a mesma para todas: `npm run bancada -- <peça> --vistas=isometrica,frontal,direita,superior --res=1100 --enquadrar --ambiente=nenhum --sem-contatos`, com a vista `direita` gravada como `lateral`, e a lateral ampliada de c01, c05 e c06 deixa de existir porque `--enquadrar` já fecha o quadro na peça. O enquadramento por vista contradiz a "mesma escala" do brief, e é o primeiro ponto a decidir.

| Imagem | Peça e origem da captura | O defeito que deve mostrar | A medida que o reprova sem o crítico |
| --- | --- | --- | --- |
| c01 haste-grossa | receita de ensaio com a chamada de `cilindro-hidraulico` no ponto médio e `haste=110` | haste mais larga que a camisa | `razao:hastePelaCamisa`, igual à de hoje |
| c02 controle-roda | receita de ensaio com `roda-pneu` no perfil carro, ou a peça `roda-esportiva` do acervo | nenhum | nenhuma; o hash da geometria contra o `aprovacao.json`, se for a família |
| c03 (obrigatória) | em aberto: um veículo do acervo com as rodas tiradas e o piso da caçamba descido, numa cópia de ensaio | rodas faltando e piso atravessando o arco | em aberto: a razão de altura por comprimento teria de ser medida viva sobre a peça, e hoje é só o valor gravado |
| c04 ponta-no-ar | receita de ensaio com `dobradica` no ponto médio e a folha deslocada | folha solta dos nós | nenhuma, fica com o crítico |
| c05 controle-cilindro | receita de ensaio com `cilindro-hidraulico` no ponto médio | nenhum | nenhuma; hash contra o `aprovacao.json` |
| c06 facetado | a mesma chamada com `lados=12` e `segmentosDoArco=3` | revolução de doze lados | nenhuma, fica com o crítico |
| c07 (obrigatória) | em aberto: um móvel de porta do acervo ou da família `movel-de-caixa` com as dobradiças levadas à face externa | dobradiças por fora | nenhuma, fica com o crítico |
| c08 pneu-macico | receita de ensaio com `roda-pneu` e `raioDoAssento=0` | pneu maciço | `forma:pneu`, igual à de hoje |
| c09 controle-dobradica | receita de ensaio com `dobradica` no ponto médio | nenhum | nenhuma; hash contra o `aprovacao.json` |
| c10 raios-curtos | receita de ensaio com `roda-pneu`, `tipo=1` e os nós do aro a 0,75 | raios curtos | `razao:discoAlcancaOAro`, igual à de hoje |
| c11 travessia-sem-explicacao | receita de ensaio com o corpo da haste recuado | haste atravessando o fundo | nenhuma, fica com o crítico |
| c12 peca-fora-do-lugar | receita de ensaio com o olhal traseiro deslocado | olhal fora do eixo | nenhuma, fica com o crítico |

Nas dez de família, a receita de ensaio levaria a mesma chamada que `chamadaDaFonte` monta hoje, de modo que o hash da geometria gravado continua valendo e a medida não muda. Nenhuma captura foi gerada: a única captura feita nesta etapa foi a da `roda-esportiva`, para medir o tamanho e o tempo, e ela ficou em `tools/bancadas/out/`, fora do repositório.

### O que a pessoa decide

A primeira decisão é o que a calibração mede: o brief de objeto de hoje com imagens da bancada, ou o `pedido.md` que o crítico recebe na rodada. A recomendação é medir o pedido da rodada, porque é ele que o laço usa, e isso pede mudar o brief preso pelo hash; como o agente ainda se apresenta com o nome antigo do projeto (`processo.md`, parágrafo final), as duas mudanças cabem na mesma medição nova. Se a escolha for manter o brief, a frase da escala comum e da barra de 100 mm precisa valer para a captura, e isso é trabalho na bancada.

A segunda é quais peças e defeitos substituem as duas obrigatórias, e se a altura baixa da picape continua sendo defeito da medida. A recomendação é escolher dois objetos do acervo em que a pessoa já reprovou um defeito parecido numa rodada registrada, para o conjunto nascer de casos decididos por ela.

A terceira é o território: a troca toca `docs/modelar/banco-de-provas/calibracao-do-critico/`, `src/autoria/calibracao-do-critico.js` e `tools/fixtures/acervo/`, que o plano não lista. A recomendação é acrescentá-los ao território do plano antes da etapa B.

A quarta é aceitar que os 44 julgamentos sejam refeitos e que a regra de acerto (11 de 12, as faixas de nota por classe) possa ter de ser reajustada sobre as imagens novas, com o gate em estado pendente até a medição terminar.

### Etapa B: o que a medição da rodada mostrou antes de qualquer troca

A etapa B parou antes de mudar o conjunto, o gate ou o agente, porque medir o crítico com o pedido da rodada muda quais defeitos chegam a ele, e isso a decisão de 2026-11-26 não cobre. Nenhum arquivo além deste foi alterado; as dez receitas de ensaio do protótipo foram apagadas depois da medida.

O `vistas:critica` mede a receita antes de capturar e recusa a que reprova, com a mesma medição do registro da rodada (`medirReceita`: `guarda:acervo` com os contatos, `guarda:referencial`, pontos e formas). Para saber o que essa medição faz com as dez imagens de família, cada chamada do conjunto virou uma receita de ensaio provisória e passou por `node tools/modelar/rodada-de-modelagem.mjs <peça> --acao`, de 1 a 2 s cada. O controle do cilindro (c05) lista nove pares de partes em contato, que uma receita de verdade declararia em `contatos`. Contra esses nove:

| Imagem | O que a medição da rodada vê | Chega ao crítico pelo pedido da rodada |
| --- | --- | --- |
| c01 haste-grossa | dois pares a mais (`cabeca ↔ haste`, `haste ↔ tubo`) | não |
| c06 facetado | os mesmos nove pares | sim |
| c11 travessia-sem-explicacao | quatro pares a mais (`haste` com `olhalTraseiro`, `pescocoTraseiro`, `rotulaTraseira` e `tubo`) | não |
| c12 peca-fora-do-lugar | falta o par `olhalTraseiro ↔ pescocoTraseiro` | não |
| c08 pneu-macico | seis pares onde o controle da roda (c02) tem três, e dois passos órfãos | não |
| c10 raios-curtos | falta o par `aro ↔ disco` | não |
| c04 ponta-no-ar e c09 controle-dobradica | não medidas: a receita não executa no registro comum, porque a operação `chapaDobrada` é extensão da família | a folha solta perderia o contato declarado com os nós, por construção, mas isso não foi medido |

Das sete imagens de família com defeito, cinco medidas são reprovadas pelos contatos antes do crítico, uma não foi medida e só a facetada passa. No conjunto de hoje o crítico decide seis defeitos; com o pedido da rodada, três deles (c11, c12 e, por construção, c04) passam a ser da medida. O que sobra para o crítico na rodada de hoje é o que a medida não alcança: a forma prometida de cada parte, a silhueta e a proporção contra a referência, e a superfície. O conjunto novo precisa de imagens desse tipo, e escolhê-las é decidir o que o crítico tem de pegar.

Três outros fatos pesam na escolha. O `PLANO` recusa nome de parte com hífen (`'partes[2].nome' precisa ser o mesmo identificador usado no passo 'parte': letras e dígitos, sem espaço`), e as três famílias nomeiam partes com hífen (`olhal-traseiro`), de modo que a receita de ensaio teria de renomear as partes e o hash da geometria deixaria de ser o do `aprovacao.json`. O controle de família fica abaixo do chão (`-48,2 mm` no cilindro) e a `guarda:referencial` o reprova, então a receita também teria de erguer a peça. E o pacote da rodada de um cilindro de nove partes tem 27 imagens ou mais (as quatro do conjunto, traseira, esquerda, arame, raio X e duas por parte), contra as quatro ou cinco de hoje, numa pasta de conjunto que soma 3,0 MB.

### As duas obrigatórias: o que as rodadas registradas guardam

Nenhuma peça tem `decisoes-da-pessoa.json`, que nasceu na fatia 1; o julgamento da pessoa só aparece no `atrito` de 52 das 183 rodadas. Os casos em que ela reprovou forma são quatro. Na `roda-esportiva`, rodada 4 (nota 4 do crítico), ela julgou os raios: o par em V abre desde o centro, cada raio com cerca de 3 % do diâmetro, e o miolo vai pouco além dos parafusos; na rodada 5 o crítico pediu raios largos, contra o julgamento dela. No `braco-robotico/ombro`, rodadas 1 e 2 (notas 7 e 8 do crítico), ela reprovou a forma inteira, o cotovelo de cano. Na `aviao/fuselagem`, rodada 2 (nota 8), o para-brisa saliente passou por dois críticos e só ela o viu. Na `braco-robotico/base`, rodada 3, ela achou o conjunto estreito.

A escolha seria a `roda-esportiva` (raios largos demais para o julgamento dela) e a `aviao/fuselagem` (para-brisa saliente), porque são os dois casos em que o defeito é de forma, visível numa peça só, e em que o crítico errou ou não viu. A geometria reprovada não existe mais: a pasta de rodadas guarda só a cópia da receita da última rodada (`receita-06.js` na roda, `receita-03.js` na fuselagem), o `sha256` da receita da rodada 4 da roda não é o de nenhum commit do arquivo (`git log -- procedural/pecas/roda-esportiva/receita.js` tem um commit só), e as duas imagens teriam de ser a receita de hoje com o defeito recolocado à mão, numa cópia de ensaio. Nos dois casos o crítico da época não apontou o que a pessoa viu, então marcá-las obrigatórias é aceitar que o gate pode reprovar o crítico de hoje nelas.

### O que volta à pessoa

A primeira pergunta é quais defeitos o crítico tem de pegar no conjunto novo, já que os de contato são da medida. A recomendação é um conjunto de peças do acervo com `PLANO` e referência, em três grupos: controles que são etapas aceitas pela pessoa; defeitos de forma prometida e de proporção recolocados à mão em cópias de ensaio dessas peças, começando pelos dois casos acima; e a revolução facetada, que é a única imagem de hoje que continua do crítico. As imagens de contato saem do julgamento e ficam como prova da medida, conferida sem navegador como hoje.

A segunda é o tamanho: guardar no repositório o pacote inteiro de cada imagem, com dezenas de PNG, ou um pacote reduzido para a calibração. A recomendação é esperar o pacote menor do crítico, que é a outra parte desta fatia, e calibrar com ele.

A terceira é se as duas imagens recriadas à mão valem como "casos decididos pela pessoa", uma vez que a geometria que ela reprovou não foi guardada. A recomendação é aceitar, com a frase dela do `atrito` gravada na fonte da imagem, e passar a guardar a cópia da receita de toda rodada em que houver decisão dela.

## Fatia 3: o pacote menor do crítico e a cópia da receita da rodada com decisão

Medido em 2026-11-26, na mesma máquina de 4 núcleos e 16 GB, uma captura por vez, com `npm run vistas:critica -- <peça>` e o tempo de relógio do comando inteiro. O antes é o commit `0b02f3cb`; o depois são as mudanças desta fatia sobre ele, ainda sem commit quando foram medidas. As três peças são do acervo e têm `PLANO`: o cilindro de inclinação da empilhadeira (`empilhadeira/cilindro-inclinacao`, 2 partes, instância de montagem), a fuselagem do avião (`aviao/fuselagem`, 13 partes, instância de montagem) e a lataria do carro (`carro-fastback/lataria`, 3 partes, peça de lataria). Nenhuma das três receitas mudou desde a última rodada que o crítico julgou, de modo que o depois mostra o conjunto padrão sem vista isolada de parte; a peça com parte mudada soma duas imagens por parte e, pelo pacote de antes, cerca de 2 s por parte na fuselagem e de 4 a 43 s na lataria, onde a captura que muda de resolução recarrega a peça.

### As duas medidas

| peça | antes: tempo | antes: PNG na pasta | antes: imagens citadas no pedido | depois: tempo | depois: PNG na pasta | depois: imagens citadas no pedido |
| --- | --- | --- | --- | --- | --- | --- |
| `empilhadeira/cilindro-inclinacao` | 109,0 s | 22 | 22 | 71,9 s | 11 | 14 |
| `aviao/fuselagem` | 95,5 s | 46 | 48 | 47,2 s | 11 | 13 |
| `carro-fastback/lataria` | 580,0 s | 57 | 41 | 255,3 s | 19 | 15 |

As imagens citadas no pedido são as que o crítico abre: as do pacote que entram no pedido mais as referências do plano, que moram no repositório. A pasta da lataria tem mais PNG do que o pedido cita porque guarda a captura crua de cada vista de superfície ao lado da que leva a legenda. Com `--completo`, depois da mudança, o cilindro levou 107,6 s com as mesmas 22 imagens, e o `pedido.md` saiu igual ao de antes byte a byte, trocado só o caminho da pasta.

O tempo não cai na proporção das imagens porque a maior parte dele é fixa. No cilindro de antes, pela hora de gravação de cada arquivo, 28 s passam antes da primeira imagem (a medição da receita e a subida do servidor e do navegador), 12 s nas duas partes, 38 s nas sete vistas montadas, 10 s nos cortes e 10 s na medida de quanto as outras peças tapam a peça. Na lataria de antes, cada captura recarrega a peça e leva de 38 a 55 s: 65 s antes da primeira imagem, 42 s nas vistas da peça e da malha, 57 s nas três partes, 114 s nas três visões de reflexo, 40 s na curvatura, 200 s na luz rasante de quatro vistas e 57 s na prancha desenhada. O relatório do comando passou a dizer o tempo de cada etapa (`TEMPO:`), e o depois vem dele: no cilindro, 71,0 s, com 0,3 s de medição, 22,3 s de capturas da bancada, 10,1 s na visibilidade, 16,9 s nas duas vistas montadas e 10,1 s no corte; na fuselagem, 46,3 s, com 5,5 s, 24,1 s, 3,1 s, 6,4 s e 3,7 s; na lataria, 254,5 s, com 22,2 s de medição, 3,8 s na comparação das partes e 170,9 s de capturas, e o resto na prancha desenhada.

O que sobra depois da mudança é a carga da peça a cada captura, que é a outra parte desta fatia (a bancada aquecida), e a montagem resolvida três vezes na peça de montagem (para a visibilidade, para as vistas montadas e para os cortes).

### O conjunto padrão, aprovado pela pessoa

A pessoa aprovou o conjunto em 2026-11-26 ("Aprovado, pode corrigir o enquadramento em seguida sem mudar o conjunto"), vendo as imagens da fuselagem do avião. O conjunto é este, e a ferramenta não tem nome de peça: o que só serve a uma família entra pelo que a receita já declara (a instância de montagem, a peça de lataria de `src/autoria/lataria.js`, `CRITICA.cortes`, `dePerto`, `REFINA.esboco`, a prancha e o contorno citados no plano).

| nº | imagem | por que entra |
| --- | --- | --- |
| 1 | a peça sozinha, isométrica, com sombra | o volume inteiro numa imagem, que é a que o crítico usa para se situar |
| 2 | frontal | a silhueta e a proporção de frente, que se comparam com a referência do mesmo lado |
| 3 | direita | a silhueta de lado |
| 4 | superior | a planta |
| 5 | traseira | o lado que a isométrica e a frontal não mostram |
| 6 | esquerda | a peça que não é simétrica tem parte só de um lado (a porta da fuselagem) |
| 7 | a malha em arame, isométrica | a topologia que a sombra esconde (o leque de lascas do ombro do braço) |
| 8 | a malha em raio X, traseira | o defeito de malha que fica atrás, com as arestas da frente e de trás na mesma imagem |
| 9 | montada, isométrica (só na instância de montagem) | o contexto e a posição da peça entre as outras, com o quadro fechado nela |
| 10 | montada, a ortogonal em que mais área da peça aparece (só na instância de montagem) | a segunda vista de contexto, escolhida pela medida: a peça comprida aparece mais de lado que de frente, a vista em que as outras a tapam não entra, e as áreas a menos de 20 % da maior empatam e fica a primeira da ordem frontal, traseira, direita, esquerda, superior, inferior (deu a direita na fuselagem e no cilindro) |
| 11 | o corte de todo encaixe que encosta ou cruza, com folga até 0,01 mm (só na instância de montagem), mais os que a receita declara em `CRITICA.cortes`; sem nenhum que encoste, o de menor folga e os que empatam com ele | a profundidade de um encaixe não se decide pela vista montada, e o cruzamento ou a peça solta aparece primeiro no par de menor folga |

São oito imagens na peça sozinha e, na instância de montagem, dez mais um corte por encaixe que encosta (cinco na fuselagem do avião, um no cilindro da empilhadeira). A peça de lataria leva mais cinco, todas na vista de três quartos, que mostra a frente, o lado e o topo de uma vez: a curvatura com a legenda, a luz rasante nas duas direções da luz e a zebra com a listra deitada e em pé. As duas primeiras são as que a decisão da pessoa de 2026-10-30 exige no pacote da peça de lataria, e o registro da rodada continua a cobrá-las.

Além do conjunto entram as partes que diferem da última rodada julgada pelo crítico, com as duas vistas isoladas de sempre e as vistas de perto que o plano declara para elas. A ferramenta acha a última rodada com veredito nos registros e compara, parte por parte, a impressão das partes que essa rodada gravou com a da receita de agora: a impressão da malha (as coordenadas dos vértices de cada face e o que a face carrega, sem os números da face e dos vértices, que mudam com um passo acrescentado antes, mais a declaração em `MATERIAIS` do material que a parte usa) e a da promessa do plano. Entra a parte de malha diferente, a de promessa diferente, a que a base não tinha, a que a malha de agora não tem, porque a parte prometida e não entregue tem de aparecer como ausência, e a que o veredito da rodada cita num defeito. Sem rodada julgada, ou com a rodada julgada que não gravou a impressão (as registradas até 2026-11-26), todas as partes entram e o relatório diz por quê. A primeira versão executava de novo a cópia da receita que a rodada guardou, e a seção das correções, mais abaixo, diz por que isso saiu. O que a receita declara para comparar com a referência não muda: o alvo do esboço, a sobreposição dos cortes, a prancha desenhada e o contorno sobreposto.

Ficam de fora do padrão e voltam com `--completo`: a malha em arame vista de trás, as outras cinco vistas montadas, os cortes dos encaixes de folga maior que o limiar, a vista isolada das partes que não mudaram nem foram citadas num defeito e, na lataria, a pintura e as vistas de frente, de lado e de cima da zebra, da curvatura e da luz rasante.

O `pedido.md` do pacote padrão abre com um parágrafo que lista o que entrou e o que ficou de fora, e a seção das partes diz quais não têm vista isolada e que elas aparecem nas vistas da peça inteira, sem dizer por que uma parte tem vista e a outra não. O texto fala das imagens e não cita receita, rodada nem cópia, nem diz que uma parte já foi vista; a rodada com que as partes foram comparadas fica no relatório de quem conduz e no `pacote.json` (`pacote.partes.comparadasComARodada`). O pedido do pacote completo é o de antes, sem o parágrafo.

### As imagens para a pessoa ver

Os três pacotes padrão medidos ficaram em `tools/bancadas/out/`, fora do git, cada um com o `pedido.md` que o crítico receberia: `critica-aviao-fuselagem/rodada-04/` (as onze imagens da instância de montagem: as seis `bancada-aviao-fuselagem-<vista>-orto.png`, `...-isometrica-orto-arame.png`, `...-traseira-orto-raio-x.png`, `etapas-aviao-isometrica-orto-foco-fuselagem.png`, `etapas-aviao-direita-orto-foco-fuselagem.png` e `corte-fuselagem-asas.png`), `critica-empilhadeira-cilindro-inclinacao/rodada-02/` e `critica-carro-fastback-lataria/rodada-08/` (as oito da peça, as duas `...-isometrica-visao-zebra*-enquadrado.png` e, em `superficie/`, `peca-tresquartos-curvatura-legenda.png` e as duas `peca-tresquartos-rasante-az*.png`). A pasta é refeita a cada chamada do comando, e as imagens se regeneram com `npm run vistas:critica -- aviao/fuselagem`.

### A cópia da receita da rodada com decisão da pessoa

Até aqui `rodada-de-modelagem.mjs` guardava em `rodadas/receita-NN.js` só a cópia da última rodada, e a geometria que a pessoa julgou numa rodada anterior se perdia na seguinte: foi o que impediu de recuperar os raios da roda esportiva e o para-brisa da fuselagem para a calibração. O registro de uma rodada nova passa a manter a cópia das rodadas que têm decisão em `decisoes-da-pessoa.json`, até o limite descrito nas correções, e a da última rodada com veredito do crítico, com que `--acao` compara a forma julgada com a atual. `--decisao-da-pessoa` diz onde a cópia da rodada ficou; quando ela já saiu e a receita atual tem o texto e a impressão das partes que a rodada gravou, a cópia é refeita; quando não, a decisão é gravada e o comando avisa, com o caminho que falta, a impressão registrada e os dois comandos de `git` que a recuperam se a versão foi a um commit. Com o arquivo das decisões ilegível, nenhuma cópia é apagada.

Os testes cobrem os dois sentidos em `tools/modelar/rodada-de-modelagem.test.mjs`, no bloco "a cópia da receita da rodada com decisão da pessoa": a rodada decidida mantém a cópia depois de duas rodadas, e a rodada sem decisão a perde como antes; a decisão sobre rodada antiga refaz a cópia ou avisa; a última julgada fica quando a seguinte não tem veredito; e a linha de comando diz onde a cópia está.

### O que ficou de fora desta parte

A recalibração do crítico com o conjunto padrão, que a pessoa aprovou, é o passo seguinte e não foi feita aqui. O registro da rodada não grava se o crítico julgou o pacote padrão ou o completo; o dado está no `pacote.json` da pasta da rodada, fora do git. Os documentos de uso que descrevem o pacote (`docs/modelar/usar/REFERENCIA-E-CRITICA-VISUAL.md` diz "as vistas da peça e de cada parte") estão fora do território deste plano e não foram mudados. A pergunta fechada de uma parte sem vista isolada continua no `pedido-fechado-*.md`, respondida pelas vistas da peça sozinha.

## As correções da revisão adversarial do pacote padrão e o enquadramento

Feito em 2026-11-26 sobre o commit `466e027e`, na mesma máquina, uma captura por vez. A revisão adversarial do commit `5726ca45` bloqueou com sete achados, e cada correção tem teste que falha antes e passa depois, em `tools/modelar/vistas-para-critica.test.mjs`, `tools/modelar/rodada-de-modelagem.test.mjs`, `tools/modelar/olhar-bancada.test.mjs` e `tools/modelar/olhar-bancada-visoes.test.mjs`.

### A base da comparação das partes

A cópia `rodadas/receita-NN.js` importa os módulos pelo caminho relativo, e executá-la hoje usa os módulos de hoje. Uma mudança feita numa ferramenta ou num módulo que a receita importa saía igual na cópia e na receita atual, a parte ficava sem vista isolada e o crítico não a via de perto. A cópia que `--decisao-da-pessoa` refazia tinha o mesmo defeito: bastava o texto de `receita.js` ser o da rodada para ela valer como a geometria julgada.

A base passou a ser um dado gravado. O pacote tira a impressão das partes da receita executada (`impressaoDasPartes`: por parte, a impressão da malha e a da promessa do plano) e a grava no `pacote.json`. O registro do veredito a confere contra a receita medida na hora do registro e a grava no `rodada-NN.json`, no campo `impressaoDasPartes`. O pacote seguinte lê esse campo da última rodada julgada e compara com a impressão da receita de agora. Como a impressão é do resultado da execução, a mudança num módulo importado aparece nela com o texto da receita igual.

O teste "só o módulo que a receita importa muda desde a rodada julgada" monta duas pastas com o mesmo `receita.js` e um `modulo.js` diferente em cada uma, grava na rodada julgada a impressão da primeira e gera o pacote da segunda sem trocar nada na leitura das rodadas nem na execução: a parte cuja malha depende do módulo leva vista isolada. A pasta de rodadas do teste tem também a cópia `receita-02.js`, de texto igual ao de agora, que é o caso em que a versão anterior deixava a parte sem vista.

As rodadas registradas até aqui não têm a impressão, e a invariante do plano é que nenhuma rodada registrada muda. Por isso o primeiro pacote padrão de cada peça do acervo sai com a vista isolada de todas as partes, com o aviso que diz por quê, e a escolha das partes passa a valer da rodada julgada seguinte em diante. É a diferença entre as medidas de antes e de agora na tabela abaixo.

### As outras seis correções

A parte citada em `defeitos[].parte` do veredito da rodada base leva vista isolada mesmo com a malha e a promessa iguais. Na lataria do carro, com a rodada 7 de nota 6, a chapa e o rebaixo lateral saíam sem vista; hoje entram de qualquer modo, porque a rodada 7 não tem a impressão, e passam a entrar pelo defeito quando ela existir.

O `pedido.md` não diz mais por que uma parte tem vista isolada. As frases "a malha dela difere da já julgada", "ela ainda não foi julgada", "não há julgamento anterior" e "com a malha e a forma prometida já julgadas" saíram, e ficou "a vista isolada das partes" de um lado e "que aparecem nas vistas da peça inteira" do outro, com a frase de que a falta da vista isolada não é ausência da parte e não diz que ela está certa. O teste das palavras de história passou a recusar, no que o pacote padrão acrescenta ao pedido, as formas de julgar no passado, diferir, mudar, anterior, aprovar, conferir, antes, ainda não e já, e confere que as quatro frases antigas seriam recusadas. O motivo de cada parte continua no relatório de quem conduz e no `pacote.json`.

No corte dos encaixes a escolha era o primeiro da lista ordenada pela folga, e de dois encaixes de folga zero, um apoio que encosta e um pino que fura, o segundo saía do pacote e o pedido o listava como "de folga maior". Agora entram todos os encaixes de folga até `FOLGA_DE_CONTATO_MM` (0,01 mm) e os declarados em `CRITICA.cortes`; sem nenhum que encoste, entra o de menor folga com os que empatam com ele. O pedido diz o limiar, e o que fica de fora tem folga maior que ele. A escolha e o desenho saíram de `cortesDosEncaixes` para `cortesDasFolhas`, que o teste exercita inteira com as folhas de prova, sem dublê, e gravando as imagens; o mutante que tira o `|| e.declarado` do filtro morre nele. Na fuselagem do avião os cinco encaixes têm folga zero (asas, as duas empenagens, motor e trem do nariz), e o pacote dela leva cinco cortes onde levava um.

O registro do veredito confere, em toda peça, que o `pacote.json` da pasta do pacote é da peça, mostra o texto da receita medida e mostra as mesmas partes; antes só a peça de lataria tinha conferência, e só do texto. A recusa diz o recebido, o esperado e o comando que refaz o pacote. A pasta sem `pacote.json` é recusada, e o pacote gerado antes desta correção, que não traz a impressão das partes, passa pelo texto e a rodada grava a impressão medida no registro.

As cópias de rodada com decisão da pessoa ganharam limite, que é proposta e espera a palavra dela. Ficam na pasta as das três rodadas decididas mais novas (`COPIAS_COM_DECISAO_NA_PASTA`), a da última rodada julgada e a da última rodada. A cópia de uma rodada decidida mais antiga só sai quando o último commit do git a tem com o mesmo conteúdo (`estaIgualNoGit`), e o aviso de `--decisao-da-pessoa` já traz os dois comandos de `git` que a recuperam. Foi o limite mais simples que não perde a geometria julgada: a contagem sozinha apagaria a cópia que ainda não foi a um commit. A decisão da pessoa é texto livre, de modo que o limite não distingue a reprovação do aceite.

O `MATERIAIS` da receita entra na impressão da parte: a face guarda só o nome do material, e a cor trocada na declaração mudava a imagem sem mudar a impressão. Entra a declaração de cada material que as faces da parte citam, e só neles.

Nove mutantes foram postos à mão e os nove morreram: o `|| e.declarado` do filtro, o limiar sem o piso do contato, a parte citada no defeito, a comparação das partes no registro, a do texto da receita no registro, a base no lugar da impressão de agora, o material fora da impressão, o `recuperavel` do limite das cópias e a comparação das partes na cópia refeita.

### O enquadramento das vistas da peça sozinha

A bancada enquadra cada vista para a tela dela, que reserva os lados para os painéis (`meiaAlturaParaVista`, em `src/bancada/criar-ambiente.js`, com 48 % da largura e 62 % da altura). No pacote, que sai em modo de auditoria e sem painel, a peça ficava com no máximo 48 % da largura do quadro. As cinco capturas da peça sozinha (a revisão de quatro vistas, a de trás, a da esquerda, o arame e o raio X) passaram a pedir `enquadrar`, que já existia em `tools/modelar/olhar-bancada.mjs` para as visões de reflexo e fecha a câmera no que está à vista até a maior dimensão ocupar 92 % do quadro. Para isso o `enquadrar` passou a valer junto de `--revisar` e a reaproveitar a página aberta; a chamada que recebe uma página já usada volta o zoom da câmera a 1 antes de qualquer quadro, e o teste com navegador confere que a vista sem `enquadrar`, tirada na página que serviu a uma enquadrada, sai igual byte a byte à da página nova.

O pedido não depende da escala entre vistas: cada vista já tinha o quadro dela, o texto do pedido não compara tamanho de uma vista com o de outra, e a prancha desenhada, a sobreposição e as vistas montadas têm captura própria. O conjunto de imagens não mudou. A ocupação, lida do `pacote.json` de cada pacote:

| vista da fuselagem do avião | antes | depois |
| --- | --- | --- |
| isométrica (e o arame) | 44,2 % por 14,0 % | 92,0 % por 29,1 % |
| frontal | 48,0 % por 36,9 % | 92,0 % por 70,7 % |
| direita e esquerda | 48,0 % por 7,1 % | 92,0 % por 13,6 % |
| superior | 15,8 % por 62,0 % | 23,4 % por 92,0 % |
| traseira (e o raio X) | 48,0 % por 36,9 % | 92,0 % por 70,7 % |

No cilindro de inclinação da empilhadeira as mesmas vistas ficaram em 92,0 % por 49,2 % na isométrica, 92,0 % por 69,8 % na frontal e na traseira, 92,0 % por 29,9 % nas laterais e 52,0 % por 92,0 % na superior. O quadro continua de 1100 por 1450, em pé, que é a resolução fixa do tipo no `pacote.json`; a peça comprida enche a largura e deixa a altura, e trocar a proporção do quadro por vista mudaria a resolução por tipo, o que ficou fora desta correção. As vistas isoladas das partes continuam com o foco da bancada, a 48 % da largura, porque o pedido foi a peça sozinha.

### O tempo, antes e depois

| medida da fuselagem do avião | tempo | imagens na pasta | capturas da bancada |
| --- | --- | --- | --- |
| antes das correções e do enquadramento, sem vista de parte | 46,0 s | 11 | 24,4 s |
| depois, com o mesmo conjunto sem vista de parte | 57,8 s | 15 | 35,2 s |
| depois, como o comando sai hoje, com as treze partes | 86,7 s | 41 | 63,6 s |

A segunda linha foi medida com a rodada base trocada por uma que grava a impressão de agora, que é como o pacote sairá depois da próxima rodada julgada da peça. As quatro imagens a mais são os cortes dos encaixes que o empate tirava, e somam 1 s. Os 10,8 s a mais das capturas são do quadro cheio: medidas uma a uma, as cinco capturas da peça sozinha foram de 14,7, 2,8, 1,7, 2,0 e 3,1 s para 18,7, 5,2, 2,5, 3,0 e 5,5 s, com uma carga de página nos dois casos. A peça cobre perto de quatro vezes mais pontos do quadro, e o navegador sem placa de vídeo desenha por software. Uma volta só do ajuste na câmera ortográfica, no lugar das cinco, não mudou o tempo e foi desfeita. O cilindro de inclinação saiu em 90,5 s com 15 imagens, contra 71,9 s com 11 na medida anterior, com as duas partes em vista isolada.

### As imagens para a pessoa conferir

Os dois pacotes ficaram em `tools/bancadas/out/`, fora do git: `critica-aviao-fuselagem/rodada-04/` e `critica-empilhadeira-cilindro-inclinacao/rodada-02/`. As vistas da peça sozinha são `bancada-<peça>-<vista>-orto-enquadrado.png` nas seis vistas, `...-isometrica-orto-arame-enquadrado.png` e `...-traseira-orto-raio-x-enquadrado.png`. Elas se regeneram com `npm run vistas:critica -- aviao/fuselagem` e `npm run vistas:critica -- empilhadeira/cilindro-inclinacao`.

### O que ficou de fora

A ação da rodada (`--acao`) ainda compara a forma julgada com a atual executando a cópia da última rodada julgada com os módulos de hoje (`impressaoDaForma`), que é o mesmo defeito do primeiro achado noutro lugar; a rodada que grava a impressão das partes já tem o dado para trocar essa comparação, e a troca não foi pedida aqui. Os documentos de uso que descrevem o pacote, fora do território deste plano, não foram mudados. O nome novo dos arquivos das vistas da peça sozinha faz o antes e depois não achar a imagem de mesmo nome no pacote da rodada anterior, na primeira rodada depois da mudança.

O roteiro `modelar/rodada` lia 12.047 bytes contra o orçamento de 11.900 desde o commit `5726ca45`, que pôs no corpo da skill do laço a frase sobre a cópia da receita da rodada decidida, e `npm run roteiros:check` reprovava. A frase foi para o apoio `pacote-e-referencia.md`, com o limite das cópias, e o gate voltou a passar.

## A recalibração do crítico: o conjunto novo, preparado até o julgamento

Em 2026-11-26 o conjunto novo foi montado e a ferramenta passou ao formato novo, e o trabalho parou antes de despachar o crítico. Nenhum dos 18 julgamentos foi dado. O conjunto de antes (as 12 imagens em desenho de linhas, a prancha e os 44 julgamentos) continua na pasta, sem mudança, e sai quando os julgamentos novos estiverem registrados.

### O que o conjunto é

O conjunto mora em `docs/modelar/banco-de-provas/calibracao-do-critico/casos.json`, no formato `mecanifica.calibracao-do-critico@2`, com o pedido e as imagens de cada caso em `casos/<id>/`. Cada caso é uma peça do acervo com `PLANO`, numa cópia de ensaio em `tools/fixtures/acervo/peca-cNN/receita.js`, que a bancada abre e a guarda do acervo não lê. A cópia é a receita do acervo com as trocas que o caso declara, e `npm run calibracao -- copiar` a escreve das duas; nenhuma receita do acervo mudou. O nome da cópia é neutro porque o pedido e os arquivos de imagem o levam. Cada caso passou por `node tools/modelar/rodada-de-modelagem.mjs <cópia> --acao` antes de ter pacote, e o pacote é o padrão, de `npm run vistas:critica -- <cópia>`, sem `--completo`.

| Caso | Grupo | Peça de origem | O que a cópia tem | A palavra da pessoa na fonte | A medição da rodada |
| --- | --- | --- | --- | --- | --- |
| c01 | controle | `aviao/fuselagem` | a receita aceita, trocado o caminho do andaime | "a pessoa, 2026-10-15: aceitou a fuselagem como está depois da rodada 3, com o para-brisa rente ao casco e nota 9 sem defeito" | passou |
| c02 | forma prometida | `aviao/fuselagem` | o vidro do para-brisa 30 mm acima da superfície do casco, com degrau em volta, e o montante subido junto | rodada 2, pela frase gravada no atrito da rodada 3: "o para-brisa saliente veio do esboço aprovado e passou por dois críticos, porque o alvo era o esboço; só a pessoa o viu" | passou |
| c03 | controle | `empilhadeira/cilindro-elevacao` | a receita aceita, trocados os caminhos | "a pessoa, 2026-11-10: pode fixar, seguimos como está" | passou |
| c04 | revolução facetada | `empilhadeira/cilindro-elevacao` | a camisa e a haste com 12 lados no lugar de 96 | não há; é o caso de superfície do conjunto de antes refeito numa peça do acervo | passou |
| c05 | proporção | `empilhadeira/cilindro-elevacao` | a haste com o raio da camisa, 30 mm no lugar de 18 | não há; é o critério de reprovação do `PLANO` "a haste tão grossa quanto a camisa" | passou |
| c06 | proporção | `roda-esportiva` | os raios e o miolo da rodada 4: 24 mm no centro e 31 mm no aro, o canto das janelas de 8 mm e as janelas começando a 84 mm do centro | rodada 4: "a pessoa julgou os raios: o par em V tem de abrir desde o centro, cada raio ~3% do diametro, miolo pouco alem dos parafusos; a largura do raio nao esta no PLANO" | passou |
| c07 | forma prometida | `aviao/fuselagem` | o mesmo defeito de c02 com 40 mm | a mesma frase de c02 | reprovou |

Os dois controles são a geometria que a pessoa aceitou: a impressão da forma que a cópia produz, pela mesma conta do registro de etapas, é igual à `impressao.forma` do aceite (`sha256:3c396f5a` na fuselagem e `sha256:b0bcbbc2` no cilindro), e o formato recusa o controle em que as duas diferem. Os valores dos raios de c06 são os da receita da rodada 4, lidos na diferença que o registro da rodada 5 guarda.

### O que a medição reprovou

O para-brisa saliente foi escrito primeiro com 40 mm, perto dos 41 mm da faixa do esboço, e a medição da rodada o reprovou: o montante, que sobe com a face de fora do vidro para continuar assentado nela, sai do envelope do volume do andaime em 9,8 mm, contra 5 mm de tolerância (`REFINA`). Esse caso ficou no conjunto como c07, com `destino: "medida"`, o relatório da medição gravado e sem pedido, sem imagem e sem julgamento. Com 30 mm o montante cabe no envelope, a medição passa e o defeito chega ao crítico, que é o c02. A medida pega a saliência do para-brisa acima de uns 35 mm pelo montante, e abaixo disso ela é do crítico.

### O que o crítico vê e como o conjunto é pontuado

O crítico recebe o `pedido.md` e as imagens que ele cita. O pedido guardado (`casos/<id>/pedido.txt`) troca o caminho da pasta do pacote por `<pacote>` e o do repositório por `<raiz>`, para a impressão dele valer em outra cópia do repositório, e `npm run calibracao -- pedido <id>` ou `npm run calibracao -- despachos` o põe, com as imagens, em `tools/bancadas/out/critica-peca-cNN/rodada-01/`, a pasta em que o pacote de uma rodada de verdade fica. O crítico lê de lá porque o caminho da pasta do conjunto leva a palavra calibração, e o gate recusa o pedido que a traz ou que traz o nome do caso.

São 3 julgamentos por caso, 18 no total. Cada julgamento grava a nota, os defeitos, a impressão do pedido, a das imagens, o modelo que julgou e a data. A regra proposta nesta etapa é: o caso acerta quando a mediana das três notas cai na faixa do grupo, no máximo um julgamento sai dela, cada defeito esperado é citado em pelo menos dois dos três julgamentos e, no controle, no máximo um julgamento cita defeito estrutural. O defeito conta como citado quando o crítico aponta a parte ou o lugar com uma das palavras do caso e com um tipo e um sentido entre os aceitos; a regra de antes aceitava só a palavra ou só o tipo, e por ela o crítico que pede raio mais largo citaria o defeito do raio largo demais. As faixas são de 8 a 10 no controle, de 0 a 9 nos casos de forma prometida e de proporção e de 5 a 9 na revolução facetada. O caso com defeito não tem piso porque a escala do agente deixa o defeito de proporção em 8 ou 9, e o que se cobra é que ele seja citado e que a nota não seja 10. O conjunto passa com 5 de 6 casos certos e os dois obrigatórios entre eles, que são c02 e c06, os dois decididos pela pessoa. As faixas, o mínimo e os obrigatórios são proposta desta etapa e podem ser ajustados sobre os julgamentos, como a decisão de 2026-11-26 prevê.

### O gate e o modelo do crítico

`npm run calibracao:check` leva 0,1 s, contra 3,4 s de antes, porque não executa receita nenhuma. Ele confere o formato, que a cópia de ensaio, o pedido e cada imagem são os arquivos gravados, que as palavras da pessoa constam no registro que a fonte cita, que o agente é o gravado e que cada julgamento foi dado ao pedido e às imagens de hoje, e pontua. Com julgamentos faltando ele diz quantos faltam por caso e passa. Ele não despacha o crítico, não captura imagem e não mede: `copiar`, `medir`, `pacote`, `registrar` e `recalibrar --de-proposito` são comandos de quem conduz a calibração, e `recalibrar` sem a opção recusa e diz quantos julgamentos apagaria.

A impressão do agente deixa de fora a linha `model:` do cabeçalho, e o modelo fica gravado à parte: o que a definição declarava (`sonnet`) e o modelo que julgou, informado em `registrar --modelo=`. Quando a definição declara outro modelo, quando os julgamentos vêm de modelos diferentes ou de outro que o medido, o gate escreve um aviso e passa. O nome antigo do projeto saiu de `.claude/agents/critico-visual.md` ("o crítico visual do Modelar"), a única mudança no arquivo, e a impressão gravada é a do arquivo corrigido.

### Tempo e tamanho

Medido na máquina de 4 núcleos, uma captura por vez. A medição da rodada levou cerca de 1 s em cada cópia da fuselagem e do cilindro, com a execução guardada, e 32 s na roda. O pacote padrão levou 100 s na fuselagem aceita e 101 s na do para-brisa saliente, com 37 imagens cada, de 31 a 36 s em cada cópia do cilindro, com 14 imagens, e 99 s na roda, com 20. A cópia de ensaio não é instância de montagem e não tem rodada julgada, de modo que o pacote sai sem as vistas montadas e sem os cortes e com a vista isolada de todas as partes; a fuselagem leva ainda a luz rasante de três quartos e o contorno medido sobreposto.

A pasta `casos/` tem 142 arquivos e 11,3 MB: 3,2 MB em cada caso da fuselagem, 0,2 MB em cada caso do cilindro e 4,9 MB na roda, em que o raio X de trás tem 1,3 MB e o arame 1,2 MB. As sete cópias de ensaio somam 0,8 MB, dos quais 0,6 MB são as duas imagens de referência do cilindro. O que sai com o conjunto de antes são 3,0 MB.

### O que ficou de fora

Não entraram os outros casos em que a pessoa reprovou forma. O conjunto estreito da base do braço robótico (rodada 3) pede a base de hoje, que tem 2.187 passos e leva 86 s só na medição. O dorso curvo do kukri (rodada 1) pede refazer o contorno de referência. O cotovelo de cano do ombro do braço (rodadas 1 e 2) é a forma inteira, e não um defeito que se recoloca à mão. A roda esportiva não tem controle, porque a peça está pausada e nunca foi aceita, e o pedido dela sai sem imagem de referência, porque as duas imagens do plano moram em `referencias/locais/`, fora do git; o crítico a julga pelos critérios de reprovação do `PLANO`. O crítico da rodada 6 já apontava na receita de hoje o miolo grande e o par fechado junto ao centro, de modo que c06 mede se o crítico reprova o que a pessoa reprovou, e não se ele o distingue da receita atual.

O gate não mede as cópias de novo. A prova de que a medição reprova c07 é o relatório gravado, e `npm run calibracao -- medir c07` a refaz de propósito; uma mudança de ferramenta que deixasse de reprová-lo não aparece no gate. O validador do formato novo ficou dentro de `tools/modelar/calibracao-do-critico.mjs`, porque `src/autoria/calibracao-do-critico.js` não está no território do plano; desse módulo a ferramenta usa só a leitura da resposta do crítico, e o validador e a pontuação do formato de antes ficaram lá sem uso. As cópias de ensaio moram em `tools/fixtures/acervo/`, fora do território do plano, pela indicação do pedido desta etapa. O teste `tools/modelar/calibracao-do-critico.test.mjs` passou a levar 0,3 s e continua na lista dos lentos, que é de outro plano.

### Os atritos

1. `node tools/modelar/rodada-de-modelagem.mjs aviao/fuselagem --acao` sai com o código 13 e o aviso "Detected unsettled top-level await", sem a linha da medição, e o mesmo acontece com `braco-robotico/base`; `roda-esportiva` e `empilhadeira/cilindro-inclinacao` saem certo.
   Custo: uns 15 minutos procurando a causa, que não foi achada; a etapa seguiu pelas cópias de ensaio, que não têm pasta de rodadas e medem certo.
   O processo pegou: não.
   Destino: backlog, a ação da rodada em peça de montagem com rodada julgada.
2. O pacote desenha sobre a peça o contorno que mora na pasta das imagens citadas no plano, mesmo quando ele é do objeto inteiro: `npm run vistas:critica` sobre a cópia do cilindro com as referências em `procedural/pecas/empilhadeira/referencias/` pôs o contorno lateral da empilhadeira, de 3.249 mm, sobre o cilindro de 92 mm. Na peça do acervo isso não aparece porque a etapa está fixa.
   Custo: uma rodada de pacotes do cilindro refeita, cerca de 2 minutos.
   O processo pegou: não.
   Destino: só esta peça, as duas imagens de referência foram copiadas para `tools/fixtures/acervo/peca-c03/referencias/`; a correção geral, o contorno de objeto inteiro sobre uma parte, é do pacote e fica no backlog.
3. O pedido leva o caminho absoluto das imagens, e a pasta do conjunto tem a palavra calibração no nome: o primeiro pacote gravado direto na pasta do conjunto contava ao crítico o que o caso era.
   Custo: um pacote refeito, 45 s.
   O processo pegou: sim, a recusa `o pedido conta o que o caso é`, escrita nesta etapa.
   Destino: ferramenta, `tools/modelar/calibracao-do-critico.mjs` (`materializarPedido` e `vazamentosDoPedido`).
4. `--acao` não escreve a razão da reprovação junto da linha da medição: ela vem dentro da linha da próxima ação, e a primeira leitura do relatório de c07 gravou só "reprovou".
   Custo: uma medição repetida, alguns segundos.
   O processo pegou: não.
   Destino: ferramenta, `lerMedicaoDaRodada` passou a guardar até a lista dos defeitos em aberto.

## A calibração julgada: o que passou à medida, a regra do lugar e a porta do controle

Registro de 2026-11-27, depois dos dezoito julgamentos do conjunto novo, que deram 2 de 6 casos certos ([resumo de antes](resumo-da-calibracao-2026-11-27.txt)). A pessoa aprovou as três recomendações ("pode seguir com suas recomendações"): a saliência pequena e o facetamento passam a ser conferidos por medida automática e saem do julgamento do crítico; a regra de citação aceita o defeito descrito pela parte certa e pelo lugar certo com outro tipo; e a porta do controle da fuselagem é medida, sem mudar o controle.

### As duas promessas que a malha responde por número

Nenhuma medida da rodada pegava os dois casos. O `descrever` das cópias do para-brisa rente e do para-brisa 30 mm saliente difere só na altura da caixa do vidro (433,15 mm contra 463,15 mm) e na contagem de faces, e o das cópias do cilindro de 96 e de 12 lados só na contagem de faces e na espessura de parede, que é informação e não reprova. O `PLANO` guarda as duas promessas em texto ("vidro de 20 mm rente ao casco", "círculo de 96 lados extrudado em y") e nada as comparava com a malha.

A medida nova mora em `tools/modelar/promessa-medida.mjs`, sem nome de peça, e a medição da rodada (`medirReceita`, em `tools/modelar/rodada-de-modelagem.mjs`) a chama depois dos pontos, de modo que `--acao` e o registro do veredito passam a reprovar por ela. São duas conferências sobre o texto da promessa de cada parte.

A dos lados vale para a parte cuja `forma` ou `tecnica` diz "N lados". Os lados efetivos são 360° dividido pelo passo angular mediano entre as normais das faces em volta de um eixo principal, e vale o eixo que dá mais lados. A parte reprova quando tem menos de 75 % dos lados prometidos. A fração existe porque as receitas arredondam o contorno ao milímetro, e num círculo pequeno dois lados vizinhos ficam com a mesma direção: a haste de Ø 36 do controle do cilindro, prometida com 96 lados e aceita pela pessoa, tem 81 lados efetivos.

A do rente vale para a parte cuja `forma` diz "rente a" seguido de uma palavra que é o nome de outra parte ou a primeira palavra da `forma` de uma só outra parte ("rente ao casco" acha a fuselagem, cuja forma começa por "casco"). O degrau é a maior altura de um vértice da parte sobre a superfície exposta da vizinha ao lado dele, medida na normal da face da vizinha, positivo quando a parte sai e negativo quando afunda. A face da vizinha que a parte cobre fica de fora, o que tira o fundo e as paredes do rebaixo, e só entram os vértices a até 25 mm de lado de uma face exposta. A parte reprova com mais de 5 mm de degrau, para fora ou para dentro.

| cópia | o que é | medido | medição da rodada |
| --- | --- | --- | --- |
| c01 | controle da fuselagem | vidro a 0,0 mm do casco, 97 vértices | passa |
| c02 | para-brisa 30 mm saliente | vidro 29,2 mm para fora | reprova |
| c07 | para-brisa 40 mm saliente | vidro 39,0 mm para fora | reprova, como antes pelo montante |
| c03 | controle do cilindro | camisa 96 lados, haste 81 | passa |
| c04 | revolução de doze lados | camisa 12 lados, haste 12 | reprova |
| c05 | haste da grossura da camisa | camisa 96 lados, haste 96 | passa |

A saliência de 30 mm foi posta no eixo y e a medida a lê na normal do casco, que ali está inclinado, e por isso dá 29,2 mm. A medida custa 0,3 s na fuselagem e menos de 5 ms no cilindro.

Para saber se a medida reprovaria peça aceita, ela foi rodada nas 36 receitas do acervo cujo `PLANO` tem uma dessas promessas, 124 partes com número de lados e uma parte rente que se resolve (o para-brisa da fuselagem). Nenhuma reprova. As menores razões entre os lados efetivos e os prometidos são 81 de 96 na haste do cilindro de elevação, 90 e 91 de 96 no cilindro de inclinação e 92 de 96 no eixo traseiro, todos na empilhadeira, contra 12 de 96 no defeito.

Os testes cobrem os dois sentidos em malhas de prova (o prisma de 96, de 12, de 72 e de 71 lados, a meia revolução, a revolução pequena ao lado de uma chapa grande; a placa num rebaixo rente, 30 mm para fora e 8 mm para dentro) e nas quatro cópias, pela medida e pela medição da rodada (`tools/modelar/promessa-medida.test.mjs`, 8 testes, e 2 testes em `tools/modelar/rodada-de-modelagem.test.mjs`).

### O que mudou no conjunto

`npm run calibracao -- medir c02` e `medir c04` passaram os dois casos a `destino: "medida"`, com o relatório da medição gravado. O `medir` passou a tirar do conjunto os julgamentos do caso que a medição reprova e a pasta do pedido e das imagens dele, e a dizer quantos saíram. Saíram três julgamentos de cada caso e 3,4 MB de imagens; os seis julgamentos continuam no histórico do git e no resumo de antes. O conjunto tem agora sete casos, quatro que chegam ao crítico (c01, c03, c05 e c06) e três que são prova da medida (c02, c04 e c07). O obrigatório que resta é o c06. A ferramenta acerta o mínimo sozinha quando o número de casos julgados cai abaixo dele, e por isso ele ficou em 4 de 4; o mínimo era 5 de 6, com um erro permitido, e se continua permitindo um erro é decisão da pessoa.

### A regra do lugar

O defeito esperado pode declarar `lugar`, uma lista de palavras do lugar em que ele aparece, e `contrarios`, os pares de tipo e sentido que o negam. O julgamento cita esse defeito quando traz um defeito cuja `parte` tem uma das `palavras` e cujo `onde` tem uma das palavras de `lugar`, inteira, com qualquer tipo que não esteja nos `contrarios`. A regra de antes continua valendo ao lado, e o defeito sem `lugar` é pontuado como antes. A palavra do lugar vale só inteira porque "par" está dentro de "parede" e de "parte".

No c06 o defeito dos raios declara `lugar: par, pares, fenda, centro, cubo, miolo` e `contrarios: espessura/menor, uniao/afastado`. Os três julgamentos não foram refeitos. O primeiro já citava o par fechado como espessura maior dos raios "junto ao centro, do cubo até cerca de metade do comprimento". O terceiro o descreve como comprimento menor da "fenda entre os dois raios de cada par, a partir do cubo", e passa a contar. O segundo só aponta as pontas dos raios junto ao aro e a cor da face, e continua sem citar. O defeito fica citado em 2 de 3, e o caso acerta.

### O resumo recalculado

O [resumo recalculado](resumo-recalculado-2026-11-27.txt), saída de `npm run calibracao -- resumo` sobre os mesmos julgamentos, dá 3 de 4: o c03, o c05 e o c06 acertam, e o c01 erra, com as notas 7, 7 e 6 e dois julgamentos citando defeito estrutural na porta. O conjunto continua reprovando, agora só pelo controle da fuselagem, e `npm run calibracao:check` sai com 1 como saía antes desta etapa. Os dois testes do gate sobre o conjunto versionado, que esperam o conjunto passando, falham desde que os julgamentos foram registrados e continuam falhando.

### A porta do controle da fuselagem

Os três críticos disseram que a porta do controle sai do casco cerca de 60 mm na vista de cima. A malha da cópia `tools/fixtures/acervo/peca-c01` diz que não. A porta tem vão recortado sob ela: em três cortes (y 1300, 1700 e 2150 mm), o raio que entra pelo lado esquerdo acha a face de fora da porta, a de dentro e o fundo do vão do casco a menos de 1 mm dela (de 0,8 mm atrás a 0,7 mm à frente), do começo ao fim da porta. A porta tem 19 mm de espessura nas bordas e até 30 mm no meio, porque a face de fora é plana entre as seções e o fundo acompanha o casco. Nas bordas de frente e de trás a face de fora fica a 0,0 mm do casco ao lado. Comparada raio a raio com o casco do lado direito, que não tem vão de porta, a face de fora da porta passa dele no máximo 0,1 mm e fica até 9,9 mm para dentro, na metade da frente. Na vista de cima a porta passa do contorno da parte fuselagem em até 9,3 mm, na metade de trás, e isso é o vão: ali o contorno da fuselagem sozinha é o fundo do vão, e a porta o enche até onde o casco estaria.

A porta não sai do casco, e os 60 mm dos críticos não estão na malha. A medida de rente não serve para a porta como está: aplicada à mão, ela dá 36,7 mm, porque o fundo do vão aparece pelo furo da janela 4 e conta como superfície da vizinha. A porta não promete rente no `PLANO` e por isso a medição da rodada não a confere. O controle não mudou. O que a pessoa decide é se o c01 continua controle com esse resultado do crítico, e a leitura da medida é que o defeito está no julgamento, e não na peça.

### O que ficou de fora

A promessa de rente só é conferida quando a palavra depois de "rente a" se resolve numa parte. As formas dos planos do acervo têm 19 promessas de rente, em 9 receitas ("rente ao topo", "rente às duas", "rente à face"), e uma só se resolve. Um campo declarado no `PLANO`, com a parte, a vizinha e a tolerância, tiraria a dependência do texto, e ele mora em `src/autoria/plano-de-modelagem.js`, fora do território do plano; é proposta, e não foi feito. A parte vazada sobre um rebaixo é lida errada, como a porta mostrou, e a vizinha de malha aberta não tem a conferência do caminho pelo ar. A revolução inclinada ou varrida numa curva conta lados a mais e passa sem ser conferida, e a parte que junta uma revolução facetada e outra lisa no mesmo eixo passa pela lisa. O arquivo novo da medida e o teste dele entraram no território do plano por esta etapa, e isso espera a confirmação de quem conduz.

### Os atritos

1. A varredura da medida no acervo executou `furgao-realista` inteiro, 217 s na primeira vez e 169 s na segunda, sem aproveitar a execução guardada: `executarComCachePorPasso` sobre `procedural/pecas/furgao-realista/receita.js`, chamado duas vezes seguidas.
   Custo: cerca de 6 minutos das duas varreduras.
   O processo pegou: não.
   Destino: backlog, a execução guardada que não é reaproveitada nessa receita; a causa não foi procurada.
2. A haste do controle do cilindro, prometida com 96 lados, tem 81 direções de face distintas, porque o contorno é arredondado ao milímetro; a primeira versão da medida reprovava o controle (`npx vitest run tools/modelar/promessa-medida.test.mjs`, no teste das cópias).
   Custo: uma volta de medida, cerca de 10 minutos.
   O processo pegou: sim, o controle c03 medido antes de ligar a medida na rodada.
   Destino: ferramenta, `FRACAO_DOS_LADOS` em `tools/modelar/promessa-medida.mjs`, com o motivo.
3. A primeira versão do degrau dava 42,8 mm no controle da fuselagem, por lascas da parede do rebaixo que um raio só do centro da face dava como expostas, e a segunda dava −80 mm numa placa de prova, medindo a face de baixo contra o outro lado da chapa.
   Custo: três voltas de medida, cerca de 30 minutos.
   O processo pegou: sim, o controle c01 e o teste da placa que afunda.
   Destino: ferramenta, os quatro raios por face, a exigência de faces viradas para o mesmo lado e o meio do caminho fora da vizinha, em `degrauDaParte`.
4. Os dois testes do gate sobre o conjunto versionado esperam o conjunto passando e ficaram vermelhos quando os dezoito julgamentos foram registrados com 2 de 6: `npx vitest run tools/modelar/calibracao-do-critico.test.mjs`.
   Custo: nenhum nesta etapa; o envio com eles vermelhos não junta.
   O processo pegou: sim, o próprio teste.
   Destino: nenhum por enquanto: voltam a passar quando a pessoa decidir o c01 e o mínimo, ou quando o teste separar o formato do conjunto da nota do crítico.

## Tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| a ação da rodada da lataria leva 105 s, 76 deles na dobra e no vinco oculto fora do cache | remedir antes de mexer, `npm run rodada` na lataria do carro com o cache quente | 29,9 s, com a dobra e o vinco em uns 3 s; a medida de 18/11 era de outra receita | descartada como premissa; ficou a regra de remedir ao ativar |
| a dobra e o vinco podem ler a execução guardada | as duas linhas de comando pela execução guardada | de 68 s e 64 s para 2,7 s e 2,8 s, saída igual byte a byte na lataria e em cinco peças pequenas | ficou |
| o pacote do crítico é lento por imagens demais | pacote padrão de umas dez imagens contra o completo, `npm run vistas:critica` | lataria de 580,0 s com 57 imagens para 255,3 s com 19; o ganho é menor que o de imagens porque a carga da peça por captura é fixa | ficou (parcial) |
| a guarda e a bancada leem os passos da receita várias vezes | contador no `get PASSOS()` da lataria | onze leituras na guarda e cinco na bancada; com a leitura única, guarda de 141,5 s para 56,5 s e ativação de 72,1 s para 24,1 s na lataria pesada | ficou |
| a cópia lida dos passos pode guardar pelo texto de `PARAMS` | revisão adversarial com a gaiola em captura | os vincos saíram com diedro 0 em vez de 0,7 e 9,1; a cópia lida passou a regerar enquanto a captura vale | descartada a chave só por `PARAMS`; ficou com a exceção |
| a chave do prefixo pelo dicionário inteiro invalida o cache em toda troca da lataria | chave pelas leituras registradas de cada passo, guarda e captura depois de mudar o farol e a cor da lente | guarda de 30,8 s e 34,2 s para 9,3 s; captura de 54,3 s para 18,7 s; imagem igual byte a byte à de `--sem-cache` | ficou |
| a assinatura das fontes tirada depois de importar grava resultado velho sob a chave nova | scripts de corrida da revisão adversarial (`a4`, `a5`, `a6`, `b1`) | antes, `doCache true` com a malha velha; depois da assinatura antes e depois da importação e da data do executor, `doCache false` | ficou; o arquivo mudado com a mesma data e tamanho num processo fica como limite |

Lição: medir de novo antes de mexer e chavear o cache pelo que cada passo de fato lê, e não pela entrada inteira; a chave grossa invalida tudo numa peça grande, e a assinatura tirada fora da ordem da importação grava o resultado velho sob a chave nova. A instrução vale para quem mexe no cache por passo e na entrada de medida, e segue no plano da reconstrução rápida.
