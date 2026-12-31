# Contrato da pessoa e lote de prova

**Estado:** ativo

**Núcleo:** não

**Território:** `procedural/humanoide/`, `tools/humanoide/`, `tools/fixtures/humanoide/`, `docs/modelar/banco-de-provas/motor-de-pessoas-2026-12-26/`

**Responsável:** a IA da sessão conduz, com um `implementador`; a pessoa aprova o plano e julga a página do lote. Aprovado pela pessoa em 2026-12-26: "Aprovo o plano", em resposta ao resumo do motor de pessoas com as recomendações e o começo por este plano e pelo vizinho.

**Repositório e base:** este repositório, sobre `72bcb6dc9`. Filho A do [motor de pessoas](rascunhos/2026-12-26-motor-de-pessoas.md).

## Problema observado

A roupa de hoje cita tubo e anel do gerador, no campo `trechos` de `ficha.js`, e quebra se o corpo mudar de técnica ou de nível. A ficha `modelar.humanoide@1` aceita um porte só e não tem nível nem estilo. Conferir uma pessoa nos 13 clipes inteiros, com cruzamento, levou 8,7 s numa medida de 2026-12-26 sobre `04b7316ca`, o que impede medir centenas a cada mudança; 5 dos 514 quadros acharam as 25 fichas recusadas por deformação de junta numa amostra, e 14 acharam quase todos os cruzamentos.

## Resultado

Roupa, movimento e pacote trabalham sobre a superfície publicada do corpo, sem conhecer o gerador, e um lote de pessoas é medido em cerca de um segundo cada e julgado pela pessoa numa página só.

## Desenho

`procedural/humanoide/` tem só formato, validação e contas, e não importa família nenhuma. O adaptador que publica a superfície do corpo de hoje mora em `tools/humanoide/` e é o único que lê `familias/corpo/`; ele passa para a família quando o plano C abrir.

Um lugar é osso, posição ao longo dele e direção em volta. O corpo responde o ponto da pele, a normal e a folga até a parte vizinha. A mesma superfície descreve uma peça vestida, para a peça de cima nascer dela, e leva a coordenada de imagem por canto e os buracos nomeados. Os três corpos de prova têm 0,90, 1,00 e 1,15 da largura da pessoa 1, que passam nos clipes de hoje. Eles ainda trazem a manga e a calça no volume, e são regravados quando o plano C entregar o corpo sem roupa e quando os clipes mudarem na fatia 5 do plano de humanoides. Os lugares de bolso e de mochila entram na lista.

A ficha é escrita na fatia 3, depois da pintura do plano de humanoides, que ainda muda a `@1`. A `modelar.humanoide@2` guarda altura e proporções em medidas, nível e estilo, com versão por camada. A roupa de hoje migra como modo `pintada`, dentro da ficha, e a peça de fora entra por nome e sha256, sem que este plano defina o conteúdo dela. O gerador de hoje lê a ficha migrada de volta como `@1`; valor que ele ainda não faz é recusado com o motivo, sem aproximar.

As posturas de prova são escolhidas por uma varredura inteira e gravadas com o sha256 dos clipes, do esqueleto e das medidas. Quando um deles muda, a lista perde a validade e é refeita.

## Filtro Agent-First

ENVOLVER as medidas de deformação e a página do corpo. REFATORAR a ficha para `@2` com migração. USAR DIRETO os clipes aprovados. ADIAR a busca automática do pior caso, que perdeu para o sorteio no ensaio.

## Incluído

- os formatos `modelar.lugar@1`, `modelar.superficie-do-corpo@1` e `modelar.humanoide@2`, com validação, migração e exemplos defeituosos;
- os três corpos de prova e as posturas de prova;
- a matriz que cobre todos os pares de opções e o sorteio com semente;
- a página do lote, com régua de altura, giro completo, antes e depois e a resposta gravada em arquivo;
- o gate que recusa roupa, acessório ou pacote importando arquivo interno do corpo.

## Excluído

