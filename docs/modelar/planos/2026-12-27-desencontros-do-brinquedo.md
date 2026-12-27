# Os detalhes do carro de brinquedo terminam nas linhas do canto

**Estado:** concluído

**Núcleo:** não

**Território:** `procedural/familias/carro-lowpoly/`, `docs/modelar/banco-de-provas/desencontros-do-brinquedo-2026-12-27/`

**Responsável:** a IA da sessão conduz; a pessoa aprovou com "sim" (por: brigsd, 2026-12-27) a pergunta "Posso abrir um plano curto para corrigir esses quatro detalhes nos carros de brinquedo?".

**Repositório e base:** este repositório, no commit `9259e30f6` da main, de 2026-12-27.

## Problema observado

Nos 19 carros do estilo `brinquedo`, com cantos arredondados, quatro detalhes ficaram fora das linhas vizinhas, vistos nas imagens do banco `cantos-arredondados-2026-12-26` e na minivan da prova: o farol, a lanterna e o para-choque acabam antes ou depois da linha do canto; a faixa do capô da van, do furgão e da minivan muda de inclinação junto da ponta; na minivan sobra um filete de uns 5 mm entre a última janela e o canto; e uma tira escura aparece sob a saia de trás.

## Resultado

Cada um dos quatro detalhes termina numa linha que já existe no carro, pela mesma regra nos 19 perfis, e uma conferência automática acusa o que sair dela.

## Filtro Agent-First

**REFATORAR** a família: as pontas passam a ser derivadas das linhas do canto, sem parâmetro novo por carro e sem operação nova no núcleo.

## Incluído

- a ponta do farol, da lanterna e do para-choque na linha do canto;
- a ponta do capô da van, do furgão e da minivan fechada como a dos outros carros;
- a largura mínima de lataria entre a última janela e o canto;
- a borda de baixo da traseira sem a tira escura;
- a conferência das pontas, com defeito plantado.

## Excluído

- mudança nas colunas, na tira embaixo do vidro, no degrau de trás e no tamanho do canto, já aceitos;
- mudança no estilo atual e no `minimo`;
- mudança no núcleo.

## Gate de saída

1. a pessoa aceita o antes e depois em quatro carros e depois os 19;
2. os 38 carros dos outros dois estilos saem com o mesmo hash;
3. os 19 saem fechados, com 0 face fina na lataria, 0 recusa, 0 achado das conferências de faixa e de pouso, no máximo 2.000 triângulos, ou 2.700 no conversível;
4. a conferência nova acusa os carros de antes, passa nos novos e tem defeito plantado;
5. os tamanhos vizinhos com face fina não passam do limite do teste, e `familias:check` fica verde.

## Fatias

1. Os quatro detalhes em sedã, minivan, van e conversível, com o antes e depois para a pessoa. Feita: a pessoa aprovou os quatro e a regra, "sim, aprovo no meio da curva e pode levar aos outros 15" (por: brigsd, 2026-12-27). As [tentativas](../banco-de-provas/desencontros-do-brinquedo-2026-12-27/TENTATIVAS.md) têm as medidas, os dois caminhos das pontas e as imagens.
2. Os 19, o aceite, a assinatura e o fechamento. Feita: a pessoa aceitou, "sim, aceito os 19 e pode enviar" (por: brigsd, 2026-12-27), e os 19 estão assinados.

## Riscos e parada

A forma muda, e a assinatura dos 19 pede aceite novo. O detalhe que só se resolve mudando a forma aceita vai à pessoa com a medida, e não se força.

## Fechamento

Concluído em 2026-12-27. Farol, lanterna e para-choque acabam na linha do meio da curva do canto nos 19 carros, o capô da van, do furgão e da minivan vai reto à ponta, a lataria ao lado de cada vidro tem ao menos 36,3 mm e a saia desce até o fundo. Os 38 carros dos outros estilos saíram iguais.

Devolução ao Cérebro: a conferência `procedural/familias/carro-lowpoly/pontas.js`, que acusa nos quatro carros de antes o que a pessoa e o crítico viram, com cinco defeitos plantados no teste da família.
