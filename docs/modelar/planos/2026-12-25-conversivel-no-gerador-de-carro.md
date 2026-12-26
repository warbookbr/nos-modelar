# O gerador de carro low poly faz conversível

**Estado:** concluído

**Núcleo:** não

**Território:** `procedural/familias/carro-lowpoly/`, `.claude/skills/modelar-carro-low-poly/`, `docs/modelar/banco-de-provas/conversivel-lowpoly-2026-12-25/`

**Responsável:** a IA da sessão conduz; a pessoa aprovou: "sim, pode abrir o plano do conversível" (por: brigsd, 2026-12-25).

**Repositório e base:** este repositório, no commit 007dfde63, de 2026-12-25.

## Problema observado

A família `carro-lowpoly` faz três volumes, hatch, perua, picape, SUV e van, todos com cabine fechada e vidros opacos. O pedido de conversível para, porque falta a forma: sem teto, o para-brisa fica em pé sozinho e o interior aparece.

## Resultado

`perfilDaTraseira` ganha a forma `conversivel`, com um perfil para cada desenho que a pessoa escolher, no mesmo estilo dos outros carros.

## Filtro Agent-First

Uma forma a mais na família que já existe: **CONSTRUIR O MÍNIMO**. A lataria abaixo da cintura vem do três volumes, e o vão da cabine parte do recorte que a picape já usa na caçamba. O que é novo é a moldura do para-brisa, os bancos, o painel com volante, a barra e a capota recolhida.

## Incluído

- a escolha da pessoa sobre a forma, em desenho de lado e de cima;
- a forma, os perfis escolhidos, as recusas próprias e o teste;
- um interior que se lê de perto, como a pessoa pediu ("só precisa melhorar o volante, painel, marcha etc"): volante com aro, raios, miolo e coluna; painel com volume, quadro de instrumentos diante do motorista e saídas de ar; console central com alavanca de marcha e freio de mão; bancos com assento, encosto e apoio de cabeça; forro das portas e piso;
- a skill do carro, que passa a cobrir o conversível.

## Excluído

- capota levantada ou que se move, portas que abrem e vidros laterais;
- ponteiros e números dos instrumentos, pedais, cintos e espelhos;
- vidro transparente, salvo se a pessoa o pedir;
- mudança no núcleo e nos perfis aprovados.

## Gate de saída

1. a forma aprovada pela pessoa, em `aprovacao.json`;
2. malha fechada, até 2.700 triângulos ("sim, aceito os três conversíveis e o limite de 2.700", por: brigsd, 2026-12-26), 0 face fina, sem aba nem canto oblíquo, nenhuma parte do interior solta ou atravessando a lataria, e defeito plantado para cada conferência;
3. os 16 perfis anteriores e o carro de base com 0 mudança de geometria;
4. `familias:check` verde, 0 extremo sem perfil, e a ficha curta do gerador em até 4.000 bytes;
5. um conversível de outro tamanho feito por 1 agente novo só com a ficha e a skill, com as medidas a até 5 mm.

## Fatias

1. O desenho de lado e de cima e a escolha da pessoa.
2. A forma no gerador, com os perfis escolhidos, e o aceite da pessoa.
3. A skill, a prova com o agente novo e o fechamento.

## Riscos e parada

A ficha curta tem 19 bytes de sobra e a skill está no teto, e as duas precisam encolher para receber o conversível. O interior gasta triângulos que a cabine fechada não gastava. Se o limite de 2.000 não couber, ou se a forma pedir operação que o núcleo não tem, o plano para e leva o caso à pessoa.

## Fechamento

Concluído em 2026-12-26. Os cinco itens do gate:

1. a pessoa aceitou as três formas e o limite: "sim, aceito os três conversíveis e o limite de 2.700" (por: brigsd, 2026-12-26);
2. a malha fecha com 2.524, 2.352 e 2.584 triângulos, 0 face fina, sem aba nem canto oblíquo no padrão, com o interior apoiado e sem atravessar a lataria, e cada conferência tem defeito plantado;
3. os 16 perfis anteriores e o carro de base têm a mesma malha;
4. `familias:check` verde, 0 extremo sem perfil, e a ficha curta com 3.994 bytes;
5. um agente novo fez um conversível de 4.650 mm com as medidas exatas e nota 8; nesse tamanho sobram 2 faces finas, caso que já está no backlog.

Devolução ao Cérebro: a skill do carro, `.claude/skills/modelar-carro-low-poly/SKILL.md`, cobre o conversível; as formas e as recusas estão em `procedural/familias/carro-lowpoly/`; a mensagem do furo não declarado, em `tools/modelar/descrever-peca.mjs`; as provas, em `docs/modelar/banco-de-provas/conversivel-lowpoly-2026-12-25/TENTATIVAS.md`.
