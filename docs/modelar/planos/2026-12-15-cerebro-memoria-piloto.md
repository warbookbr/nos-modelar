# Cérebro, plano 4: piloto da Memória em nós

**Estado:** rascunho

**Núcleo:** não

**Território:** a declarar ao ativar. Previsto: os documentos do assunto piloto, um gerador de índice e um gate em `tools/mapa/`, a consulta por assunto no `comecar` e `docs/modelar/banco-de-provas/cerebro-memoria-2026-12-15/`.

**Responsável:** a definir

**Repositório e base:** este repositório, depois do plano 3 do Cérebro, cuja matriz diz qual conhecimento falta.

## Problema observado

O conhecimento de experiência está espalhado em 97 pastas do banco de provas, 698 atritos em 154 registros de rodada, o backlog e a crônica dos encerrados. Os 342 documentos de `docs/` têm links e gates de link, mas nenhum declara tipo, assunto nem estado, e o Roteador não consegue servir só o vigente de um assunto.

## Resultado

Cada documento do assunto piloto é um nó com cabeçalho curto e validado: tipo (regra, guia de uso, contrato, decisão, evidência, plano, pesquisa), assuntos de uma lista fechada, estado (vigente ou encerrado), o que substitui e a evidência em que se apoia. Um índice gerado alimenta a consulta por assunto no Roteador, que serve o vigente nos roteiros de trabalho e o encerrado só em `pesquisar`. A pasta do repositório fica pronta para ser aberta no Obsidian, sem cofre paralelo.

## Filtro Agent-First

- Links: USAR DIRETO os links Markdown relativos e os gates de link atuais.
- Índice: gerar como o MAPA.
- Gates: duplicata (dois nós vigentes do mesmo tipo e assunto sem relação), órfão (nó vigente fora de roteiro e de assunto) e revisão (nó cuja ferramenta citada mudou depois da última conferência).

## Incluído

- O cabeçalho, o índice, a consulta e os três gates, num assunto só (recomendado: prancha e contorno).

## Excluído

- Migrar todos os documentos; isso vem depois do piloto.
- Cofre do Obsidian separado do repositório.

## Gate de saída

1. A IA responde três perguntas de pesquisa do assunto lendo menos que hoje, medido.
2. Os três gates reprovam o defeito plantado e passam a árvore em dia.
3. CI verde até a main.

## Fatias

1. Cabeçalho e índice.
2. Consulta no Roteador e gates.
3. Medida e fechamento.

## Riscos e parada

Parar se o cabeçalho exigir manutenção à mão além do texto e dos campos declarados.

## Fechamento

A preencher.
