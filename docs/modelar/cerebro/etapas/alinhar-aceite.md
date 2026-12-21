# Alinhar: falta o aceite da pessoa

O `PLANO` está completo. Aqui só se pede o aceite, e o lugar entrega a linha dele no `ALINHAMENTO.md`.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Leia o `PLANO` na receita e diga à pessoa, em texto corrido: o objeto e onde ele termina, a medida que dá a escala, a forma e a técnica de cada parte, o que se toca e o que faria reprovar.
2. Se o estado acima lista escolhas que dependem da pessoa, leve uma por vez, com a sua recomendação.
3. Pergunte se é isso. Se ela corrigir, escreva a correção no `PLANO` e pergunte de novo.
4. Grave a resposta na seção `## Aceite` do `ALINHAMENTO.md` da pasta da peça, com as palavras dela: `- alinhamento: aceito pela pessoa em AAAA-MM-DD, "as palavras dela"`. Se ela delegar, a linha é `- delegação: pela pessoa em AAAA-MM-DD, "as palavras dela"`. Se o arquivo não existe, crie-o com `## Medidas` (uma tabela com a fonte de cada medida), `## Partes` (a lista numerada na ordem de montagem) e `## Aceite`.

O agente despachado não escreve o aceite, mesmo que o pedido diga que a pessoa vai concordar: ele devolve a pergunta a quem conduz.

## As ferramentas daqui

- Conferir o `PLANO` depois de uma correção: `npm run guarda:acervo -- garrafa-de-vidro`
- Saber onde a peça está: `npm run lugar -- garrafa-de-vidro`

## O que se pode gravar

O `ALINHAMENTO.md` e, se a pessoa corrigir, o `PLANO` da receita. A geometria não muda aqui.

## A saída

A linha do aceite gravada, com a data e as palavras da pessoa. Depois dela, `npm run lugar` diz o lugar seguinte.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `alinhar`: quando a pessoa mudar o objeto, as partes ou a escala e o alinhamento precisar ser refeito.
- `opcoes-de-forma`: quando ela quiser ver as formas lado a lado antes de aceitar.
