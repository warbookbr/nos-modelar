# Fora do mapa: o trabalho não é modelagem de peça

O mapa só cobre peça e objeto de `procedural/pecas/`. Mudar ferramenta, núcleo, documento ou plano se faz por outro caminho, e nada aqui o impede.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

Ache o que foi pedido e rode só o comando dele:

- Uma peça que já existe: `npm run lugar -- <peça>`
- Uma peça nova: `npm run lugar -- <nome> --nova`
- Pessoa ou zumbi: `npm run abrir -- corpo-com-ossos`. Robô, esqueleto e bicho ainda não têm gerador
- Olhar e auditar, sem mudar, uma peça pronta: `npm run abrir -- auditar-peca`; um conjunto montado: `npm run abrir -- auditar-montagem`
- Mudar código, ferramenta ou núcleo pelo plano ativo: `npm run lugar -- --trabalho=plano`
- Corrigir um defeito que contradiz o que está escrito: `npm run lugar -- --trabalho=defeito`
- Escrever, mover ou cortar documento: `npm run lugar -- --trabalho=documentar`
- Saber o que já se tentou antes de propor: `npm run lugar -- --trabalho=pesquisar`

Se o defeito da ferramenta apareceu no meio de uma peça, grave antes onde ela parou: o lugar dela não se perde. A correção vai para a ferramenta, e não para a receita.

Quando o pedido serve a dois itens, ou é obra nova sem plano ativo, pergunte à pessoa: "Isto é para uma peça, e qual, ou é para a ferramenta?". Sem plano ativo, a obra nova começa por um plano que ela aprova.

## O que se pode gravar

Nada aqui. A ficha pedida diz o que se grava nela.

## A saída

A ficha do trabalho escolhido. Para voltar à peça, `npm run lugar -- <peça>`.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `mapa`: as etapas de uma peça e as regras que dizem em qual ela está.
- `documentos-de-uso`: quando a dúvida é de contrato ou de ferramenta da bancada e nenhuma ficha a responde.
