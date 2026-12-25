# O gerador de carro low poly faz van

**Estado:** concluído

**Núcleo:** não

**Território:** `procedural/familias/carro-lowpoly/`, `.claude/skills/modelar-carro-low-poly/`, `docs/modelar/banco-de-provas/van-lowpoly-2026-12-25/`

**Responsável:** a IA da sessão conduz; a pessoa aprovou: "sim, pode abrir o plano da van" (por: brigsd, 2026-12-25).

**Repositório e base:** este repositório, no commit 5abfc9a1b, de 2026-12-25.

## Problema observado

A família `carro-lowpoly` faz três volumes, hatch, perua, picape e SUV. O pedido de van para, porque falta a forma: o capô curto, com a base do para-brisa antes do eixo dianteiro, e a porta da frente em cima da roda. Nas formas de hoje a porta da frente começa atrás do arco dianteiro, e o gerador recusa o contrário.

## Resultado

`perfilDaTraseira` ganha a forma `van`, com um perfil para cada desenho que a pessoa escolher, no mesmo estilo dos outros carros.

## Filtro Agent-First

Uma forma a mais na família que já existe: **CONSTRUIR O MÍNIMO**. A janela fixa, a coluna fina e a traseira sem sobra vêm do SUV. O que é novo é a porta da frente que contorna o arco dianteiro, o capô curto e o lado fechado do furgão.

## Incluído

- a escolha da pessoa sobre a lateral, em desenho;
- a forma, os perfis escolhidos, as recusas próprias e o teste;
- a skill do carro, que passa a cobrir a van.

## Excluído

- trilho e movimento da porta de correr, portas traseiras que abrem, teto alto separado e bagageiro;
- conversível;
- mudança no núcleo e nos perfis aprovados.

## Gate de saída

1. a forma aprovada pela pessoa, em `aprovacao.json`;
2. malha fechada, até 2.000 triângulos, 0 face fina, sem aba nem canto oblíquo, e defeito plantado para cada conferência;
3. os 13 perfis anteriores e o carro de base com 0 mudança de geometria;
4. `familias:check` verde, 0 extremo sem perfil, e a ficha curta do gerador em até 4.000 bytes;
5. uma van de outro tamanho feita por 1 agente novo só com a ficha e a skill, com as medidas a até 5 mm.

## Fatias

1. O desenho de lado e a escolha da pessoa.
2. A forma no gerador, com os perfis escolhidos, e o aceite da pessoa.
3. A skill, a prova com o agente novo e o fechamento.

## Riscos e parada

A ficha curta e a skill estão perto do teto, e as duas precisam encolher para receber a van. Se a forma pedir operação que o núcleo não tem, o plano para e leva o caso à pessoa.

## Fechamento

Concluído em 2026-12-25. Os cinco itens do gate:

1. a pessoa aceitou as três formas e as duas faixas: "sim, aceito as três vans e os dois limites novos" (por: brigsd, 2026-12-25);
2. a malha fecha com 1.916, 1.736 e 1.848 triângulos, 0 face fina, sem aba nem canto oblíquo no padrão, e cada conferência tem defeito plantado;
3. os 13 perfis anteriores e o carro de base têm a mesma malha;
4. `familias:check` verde, 0 extremo sem perfil, e a ficha curta com 3.981 bytes;
5. um agente novo fez uma van de 4.600 mm com as medidas exatas e nota 8; nesse tamanho sobram 4 faces finas, que foram para o backlog.

Devolução ao Cérebro: a skill do carro, `.claude/skills/modelar-carro-low-poly/SKILL.md`, cobre a van; as formas e as recusas estão em `procedural/familias/carro-lowpoly/`; as provas, em `docs/modelar/banco-de-provas/van-lowpoly-2026-12-25/TENTATIVAS.md`.
