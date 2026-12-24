# Decidir: a pessoa vê a peça de gerador e responde

Este é o único aceite da peça, e sem ele ela não fecha. Você mostra a imagem, diz o que recomenda, faz uma pergunta e grava a resposta.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Antes de mostrar, corrija só o número da `TABELA` que contraria o pedido da pessoa: a peça passa por `criticar` só para medir e volta para cá, sem outro crítico. O defeito nas proporções do perfil ou na forma do gerador fica como está e vai à pessoa, com a recomendação de tratá-lo no gerador.
2. Monte a folha e abra-a. Sem rodada gravada, as vistas saem de `npm run bancada`.
3. Mande à pessoa a imagem e um texto curto, sem termo interno: o que a peça é, a nota, cada defeito que ficou, a escolha que era dela e você fez, e o que recomenda. Se a receita mudou depois do crítico, diga que a nota é da versão anterior. Termine perguntando se a forma está aceita ou o que muda. A peça pausada espera ela retomar.
4. Grave a resposta com o comando pronto, nas palavras dela e com a data do dia. Se não ficou claro se ela aceita, muda ou pausa, pergunte antes.

### O efeito

- `aceita`: a forma vale como está, com os defeitos que você mostrou.
- `muda`: a peça volta a `modelar-parte` com as palavras dela, e a versão que ela pediu passa outra vez pelo crítico, a única exceção à passagem única. Com `--partes=a,b`, só nessas partes.
- `pausa`: a peça para até ela retomar.

Se ela pede uma forma que o gerador não faz, diga o que falta, recomende um plano que a acrescente, por `npm run lugar -- --trabalho=plano`, e pergunte se a peça espera por ele.

Sem a pessoa por perto, não grave decisão: devolva a peça com a imagem, os defeitos e a sua recomendação.

## As ferramentas daqui

- A folha: `npm run folha:decisao -- {{foco}}`
- Gravar a resposta, trocando só o texto entre aspas e o efeito:

```bash
{{comando-da-decisao}}
```

## O que se pode gravar

A decisão, só pelo comando e com as palavras dela, e a correção do passo 1. Silêncio, elogio solto e decisão de um agente não são resposta. A decisão que ela muda depois se grava com `--substituir`.

Se em vez de responder ela mandar um `ajuste-*.json` da bancada, guarde-o com `npm run absorver -- <arquivo> --receita={{foco}} --guardar`, e a peça passa a `absorver-ajuste`.

## A saída

A decisão gravada. A última linha do comando diz o lugar seguinte.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `opcoes-de-forma`: quando ela hesita entre duas formas do gerador, para mostrar as opções lado a lado.
