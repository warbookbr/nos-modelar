# Vistas de revisão e corte por plano — as medidas

Provas do plano [vistas de revisão e corte de peça por plano](../../planos/2026-12-14-vistas-de-revisao-e-corte.md).

## Fatia 1: a prancha de revisão

A ferramenta é `tools/modelar/prancha-de-revisao.mjs` (`npm run prancha:revisao`), que lê os GLBs exportados e grava ao lado da imagem `<saida>.prancha.json`, a configuração resolvida com elevação, azimute, campo de visão, distância e escala. A prova geral usa a fixture `tools/fixtures/prancha-de-revisao/`, duas caixas escritas em bytes, uma delas com tampa translúcida, numa prancha de 480 por 240 px. Em `npx vitest run tools/modelar/prancha-de-revisao.test.mjs` (5 testes, 17,7 s em 2026-12-17) a configuração sem `camera`, sem cada um dos quatro campos dela ou sem `escala` é recusada com o nome do campo; duas execuções da fixture dão o mesmo PNG byte a byte; a configuração gravada, lida de novo, refaz o mesmo PNG byte a byte; e a mesma prancha com a tampa opaca fica com menos de 99,5% dos pixels dentro de 2 níveis da prancha com a tampa translúcida, de modo que a transparência chega à imagem.

O item 2 do gate foi medido numa cópia dos arquivos do ramo de rascunho, sem trazê-los à main: a prancha aprovada de três níveis, de 2400 por 900 px, foi refeita só pela configuração nova, com elevação 45, azimute 45, campo de visão 30, distância 100 e escala comum, e comparada por `--comparar` com a aprovada. Deu 2.160.000 pixels, 100% dentro de 2 níveis e maior diferença 0, em 4,5 s. A configuração e a imagem ficam no ramo, que é onde moram os GLBs.

O modo cena fica fora: as vistas de montagem de `tools/modelar/capturar-montagem.mjs`, com a fixture `tools/fixtures/montagem-de-prova/`, já desenham peças posicionadas numa câmera declarada.

## Fatia 2: o corte por plano no núcleo

A operação é `cortarPorPlano`, em `procedural/nucleo/operacoes/cortar-por-plano.js`, uma função pura que recebe vértices, triângulos e âncoras de uma malha fechada e devolve as duas partes nomeadas, cada uma fechada por uma tampa triangulada no plano. A prova usa a fixture geral `tools/fixtures/corte-por-plano/solidos.mjs`, um cubo de 1 m e uma cunha de seção triangular com a face inclinada x + y = 1. Em `npx vitest run procedural/nucleo/operacoes/cortar-por-plano.test.ts` (9 testes, 0,2 s em 2026-12-17) o cubo cortado por y = 0,3 dá duas partes fechadas com volumes 0,3 e 0,7 m³ dentro de 1e-9, com o mesmo número de triângulos de tampa dos dois lados e todos os vértices da tampa em y = 0,3 exato; a normal invertida troca os lados e mantém os volumes; o plano y = 2 devolve o cubo inteiro, de 12 triângulos e volume 1, e a outra parte com `vazia: true`; a âncora de cima fica na parte de cima, a de baixo na de baixo e a que está sobre o plano nas duas; duas execuções dão a mesma saída em JSON e nos bytes Float64 dos vértices. Na cunha cortada por y = 0,3 o plano passa pela face inclinada fora dos vértices: os três pontos novos dela (as duas arestas verticais e a diagonal que a divide) ficam a menos de 1e-12 do plano x + y = 1, em x = 0,7, e os volumes saem 0,245 e 0,255 m³ dentro de 1e-9. O cubo cortado pelo plano inclinado de normal (1, 2, 3) pelo centro dá duas partes fechadas de 0,5 m³ cada, dentro de 1e-12. O defeito plantado é reprovado pelas mesmas medidas: a parte sem a tampa deixa de ser fechada, e a tampa deslocada 1 cm muda o volume em mais de 1e-3. A malha aberta, a normal nula e os dois nomes iguais são recusados com a causa.

## Fatia 3: o corte como passo de receita

O passo `['cortarPorPlano', { ponto, normal, ficar, nomes }]` está em `procedural/nucleo/operacoes/cortar-por-plano.js` e trabalha sobre os polígonos do estado. A prova usa `tools/fixtures/corte-por-plano/receitas.mjs`, e em `npx vitest run procedural/nucleo/operacoes/cortar-por-plano.test.ts` (14 testes, 0,3 s em 2026-12-17) o exemplo do contrato roda sem grito e dá as partes `superior` e `inferior`. O cilindro de 12 lados cortado pelo plano de normal (0,3; 1; 0,2) pelo centro, ficando com o lado de baixo como `base`, dá uma casca fechada de 14 faces, com volume igual à metade do cilindro inteiro a menos de 1e-12 e todos os vértices abaixo do plano. O cubo de 1 m cortado em y = 0,4, ficando com os dois lados, dá as partes `superior` e `inferior`, fechadas, sem vértice em comum, com 0,6 e 0,4 m³ a menos de 1e-9. Duas execuções dão o mesmo neutro canônico. Ficar inválido, nome faltando com os dois lados, plano que não deixa nada e normal nula gritam com o campo certo e deixam a malha igual à de antes do passo. O catálogo refeito tem 44 operações e 42.008 bytes, e a linha de base do motor (`node procedural/nucleo/linha-de-base-do-nucleo.mjs --atualizar`, 44 casos e 0 diagnósticos) ganhou só o caso do exemplo.

## Tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| a prancha aprovada se refaz só com a câmera gravada num arquivo | `npm run prancha:revisao` sobre a configuração da prancha de três níveis, comparada à aprovada | 100% dos pixels dentro de 2 níveis, maior diferença 0 | ficou |
| as vistas de montagem já cobrem peças posicionadas, sem modo cena | leitura de `capturar-montagem.mjs` e da fixture de montagem | a fixture desenha peças posicionadas | ficou, modo cena fora |
| o corte fora dos vértices de uma face inclinada deixa ponto fora da face | cunha cortada em `cortar-por-plano.test.ts` | pontos novos a menos de 1e-12 da face, volumes 0,245 e 0,255 m³ | descartada, o corte fica na face |
| uma operação nova muda só o registro | bateria inteira depois de registrar `cortarPorPlano` | três testes contavam 43 operações, e o mapa do motor pedia a operação escrita como método | ficou, a lista foi ao backlog |

Lição: uma operação nova do núcleo muda também o teto do catálogo, a linha de base do motor, o catálogo gerado e os testes que contam operações; a lista está em `docs/modelar/planos/BACKLOG.md`.
