# Exportar a receita para o nos, com a lista de pendências para a IA

**Estado:** rascunho

**Núcleo:** não

**Território:** `modulos/exportador-receita/`, `tools/modelar/exportar-receita.mjs`, `tools/modelar/exportar-receita.test.mjs`, `procedural/contrato-do-nos/`, `docs/modelar/banco-de-provas/exportar-receita-2026-12-21/`. A pasta do carro de base entra no território só na fatia 5 e só depois de o plano 2 do carro fechar, porque hoje é território dele.

**Responsável:** a IA da sessão conduz, mede e decide o técnico de forma reversível; a pessoa aprova a forma do carro reescrito e qualquer crescimento do vocabulário do contrato. Aprovado e ativado pela pessoa em 2026-12-21: "sim, aprovo e pode reescrever o rumo do nos" (por: brigsd, 2026-12-21). As fatias 2 a 4 esperam a Fase 3 do `nos` (contrato v0 e executor de referência), que outra sessão conduz lá.

**Pausa:** em 2027-01-01 o plano voltou a rascunho, com a fatia 1 feita, para dar vaga entre os seis ativos: "sim, pode pausar e enviar os carros" (por: brigsd, 2027-01-01). Volta a ativo, com o sim da pessoa, quando a Fase 3 do `nos` estiver pronta.

**Repositório e base:** este repositório e o `brigsd/nos`. O contrato e o executor de referência são do `nos`, que é o consumidor (D-145 de lá); este repositório guarda a cópia assinada deles, no mesmo modelo das amostras assinadas que o `nos` já usa.

## Problema observado

O `nos` decidiu ser o consumidor por receita (a decisão D-145 e o estudo do consumidor por receita, na pasta de rumo do `nos`): ele quer receber a receita da peça num formato que ele dita, e não só a malha pronta em `.glb`. Hoje este repositório só exporta malha (`exportar:gltf`, `exportar:obj`, `exportar:step`). A receita usa operações que o consumidor não executa direto, como a interseção de três vistas que gera 982 dos 1.682 triângulos do carro de base, e não existe nada que diga à IA o que reescrever para a peça caber.

## Resultado

`npm run exportar:receita -- <peça>` grava a receita no formato do contrato do `nos` quando tudo cabe, e, quando algo não cabe, recusa e imprime a lista de pendências: a operação, a parte, a classe da tradução e o que a IA deve reescrever na receita.

## Filtro Agent-First

O exportador é ENVOLVER: ele lê a receita executada pelo núcleo atual e não muda o núcleo. A lista de pendências é USAR DIRETO pela IA: cada item é uma instrução literal sobre a receita, com o comando que confere. O executor de referência é ADIAR do lado deste repositório: ele é escrito no `nos`, e aqui entra só a cópia assinada.

## Incluído

- as três classes de cada operação: cabe direto, cabe por tradução automática na exportação, e pendência para a IA;
- a lista de pendências, com a operação, a parte, o motivo e a reescrita sugerida;
- a paridade: o executor de referência do `nos` roda a receita exportada e a malha dele é comparada com a malha da receita aprovada;
- o carro de base como primeiro caso, com as pendências resolvidas pela IA na receita e a forma reaprovada pela pessoa.

## Excluído

- o avaliador na placa de vídeo, os shaders e o render da receita no `nos`, que são planos do `nos`;
- as outras peças do acervo, que seguem depois que o carro passar;
- crescer o vocabulário do contrato, que é decisão do `nos` com a pessoa.

## Gate de saída

1. o carro de base exporta com 0 pendências, e o executor de referência reproduz a malha aprovada com desvio máximo de 0,5 mm em todo vértice;
2. duas exportações da mesma receita dão o mesmo sha256, e a cópia do contrato e do executor confere com a assinatura publicada pelo `nos`;
3. as vistas frontal, lateral, traseira e isométrica do carro reescrito, lado a lado com as da rodada 8, aprovadas pela pessoa;
4. testes do exportador com uma receita de cada classe e com uma operação desconhecida, que grita;
5. a decisão Agent-First acima registrada no banco de provas.

## Fatias

1. Linha de base: o exportador em modo de leitura sobre o carro de base, que só classifica e imprime a lista de pendências, sem gravar nada. O número de operações em cada classe vai ao banco de provas.
2. Contrato versão 0: escrito no `nos` a partir dessa lista, e copiado aqui com assinatura.
3. Exportação: o exportador grava a receita no formato do contrato para o que cabe, e recusa com a lista para o que não cabe.
4. Paridade: a cópia do executor de referência roda a receita exportada, e o desvio contra a malha aprovada é medido.
5. O carro: a IA resolve as pendências reescrevendo a receita, com rodada e crítico como qualquer mudança de forma, e a pessoa reaprova.
6. Fechamento.

## Riscos e parada

Uma pendência sem reescrita possível dentro do vocabulário, ou uma reescrita que a pessoa reprova pela forma, para o plano: a pergunta vai à pessoa, e a saída é crescer o vocabulário no `nos`, e não aceitar a forma pior. Se a paridade não ficar abaixo de 0,5 mm por diferença de aritmética entre os executores, a tolerância é rediscutida com a pessoa antes de seguir.

## Andamento

Fatia 1, 2026-12-21: `npm run exportar:receita -- <peça> --leitura` classifica as operações em cabe direto, tradução automática e pendência. No carro de base, 62 operações e 1.666 triângulos: 22 cabem direto, 30 se traduzem e 10 são pendência, com todos os triângulos nelas, porque a operação da família `carroLowpoly` devolve a malha pronta e esconde as operações de dentro. A reescrita é da família, e não da receita; os números e a lista estão no [banco de provas](../../banco-de-provas/exportar-receita-2026-12-21/README.md). As fatias 2 a 4 esperam a Fase 3 do `nos`.

## Fechamento

Preencher ao concluir ou cancelar.
