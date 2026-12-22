# Exportar: o arquivo que a pessoa pediu

A forma está aceita e o `PLANO` declara um `destino`: o formato e o caminho do arquivo que a pessoa quer. Aqui se gera esse arquivo, e só ele.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Rode o comando. Ele escolhe o exportador pelo destino, gera o arquivo no caminho declarado, confere e grava o registro.
2. Leia a linha `conferido`. O número de corpos, de partes, de peças ou de juntas tem de ser o que a peça tem: um corpo a mais costuma ser pedaço solto, e uma junta a menos falta em `articulacoes.json`. Corrigir a receita leva a peça de volta a `criticar`.
3. Entregue o arquivo à pessoa e diga o formato, a unidade e o que ele não leva. Se ela o abriu no programa dela e algo veio errado, o que ela diz é pedido de mudança.

Quando o comando recusa:

- Órfão, face degenerada ou malha aberta: o defeito é da receita, e a mensagem traz o passo ou a parte. Não contorne afrouxando a tolerância.
- A peça sozinha sairia de outro tamanho: a montagem dá a ela uma medida que a `TABELA` não tem. A mensagem diz o valor a escrever.
- Falta o `ponte.json`, na ficha para simulação: ele se escreve com a pessoa.

## As ferramentas daqui

- Gerar, conferir e registrar: `npm run exportar:destino -- {{peca}}`

## O que se pode gravar

O arquivo, em `exportacoes/`, que o git ignora, e o `exportacao.json` ao lado da receita, que o comando escreve e entra no commit. Mudar o `destino` muda o combinado: pergunte à pessoa antes. O `PLANO` mora na receita, e a mudança dele leva a peça a `criticar`, que só a confere, sem rodada nova.

## A saída

O `exportacao.json` das fontes de hoje. A última linha do comando diz o lugar seguinte. Quando a receita muda depois, a peça volta aqui ao fim, e o arquivo se gera de novo.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `exportacao`: quando a pessoa quer também um arquivo que o `PLANO` não declara, ou uma opção do exportador, como textura, orçamento de triângulos ou origem no chão.
