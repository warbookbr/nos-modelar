# O motor arredonda as quinas do low poly

**Estado:** concluído

**Núcleo:** sim

**Território:** `procedural/nucleo/quinas-arredondadas.js`, `procedural/nucleo/quinas-arredondadas.test.mjs`, `.claude/skills/modelar-carro-low-poly/`, `procedural/nucleo/lacos-pelas-vistas.js`, `procedural/familias/carro-lowpoly/`, `docs/modelar/banco-de-provas/cantos-arredondados-2026-12-26/`

**Responsável:** a IA da sessão conduz; a pessoa aprovou: "sim, pode abrir o plano dos cantos arredondados" (por: brigsd, 2026-12-26). O tamanho do canto é escolha dela, sobre os desenhos.

**Repositório e base:** este repositório, no commit da main que fechou os estilos do low poly, de 2026-12-26.

## Problema observado

O corpo de faces planas sai de `solidoPelasVistas` com toda quina viva. O estilo `brinquedo` pede quina de plástico moldado, e o plano dos estilos deixou isso de fora por falta de operação. As operações de arredondar do núcleo trabalham na malha já unida e aresta por aresta, e o corte por plano que o ajudante das vistas já aceita pede três pontos calculados à mão para cada canto.

## Resultado

Quem desenha um corpo por três vistas diz o raio e quantas faces a curva tem, e as quinas pedidas saem arredondadas; no carro, o raio é um parâmetro da família, e o `brinquedo` o usa.

## Filtro Agent-First

O arredondamento por planos: **ENVOLVER** o corte por plano que `solidoPelasVistas` já tem, com um ajudante geral que acha os planos de cada quina, e não uma operação nova sobre a malha. O raio no carro: **REFATORAR** a família com um parâmetro que em zero não muda nada.

## Incluído

- os desenhos de três tamanhos de canto, para a pessoa escolher;
- o ajudante do núcleo, com as quinas escolhidas pelo nome dos trechos que se encontram, o raio e o número de faces, provado num corpo que não é carro;
- o raio dos cantos na família do carro, com a moldura, as luzes e o para-choque acompanhando;
- o `brinquedo` com o canto escolhido, nos 19 perfis;
- a skill do carro e a ficha do ajudante.

## Excluído

- curva lisa: o canto continua feito de faces planas;
- arredondar aresta de malha qualquer, que é do rascunho do acabamento de hard surface;
- mudança no estilo atual e no `minimo`;
- outras famílias.

## Gate de saída

1. a pessoa escolhe o tamanho do canto nos desenhos e depois aceita os 19 carros do `brinquedo`;
2. com o raio em zero, os 19 perfis no estilo atual e no `minimo`, 38 carros, saem com o mesmo hash;
3. os 19 do `brinquedo` saem fechados, com 0 face fina, 0 recusa, no máximo 2.000 triângulos, ou 2.700 no conversível;
4. o raio medido no ajudante fica a até 2% do pedido, num corpo de prova que não é carro, e o raio que não cabe é recusado com o valor que serve;
5. defeito plantado para cada conferência nova, e `familias:check` verde;
6. um agente novo, só com a ficha e a skill, faz um carro `brinquedo` nas medidas pedidas, com nota 8 ou mais.

## Fatias

1. Os desenhos e a escolha da pessoa. Feita em 2026-12-26: "sim, pode construir com o canto médio" (por: brigsd, 2026-12-26). Os desenhos estão no [banco de provas](../banco-de-provas/cantos-arredondados-2026-12-26/TENTATIVAS.md).
2. O ajudante do núcleo, com a prova geral e o `revisor-adversarial`. Escrito em 2026-12-26, no campo `quinas` de `solidoPelasVistas`; o `revisor-adversarial` achou dois defeitos graves e sete menores, corrigidos no mesmo dia.
3. O raio na família do carro e o `brinquedo` nos 19 perfis. A pessoa viu defeito no canto do sedã, que foi refeito primeiro e aceito: "sim, aceito o sedã e pode levar aos outros 18" (por: brigsd, 2026-12-26). Os outros 18 foram construídos no mesmo dia, com o raio por padrão no estilo. Ela suspendeu o aceite dos 19 por causa das linhas das colunas, que não encontravam as de baixo; o pé das colunas foi refeito em quatro carros, e ela aprovou a regra e a tira de lataria embaixo do vidro: "sim, aprovo e vamo seguir suas recomendações" (por: brigsd, 2026-12-26). As duas foram aos 19, aceitos: "sim, aceito os 19 e pode enviar" (por: brigsd, 2026-12-27).
4. O aceite, a skill, a prova com um agente novo e o fechamento. Feita em 2026-12-27.

## Riscos e parada

A assinatura da pessoa nos 19 carros do `brinquedo` deixa de valer quando a forma muda, e pede aceite novo. Se um perfil não aceitar o raio sem face fina ou recusa, ele vai à pessoa com o motivo, e não se força. Se o corte por planos não servir, o plano para antes de criar operação nova sobre a malha.

## Fechamento

Concluído em 2026-12-27.

1. A pessoa escolheu o canto médio e aceitou os 19: "sim, aceito os 19 e pode enviar" (por: brigsd, 2026-12-27).
2. Os 38 carros sem raio saem com o mesmo hash, conferido pelo teste da família.
3. Os 19 saem fechados, sem recusa e sem face fina na lataria, de 1.590 a 1.738 triângulos, e de 2.400 a 2.646 nos conversíveis. O raio é 110 mm em 15 e de 95 a 107 mm nos quatro em que a roda não deixa caber mais.
4. O raio medido no corpo de prova fica a até 2% do pedido, e o que não cabe é recusado com o valor que serve.
5. As conferências novas do encontro das faixas e do pouso das colunas têm defeito plantado, e `familias:check` está verde.
6. A primeira prova com um agente novo deu nota 7, por uma frase errada da skill sobre a traseira; corrigida a frase, a segunda, com outro agente e o mesmo pedido, deu nota 8.

Devolução ao Cérebro: a `.claude/skills/modelar-carro-low-poly/SKILL.md` diz que o estilo de brinquedo tem cantos redondos, onde a cabine dele termina atrás e que a coluna de trás mais grossa é só do sedã; o que sobrou foi ao BACKLOG.
