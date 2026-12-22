# Escrever, mover ou cortar documento

Vale para o documento que não faz parte de uma fatia de plano. Cada fato mora num lugar só, e o texto novo substitui o velho em vez de se somar a ele.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Procure antes onde o assunto já mora, com `git grep -il "<termo>" -- docs .claude`. Corrija esse texto; documento novo só nasce quando nenhum serve.
2. Escolha a pasta pelo papel: `docs/modelar/usar/` ensina a fazer, `docs/modelar/contratos/` fixa formato e regra, `docs/modelar/decisoes/registros/` guarda a decisão em vigor, `docs/modelar/pesquisas/` guarda análise com data, e `docs/modelar/planos/` só tem plano. O que uma etapa ou uma técnica manda fazer vai na ficha dela, em `docs/modelar/cerebro/`. O documento novo precisa de quem o cite, a partir do `docs/modelar/INDEX.md`, e o de `usar/`, de uma skill.
3. Escreva em parágrafos literais, em pt-BR, com o que muda o que se faz. Fato que um comando imprime não se copia para o texto: cite o comando.
4. O registro de decisão aceito não se edita: o novo o substitui e o nomeia.
5. Ao tirar um documento, ache quem o cita e acerte cada citação no mesmo envio. Ele ganha uma linha em `docs/modelar/decisoes/HISTORICO-RETIRADO.md`, com o commit em que o texto inteiro está.
6. Arquivo gerado não se edita à mão: refaça-o pelo comando que o próprio arquivo nomeia. Link para título usa o título como ele está escrito.

## As ferramentas daqui

- Refazer o mapa e os índices: `npm run mapa`
- Conferir links: `npm run docs:links:check`
- Conferir a pasta, o nome e o sumário: `npm run docs:estrutura:check`
- Conferir o que uma citação promete: `npm run docs:citacoes:check`
- Conferir tudo antes do envio, só quem conduz: `npm run gates`

## O que se pode gravar

O documento, as citações dele e os índices que o comando refaz. A regra do `CLAUDE.md` e a ficha do Cérebro são da pessoa: mostre a ela a mudança de sentido antes.

## A saída

As três conferências passando e nenhuma citação solta.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `contrato-de-plano`: quando o documento é um plano.
- `documentos-de-uso`: quando o documento é de `docs/modelar/usar/`, para ver o papel de cada um.
- `leitura-por-assunto`: quando não se sabe que documento governa o assunto.
