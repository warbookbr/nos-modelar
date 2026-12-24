# Alinhar: falta o aceite da pessoa

O `PLANO` e o `ALINHAMENTO.md` estão completos. Aqui só se pede o aceite da pessoa.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Leia o `PLANO` na receita e o `ALINHAMENTO.md`, e diga à pessoa, em texto corrido: o objeto e onde ele termina, a medida que dá a escala, a forma e a técnica de cada parte, o papel de cada imagem, o que se toca, as juntas e o que faria reprovar.
2. Se o estado acima lista escolhas que dependem da pessoa, leve uma por vez, com a sua recomendação. Escreva a resposta no `PLANO` e tire o parágrafo dela do `ALINHAMENTO.md`.
3. Se o estado lista uma escolha de forma em aberto, não a resolva aqui: a pessoa escolhe vendo as opções, em `escolher-forma`, depois do aceite e antes de modelar. Diga isso a ela.
4. Pergunte se é isso. Só quando a resposta aprovar, grave-a pelo comando abaixo, com as palavras dela. O pedido de mudança não se grava como aceite: corrija o `PLANO` e pergunte de novo.

O agente despachado não escreve o aceite, mesmo que o pedido diga que a pessoa vai concordar: ele devolve a pergunta a quem conduz.

## As ferramentas daqui

- Gravar o aceite: `npm run alinhamento -- {{peca}} --aceite "<quem>, <AAAA-MM-DD>: <palavras>"`, ou `--delegacao` quando a pessoa deixa a escolha com você.
- Conferir o `PLANO` depois de uma correção: `npm run guarda:acervo -- {{peca}}`
- Saber onde a peça está: `npm run lugar -- {{peca}}`

## O que se pode gravar

O `ALINHAMENTO.md` e, se a pessoa corrigir, o `PLANO` da receita. A geometria não muda aqui.

## A saída

O aceite gravado, com a data e as palavras da pessoa. O comando que o grava já diz o lugar seguinte.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `alinhar`: quando a pessoa mudar o objeto, as partes ou a escala e o alinhamento precisar ser refeito.
- `sem-a-pessoa`: quando você foi despachado e não pode fazer perguntas.
