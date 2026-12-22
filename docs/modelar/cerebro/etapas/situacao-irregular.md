# Situação irregular: os arquivos da peça se contradizem

Um arquivo da pasta desmente outro, e nenhuma etapa vale até isso se resolver. Conserte só o que está dito aqui, sem modelar nem gravar rodada.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

### Passo: rodada sem o aceite do alinhamento

Depende da pessoa. Leia para ela o `PLANO` e o `ALINHAMENTO.md` e pergunte: "É isto que combinamos para a peça?". Com o sim, grave as palavras dela; o comando diz antes se falta escrever algo. Com o não, corrija os dois e pergunte de novo. Não apague as rodadas.

- `npm run alinhamento -- {{peca}} --aceite "<quem>, <AAAA-MM-DD>: <palavras>"`

### Passo: declaração mal escrita

O estado diz o campo errado e o que se espera. O erro de escrita se corrige no arquivo. Quem declarou e as palavras são da pessoa: se faltam, pergunte "A peça segue sem passar pelo crítico, e por quê?". Se ela não quer isso, apague o arquivo.

### Passo: destino de objeto sem montagem

Pergunte à pessoa se o arquivo é só desta peça. Se for, tire `oQue: 'objeto'` do `destino`, no `PLANO`. Se o objeto tem outras peças, faltam elas: siga `npm run abrir -- varias-pecas`.

### Passo: arquivo que não se lê

O texto não é JSON, por vírgula, aspa ou marca de conflito do git. O `conferencia.json`, o `montagem.conferencia.json` e o `exportacao.json` se apagam; um comando refaz. Nos outros, compare com `git log -p -- <arquivo>` e refaça só o trecho quebrado. Se há dois lados de um conflito, ou se o arquivo nunca foi versionado, pergunte à pessoa qual vale. Não reescreva decisão dela de memória.

## O que se pode gravar

O arquivo citado no estado, e só ele.

## A saída

`npm run lugar -- {{peca}}` deixa de dizer `situacao-irregular`. Se disser outra vez, é outro fato.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `mapa`: as regras que leem a pasta, quando o conserto não muda o lugar.
