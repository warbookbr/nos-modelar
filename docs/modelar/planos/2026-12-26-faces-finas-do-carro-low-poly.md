# O carro low poly sai sem face fina em qualquer tamanho

**Estado:** concluído

**Núcleo:** não

**Território:** `procedural/familias/carro-lowpoly/`, `docs/modelar/banco-de-provas/faces-finas-do-carro-2026-12-26/`

**Responsável:** a IA da sessão conduz; a pessoa aprovou: "sim, pode abrir o plano dos triângulos finos" (por: brigsd, 2026-12-26).

**Repositório e base:** este repositório, no commit a33b152a4, de 2026-12-26.

## Problema observado

Face fina é o triângulo cuja área dividida pelo quadrado do lado maior fica abaixo de 3e-3 (`LIMITE_DE_FACE_FINA`). Medido em 2026-12-26, no commit a33b152a4, com 60 pedidos sorteados por perfil, a até 7% das medidas dele: dos 1.011 carros construídos, 612 têm alguma na carroceria, até 10 por carro. A tabela por perfil está no [banco de provas](../banco-de-provas/faces-finas-do-carro-2026-12-26/TENTATIVAS.md). No tamanho do perfil, 15 dos 19 saem com 0, porque as medidas deles foram acertadas uma a uma, e quatro têm: `base` 2, `grande` 6, `hatch` 4 e `baixo` 1. Triângulo assim dá sombreado errado e atrapalha quem recebe a malha.

## Resultado

O gerador entrega a carroceria sem face fina em qualquer tamanho que aceita, sem mudar a forma e sem que a pessoa ajuste medida.

## Filtro Agent-First

Quem pede o carro não tem como acertar a face fina, que vem de cantos a poucos milímetros um do outro dentro do gerador: **REFATORAR** o acabamento da malha da família, sem parâmetro novo.

## Incluído

- o diagnóstico: de que encontro vem cada face fina, contado por causa;
- a correção geral na família, na causa ou no acabamento da malha, e o teste com pedidos sorteados e defeito plantado;
- a medida de quanto a superfície andou.

## Excluído

- mudança no núcleo, na forma, nas faixas ou nas medidas dos perfis;
- parâmetro ou escolha nova;
- faces finas de outras famílias.

## Gate de saída

1. nos mesmos 1.140 pedidos sorteados, no máximo 10 carros com alguma face fina, e nenhum pedido passa a ser recusado;
2. em cada carro corrigido, nenhum ponto da superfície anda mais de 3 mm, as três medidas ficam exatas, a malha fecha e o número de triângulos não sobe;
3. os 15 perfis sem face fina com 0 mudança de geometria; os quatro que têm só mudam com o aceite da pessoa, diante do antes e depois;
4. defeito plantado para cada conferência, e `familias:check` verde;
5. a van de 4.600 por 1.850 por 1.950 mm e o conversível de 4.650 por 1.800 por 1.400 mm com 0 face fina.

## Fatias

1. O diagnóstico por causa e a correção, com o teste.
2. O antes e depois dos perfis que mudam, o aceite da pessoa e o fechamento.

## Riscos e parada

Juntar cantos pode torcer uma face plana ou abrir uma fresta desenhada. Se a correção pedir mais de 3 mm de movimento, operação que o núcleo não tem ou mudança num dos 15 perfis, o plano para e leva o caso à pessoa.

## Fechamento

Concluído em 2026-12-26. Os cinco itens do gate:

1. nos mesmos 1.140 pedidos, 6 carros com face fina, 2 em cada um (4 picapes de cabine dupla e 2 conversíveis), contra 612; as recusas seguem em 129;
2. a superfície anda no máximo 2,06 mm, as três medidas ficam exatas, a malha fecha e nenhum carro ganha triângulo;
3. os 15 perfis sem face fina têm a mesma malha, e a pessoa aceitou os quatro que mudaram, diante do antes e depois: "sim, aceito os quatro e pode enviar" (por: brigsd, 2026-12-26);
4. `faces-finas.test.mjs` traz o defeito plantado de cada conferência, e `familias:check` está verde;
5. a van e o conversível do item saem com 0.

Devolução ao Cérebro: o acerto do desenho e da malha está em `procedural/familias/carro-lowpoly/solido.js`; a conferência com pedidos sorteados, em `procedural/familias/carro-lowpoly/faces-finas.test.mjs`; as causas e as tentativas, em `docs/modelar/banco-de-provas/faces-finas-do-carro-2026-12-26/TENTATIVAS.md`; os dois atritos de ferramenta, em `docs/modelar/planos/BACKLOG.md`.
