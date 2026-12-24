# Criticar: a peça de gerador passa pelo crítico uma vez

A forma vem do gerador, e a receita só escolhe os números. Aqui ela passa pela medida, um crítico que não sabe como foi feita olha as imagens uma vez, e a rodada fica gravada. Se o estado diz que o crítico já julgou a peça, falta só medir a correção.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Meça a receita. Se reprovou, corrija na receita os números da `TABELA`, `contatos` ou `ilhas`, e meça de novo. A chamada do gerador não ganha passo à mão. O que nenhum número resolve é falta do gerador: pare, diga à pessoa o que falta e recomende um plano, por `npm run lugar -- --trabalho=plano`. Se só o texto mudou e a medição diz que o julgamento vale, grave com `--conferir`.
2. Gere o pacote, que diz onde gravou as imagens e o `pedido.md`, a ficha do crítico. Se o pedido descreve errado o que foi combinado, corrija o texto do `PLANO` e gere outro.
3. Despache um `critico-visual` novo com a mensagem abaixo e nada mais, e guarde a resposta como veio num arquivo fora do repositório. Quando o estado diz que ele já julgou, pule este passo.
4. Abra as imagens e confira cada critério de reprovação. O defeito que você vê e o crítico não citou vai para `--atrito`.
5. Escreva noutro arquivo de fora um bloco de código `json` com uma entrada por parte do `PLANO`, `{ "partes": [{ "nome": "<parte>", "confere": true }] }`, com `observacao` na que não confere. Registre a rodada com ele e com a resposta do crítico, se houve.

Depois da rodada a peça vai à pessoa, com a nota e os defeitos à vista. O defeito que um número resolve se corrige em `decidir`, antes de mostrar.

### A mensagem do despacho

> O seu roteiro é `<caminho do pedido.md>`. Leia-o, siga-o e abra só as imagens que ele cita.

O caminho é o que o comando do pacote imprime na linha `PEDIDO`, inteiro.

## As ferramentas daqui

- Medir: `node tools/modelar/rodada-de-modelagem.mjs {{foco}} --acao`
- Gerar o pacote: `npm run vistas:critica -- {{foco}}`
- Registrar: `node tools/modelar/rodada-de-modelagem.mjs {{foco}} --registrar --modelador <arquivo> --critico <arquivo> --atrito="<defeito>"`. Sem crítico novo, sai o `--critico`.
- Gravar que só o texto mudou: `node tools/modelar/rodada-de-modelagem.mjs {{foco}} --conferir`

## O que se pode gravar

A rodada, a correção dos números da receita e o texto errado do `PLANO`. O `PLANO` não muda para caber no que saiu, e o veredito não se edita.

## A saída

A rodada gravada com a medida aprovada. O lugar seguinte é `decidir`. Vale a última linha do registro, que diz o lugar, e não a ação que ele imprime antes.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `pacote-e-referencia`: quando o pedido da pessoa veio com foto ou prancha, antes de gerar o pacote.
- `registro-da-rodada`: quando o registro recusar o que você escreveu.
