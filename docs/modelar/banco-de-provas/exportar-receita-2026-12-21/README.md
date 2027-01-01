# Exportar a receita para o nos — as medidas

Provas do plano [exportar a receita para o nos, com a lista de pendências para a IA](../../planos/rascunhos/2026-12-21-exportar-receita-para-o-nos.md).

## Decisão Agent-First

O exportador é ENVOLVER: ele lê a receita executada pelo núcleo atual, pelo mesmo registro de operações da bancada e do `descrever`, e não muda o núcleo. A lista de pendências é USAR DIRETO pela IA: cada item diz o passo, a operação, a parte, o motivo e a reescrita sugerida na receita, e termina com o comando que confere (`npm run exportar:receita -- <peça> --leitura`). O executor de referência é ADIAR do lado deste repositório: ele é escrito no `nos`, e aqui entra só a cópia assinada, na fatia 4.

## Fatia 1: a linha de base em modo de leitura

A ferramenta é `tools/modelar/exportar-receita.mjs` (`npm run exportar:receita -- <peça> --leitura`), sobre o módulo `modulos/exportador-receita/`. Ela executa a receita como a bancada a executa, confere antes de executar que a tabela conhece toda operação dos passos expandidos, e classifica cada passo pela tabela `modulos/exportador-receita/src/tabela.js`. A parte de cada passo é a das faces finais que ele criou ou tocou, pela procedência do núcleo, e os triângulos de cada face final contam para o primeiro passo que a criou. Sem `--leitura` a ferramenta recusa, porque a gravação é a fatia 3.

No carro de base (`npm run exportar:receita -- carro-lowpoly-base --leitura`, 1,9 s, em 2026-12-21, no commit de base 1ecbd0273) a receita expandida tem 62 operações e a malha final, 1.666 triângulos:

| Classe | Operações | Triângulos gerados |
| --- | --- | --- |
| cabe-direto | 22 (`material` da peça inteira) | 0 |
| traducao-automatica | 30 (22 `parte` e 8 `solido`) | 0 |
| pendencia | 10 (8 `carroLowpoly` e 2 `material`) | 1.666 |

As pendências, na ordem dos passos:

| Passo | Operação | Parte | Triângulos | Motivo | Reescrita sugerida |
| --- | --- | --- | --- | --- | --- |
| 0 | carroLowpoly | carroceria | 966 | extensão nativa, código arbitrário | varredura de seções (transição entre perfis, cada seção tirada das vistas na estação dela) no lugar da interseção pelas vistas; a união entre camadas sai, em peças encostadas ou numa varredura que já traz a forma somada; o recorte entre sólidos vira recorte no domínio da superfície, e o que o enche vira peça própria |
| 1 | carroLowpoly | rodas | 336 | extensão nativa, código arbitrário | o prisma vira extrusão do perfil poligonal |
| 2 | carroLowpoly | vidros | 88 | extensão nativa, código arbitrário | o recorte entre sólidos vira recorte no domínio da superfície da face que o recebe, e o que o enche vira peça própria |
| 3 | carroLowpoly | paraChoques | 40 | extensão nativa, código arbitrário | varredura de seções no lugar da interseção pelas vistas, e o recorte na lataria vira recorte no domínio da superfície |
| 4 | carroLowpoly | farois | 40 | extensão nativa, código arbitrário | o recorte entre sólidos vira recorte no domínio da superfície da face que o recebe, e o que o enche vira peça própria |
| 5 | carroLowpoly | grade | 12 | extensão nativa, código arbitrário | o recorte entre sólidos vira recorte no domínio da superfície da face que o recebe, e o que o enche vira peça própria |
| 6 | carroLowpoly | lanternas | 40 | extensão nativa, código arbitrário | o recorte entre sólidos vira recorte no domínio da superfície da face que o recebe, e o que o enche vira peça própria |
| 7 | carroLowpoly | calotas | 144 | extensão nativa, código arbitrário | o recorte entre sólidos vira recorte no domínio da superfície da face que o recebe, e o que o enche vira peça própria |
| 10 | material | carroceria | 0 | o material dos bolsões cobre só parte das faces da carroceria, e o contrato dá material por peça inteira | separar as faces do bolsão numa peça própria, gerada pela operação que as faz, ou dar o material à peça inteira |
| 11 | material | carroceria | 0 | o mesmo, no segundo passo dos bolsões | o mesmo |

A reescrita sugerida de cada `carroLowpoly` sai da técnica que o `PLANO` da receita declara para a parte (`PLANO.partes[].tecnica`), pelos termos da tabela `REESCRITA_POR_TECNICA`; a impressão completa da ferramenta traz o texto literal. A técnica dos vidros, das luzes e das calotas não diz que cada uma é também uma interseção pelas vistas (`procedural/familias/carro-lowpoly/solido.js` faz todas por `solidoPelasVistas`), e por isso a sugestão delas fala só do recorte.

O plano citava a interseção de três vistas com 982 dos 1.682 triângulos; a carroceria de hoje, depois das rodadas 7 e 8, tem 966 dos 1.666.

A prova geral é `npx vitest run tools/modelar/exportar-receita.test.mjs` (7 testes, 5,5 s com a carga, 2,5 s de testes, em 2026-12-21), com a fixture `tools/fixtures/exportar-receita/`: uma estrutura de barras (extensão nativa, pendência), uma `parte` e um `solido` (tradução automática) e um `material` da peça inteira (cabe direto) dão uma operação de cada classe, e os 64 triângulos da malha somam nas classes; duas execuções dão o mesmo JSON; a mesma receita com um passo de `cubo`, que a tabela ainda não classifica, grita com `'cubo' (passo 4)` antes de executar. O defeito plantado da condição do material, numa entrada sintética de duas peças de dois triângulos, é o material numa face só de uma peça, que vira pendência, contra o controle do material na peça inteira e nas duas, que cabe direto.

## Tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| a operação `carroLowpoly` da família se expande em operações do núcleo, e a classificação é sobre elas | a receita expandida do carro de base e o manifesto da operação no registro | `carroLowpoly` é extensão nativa (categoria `extensao`) que emite a malha pronta por `solidoPelasVistas` e pela Manifold; a expansão das composições dá só `carroLowpoly`, `parte`, `material` e `solido` | descartada; a extensão nativa entra na tabela por categoria, como pendência de código arbitrário, e a sugestão de reescrita vem da técnica declarada no `PLANO` |
| o material de cada passo cobre a peça inteira | primeira versão da condição, pela parte nomeada | as quatro rodas e os seis vidros são várias peças com o mesmo nome de parte, e cada material de uma roda virava pendência (30 pendências) | descartada; a peça é o pedaço que cada passo `parte` nomeia, e ficam 10 pendências, só os bolsões |

Lição: a decomposição de uma extensão nativa só se lê de dentro dela; para o exportador medir as operações de dentro de `carroLowpoly`, a família teria de declará-las, o que é território do plano do motor do carro. O processo não teria pego a premissa errada sozinho: o brief a dava como fato.
