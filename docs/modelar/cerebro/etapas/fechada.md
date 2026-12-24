# Fechada: não há próximo passo

A peça está pronta e nada falta gravar. Não modele, não refaça rodada e não procure defeito para corrigir: diga à pessoa que está pronta e espere o que ela quer.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

O que a pessoa disser abre uma destas portas:

- Pede que você confira ou audite: siga `npm run abrir -- auditar-peca`, ou `npm run abrir -- auditar-montagem` quando a pasta tem `montagem.json`. Você olha, mede e relata; o que achar só vira mudança se ela pedir.
- Pede mudança na forma: grave o pedido com as palavras dela, e a peça volta a `modelar-parte`. `--partes=a,b` diz em quais partes.
- Ajusta à mão na bancada e manda o `ajuste-*.json`: guarde-o com `npm run absorver -- <arquivo> --receita=<peça> --guardar`, e a peça passa a `absorver-ajuste`.
- Quer um objeto novo: `npm run lugar -- <nome-novo> --nova`.
- Quer o arquivo da peça uma vez: `npm run abrir -- exportacao`. Nada muda no lugar. Para sair sempre, declare `destino` no `PLANO`, como em `npm run abrir -- alinhar`: a peça passa por `criticar`, só para conferir, e vai a `exportar`.

## As ferramentas daqui

- Refazer os índices, antes do commit de peça nova: `npm run mapa`
- Refazer o dossiê do objeto, que o envio cobra da peça que mudou: `npm run dossie -- {{peca}}`
- Refazer o arquivo do `destino`, que o git não guarda: `npm run exportar:destino -- {{peca}}`

Gravar o pedido de mudança:

{{mudar}}

## O que se pode gravar

Só o pedido dela. Sem pedido, nada.

## A saída

O pedido gravado. `npm run lugar -- {{peca}}` diz o lugar seguinte.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `auditar-peca`: quando a pessoa pede para conferir a peça pronta.
- `auditar-montagem`: quando o que se confere é o conjunto montado.
- `exportacao`: os formatos e os comandos do arquivo avulso.
