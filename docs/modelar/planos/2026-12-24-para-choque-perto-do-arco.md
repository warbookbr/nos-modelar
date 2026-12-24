# A ponta do para-choque longe do arco da roda

**Estado:** concluído

**Núcleo:** não

**Território:** `procedural/familias/carro-lowpoly/`, `docs/modelar/banco-de-provas/para-choque-perto-do-arco-2026-12-24/`

**Responsável:** a IA da sessão conduz; a pessoa aprovou o conserto: "sim, pode fazer isso" (por: brigsd, 2026-12-24), sobre encurtar a ponta do para-choque de trás quando ela ficar perto demais do arco da roda.

**Repositório e base:** este repositório, no commit do fechamento do plano da peça de gerador, de 2026-12-24.

## Problema observado

No hatch de 3.600 por 1.620 por 1.450 mm da prova de 2026-12-24, a ponta do para-choque de trás fica a uns 20 mm do arco da roda, contra uns 100 mm na frente, e sobra uma tira de lataria. O crítico apontou, a pessoa viu a imagem e nada no gerador acusa.

## Resultado

A ponta do para-choque de trás guarda uma folga mínima até o arco: quando o comprimento de hoje a fura, ela encurta até a folga.

## Filtro Agent-First

Uma folga mínima na conta da ponta: **CONSTRUIR O MÍNIMO**, dentro da família, sem parâmetro novo.

## Incluído

- a folga mínima, medida na malha, e o encurtamento da ponta;
- a mesma guarda na ponta da frente, se algum pedido aceito a furar;
- o teste, com defeito plantado.

## Excluído

- a inclinação da traseira do hatch, que a pessoa aprovou;
- qualquer outra forma do para-choque e do arco.

## Gate de saída

1. em todos os perfis, nos extremos aceitos e no hatch da prova, a folga entre a ponta e o arco nunca abaixo do mínimo, medida na malha;
2. perfil cuja ponta já guarda a folga com 0 mudança de geometria;
3. malha fechada, sem aba, sem canto oblíquo e sem face fina nova;
4. antes e depois dos perfis aprovados que mudarem aceito pela pessoa.

## Fatias

1. A folga no gerador, o teste e as imagens.
2. O aceite da pessoa e o fechamento.

## Riscos e parada

A ponta curta demais pode deixar de dobrar o canto. Se a folga pedir ponta menor do que a lanterna, para e leva à pessoa.

## Fechamento

Concluído em 2026-12-24. A ponta do para-choque guarda do arco uma tira de ao menos 0,145 do raio do pneu, atrás e na frente, medida na malha nos 7 perfis, no hatch da prova e nos 292 extremos aceitos, com 0 abaixo. Mudaram o hatch (28,4 para 44,9 mm) e o compacto (20 para 42,1), com o aceite da pessoa; os outros 5 perfis e o carro de base saíram idênticos. Em 6 extremos das faixas a ponta fica menor que a lanterna, também aceito por ela.

Devolução ao Cérebro: `docs/modelar/contratos/CONTRATO-DA-FAMILIA.md`, `docs/modelar/banco-de-provas/para-choque-perto-do-arco-2026-12-24/TENTATIVAS.md`.
