# O gerador de carro low poly faz picape

**Estado:** concluído

**Núcleo:** não

**Território:** `procedural/familias/carro-lowpoly/`, `.claude/skills/modelar-carro-low-poly/`, `docs/modelar/banco-de-provas/picape-lowpoly-2026-12-24/`

**Responsável:** a IA da sessão conduz; a pessoa aprovou: "sim, pode abrir o plano da picape" (por: brigsd, 2026-12-24).

**Repositório e base:** este repositório, no commit do fechamento do plano do para-choque, de 2026-12-24.

## Problema observado

A família `carro-lowpoly` faz três volumes, hatch e perua. Pedida uma picape em 2026-12-24, o agente parou, como a ficha manda, porque falta a forma: a cabine que acaba no meio do carro e a caçamba aberta, com piso, laterais e tampa.

## Resultado

`perfilDaTraseira` ganha a forma `picape`, com a cabine simples, a estendida e a dupla, cada uma com um perfil aprovado pela pessoa, no mesmo estilo dos outros carros. A roda da família ganha profundidade, se a pessoa escolher uma das opções desenhadas.

## Filtro Agent-First

Uma forma a mais na família que já existe: **CONSTRUIR O MÍNIMO**. As três cabines, que a pessoa aprovou em desenho, saem de uma forma só, que muda onde a cabine acaba, as portas e as janelas.

## Incluído

- a escolha da pessoa sobre a lateral, em desenho, e depois sobre a caçamba vista de trás;
- a forma, o perfil, as recusas próprias e o teste;
- a roda nova na família inteira, conforme a escolha da pessoa;
- a skill do carro, que passa a cobrir as picapes.

## Excluído

- tampa que abre, carga, capota e mecanismo;
- SUV, van e conversível;
- mudança no núcleo, e nos perfis aprovados além da roda.

## Gate de saída

1. a forma aprovada pela pessoa, em `aprovacao.json`;
2. malha fechada, até 2.000 triângulos, sem aba nem canto oblíquo, com a caçamba aberta por cima e com piso, e defeito plantado para cada conferência;
3. os 7 perfis anteriores e o carro de base com 0 mudança de geometria fora da roda, e a roda nova aceita pela pessoa em antes e depois;
4. `familias:check` verde e 0 extremo sem perfil;
5. uma picape de outro tamanho feita por 1 agente novo só com a ficha e a skill, com as medidas a até 5 mm.

## Fatias

1. O desenho de lado e a escolha da pessoa.
2. A cabine simples no gerador e o aceite dela.
3. A roda nova e o aceite dela.
4. A estendida e a dupla, com o aceite de cada uma.
5. A skill, a prova com o agente novo e o fechamento.

## Riscos e parada

A caçamba é um vazio aberto, e a família só fez até aqui corpo fechado com rebaixo. Se pedir operação que o núcleo não tem, o plano para e leva o caso à pessoa.

## Fechamento

Concluído em 2026-12-24. O gerador faz picape de cabine simples, estendida e dupla, com 1.692, 1.748 e 1.892 triângulos, e a família inteira tem a roda nova. A pessoa aceitou as três formas, a roda e o limite de 2.000 triângulos no carro de base: "sim, aceito as três picapes, a roda nova e o limite" (por: brigsd, 2026-12-24). Fora da roda, os sete perfis de antes têm 0 mudança; `familias:check` verde e 0 extremo sem perfil. Um agente novo fez uma dupla de 5.250 mm com 0 mm de erro, e o crítico deu 8. O que ficou aberto está no backlog.

Devolução ao Cérebro: `.claude/skills/modelar-carro-low-poly/SKILL.md`, `procedural/familias/carro-lowpoly/familia.json`
