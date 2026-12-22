# Mudar pelo plano: ferramenta, núcleo, gate ou estrutura

A mudança que não é defeito segue a fatia em aberto de um plano ativo. Aqui se escolhe o plano, se faz a fatia dele e se prova o que ela promete.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Ache no estado o plano cujo território contém os arquivos que o pedido muda, e leia o arquivo dele inteiro: ele diz o que está incluído, o que está fora e como se prova. Dois planos nunca dividem território; se o arquivo é de dois, vale o primeiro da ordem.
2. Se nenhum plano cobre o pedido, não implemente. O item do backlog também não autoriza. Diga isso à pessoa e proponha um plano, com o passo abaixo.
3. Havendo tarefa em `comunicacao.md`, leia-a antes: o arquivo que está com a outra IA não se toca até o relatório dela.
4. Faça só a fatia em aberto, que o estado ou o andamento do plano dizem. O que apareceu de útil e está fora dela vai a `docs/modelar/planos/BACKLOG.md`, ou à pessoa, se muda o combinado.
5. Rode o teste do que mudou a cada passo, e não a bateria. Quando a operação, o formato salvo ou a medida muda, prove numa forma certa e numa errada.
6. Arquivo fora do território do plano se declara num commit que não é de junção, com a linha `Fora-do-territorio: <arquivo>, <motivo>`.
7. A mudança geral, que serve também ao repositório `nos`, fica isolada e ganha uma entrada em `docs/modelar/decisoes/UPSTREAM-NOS.md`.
8. Escreva no plano o que a fatia entregou, e marque-a como `Feita` só depois de provada. Com a última feita, o plano se encerra por comando, e a decisão que continua valendo vira registro em `docs/modelar/decisoes/registros/`.

### Propor um plano

O rascunho nasce de `docs/modelar/planos/MODELO.md`, em `docs/modelar/planos/rascunhos/`, com link no índice de planos. Ele diz o objetivo que se verifica, a pergunta que o justifica, os arquivos em escopo, o que não pode mudar, a prova esperada, o que fica fora e como se encerra. O número citado no problema traz a data e o commit da medida. A pessoa aprova antes de ele ficar ativo; ativo, ele declara `**Território:**` e `**Núcleo:**` e mora na raiz da pasta de planos.

## As ferramentas daqui

- Rodar um teste: `npx vitest run <arquivo de teste>`
- Refazer os arquivos gerados, como o mapa e os índices, que não se editam à mão: `npm run mapa`
- Saber que arquivo faz o quê: `docs/MAPA.md`
- Montar o pedido de um agente que vai fazer uma fatia: `npm run pedido -- <plano> --fatia=<n>`
- Ver os ramos parados com trabalho fora da main: `npm run ramos:parados`
- Conferir tudo antes do envio, só quem conduz: `npm run gates`
- Encerrar o plano: `npm run planos:encerrar -- <arquivo> --linha="<o que entregou>"`

## O que se pode gravar

Os arquivos do território do plano, os testes deles e o andamento no próprio plano. O território, o gate de saída e o que o plano exclui só mudam com a pessoa.

## A saída

A fatia provada e escrita no plano, e o envio que os gates e o CI aceitam. `npm run lugar -- --trabalho=plano` mostra então a fatia seguinte.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `contrato-de-plano`: antes de escrever um plano, de mudar o território ou o estado de um, ou de encerrá-lo.
- `arquitetura`: quando a mudança atravessa o núcleo, o adaptador e a interface.
- `leitura-por-assunto`: quando a pergunta é sobre um assunto e o plano não a responde.
