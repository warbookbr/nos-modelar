# O gerador de carro low poly faz SUV

**Estado:** concluído

**Núcleo:** não

**Território:** `procedural/familias/carro-lowpoly/`, `.claude/skills/modelar-carro-low-poly/`, `docs/modelar/banco-de-provas/suv-lowpoly-2026-12-25/`

**Responsável:** a IA da sessão conduz; a pessoa aprovou: "sim, pode abrir o plano do SUV" (por: brigsd, 2026-12-25).

**Repositório e base:** este repositório, no commit 3abcb9600, de 2026-12-24.

## Problema observado

A família `carro-lowpoly` faz três volumes, hatch, perua e picape. O pedido de SUV para, porque falta a forma: o corpo alto sobre a roda grande, com a soleira longe do chão, e a janela fixa atrás da porta de trás, que nem o hatch nem a perua têm.

## Resultado

`perfilDaTraseira` ganha a forma `suv`, com um perfil para cada desenho que a pessoa escolher, no mesmo estilo dos outros carros.

## Filtro Agent-First

Uma forma a mais na família que já existe: **CONSTRUIR O MÍNIMO**. O teto longo vem da perua, e a porta de trás que contorna o arco, da picape dupla. O que é novo é a janela fixa atrás de uma porta de trás e as proporções altas.

## Incluído

- a escolha da pessoa sobre a lateral, em desenho;
- a forma, os perfis escolhidos, as recusas próprias e o teste;
- a skill do carro, que passa a cobrir o SUV.

## Excluído

- estepe na traseira, bagageiro, estribo, plástico de proteção e tração;
- van e conversível;
- mudança no núcleo e nos perfis aprovados.

## Gate de saída

1. a forma aprovada pela pessoa, em `aprovacao.json`;
2. malha fechada, até 2.000 triângulos, 0 face fina, sem aba nem canto oblíquo, e defeito plantado para cada conferência;
3. os 10 perfis anteriores e o carro de base com 0 mudança de geometria;
4. `familias:check` verde, 0 extremo sem perfil, e a ficha curta do gerador em até 4.000 bytes;
5. um SUV de outro tamanho feito por 1 agente novo só com a ficha e a skill, com as medidas a até 5 mm.

## Fatias

1. O desenho de lado e a escolha da pessoa.
2. A forma no gerador, com os perfis escolhidos, e o aceite da pessoa.
3. A skill, a prova com o agente novo e o fechamento.

## Riscos e parada

A ficha curta está a menos de 200 bytes do teto, e cada perfil novo a aumenta: ela precisa encolher sem perder o que a prova da picape usou. Se a forma pedir operação que o núcleo não tem, o plano para e leva o caso à pessoa.

## Fechamento

Concluído em 2026-12-25. Os cinco itens do gate:

1. a pessoa aceitou as três formas e o máximo de `comprimentoDoTeto` em 0,58: "sim, aceito os três SUVs e o novo limite do teto" (por: brigsd, 2026-12-25);
2. a malha fecha com 1.808, 1.828 e 1.588 triângulos, 0 face fina e 0 canto oblíquo no padrão, e cada correção da pessoa tem conferência com defeito plantado, nos extremos das faixas; a aba não tem teste próprio, e a sobra da traseira se mede pela posição do pé do vidro;
3. os 10 perfis anteriores e o carro de base têm a mesma malha;
4. `familias:check` verde, 0 extremo sem perfil, e a ficha curta dentro de 4.000 bytes;
5. um agente novo fez um SUV de 4.350 mm com as medidas exatas e nota 8.

Devolução ao Cérebro: a skill do carro, `.claude/skills/modelar-carro-low-poly/SKILL.md`, cobre o SUV; as formas e as recusas estão em `procedural/familias/carro-lowpoly/`; as provas, em `docs/modelar/banco-de-provas/suv-lowpoly-2026-12-25/TENTATIVAS.md`.