- formato da roupa e do pacote, que são dos planos D e E;
- corpo, clipe ou roupa novos;
- aprovação automática de forma.

## Gate de saída

1. As quatro fichas salvas, migradas para `@2`, dão o mesmo sha256 nas quatro versões da malha, nas cores e na imagem, e guardam a aprovação; uma ficha com altura e roupa que o gerador ainda não faz é recusada nos 2 campos certos.
2. 10 de 10 contratos defeituosos são recusados com a camada e o valor.
3. A pele perguntada por lugar fica a até 1 mm da malha em 20 lugares nos três corpos.
4. Em sorteio que não entrou na escolha das posturas e que reúna ao menos 60 fichas recusadas pela varredura inteira, elas acham todas, em até 1,5 s por pessoa.
5. O gate de importação recusa 1 defeito plantado em cada uma das três pastas.
6. A pessoa responde um lote de 12 na página, e as respostas ficam num arquivo que a ferramenta lê.
7. Duas gerações dão o mesmo sha256 no Windows e no CI.

## Fatias

1. Lugar, superfície e os três corpos, com a página dos lugares marcados. Revisão adversária no fim.
2. Página do lote, com 12 pessoas de hoje.
3. Ficha `@2` e migração, depois da pintura. Revisão adversária no fim.
4. Posturas de prova, matriz e sorteio, depois de os clipes corrigidos serem aprovados. O sorteio reserva sementes que nenhum ajuste usa, compara duas versões com as mesmas sementes e responde o número que a fatia 11 do [corpo por nível](2026-12-26-corpo-por-nivel.md) pede. Os dois testes que hoje sorteiam por conta própria, `ombro-sorteio.test.mjs` e `mao-sorteio.test.mjs`, passam a usá-lo. Vários processos e retomada só entram se as posturas não baixarem o tempo a 1,5 s por pessoa.
5. Guia, gate de importação e fechamento. A página do lote passa a mostrar também o que espera decisão, com imagem ou animação, antes e depois e a recomendação, no máximo três itens por vez, e a resposta fica presa à versão mostrada.

## Riscos e parada

- Se as posturas deixarem passar uma recusa, a lista cresce até 40; se nem assim, o lote usa os clipes inteiros a 5 quadros por segundo e o plano registra o custo.
- Se a roupa precisar de mais que lugar, zona e peso, o contrato muda antes de o plano D passar da primeira peça.

## Andamento

Fatias 1 e 2, 2026-12-26: 26 lugares nomeados, a superfície e os três corpos de prova, com a pior distância de um lugar à malha em 0,007 mm e 16 contratos defeituosos recusados. A página do lote traz 12 pessoas que passam nas poses e nos 13 clipes, e a ferramenta lê a resposta. Falta a pessoa julgar um lote. Na cava, o vão livre entre braço e tronco é de 74, 30 e 3 mm nos corpos estreito, médio e largo, o que o plano da roupa precisa resolver.

Correções da revisão das fatias 1 e 2, 2026-12-26: 27 lugares, "fora" espelhado e contínuo em qualquer ângulo, resposta que diz o osso e os pesos, peça com espessura, e o lote preso ao sha256 dos movimentos.

Fatia 3, 2026-12-26: `modelar.humanoide@2` com medidas em milímetro conferidas entre si, idade obrigatória, versão por camada e sha256 e aprovação por nível. As quatro fichas migram com a mesma malha, pesos, cores e imagem nas quatro versões. Menor de 18 só passa vivo, coberto e sem ferida. O validador confia no `cobre` que a roupa declara; o gerador de corpo novo compara com a malha antes de atender menor, como o de hoje. A pessoa escolheu os 13 clipes em 2026-12-27, como registra o [pacote para o jogo](2026-12-26-pacote-para-o-jogo.md), e a fatia 4 pode começar. Ela vem antes da fatia 11 do [corpo por nível](2026-12-26-corpo-por-nivel.md), que usa o sorteio dela, e a 5 vem depois da 4.

## Fechamento

Preencher ao concluir ou cancelar.
