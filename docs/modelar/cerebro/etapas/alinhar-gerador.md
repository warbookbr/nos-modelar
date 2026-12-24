# Alinhar: peça que um gerador faz

O gerador já traz as partes, os encaixes e a espessura. Aqui se decide só o que muda de um exemplar para o outro. O aceite da pessoa vem no fim, com a imagem.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## O gerador

{{gerador}}

## Como fazer

1. Confira se o gerador faz este objeto: a forma pedida está entre as opções dele. Se não está, não crie nada: pare, diga à pessoa o que falta e recomende um plano que a acrescente, por `npm run lugar -- --trabalho=plano`. Não aproxime com uma forma parecida nem complete à mão.
2. Crie a pasta com `npm run receita:esqueleto -- {{peca}}` e escreva o pedido da pessoa, com as palavras dela, em `referencias/alvo.md`.
3. Ponha na `receita.js` o texto de `procedural/familias/exemplo/receita.js`, com os imports em `../../familias/index.js` e `../../nucleo/composicoes.js`. Troque a família, os textos e os materiais, e escreva na `TABELA` a forma e as medidas pedidas. O resto fica no padrão do gerador. As partes do `PLANO` são as que `npm run familia -- ver {{familia}} --perfil=<forma>` lista.
4. Pergunte só o que o pedido não diz e o gerador não responde sozinho, uma pergunta por vez.
5. Gere, meça e olhe: `npm run lugar -- {{peca}}` traz a ficha com os comandos. Se o gerador recusar, use o valor que a mensagem dá. O contato entre partes do gerador que a medida cobrar se declara em `contatos`, e o grupo que ele deixa solto, em `ilhas`, cada um com o motivo.
6. Passe pelo crítico uma vez: com a medida aprovada, a peça vai à pessoa com a nota e os defeitos à vista, e a correção feita depois dele se mede e se registra sem outro crítico.
7. Mostre a imagem à pessoa e grave a resposta dela. Sem o aceite, a peça não fecha.

Antes do commit da peça nova, rode `npm run mapa`.

Sem a pessoa por perto: escreva cada escolha que é dela em `## Decisões que dependem da pessoa`, no `ALINHAMENTO.md`, com a sua recomendação, e devolva a peça com a imagem. Na parada do passo 1, devolva só o pedido, o que falta e a recomendação.

## O que existe e não veio

- `familia`: por `npm run abrir -- familia`, quando a chamada do gerador for recusada ou as partes não baterem com o `PLANO`.
